import { CheckoutError } from "./checkoutPricingService.js";
export async function validateMembershipPurchase(tx,userId,item) {
 if (!userId) throw new CheckoutError("Sign in to purchase a membership",401,"AUTH_REQUIRED");
 const m=item.metadata;
 if (m.maxMembers!==1 || !["INDIVIDUAL","INSTRUCTOR"].includes(m.membershipType) || m.commitmentMonths || item.totalCents<=0 || (m.classesPerWeek && m.classesPerPeriod)) throw new CheckoutError("This plan requires staff assistance",409,"PLAN_REQUIRES_ASSISTANCE");
 const pending=await tx.orderItem.findFirst({where:{type:"MEMBERSHIP",productId:item.productId,status:"RESERVED",order:{userId,status:"PENDING"}}});
 if (pending) throw new CheckoutError("An unpaid membership order already exists",409,"MEMBERSHIP_EXISTS");
 const duplicate=await tx.membershipSubscription.findFirst({where:{userId,planId:item.productId,OR:[{status:{in:["PENDING","PAST_DUE","PAUSED","REQUIRES_REVIEW"]}},{status:{in:["ACTIVE","TRIALING"]},OR:[{currentPeriodEnd:null},{currentPeriodEnd:{gt:new Date()}}]}]}});
 if (duplicate) throw new CheckoutError("An existing membership requires review",409,"MEMBERSHIP_EXISTS");
}
export async function reserveMembership(tx,order,item) {
 await tx.orderItem.create({data:{orderId:order.id,type:"MEMBERSHIP",productId:item.productId,title:item.title,description:item.description,quantity:1,unitPriceCents:item.unitPriceCents,subtotalCents:item.subtotalCents,discountCents:item.discountCents,taxCents:item.taxCents,totalCents:item.totalCents,status:"RESERVED",metadata:item.metadata}});
}
