import { CheckoutError } from "./checkoutPricingService.js";
export function periodEnd(start, plan) {
 const end = new Date(start);
 const months = {MONTHLY:1,QUARTERLY:3,YEARLY:12}[plan.billingInterval];
 if (months) {
  const day=end.getUTCDate(); end.setUTCDate(1); end.setUTCMonth(end.getUTCMonth()+months);
  const last=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()+1,0)).getUTCDate();
  end.setUTCDate(Math.min(day,last));
 } else {
  const days=plan.billingInterval === "WEEKLY" ? 7 : plan.validityDays;
  if (!Number.isInteger(days)||days<1||days>1095) throw new CheckoutError("Invalid membership period",409,"INVALID_PERIOD");
  end.setUTCDate(end.getUTCDate()+days);
 }
 return end;
}
