import { FRONTEND_ORIGIN } from "../config/auth.js";

export function requireTrustedOrigin(req, res, next) {
  const origin = req.get("origin");

  if (origin && origin !== FRONTEND_ORIGIN) {
    return res.status(403).json({ message: "Request origin is not allowed" });
  }

  return next();
}
