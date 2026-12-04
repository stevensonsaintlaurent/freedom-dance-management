import environment from "../config/env.js";
import { CheckoutError } from "./checkoutPricingService.js";
import { periodEnd } from "./membershipPeriodService.js";
import { allocateMembershipBenefits } from "./membershipEntitlementService.js";
export async function validateMembershipFulfillment(tx,order,item) {
 const user=order.userId && await tx.user.findUnique({where:{id:order.userId}});
 if (!user?.isActive || !item.productId || !item.metadata || item.totalCents<=0) throw new CheckoutError("Invalid membership reservation",409,"INVALID_MEMBERSHIP");
 const plan=await tx.membershipPlan.findUnique({where:{id:item.productId}});
 if (!plan?.isActive) throw new CheckoutError("Membership unavailable",409,"MEMBERSHIP_NOT_AVAILABLE");
 const existing=await tx.membershipSubscription.findFirst({where:{userId:user.id,planId:plan.id,OR:[{status:{in:["PENDING","PAST_DUE","PAUSED","REQUIRES_REVIEW"]}},{status:{in:["ACTIVE","TRIALING"]},OR:[{currentPeriodEnd:null},{currentPeriodEnd:{gt:new Date()}}]}]}});
 if(existing) throw new CheckoutError("Membership already exists",409,"MEMBERSHIP_EXISTS");
}
export async function activateMembership(tx,order,item,paidAt) {
 const m=item.metadata; const end=periodEnd(paidAt,m);
 const sub=await tx.membershipSubscription.create({data:{userId:order.userId,planId:item.productId,status:"ACTIVE",paymentProvider:"MANUAL",autoRenew:false,isLiveMode:!environment.isTest,planName:item.title,priceCents:item.totalCents,currency:order.currency,billingInterval:m.billingInterval,benefitsSnapshot:m,startsAt:paidAt,expiresAt:end,currentPeriodStart:paidAt,currentPeriodEnd:end,lastPaymentAt:paidAt,idempotencyKey:`membership:${item.id}`}});
 const participant=await tx.membershipParticipant.create({data:{subscriptionId:sub.id,userId:order.userId,role:"OWNER",status:"ACTIVE",accessStartsAt:paidAt,accessEndsAt:end,activatedAt:paidAt}});
 await tx.membershipBilling.create({data:{subscriptionId:sub.id,orderItemId:item.id,type:"INITIAL_PURCHASE",status:"PAID",currency:order.currency,subtotalCents:item.subtotalCents,discountCents:item.discountCents,taxCents:item.taxCents,totalCents:item.totalCents,paidCents:item.totalCents,periodStart:paidAt,periodEnd:end,provider:"MANUAL",isLiveMode:!environment.isTest,idempotencyKey:`billing:${item.id}`,paidAt}});
 await allocateMembershipBenefits(tx,sub,participant,m,paidAt,end);
}
