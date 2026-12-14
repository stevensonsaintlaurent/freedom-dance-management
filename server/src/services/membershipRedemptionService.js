import { createBookingCancellationEmail } from "./notificationService.js";
import { randomUUID } from "node:crypto";
import prisma from "../lib/prisma.js";
import { CheckoutError } from "./checkoutPricingService.js";
import { ensureSessionAvailable } from "./weeklyBookingService.js";
import { localToUtc } from "../utils/rentalDateTime.js";
import { createBookingNotifications, cancelBookingReminders } from "./notificationService.js";
const fail=(message,code="BENEFIT_UNAVAILABLE",status=409)=>{throw new CheckoutError(message,status,code);};
export const serial=fn=>prisma.$transaction(fn,{isolationLevel:"Serializable",maxWait:10000,timeout:60000});
const covers=(start,end,at)=>start && start<=at && (!end || end>at);
export async function reserveMemberClass(userId,{subscriptionId,weeklyClassId,classDate,idempotencyKey}) {
 return serial(async tx=>{
 const user=await tx.user.findUnique({where:{id:userId}});
 if(!user?.isActive || !user.phone) fail("Active account with phone required","ACCOUNT_REQUIRED",403);
 const key=`member-class:${userId}:${idempotencyKey}`;
 const prior=await tx.membershipUsage.findUnique({where:{idempotencyKey:key},include:{weeklyClassBooking:true,entitlement:true}});
 if(prior){const b=prior.weeklyClassBooking;if(!b || b.weeklyClassId!==weeklyClassId || b.classDate.toISOString().slice(0,10)!==classDate || prior.entitlement.subscriptionId!==subscriptionId) fail("Request key already used","IDEMPOTENCY_CONFLICT");return {booking:b,reused:true};}
 const date=new Date(classDate+"T00:00:00Z");
 const cls=await tx.weeklyClass.findUnique({where:{id:weeklyClassId}});
 if(!cls?.isActive || cls.priceCents<=0) fail("Choose an eligible paid group class");
 const at=localToUtc(classDate,cls.startTimeMinutes), now=new Date();
 if(at<=now) fail("Class already started");
 try {await ensureSessionAvailable(tx,weeklyClassId,date);} catch(e){fail(e.message,"SESSION_UNAVAILABLE");}
 const sub=await tx.membershipSubscription.findUnique({where:{id:subscriptionId},include:{participants:{where:{userId}},entitlements:true}});
 const participant=sub?.participants[0];
 if(sub?.status!=="ACTIVE" || participant?.status!=="ACTIVE" || ![now,at].every(t=>covers(sub.startsAt,sub.expiresAt,t)&&covers(sub.currentPeriodStart,sub.currentPeriodEnd,t)&&covers(participant.accessStartsAt,participant.accessEndsAt,t))) fail("Membership not active for class date");
 const m=sub.benefitsSnapshot;
 const candidates=sub.entitlements.filter(e=>e.type==="GROUP_CLASS" && e.unit==="CLASS" && (e.scope==="SHARED" || e.participantId===participant.id) && covers(e.periodStart,e.periodEnd,at));
 // Fail closed for configured restrictions not yet implemented.
 if(candidates.some(e=>e.restrictions!=null) || m.benefits?.some(b=>/selected days/i.test(b))) fail("Restricted plan requires staff assistance");
 const required=(m.classesPerPeriod?1:0)+(m.classesPerWeek?1:0)+(m.unlimitedClasses?1:0);
 if(!required || candidates.length!==required || candidates.some(e=>e.status!=="ACTIVE" || (!e.isUnlimited && (e.allocatedUnits??0)-e.reservedUnits-e.consumedUnits<1))) fail("No available class allowance");
 const where={weeklyClassId,classDate:date,status:{in:["PENDING","CONFIRMED"]}};
 if(await tx.weeklyClassBooking.count({where})>=cls.capacity) fail("Class is full","CLASS_FULL");
 if(await tx.weeklyClassBooking.findFirst({where:{...where,guestEmail:{equals:user.email,mode:"insensitive"}}})) fail("Already booked","ALREADY_BOOKED");
 const booking=await tx.weeklyClassBooking.create({data:{bookingReference:randomUUID(),guestFirstName:user.firstName,guestLastName:user.lastName,guestEmail:user.email,guestPhone:user.phone,weeklyClassId,classDate:date,status:"CONFIRMED",priceCents:0}});
 for(const [i,e] of candidates.entries()){
 await tx.membershipEntitlement.update({where:{id:e.id},data:{reservedUnits:{increment:1}}});
 await tx.membershipUsage.create({data:{entitlementId:e.id,participantId:participant.id,action:"RESERVE",source:"WEEKLY_CLASS",sourceId:booking.id,weeklyClassBookingId:booking.id,units:1,reservedUnitsDelta:1,serviceAt:at,idempotencyKey:i?`${key}:${i}`:key}});
 }
 await createBookingNotifications(tx,booking.id);return {booking,reused:false};
 });
}
// Reconcile ledger to desired state; attendance corrections are reversible.
export async function reconcileMemberBooking(tx,bookingId,target,actorId){
 const rows=await tx.membershipUsage.findMany({where:{weeklyClassBookingId:bookingId},orderBy:{createdAt:"asc"}});
 const reserves=rows.filter(r=>r.action==="RESERVE" && r.reservedUnitsDelta===1);
 for(const original of reserves.filter((r,i,a)=>a.findIndex(x=>x.entitlementId===r.entitlementId)===i)){
 const related=rows.filter(r=>r.entitlementId===original.entitlementId);
 const r=related.reduce((n,x)=>n+x.reservedUnitsDelta,0),c=related.reduce((n,x)=>n+x.consumedUnitsDelta,0);
 const dr=(target==="reserved"?1:0)-r,dc=(target==="consumed"?1:0)-c;
 if(!dr&&!dc)continue;
 const e=await tx.membershipEntitlement.findUnique({where:{id:original.entitlementId}});
 if(e.reservedUnits+dr<0 || e.consumedUnits+dc<0 || (!e.isUnlimited && e.reservedUnits+e.consumedUnits+dr+dc>e.allocatedUnits))fail("Credit already reused; staff review required");
 await tx.membershipEntitlement.update({where:{id:e.id},data:{reservedUnits:{increment:dr},consumedUnits:{increment:dc}}});
 await tx.membershipUsage.create({data:{entitlementId:e.id,participantId:original.participantId,action:dc>0?"CONSUME":dc<0?"RESTORE":dr<0?"RELEASE":"RESERVE",source:"WEEKLY_CLASS",sourceId:bookingId,weeklyClassBookingId:bookingId,units:1,reservedUnitsDelta:dr,consumedUnitsDelta:dc,serviceAt:original.serviceAt,recordedById:actorId,idempotencyKey:randomUUID()}});
 }
 return reserves.length>0;
}
export async function cancelMemberClass(userId,bookingId){return serial(async tx=>{
 const usage=await tx.membershipUsage.findFirst({where:{weeklyClassBookingId:bookingId,action:"RESERVE",participant:{userId}},include:{weeklyClassBooking:true}});
 if(!usage)fail("Booking not found","BOOKING_NOT_FOUND",404);
 const b=usage.weeklyClassBooking;if(b.status==="CANCELLED")return b;
 if(!usage.serviceAt || usage.serviceAt<=new Date() || b.attendanceStatus)fail("Class already started or attendance recorded");
 await reconcileMemberBooking(tx,b.id,usage.serviceAt.getTime()-Date.now()>=86400000?"released":"consumed",userId);
 await cancelBookingReminders(tx,b.id);
 await tx.notificationDelivery.updateMany({where:{weeklyBookingId:b.id,status:{in:["PENDING","FAILED"]}},data:{status:"CANCELLED"}});
 const cancelled = await tx.weeklyClassBooking.update({
    where:{id:b.id},data:{status:"CANCELLED"}
  });
  await createBookingCancellationEmail(tx,b.id);
  return cancelled;
});}
