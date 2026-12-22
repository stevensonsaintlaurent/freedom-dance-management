import { useEffect, useState } from "react";

import { Link, useLocation, useSearchParams } from "react-router-dom";

import { Shell, money, button } from "../../components/checkout/ui";

import { useAuth } from "../../auth/AuthContext";

import { useCart } from "../../context/CartContext";

import { verifyStripePayment, errorMessage } from "../../api/checkoutApi";

export default function CheckoutSuccess() {
  const { state } = useLocation();
  const [params] = useSearchParams();

  const { user, isLoading } = useAuth();
  const { attempt, complete, setAttempt } = useCart();

  const sessionId = params.get("session_id");

  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!sessionId || !user || isLoading) {
      return;
    }

    let active = true;

    setBusy(true);
    setError("");
    setResult(null);

    let timer;
    let wake;

    async function verify() {
      const delays = [0, 1000, 2000, 4000, 8000];

      try {
        for (let index = 0; index < delays.length; index++) {
          if (!active) return;

          if (delays[index]) {
            await new Promise(resolve => {
              wake = resolve;
              timer = setTimeout(resolve, delays[index]);
            });
          }

          if (!active) return;

          try {
            const data = await verifyStripePayment(sessionId);

            if (!active) return;

            setResult(data);

            if (
              data.confirmed ||
              ["EXPIRED", "CANCELLED"].includes(data.order?.status)
            ) {
              return;
            }
          } catch (err) {
            if (!active) return;

            const status = err.response?.status;
            const retryable =
              !status || [409, 429, 500, 502, 503, 504].includes(status);

            if (!retryable || index === delays.length - 1) {
              setError(errorMessage(err));
              return;
            }
          }
        }
      } finally {
        if (active) setBusy(false);
      }
    }

    verify();

    return () => {
      active = false;
      clearTimeout(timer);
      wake?.();
    };
  }, [sessionId, user?.id, isLoading, retry]);

  useEffect(() => {
    if (
      sessionId &&
      result?.confirmed &&
      attempt?.owner === user?.id &&
      attempt?.orderId === result.order.id
    ) {
      complete();
    }
  }, [sessionId, result, attempt, user?.id, complete]);

  const order = sessionId ? result?.order : state?.order;

  const confirmed = sessionId
    ? result?.confirmed === true
    : order?.status === "COMPLETED" && order?.paymentStatus === "PAID";

  const expired =
    order?.status === "EXPIRED" && order?.paymentStatus === "FAILED";

  return (
    <Shell title={confirmed ? "Order confirmed" : "Order status"}>
      <div className="space-y-5">
        {sessionId && isLoading && <p>Checking your account...</p>}

        {sessionId && !isLoading && !user && (
          <div className="space-y-3">
            <p>Sign in to verify your payment.</p>

            <Link
              className={button}
              to="/login"
              state={{
                from:
                  "/checkout/success?session_id=" +
                  encodeURIComponent(sessionId),
              }}
            >
              Sign in
            </Link>
          </div>
        )}

        {busy && <p>Securely verifying your payment...</p>}

        {error && <p className="text-red-400">{error}</p>}

        {expired && (
          <div className="space-y-4 rounded-xl border border-amber-700 p-5">
            <h2 className="text-xl font-semibold text-amber-400">
              Checkout expired
            </h2>

            <p>
              Your unpaid reservation has been released. Review your cart
              and try again when you are ready.
            </p>

            <button
              type="button"
              className={button}
              disabled={
                !!attempt &&
                (attempt.owner !== user?.id || attempt.orderId !== order.id)
              }
              onClick={() => {
                if (
                  attempt?.owner === user?.id &&
                  attempt?.orderId === order.id
                ) {
                  setAttempt(null);
                }

                window.location.assign("/cart");
              }}
            >
              Review cart and try again
            </button>
          </div>
        )}

        {confirmed && (
          <div className="rounded-xl border border-green-700 bg-green-950/30 p-5">
            <h2 className="text-xl font-bold text-green-400">
              Payment confirmed
            </h2>

            <p className="mt-2">Thank you for choosing Freedom Dance Studio!</p>
          </div>
        )}

        {order && (
          <div className="space-y-3 rounded-xl border border-zinc-700 p-5">
            <p>Reference: {order.reference}</p>

            <p>Order status: {order.status}</p>

            <p>Payment: {order.paymentStatus}</p>

            <p className="text-xl font-semibold">
              Total: {money(order.totalCents)}
            </p>

            {order.items?.map((item) => (
              <div key={item.id} className="border-t border-zinc-700 pt-3">
                <p>{item.title}</p>

                <p className="text-sm text-zinc-400">
                  {item.booking?.status || item.status}
                </p>
              </div>
            ))}
          </div>
        )}

        {!sessionId && order?.paymentMethod === "ZELLE" && order.paymentStatus === "UNPAID" && order.status === "PENDING" && <section className="rounded-xl border border-amber-600 p-5 space-y-3"><h2 className="font-bold">Zelle — awaiting verification</h2><p>Sandbox demonstration only. Do not send real money.</p><p>Recipient email: freedomdancelasvegas@gmail.com</p><p>Amount: {money(order.totalCents)}</p><p>Memo: {order.reference}</p><p>Your order is pending, not confirmed. Staff must verify the full payment before activating your membership or confirming your reservation.</p></section>}
        {!sessionId && order?.paymentStatus === "UNPAID" && order.paymentMethod === "PAY_AT_STUDIO" && order.status === "PENDING" && (
          <p className="text-amber-400">
            Payment is due at the studio. Your reservation is pending. Your classes or membership will
            be confirmed after payment.
          </p>
        )}

        {sessionId && user && !busy && !confirmed && !expired && (
          <div className="space-y-3">
            <p className="text-amber-400">
              We are unable to confirm your payment status yet. Do not make another payment
              until this order is verified.
            </p>

            <button
              type="button"
              className={button}
              onClick={() => setRetry((value) => value + 1)}
            >
              Check payment again
            </button>
          </div>
        )}

        {!sessionId && !order && (
          <p>
            No order details available. Check your account or contact the
            studio.
          </p>
        )}

        <div className="flex flex-wrap gap-4">
          <Link className={button} to="/schedule">
            View class schedule
          </Link>

          {user && (
            <Link className={button} to="/dashboard">
              My account
            </Link>
          )}
        </div>
      </div>
    </Shell>
  );
}
