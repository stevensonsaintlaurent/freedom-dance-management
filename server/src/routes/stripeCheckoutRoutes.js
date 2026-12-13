import express from "express";

import { requireAuth } from "../middleware/authMiddleware.js";

import { startStripeCheckout } from "../controllers/stripeCheckoutController.js";

import { verifyCheckoutPayment } from "../controllers/stripeRecoveryController.js";

import {listOnlineOrders,recoverOrder} from "../services/stripeLifecycleService.js";
const router = express.Router();
router.get("/pending",requireAuth,async(req,res)=>{
  try {res.json({orders:await listOnlineOrders(req.user?.id ?? req.user?.userId)});} catch {res.status(409).json({message:"Unable to load pending orders."});}
});
router.post("/recover",requireAuth,async(req,res)=>{
  const {orderId,action}=req.body??{};
  if(typeof orderId!=="string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId) || !["resume","cancel"].includes(action)) return res.status(400).json({message:"Invalid recovery request."});
  try {res.json(await recoverOrder(orderId,req.user?.id ?? req.user?.userId,action));} catch (error) {
    console.error("[Stripe Recovery Error]", {
        name: error.name,
        code: error.code,
        type: error.type,
        message: String(error.message || "").replace(/(?:sk|rk)_(?:test|live)_[A-Za-z0-9_]+|whsec_[A-Za-z0-9_]+/g, "[REDACTED]")
    });
    res.status(409).json({
        code: "STRIPE_RECOVERY_FAILED",
        message: error.message === "Checkout creation window closed; recover or cancel the order." ? "Payment initialization window expired. Recover or cancel the existing order from your dashboard." : "Stripe payment initialization or verification failed. Your existing order is preserved. Check the server diagnostic."
    });
}
});

router.post("/session", requireAuth, startStripeCheckout);

router.post("/verify", requireAuth, verifyCheckoutPayment);

export default router;
