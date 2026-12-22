import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/AuthContext";
import { useCart } from "../../context/CartContext";

import {
  quoteCart,
  createOrder,
  startStripeCheckout,
  recoverOnlineOrder,
  errorMessage,
} from "../../api/checkoutApi";

import { Shell, button, ErrorText } from "../../components/checkout/ui";

import CustomerDetails from "../../components/checkout/CustomerDetails";
import OrderSummary from "../../components/checkout/OrderSummary";

import EmbeddedPayment, { embeddedReady } from "../../components/checkout/EmbeddedPayment";

export default function Checkout() {
  const { user, isLoading } = useAuth();

  const { items, attempt, setAttempt, complete } = useCart();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState(null);
  const onComplete = useCallback(() => { if (session?.sessionId) navigate("/checkout/success?session_id=" + encodeURIComponent(session.sessionId)); }, [session?.sessionId, navigate]);

  const [paymentMethod, setPaymentMethod] = useState(import.meta.env.VITE_STRIPE_CHECKOUT_ENABLED === "true" && embeddedReady ? "ONLINE" : "PAY_AT_STUDIO");

  const lock = useRef(false);

  const member = items.some((item) => item.type === "MEMBERSHIP");

  const onlineAvailable =
    import.meta.env.VITE_STRIPE_CHECKOUT_ENABLED === "true" && embeddedReady;

  const selectedMethod = attempt?.payload.paymentMethod || paymentMethod;
  const zelleAvailable = import.meta.env.MODE === "stripe-sandbox" && !!user;

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  useEffect(() => {
    let live = true;

    setQuote(null);
    if (items.length && !attempt) {
      quoteCart(items)
        .then((result) => {
          if (live) setQuote(result);
        })
        .catch((err) => {
          if (live) setError(`Unable to calculate checkout total: ${errorMessage(err)}`);
        });
    }

    return () => {
      live = false;
    };
  }, [items, attempt]);

  async function submit(event) {
    event.preventDefault();

    if (lock.current || isLoading || (!quote && !attempt)) {
      return;
    }

    if ((member || ["ONLINE", "ZELLE"].includes(selectedMethod)) && !user) {
      setError("Please sign in to continue.");
      return;
    }

    if (attempt && attempt.owner !== (user?.id || null)) {
      setError("Sign in as the original checkout customer.");
      return;
    }

    if (selectedMethod === "ONLINE" && !onlineAvailable) { setError("Online payment is currently unavailable."); return; }
    lock.current = true;
    setBusy(true);
    setError("");

    const payload = attempt?.payload || {
      items,

      customer: Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim()]),
      ),

      paymentMethod: selectedMethod,
      marketingConsent: false,
      idempotencyKey: crypto.randomUUID(),
    };

    setAttempt({
      ...attempt,
      payload,
      owner: user?.id || null,
      quote: attempt?.quote || quote,
    });

    let orderKnown = !!attempt?.orderId;
    try {
      const order = attempt?.orderId && attempt?.order ? attempt.order : await createOrder(payload);
      orderKnown = true;
      if (["EXPIRED","CANCELLED"].includes(order.status)) {setAttempt(null);setError("Previous order closed. Review your cart and try again.");return;}
      setAttempt({
        payload,
        owner: user?.id || null,
        quote: attempt?.quote || quote,
        orderId: order.id,
        order,
      });

      if (
        payload.paymentMethod === "ONLINE" &&
        order.paymentStatus !== "PAID"
      ) {
        const checkout = await recoverOnlineOrder(order.id,"resume");
        if (checkout.order) {
          if (["EXPIRED","CANCELLED"].includes(checkout.order.status)) {setAttempt(null);setError("Previous order closed. Try again.");return;}
          if (checkout.confirmed || checkout.order.paymentStatus === "PAID") {complete();navigate("/checkout/success",{replace:true,state:{order:checkout.order}});return;}
          throw new Error("Payment requires review.");
        }

        if (checkout.clientSecret) { setSession(checkout); return; }
        if (!checkout.checkoutUrl) throw new Error("Payment session missing from server response.");
        window.location.assign(checkout.checkoutUrl);
        return;
      }

      complete();

      navigate("/checkout/success", {
        replace: true,
        state: { order },
      });
    } catch (err) {
      setError(errorMessage(err));

      if (!orderKnown && [400,401,403,422,503].includes(err.response?.status)) setAttempt(null);
      // Release a definitively rejected duplicate booking.
      // Preserve uncertain payment attempts for reconciliation.
      if (
        err.response?.status === 409 &&
        ["ALREADY_BOOKED", "CLASS_FULL", "PENDING_ONLINE_ORDER", "CHECKOUT_CONFLICT", "ACCOUNT_MISMATCH"].includes(err.response?.data?.code) &&
        !orderKnown
      ) {
        setAttempt(null);
        setError(errorMessage(err));
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Shell title="Checkout">
      <Link to="/cart">Back to cart</Link> {user && <Link to="/dancer/bookings">Recover pending orders</Link>}
      {attempt?.orderId && attempt.owner === user?.id && selectedMethod === "ONLINE" && <button type="button" disabled={busy} className={button} onClick={async()=>{if(lock.current||!window.confirm("Cancel unpaid checkout?"))return;lock.current=true;setBusy(true);try{const r=await recoverOnlineOrder(attempt.orderId,"cancel");if(["EXPIRED","CANCELLED"].includes(r.order?.status)){setSession(null);setAttempt(null);setError("Checkout closed. You may try again.");}else if(r.confirmed||r.order?.paymentStatus==="PAID"){complete();navigate("/checkout/success",{state:{order:r.order}});}else setError("Payment requires review.");}catch(e){setError(errorMessage(e));}finally{lock.current=false;setBusy(false);}}}>Cancel unpaid checkout</button>}

      <ErrorText message={error} />

      {import.meta.env.MODE === "stripe-sandbox" && (
        <div className="rounded-xl border border-amber-600 p-4 text-amber-400">
          Stripe sandbox testing only. Do not use real card details.
          No real money will be charged by sandbox payments.
        </div>
      )}

      {attempt && !isLoading && attempt.owner !== (user?.id || null) ? (
        <p>Pending checkout belongs to another account. Sign in as the original customer to resolve it. <Link to="/login" state={{from:"/checkout"}}>Sign in</Link></p>
      ) : !items.length && !attempt ? (
        <p>Your cart is empty.</p>
      ) : isLoading ? (
        <p>Checking account...</p>
      ) : member && !user ? (
        <p>
          Membership purchases require an account.{" "}
          <Link to="/login" state={{ from: "/checkout" }}>
            Sign in
          </Link>
          {" or "}
          <Link to="/register">register</Link>.
        </p>
      ) : (
        <form className="space-y-5" onSubmit={submit}>
          <CustomerDetails
            form={attempt?.payload.customer || form}
            setForm={setForm}
            user={user}
            disabled={busy || !!attempt}
          />

          <OrderSummary quote={attempt?.quote || quote} />
          <section className="space-y-2"><h2>Selected class dates</h2>{(attempt?.payload.items||items).map((item,n)=>item.serviceDate&&<p key={n}>{(attempt?.quote||quote)?.items?.[n]?.title||"Class"}: {item.serviceDate}</p>)}</section>

          <fieldset
            disabled={busy || !!attempt}
            className="space-y-3 rounded-xl border border-zinc-700 p-4"
          >
            <legend className="px-2 font-semibold">Payment method</legend>

            <label className="flex items-center gap-3">
              <input
                type="radio"
                name="paymentMethod"
                value="PAY_AT_STUDIO"
                checked={selectedMethod === "PAY_AT_STUDIO"}
                onChange={() => setPaymentMethod("PAY_AT_STUDIO")}
              />
              Pay at studio
            </label>

            {(onlineAvailable || selectedMethod === "ONLINE") && (
              <label className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="ONLINE"
                  checked={selectedMethod === "ONLINE"}
                  onChange={() => setPaymentMethod("ONLINE")}
                />
                Pay securely online with Stripe
              </label>
            )}
            {zelleAvailable && <label className="flex items-center gap-3"><input type="radio" name="paymentMethod" checked={selectedMethod === "ZELLE"} onChange={()=>setPaymentMethod("ZELLE")} /> Zelle (manual verification)</label>}
          </fieldset>
          {selectedMethod === "ZELLE" && <p className="rounded-xl border border-amber-600 p-4">Test mode only. Do not send money. Your reservation remains pending until staff verify payment. Your order reference will appear on the next page.</p>}
          {error && <ErrorText message={error} />}

          {selectedMethod === "ONLINE" && !user && (
            <p>
              <Link to="/login" state={{ from: "/checkout" }}>
                Sign in
              </Link>{" "}
              to pay online.
            </p>
          )}

          {attempt && (
            <p className="text-amber-400">
              {attempt.orderId ? `Order ${attempt.order?.reference || attempt.orderId} is saved. Retry payment for this order.` : "Order result is uncertain. Retry the same request; do not create another order."}
            </p>
          )}

          {!session && <button
            type="submit"
            className={button}
            disabled={
              busy ||
              (!quote && !attempt) ||
              (selectedMethod === "ONLINE" && !user)
            }
          >
            {busy
              ? "Processing..."
              : attempt
                ? "Retry checkout"
                : selectedMethod === "ONLINE"
                  ? "Continue to secure payment"
                  : "Place order"}
          </button>}
        </form>
      )}
      {session && user && attempt?.owner === user.id && <EmbeddedPayment key={session.sessionId} session={session} onComplete={onComplete} />}
    </Shell>
  );
}
