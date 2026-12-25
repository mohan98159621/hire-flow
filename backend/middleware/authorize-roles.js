export function authorizeRoles(...allowedRoles) {
  if (allowedRoles.length === 0) {
    throw new Error("authorizeRoles requires at least one role");
  }

  return (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!allowedRoles.includes(req.auth.role)) {
      return res.status(403).json({ message: "You are not allowed to perform this action" });
    }

    return next();
  };
}
