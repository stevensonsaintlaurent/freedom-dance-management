import { localToUtc, addDays } from "../utils/rentalDateTime.js";
export const summarizeEntitlement = (
  entitlement,
  now = new Date()
) => {
  const allocated = entitlement.allocatedUnits;
  const reserved = entitlement.reservedUnits;
  const consumed = entitlement.consumedUnits;

  const withinPeriod =
    entitlement.periodStart <= now &&
    entitlement.periodEnd > now;

  const remaining = entitlement.isUnlimited
    ? null
    : Math.max(0, (allocated ?? 0) - reserved - consumed);

  const available =
    entitlement.status === "ACTIVE" &&
    withinPeriod &&
    (entitlement.isUnlimited || remaining > 0);

  return {
    id: entitlement.id,
    name: entitlement.name,
    description: entitlement.description,
    type: entitlement.type,
    unit: entitlement.unit,
    scope: entitlement.scope,
    status: entitlement.status,
    isUnlimited: entitlement.isUnlimited,
    allocatedUnits: allocated,
    reservedUnits: reserved,
    consumedUnits: consumed,
    remainingUnits: remaining,
    periodStart: entitlement.periodStart,
    periodEnd: entitlement.periodEnd,
    available,
  };
};



export async function allocateMembershipBenefits(tx,sub,participant,m,start,end) {
 const add=async(type,unit,name,units,from,to,key,unlimited=false)=>tx.membershipEntitlement.create({data:{subscriptionId:sub.id,participantId:participant.id,type,unit,name,scope:"INDIVIDUAL",status:"ACTIVE",isUnlimited:unlimited,allocatedUnits:unlimited?null:units,periodStart:from,periodEnd:to,allocationKey:`${sub.id}:${key}`}});
 if(m.unlimitedClasses || m.classesPerPeriod) await add("GROUP_CLASS","CLASS","Group classes",m.classesPerPeriod,start,end,"group",m.unlimitedClasses);
 if(m.privateLessonMinutesPerPeriod) await add("PRIVATE_LESSON","MINUTE","Private lessons",m.privateLessonMinutesPerPeriod,start,end,"private");
 for(let from=new Date(start),i=0;from<end;i++) {
  const date = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(from);
  const weekday = new Date(date+"T00:00:00Z").getUTCDay();
  const monday = addDays(date, (8-weekday)%7 || 7);
  const to = new Date(Math.min(end.getTime(),localToUtc(monday,0).getTime()));
  if(m.classesPerWeek) await add("GROUP_CLASS","CLASS","Weekly group classes",m.classesPerWeek,from,to,`group-week-${i}`);
  if(m.studioMinutesPerWeek) await add("STUDIO_ACCESS","MINUTE","Weekly studio access",m.studioMinutesPerWeek,from,to,`studio-week-${i}`);
  from=to;
 }
}
