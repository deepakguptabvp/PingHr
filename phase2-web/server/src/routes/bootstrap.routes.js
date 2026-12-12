import { Router } from "express";
import { ENV, isGoogleAuthConfigured } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  getUserApplications,
  getUserRecruiters,
  getUserSettings,
} from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    googleAuthConfigured: isGoogleAuthConfigured(),
    mongoConfigured: Boolean(ENV.MONGODB_URI),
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
