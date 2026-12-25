const accessSecret = () => process.env.JWT_ACCESS_SECRET;
const refreshSecret = () => process.env.JWT_REFRESH_SECRET;
const cookieSameSite = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();
const configuredFrontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const frontendUrl = new URL(configuredFrontendOrigin);

if (
  !["http:", "https:"].includes(frontendUrl.protocol) ||
  frontendUrl.pathname !== "/" ||
  frontendUrl.search ||
  frontendUrl.hash
) {
  throw new Error("FRONTEND_ORIGIN must be an origin without a path");
}

export const FRONTEND_ORIGIN = frontendUrl.origin;
export const COOKIE_SAME_SITE = cookieSameSite;
export const COOKIE_SECURE = process.env.NODE_ENV === "production" || cookieSameSite === "none";

export function getAccessTokenSecret() {
  return accessSecret();
}

export function getRefreshTokenSecret() {
  return refreshSecret();
}

export function validateAuthConfig() {
  const accessTokenSecret = accessSecret();
  const refreshTokenSecret = refreshSecret();

  for (const [name, value] of [
    ["JWT_ACCESS_SECRET", accessTokenSecret],
    ["JWT_REFRESH_SECRET", refreshTokenSecret]
  ]) {
    if (!value || Buffer.byteLength(value, "utf8") < 32) {
      throw new Error(`${name} must be set to a secret of at least 32 bytes`);
    }
  }

  if (accessTokenSecret === refreshTokenSecret) {
    throw new Error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different");
  }

  if (!["strict", "lax", "none"].includes(cookieSameSite)) {
    throw new Error("COOKIE_SAME_SITE must be strict, lax, or none");
  }

  if (
    cookieSameSite === "none" &&
    (process.env.NODE_ENV !== "production" || frontendUrl.protocol !== "https:")
  ) {
    throw new Error("COOKIE_SAME_SITE=none requires NODE_ENV=production and HTTPS");
  }
}
