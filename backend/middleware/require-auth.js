import jwt from "jsonwebtoken";
import { clearAuthCookies, ACCESS_COOKIE } from "../utils/auth-cookies.js";
import { getAccessTokenSecret } from "../config/auth.js";
import User from "../models/user.model.js";

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[ACCESS_COOKIE];

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, getAccessTokenSecret(), {
      algorithms: ["HS256"]
    });

    if (
      typeof payload !== "object" ||
      payload.tokenType !== "access" ||
      typeof payload.sub !== "string"
    ) {
      clearAuthCookies(res);
      return res.status(401).json({ message: "Authentication required" });
    }

    const user = await User.findById(payload.sub).select("name email role");
    if (!user) {
      clearAuthCookies(res);
      return res.status(401).json({ message: "Authentication required" });
    }

    req.auth = { userId: user._id.toString(), role: user.role, user };
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      clearAuthCookies(res);
      return res.status(401).json({ message: "Authentication required" });
    }

    return next(error);
  }
}
