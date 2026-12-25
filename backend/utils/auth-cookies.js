import { COOKIE_SAME_SITE, COOKIE_SECURE } from "../config/auth.js";

export const ACCESS_COOKIE = "hireflow_access";
export const REFRESH_COOKIE = "hireflow_refresh";

const sharedOptions = {
  httpOnly: true,
  secure: COOKIE_SECURE,
  sameSite: COOKIE_SAME_SITE
};

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(ACCESS_COOKIE, accessToken, {
    ...sharedOptions,
    path: "/",
    maxAge: 15 * 60 * 1000
  });
  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...sharedOptions,
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, { ...sharedOptions, path: "/" });
  res.clearCookie(REFRESH_COOKIE, { ...sharedOptions, path: "/api/auth" });
}
