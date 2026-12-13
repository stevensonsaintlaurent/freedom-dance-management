import { useMemo } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripe = import.meta.env.MODE === "stripe-sandbox" && key?.startsWith("pk_test_") ? loadStripe(key) : null;
export const embeddedReady = Boolean(stripe);
export default function EmbeddedPayment({ session, onComplete }) {
  const options = useMemo(() => ({ clientSecret: session.clientSecret, onComplete }), [session.clientSecret, onComplete]);
  if (!stripe) return <p role="alert">Stripe sandbox publishable key is missing.</p>;
  return <section className="rounded-xl bg-white p-2 text-zinc-950"><EmbeddedCheckoutProvider stripe={stripe} options={options}><EmbeddedCheckout /></EmbeddedCheckoutProvider></section>;
}
