import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import { resumeUpload } from "../middleware/upload.middleware.js";
import {
  getUserSettings,
  saveUserResume,
  saveUserSettings,
} from "../repositories/db.repository.js";
import { computeStats } from "../services/analytics.service.js";

const router = Router();

router.use(requireAuth);

router.put("/", async (req, res, next) => {
  try {
    const user = req.user;
    const current = await getUserSettings(user);
    const body = req.body || {};

    const parsedCooldown = Number.parseInt(body.cooldownDays, 10);
    const parsedFollowup = Number.parseInt(body.followupDays, 10);
    const parsedDailyLimit = Number.parseInt(body.dailyLimit, 10);

    const nextPosition = String(body.defaultPosition ?? current.defaultPosition);
    const nextSubject = String(body.defaultSubject ?? current.defaultSubject);
    const nextBody = String(body.defaultBody ?? current.defaultBody);
    const nextTemplatesByRole = {
      ...(current.templatesByRole || {}),
      ...(body.templatesByRole && typeof body.templatesByRole === "object"
        ? body.templatesByRole
        : {}),
      [nextPosition]: { subject: nextSubject, body: nextBody },
    };

    const updated = await saveUserSettings(user, {
      candidateName: String(body.candidateName ?? current.candidateName),
      defaultPosition: nextPosition,
      defaultExperience: String(
        body.defaultExperience ?? current.defaultExperience
      ),
      currentCompany: String(body.currentCompany ?? current.currentCompany),
      defaultSubject: nextSubject,
      defaultBody: nextBody,
      templatesByRole: nextTemplatesByRole,
      cooldownDays: Number.isNaN(parsedCooldown)
        ? current.cooldownDays
        : Math.max(0, parsedCooldown),
      followupDays: Number.isNaN(parsedFollowup)
        ? current.followupDays
        : Math.max(1, parsedFollowup),
      dailyLimit: Number.isNaN(parsedDailyLimit)
        ? current.dailyLimit
        : Math.max(1, parsedDailyLimit),
    });

    const stats = await computeStats(user);
    res.json({ ok: true, settings: updated, stats });
  } catch (err) {
    next(err);
  }
});

router.post("/resume", resumeUpload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please select a PDF file." });
    }
    const result = await saveUserResume(req.user, {
      fileName: req.file.originalname,
      base64: req.file.buffer.toString("base64"),
    });
    res.json({ ok: true, resumeFileName: result.resumeFileName });
  } catch (err) {
    next(err);
  }
});

export default router;
