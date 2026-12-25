import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import AuthSession from "../models/auth-session.model.js";
import User from "../models/user.model.js";
import {
  getAccessTokenSecret,
  getRefreshTokenSecret
} from "../config/auth.js";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  setAuthCookies
} from "../utils/auth-cookies.js";

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function hashesMatch(left, right) {
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function createAccessToken(user) {
  return jwt.sign(
    { tokenType: "access" },
    getAccessTokenSecret(),
    {
      algorithm: "HS256",
      subject: user._id.toString(),
      expiresIn: ACCESS_TOKEN_TTL
    }
  );
}

function createRefreshToken(userId, sessionId) {
  return jwt.sign(
    { tokenType: "refresh", sessionId },
    getRefreshTokenSecret(),
    {
      algorithm: "HS256",
      subject: userId.toString(),
      jwtid: randomUUID(),
      expiresIn: REFRESH_TOKEN_TTL
    }
  );
}

function userResponse(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role
  };
}

async function createSession(user, res) {
  const sessionId = new mongoose.Types.ObjectId();
  const refreshToken = createRefreshToken(user._id, sessionId.toString());
  const accessToken = createAccessToken(user);

  await AuthSession.create({
    _id: sessionId,
    user: user._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
  });

  setAuthCookies(res, accessToken, refreshToken);
}

function verifyRefreshToken(token) {
  try {
    const payload = jwt.verify(token, getRefreshTokenSecret(), {
      algorithms: ["HS256"]
    });
    return typeof payload === "object" ? payload : null;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
}

export async function signup(req, res) {
  try {
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      password: req.body.password
    });

    await createSession(user, res);
    return res.status(201).json({ user: userResponse(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    throw error;
  }
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select("+password");
  const passwordMatches = user
    ? await user.comparePassword(req.body.password)
    : false;

  if (!passwordMatches) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  await createSession(user, res);
  return res.status(200).json({ user: userResponse(user) });
}

export async function refresh(req, res) {
  const token = req.cookies?.[REFRESH_COOKIE];

  if (!token) {
    clearAuthCookies(res);
    return res.sendStatus(204);
  }

  const payload = verifyRefreshToken(token);
  if (
    !payload ||
    payload.tokenType !== "refresh" ||
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string"
  ) {
    clearAuthCookies(res);
    return res.status(401).json({ message: "Refresh token is invalid or expired" });
  }

  const session = await AuthSession.findOne({
    _id: payload.sessionId,
    user: payload.sub,
    revokedAt: null,
    expiresAt: { $gt: new Date() }
  }).select("+refreshTokenHash");

  if (!session) {
    clearAuthCookies(res);
    return res.status(401).json({ message: "Refresh token is invalid or expired" });
  }

  const presentedHash = hashToken(token);
  if (!hashesMatch(session.refreshTokenHash, presentedHash)) {
    await AuthSession.updateOne(
      { _id: session._id, refreshTokenHash: session.refreshTokenHash, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    clearAuthCookies(res);
    return res.status(401).json({ message: "Refresh token has already been used" });
  }

  const user = await User.findById(session.user);
  if (!user) {
    await AuthSession.updateOne(
      { _id: session._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    clearAuthCookies(res);
    return res.status(401).json({ message: "Account is no longer available" });
  }

  const nextRefreshToken = createRefreshToken(user._id, session._id.toString());
  const nextRefreshHash = hashToken(nextRefreshToken);
  const nextExpiry = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
  const rotation = await AuthSession.updateOne(
    {
      _id: session._id,
      refreshTokenHash: session.refreshTokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    },
    { $set: { refreshTokenHash: nextRefreshHash, expiresAt: nextExpiry } }
  );

  if (rotation.modifiedCount !== 1) {
    clearAuthCookies(res);
    return res.status(401).json({ message: "Refresh token is invalid or expired" });
  }

  const accessToken = createAccessToken(user);
  setAuthCookies(res, accessToken, nextRefreshToken);
  return res.status(200).json({ user: userResponse(user) });
}

export async function logout(req, res) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    const payload = verifyRefreshToken(token);
    if (
      payload &&
      payload.tokenType === "refresh" &&
      typeof payload.sub === "string" &&
      typeof payload.sessionId === "string"
    ) {
      await AuthSession.updateOne(
        { _id: payload.sessionId, user: payload.sub, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
  }

  clearAuthCookies(res);
  return res.sendStatus(204);
}

export async function currentUser(req, res) {
  return res.status(200).json({ user: userResponse(req.auth.user) });
}
