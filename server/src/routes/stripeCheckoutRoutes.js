import express from "express";

import { requireAuth } from "../middleware/authMiddleware.js";

import { startStripeCheckout } from "../controllers/stripeCheckoutController.js";

import { verifyCheckoutPayment } from "../controllers/stripeRecoveryController.js";

const router = express.Router();

router.post("/session", requireAuth, startStripeCheckout);

router.post("/verify", requireAuth, verifyCheckoutPayment);

export default router;
