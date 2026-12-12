import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { resumeUpload } from "../middleware/upload.middleware.js";
import {
  getUserSettings,
  readDb,
  writeDb,
} from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.use(requireAuth);

router.put("/", (req, res) => {
  const db = readDb();
  const user = req.user;
  const current = getUserSettings(db, user);
  const body = req.body || {};

  const parsedCooldown = Number.parseInt(body.cooldownDays, 10);
  const parsedFollowup = Number.parseInt(body.followupDays, 10);
  const parsedDailyLimit = Number.parseInt(body.dailyLimit, 10);

  const updated = {
    ...current,
    candidateName: String(body.candidateName ?? current.candidateName),
    defaultPosition: String(body.defaultPosition ?? current.defaultPosition),
    defaultSubject: String(body.defaultSubject ?? current.defaultSubject),
    defaultBody: String(body.defaultBody ?? current.defaultBody),
    cooldownDays: Number.isNaN(parsedCooldown)
      ? current.cooldownDays
      : Math.max(0, parsedCooldown),
    followupDays: Number.isNaN(parsedFollowup)
      ? current.followupDays
      : Math.max(1, parsedFollowup),
    dailyLimit: Number.isNaN(parsedDailyLimit)
      ? current.dailyLimit
      : Math.max(1, parsedDailyLimit),
  };

  db.settingsByUser[user.id] = updated;
  writeDb(db);
  res.json({ ok: true, settings: updated, stats: computeStats(db, user) });
});

router.post("/resume", resumeUpload.single("resume"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Please select a PDF file." });
  }
  const db = readDb();
  const user = req.user;
  const current = getUserSettings(db, user);
  db.settingsByUser[user.id] = {
    ...current,
    resumeFileName: req.file.originalname,
    resumeFilePath: req.file.path,
  };
  writeDb(db);
  res.json({ ok: true, resumeFileName: req.file.originalname });
});

export default router;
