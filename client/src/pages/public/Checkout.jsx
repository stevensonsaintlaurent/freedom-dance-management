import { useEffect, useRef, useState } from "react";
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

  const [paymentMethod, setPaymentMethod] = useState("PAY_AT_STUDIO");

  const lock = useRef(false);

  const member = items.some((item) => item.type === "MEMBERSHIP");

  const onlineAvailable =
    import.meta.env.VITE_STRIPE_CHECKOUT_ENABLED === "true";

  const selectedMethod = attempt?.payload.paymentMethod || paymentMethod;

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
          if (live) setError(errorMessage(err));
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

    if ((member || selectedMethod === "ONLINE") && !user) {
      setError("Please sign in to continue.");
      return;
    }

    if (attempt && attempt.owner !== (user?.id || null)) {
      setError("Sign in as the original checkout customer.");
      return;
    }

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
      const order = await createOrder(payload);
      orderKnown = true;
      if (["EXPIRED","CANCELLED"].includes(order.status)) {setAttempt(null);setError("Previous order closed. Review your cart and try again.");return;}
      setAttempt({
        payload,
        owner: user?.id || null,
        quote: attempt?.quote || quote,
        orderId: order.id,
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

      // Release a definitively rejected duplicate booking.
      // Preserve uncertain payment attempts for reconciliation.
      if (
        err.response?.status === 409 &&
        err.response?.data?.code === "ALREADY_BOOKED" &&
        !orderKnown
      ) {
        setAttempt(null);
        setError(
          "You already have a reservation for this class. " +
          "View your bookings or return to your cart " +
          "and select another class."
        );
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Shell title="Checkout">
      <Link to="/cart">Back to cart</Link> {user && <Link to="/dancer/bookings">Recover pending orders</Link>}
      {attempt?.orderId && attempt.owner === user?.id && selectedMethod === "ONLINE" && <button type="button" disabled={busy} className={button} onClick={async()=>{if(lock.current||!window.confirm("Cancel unpaid checkout?"))return;lock.current=true;setBusy(true);try{const r=await recoverOnlineOrder(attempt.orderId,"cancel");if(["EXPIRED","CANCELLED"].includes(r.order?.status)){setAttempt(null);setError("Checkout closed. You may try again.");}else if(r.confirmed||r.order?.paymentStatus==="PAID"){complete();navigate("/checkout/success",{state:{order:r.order}});}else setError("Payment requires review.");}catch(e){setError(errorMessage(e));}finally{lock.current=false;setBusy(false);}}}>Cancel unpaid checkout</button>}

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
          </fieldset>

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
              Retry the original checkout if the result is uncertain. Do not
              create another order.
            </p>
          )}

          <button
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
          </button>
        </form>
      )}
    </Shell>
  );
}
