import { Router } from "express";
import { resumeUpload } from "../middleware/upload.middleware.js";
import { readDb, writeDb } from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.put("/", (req, res) => {
  const db = readDb();
  const body = req.body || {};
  const parsedCooldown = Number.parseInt(body.cooldownDays, 10);
  const parsedFollowup = Number.parseInt(body.followupDays, 10);
  const parsedDailyLimit = Number.parseInt(body.dailyLimit, 10);

  db.settings = {
    ...db.settings,
    candidateName: String(body.candidateName ?? db.settings.candidateName),
    defaultPosition: String(body.defaultPosition ?? db.settings.defaultPosition),
    defaultSubject: String(body.defaultSubject ?? db.settings.defaultSubject),
    defaultBody: String(body.defaultBody ?? db.settings.defaultBody),
    cooldownDays: Number.isNaN(parsedCooldown)
      ? db.settings.cooldownDays
      : Math.max(0, parsedCooldown),
    followupDays: Number.isNaN(parsedFollowup)
      ? db.settings.followupDays
      : Math.max(1, parsedFollowup),
    dailyLimit: Number.isNaN(parsedDailyLimit)
      ? db.settings.dailyLimit
      : Math.max(1, parsedDailyLimit),
  };

  writeDb(db);
  res.json({ ok: true, settings: db.settings, stats: computeStats(db) });
});

router.post("/resume", resumeUpload.single("resume"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Please select a PDF file." });
  }
  const db = readDb();
  db.settings.resumeFileName = req.file.originalname;
  db.settings.resumeFilePath = req.file.path;
  writeDb(db);
  res.json({ ok: true, resumeFileName: db.settings.resumeFileName });
});

export default router;
