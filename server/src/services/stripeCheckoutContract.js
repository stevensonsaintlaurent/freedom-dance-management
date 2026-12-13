// Pure contract helpers: no network or database access.
export function checkoutParameters(order, clientUrl, embedded = false) {
  if (order.paymentMethod !== 'ONLINE' || order.status !== 'PENDING' || order.paymentStatus !== 'UNPAID' || order.paidCents !== 0 || order.refundedCents !== 0 || order.currency !== 'USD' || !Number.isSafeInteger(order.totalCents) || order.totalCents <= 0) throw new Error('Order is not eligible for online payment');
  const url = new URL(clientUrl);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname))) throw new Error('Invalid checkout return origin');
  const params = {mode:'payment', allowed_payment_method_types:['card'], client_reference_id:order.id, metadata:{orderId:order.id}, line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:order.totalCents,product_data:{name:`Freedom Dance Studio order ${order.reference}`}}}], success_url:`${url.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,cancel_url:`${url.origin}/checkout`};
  if (embedded) { delete params.success_url; delete params.cancel_url; params.ui_mode = "embedded_page"; params.return_url = `${url.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`; }
  return params;
}
export function verifyPaidSession(session, order, payment) {
  if (payment.provider !== 'STRIPE' || payment.orderId !== order.id || order.paymentMethod !== 'ONLINE' || session.id !== payment.stripeCheckoutSessionId || session.metadata?.orderId !== order.id || session.client_reference_id !== order.id || session.mode !== 'payment' || session.status !== 'complete' || session.payment_status !== 'paid' || session.currency !== 'usd' || order.currency !== 'USD' || payment.currency !== 'USD' || session.amount_total !== order.totalCents || payment.amountCents !== order.totalCents || session.livemode !== payment.isLiveMode || typeof session.payment_intent !== 'string' || !session.payment_intent.startsWith('pi_') || (payment.stripePaymentIntentId && payment.stripePaymentIntentId !== session.payment_intent)) throw new Error('Stripe payment does not match order');
  return session.payment_intent;
}


