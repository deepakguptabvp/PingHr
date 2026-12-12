import { Router } from "express";
import { ENV, isGoogleAuthConfigured } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  ensureDbReady,
  getUserApplications,
  getUserRecruiters,
  getUserSettings,
} from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.get("/health", async (_req, res) => {
  let mongoConnected = false;
  let mongoError = null;
  if (ENV.MONGODB_URI) {
    try {
      await ensureDbReady();
      mongoConnected = true;
    } catch (err) {
      mongoError = err?.message || "MongoDB connection failed";
    }
  }
  res.json({
    ok: true,
    googleAuthConfigured: isGoogleAuthConfigured(),
    mongoConfigured: Boolean(ENV.MONGODB_URI),
    mongoConnected,
    mongoError,
  });
});

router.get("/bootstrap", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    const [settings, stats, applications, recruiters] = await Promise.all([
      getUserSettings(user),
      computeStats(user),
      getUserApplications(user.id),
      getUserRecruiters(user.id),
    ]);
    res.json({ settings, stats, applications, recruiters });
  } catch (err) {
    next(err);
  }
});

export default router;
