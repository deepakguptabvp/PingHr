import { Router } from "express";
import { isGoogleAuthConfigured } from "../config/env.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { getUserSettings, readDb } from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, googleAuthConfigured: isGoogleAuthConfigured() });
});

router.get("/bootstrap", requireAuth, (req, res) => {
  const db = readDb();
  const user = req.user;
  res.json({
    settings: getUserSettings(db, user),
    stats: computeStats(db, user),
    applications: db.applications
      .filter((a) => a.userId === user.id)
      .reverse(),
    recruiters: db.recruiters
      .filter((r) => r.userId === user.id)
      .reverse(),
  });
});

export default router;
