import prisma from "../lib/prisma.js";
import {getStripeClient, retrieveStripeCheckoutSession} from "./stripeService.js";
import {recoverStripeCheckout} from "./stripeRecoveryService.js";
import {expireUnstartedOrder} from "./stripeExpirationService.js";
import {prepareStripeSession} from "./stripeSessionService.js";
const select = {id:true,reference:true,status:true,paymentStatus:true,totalCents:true,createdAt:true};
export async function listOnlineOrders(userId) {
  if (!userId) throw new Error("Authentication required");
  return prisma.order.findMany({where:{userId,paymentMethod:"ONLINE",status:"PENDING"},select,orderBy:{createdAt:"desc"},take:100});
}
export async function recoverOrder(orderId,userId,action) {
  if (!userId) throw new Error("Authentication required");
  const order=await prisma.order.findFirstOrThrow({where:{id:orderId,userId,paymentMethod:"ONLINE"},include:{payments:true}});
  if (order.status !== "PENDING") {
    const savedOrder = await prisma.order.findFirstOrThrow({
      where: { id: orderId, userId, paymentMethod: "ONLINE" },
      select: {
        id: true,
        reference: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        totalCents: true,
        paidCents: true,
        currency: true,
        items: {
          select: { id: true, title: true, status: true }
        }
      }
    });

    return {
      order: savedOrder,
      confirmed:
        savedOrder.status === "COMPLETED" &&
        savedOrder.paymentStatus === "PAID" &&
        savedOrder.paidCents === savedOrder.totalCents
    };
  }
  if (order.payments.length > 1) throw new Error("Manual review required");
  const payment=order.payments[0];
  if (!payment && action === "cancel") {await expireUnstartedOrder(orderId,userId);return {order:{id:orderId,status:"EXPIRED",paymentStatus:"FAILED"}};}
  if (!payment?.stripeCheckoutSessionId) {
    if (action === "cancel") throw new Error("Uncertain session; resume or contact studio");
    return prepareStripeSession(orderId,userId);
  }
  const id=payment.stripeCheckoutSessionId;
  const session=await retrieveStripeCheckoutSession(id);
  if (session.id!==id || session.livemode!==false || session.mode!=="payment" || session.client_reference_id!==orderId || session.metadata?.orderId!==orderId || session.amount_total!==order.totalCents || session.currency!=="usd" || payment.provider!=="STRIPE" || payment.isLiveMode!==false) throw new Error("Payment mismatch");
  if(action==="cancel" && session.status==="open" && session.payment_status==="unpaid") {
    try {await getStripeClient().checkout.sessions.expire(id);} catch { /* Re-read authoritative state, including concurrent payment. */ }
  }
  const result=await recoverStripeCheckout(id,userId);
  if(action==="resume" && result.sessionStatus==="open" && result.stripePaymentStatus==="unpaid") return prepareStripeSession(orderId,userId);
  return result;
}
