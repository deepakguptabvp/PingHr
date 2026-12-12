import { Router } from "express";
import { ENV, isGoogleAuthConfigured } from "../config/env.js";
import {
  findUserById,
  getGoogleAuthUrl,
  handleGoogleCallback,
  signSessionToken,
  verifySessionToken,
} from "../services/auth.service.js";

const router = Router();

router.get("/google", (_req, res) => {
  if (!isGoogleAuthConfigured()) {
    return res.status(500).json({
      error:
        "Google OAuth is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment variables.",
    });
  }
  res.redirect(getGoogleAuthUrl());
});

router.get("/google/callback", async (req, res) => {
  try {
    const code = String(req.query.code || "");
    if (!code) {
      return res.redirect(`${ENV.CLIENT_URL}?authError=missing_code`);
    }

    const user = await handleGoogleCallback(code);
    const token = signSessionToken(user);

    res.cookie(ENV.SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ENV.SESSION_MAX_AGE_MS,
    });

    res.redirect(ENV.CLIENT_URL);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    const reason = encodeURIComponent(err?.message || "oauth_failed");
    res.redirect(`${ENV.CLIENT_URL}?authError=${reason}`);
  }
});

router.get("/me", async (req, res) => {
  const configured = isGoogleAuthConfigured();
  const token = req.cookies?.[ENV.SESSION_COOKIE_NAME];
  if (!token) {
    return res.json({
      authenticated: false,
      googleAuthConfigured: configured,
      user: null,
    });
  }

  try {
    const payload = verifySessionToken(token);
    const user = await findUserById(payload.sub);
    if (!user) {
      return res.json({
        authenticated: false,
        googleAuthConfigured: configured,
        user: null,
      });
    }
    return res.json({
      authenticated: true,
      googleAuthConfigured: configured,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        picture: user.picture,
      },
    });
  } catch {
    return res.json({
      authenticated: false,
      googleAuthConfigured: configured,
      user: null,
    });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(ENV.SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ ok: true });
});

export default router;
