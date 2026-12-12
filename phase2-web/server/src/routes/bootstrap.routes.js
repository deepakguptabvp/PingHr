import { Router } from "express";
import { isSmtpConfigured } from "../config/env.js";
import { readDb } from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, smtpConfigured: isSmtpConfigured() });
});

router.get("/bootstrap", (_req, res) => {
  const db = readDb();
  res.json({
    settings: db.settings,
    stats: computeStats(db),
    applications: db.applications.slice().reverse(),
    recruiters: db.recruiters.slice().reverse(),
  });
});

export default router;
