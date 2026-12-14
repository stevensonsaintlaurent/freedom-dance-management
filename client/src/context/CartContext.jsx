import { createContext, useContext, useState, useEffect } from "react";

const ATTEMPT_STORAGE_KEY = "fds-checkout-attempt-v1";

function loadCheckoutAttempt() {
  try {
    const raw = sessionStorage.getItem(ATTEMPT_STORAGE_KEY);

    if (!raw) return null;

    const attempt = JSON.parse(raw);

    if (
      !attempt?.payload?.idempotencyKey ||
      !Array.isArray(attempt.payload.items)
    ) {
      return null;
    }

    return attempt;
  } catch {
    return null;
  }
}

function saveCheckoutAttempt(attempt) {
  if (attempt) {
    sessionStorage.setItem(ATTEMPT_STORAGE_KEY, JSON.stringify(attempt));
  } else {
    sessionStorage.removeItem(ATTEMPT_STORAGE_KEY);
  }
}
const Context = createContext(null);
export const itemKey = (i) =>
  [i.type, i.productId, i.serviceDate || ""].join(":");
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem("fds-cart-v1") || "[]");
      return Array.isArray(v) && v.length <= 10 ? v : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem("fds-cart-v1", JSON.stringify(items));
    } catch {}
  }, [items]);
  const [attempt, updateAttempt] = useState(loadCheckoutAttempt);

  const setAttempt = (nextAttempt) => {
    saveCheckoutAttempt(nextAttempt);
    updateAttempt(nextAttempt);
  };
  const add = (next) => {
    if (attempt)
      throw Error("Resolve the pending checkout before changing your cart.");
    const merged = [
      ...new Map([...items, ...next].map((i) => [itemKey(i), i])).values(),
    ];
    if (
      merged.length > 10 ||
      (merged.some((i) => i.type === "MEMBERSHIP") && merged.length !== 1)
    )
      throw Error(
        "Memberships must be purchased separately; maximum 10 classes.",
      );
    setItems(merged);
  };
  const remove = (key) => {
    if (!attempt) setItems((old) => old.filter((i) => itemKey(i) !== key));
  };
  const clear = () => {
    if (!attempt) setItems([]);
  };
  const complete = () => {
    saveCheckoutAttempt(null);
    sessionStorage.removeItem("fds-cart-v1");
    setItems([]);
    updateAttempt(null);
  };
  return (
    <Context.Provider
      value={{ items, add, remove, clear, complete, attempt, setAttempt }}
    >
      {children}
    </Context.Provider>
  );
}
export const useCart = () => useContext(Context);
