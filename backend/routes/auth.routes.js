import express from "express";
import { rateLimit } from "express-rate-limit";
import {
  currentUser,
  login,
  logout,
  refresh,
  signup
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { requireTrustedOrigin } from "../middleware/require-trusted-origin.js";
import { validateRequest } from "../middleware/validate-request.js";
import { loginSchema, signupSchema } from "../validators/auth.validators.js";

const router = express.Router();
const credentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many signup or login attempts. Try again later." }
});
const sessionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many session requests. Try again later." }
});

router.post(
  "/signup",
  credentialsLimiter,
  requireTrustedOrigin,
  validateRequest(signupSchema),
  signup
);
router.post(
  "/login",
  credentialsLimiter,
  requireTrustedOrigin,
  validateRequest(loginSchema),
  login
);
router.post("/refresh", sessionLimiter, requireTrustedOrigin, refresh);
router.post("/logout", sessionLimiter, requireTrustedOrigin, logout);
router.get("/me", requireAuth, currentUser);

export default router;
