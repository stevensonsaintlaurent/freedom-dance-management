import api from "./axios";

export async function quoteCart(items) {
  const { data } = await api.post("/checkout/quote", { items });

  return data.quote;
}

export async function createOrder(payload) {
  const { data } = await api.post("/checkout", payload);

  return data.order;
}

export async function startStripeCheckout(orderId) {
  const { data } = await api.post("/payments/stripe/session", { orderId });

  if (data.clientSecret) return data;
  const url = new URL(data.checkoutUrl);

  if (url.protocol !== "https:" || url.hostname !== "checkout.stripe.com") {
    throw new Error("Invalid payment URL.");
  }

  return data;
}

export async function verifyStripePayment(sessionId) {
  const { data } = await api.post("/payments/stripe/verify", { sessionId });

  return data;
}

export function errorMessage(error) {
  return (
    (error.response?.data?.errors?.length ? error.response.data.errors.map(e => `${e.field}: ${e.message}`).join("; ") : null) ||
    error.response?.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

export async function pendingOnlineOrders(){return (await api.get("/payments/stripe/pending")).data.orders;}
export async function recoverOnlineOrder(orderId,action){
 const {data}=await api.post("/payments/stripe/recover",{orderId,action});
 if(data.checkoutUrl){const url=new URL(data.checkoutUrl);if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com")throw new Error("Invalid payment URL");}
 return data;
}
