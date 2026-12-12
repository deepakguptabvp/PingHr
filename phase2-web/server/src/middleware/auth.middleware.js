import { ENV } from "../config/env.js";
import { findUserById, verifySessionToken } from "../services/auth.service.js";

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[ENV.SESSION_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  try {
    const payload = verifySessionToken(token);
    const user = await findUserById(payload.sub);
    if (!user) {
      return res
        .status(401)
        .json({ error: "Session expired. Please login again." });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}
