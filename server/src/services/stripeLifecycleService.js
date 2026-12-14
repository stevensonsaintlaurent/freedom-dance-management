import prisma from "../lib/prisma.js";
import {getStripeClient, retrieveStripeCheckoutSession, findExistingStripeSession} from "./stripeService.js";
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
  let id = payment?.stripeCheckoutSessionId;

  if (!id && payment) {
    if (
      payment.provider !== "STRIPE" ||
      payment.isLiveMode !== false ||
      payment.status !== "PENDING" ||
      payment.amountCents !== order.totalCents ||
      payment.currency !== "USD" ||
      payment.refundedCents !== 0 ||
      payment.paidAt ||
      payment.stripePaymentIntentId ||
      order.paymentStatus !== "UNPAID" ||
      order.paidCents !== 0 ||
      order.refundedCents !== 0
    ) {
      throw new Error("Payment requires manual review.");
    }

    const recovered = await findExistingStripeSession(order);

    if (recovered) {
      const attached = await prisma.payment.updateMany({
        where: {
          id: payment.id,
          orderId,
          provider: "STRIPE",
          status: "PENDING",
          isLiveMode: false,
          OR: [
            { stripeCheckoutSessionId: null },
            { stripeCheckoutSessionId: recovered.id }
          ]
        },
        data: {
          stripeCheckoutSessionId: recovered.id
        }
      });

      if (attached.count !== 1) {
        throw new Error("Payment changed during recovery.");
      }

      id = recovered.id;
    }
  }

  if (!id) {
    if (action === "cancel") {
      throw new Error("Uncertain session; contact studio for reconciliation.");
    }

    return prepareStripeSession(orderId, userId);
  }
  const session=await retrieveStripeCheckoutSession(id);
  if (session.id!==id || session.livemode!==false || session.mode!=="payment" || session.client_reference_id!==orderId || session.metadata?.orderId!==orderId || session.amount_total!==order.totalCents || session.currency!=="usd" || payment.provider!=="STRIPE" || payment.isLiveMode!==false) throw new Error("Payment mismatch");
  if(action==="cancel" && session.status==="open" && session.payment_status==="unpaid") {
    try {await getStripeClient().checkout.sessions.expire(id);} catch { /* Re-read authoritative state, including concurrent payment. */ }
  }
  const result=await recoverStripeCheckout(id,userId);
  if(action==="resume" && result.sessionStatus==="open" && result.stripePaymentStatus==="unpaid") return prepareStripeSession(orderId,userId);
  return result;
}
