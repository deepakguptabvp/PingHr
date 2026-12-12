import crypto from "node:crypto";
import fs from "node:fs";
import {
  getUserSettings,
  readDb,
  writeDb,
} from "../repositories/db.repository.js";
import {
  applyTemplate,
  inferCompanyFromEmail,
  isValidEmail,
  parseEmailTokens,
  todayIsoDate,
} from "../utils/email.js";
import { computeStats } from "./analytics.service.js";
import { sendMail } from "./mailer.service.js";

function buildRecentEmailMap(applications, cooldownDays) {
  const recentMap = {};
  if (cooldownDays <= 0) return recentMap;
  const cutoffMs = Date.now() - cooldownDays * 86_400_000;
  for (const appItem of applications) {
    if (appItem.emailStatus !== "Sent") continue;
    const ms = Date.parse(appItem.date);
    if (!Number.isNaN(ms) && ms >= cutoffMs) {
      recentMap[appItem.email.toLowerCase()] = appItem.date;
    }
  }
  return recentMap;
}

function upsertRecruiter(recruiters, userId, email, company, today) {
  const existing = recruiters.find(
    (r) => r.userId === userId && r.email === email
  );
  if (existing) {
    existing.lastApplied = today;
    existing.totalApplications += 1;
    existing.lastStatus = "Applied";
  } else {
    recruiters.push({
      userId,
      email,
      company,
      firstApplied: today,
      lastApplied: today,
      totalApplications: 1,
      lastStatus: "Applied",
    });
  }
}

export async function processBatchSend(user, { rawEmails, position, subject, body }) {
  const tokens = parseEmailTokens(rawEmails);
  if (tokens.length === 0) {
    const err = new Error("Please enter at least one recruiter email address.");
    err.statusCode = 400;
    throw err;
  }

  const db = readDb();
  const settings = getUserSettings(db, user);
  const userApps = db.applications.filter((a) => a.userId === user.id);

  const finalPosition =
    String(position || "").trim() || settings.defaultPosition;
  const subjectTpl = String(subject || "").trim() || settings.defaultSubject;
  const bodyTpl = String(body || "").trim() || settings.defaultBody;

  const cooldownDays = Math.max(0, Number(settings.cooldownDays) || 0);
  const followupDays = Math.max(1, Number(settings.followupDays) || 7);
  const dailyLimit = Math.max(1, Number(settings.dailyLimit) || 50);

  const today = todayIsoDate();
  const followupDate = new Date(Date.now() + followupDays * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const sentTodayCount = userApps.filter(
    (a) => a.date === today && a.emailStatus === "Sent"
  ).length;
  const recentMap = buildRecentEmailMap(userApps, cooldownDays);
  const seenInBatch = new Set();

  const summary = {
    totalEntered: tokens.length,
    sent: 0,
    duplicateSkipped: 0,
    invalid: 0,
    failed: 0,
    details: [],
  };

  for (const token of tokens) {
    const email = token.toLowerCase();

    if (!isValidEmail(email)) {
      summary.invalid++;
      summary.details.push({
        email: token,
        company: "-",
        status: "Invalid",
        reason: "Invalid email format",
      });
      continue;
    }

    if (seenInBatch.has(email)) {
      summary.duplicateSkipped++;
      summary.details.push({
        email,
        company: inferCompanyFromEmail(email),
        status: "Duplicate",
        reason: "Repeated in pasted list",
      });
      continue;
    }
    seenInBatch.add(email);

    if (recentMap[email]) {
      summary.duplicateSkipped++;
      db.applications.push({
        id: crypto.randomUUID(),
        userId: user.id,
        date: today,
        timestamp: new Date().toISOString(),
        email,
        company: inferCompanyFromEmail(email),
        position: finalPosition,
        subject: "-",
        emailStatus: "Duplicate",
        appStatus: "Skipped",
        followupDate: "",
        notes: `Already emailed on ${recentMap[email]} (within ${cooldownDays} days)`,
      });
      summary.details.push({
        email,
        company: inferCompanyFromEmail(email),
        status: "Duplicate",
        reason: `Contacted on ${recentMap[email]}`,
      });
      continue;
    }

    if (sentTodayCount + summary.sent >= dailyLimit) {
      summary.failed++;
      summary.details.push({
        email,
        company: inferCompanyFromEmail(email),
        status: "Failed",
        reason: `Daily limit (${dailyLimit}) reached`,
      });
      continue;
    }

    const company = inferCompanyFromEmail(email);
    const companyText = company === "Generic" ? "your organization" : company;
    const finalSubject = applyTemplate(subjectTpl, {
      position: finalPosition,
      companyName: companyText,
    });
    const finalBody = applyTemplate(bodyTpl, {
      position: finalPosition,
      companyName: companyText,
    });

    try {
      const resumePath =
        settings.resumeFilePath && fs.existsSync(settings.resumeFilePath)
          ? settings.resumeFilePath
          : "";

      const result = await sendMail({
        user,
        to: email,
        subject: finalSubject,
        body: finalBody,
        senderName: settings.candidateName,
        resumeFilePath: resumePath,
        resumeFileName: settings.resumeFileName,
      });

      summary.sent++;
      db.applications.push({
        id: crypto.randomUUID(),
        userId: user.id,
        date: today,
        timestamp: new Date().toISOString(),
        email,
        company,
        position: finalPosition,
        subject: finalSubject,
        emailStatus: "Sent",
        appStatus: "Applied",
        followupDate,
        notes:
          result.mode === "dry-run"
            ? "Simulated (Gmail OAuth not connected)"
            : settings.resumeFileName
              ? `Attached ${settings.resumeFileName}`
              : "Sent without attachment",
      });

      upsertRecruiter(db.recruiters, user.id, email, company, today);

      summary.details.push({
        email,
        company,
        status: "Sent",
        reason:
          result.mode === "dry-run"
            ? "Logged in Dry-Run mode"
            : "Delivered from your Gmail",
      });
    } catch (err) {
      summary.failed++;
      db.applications.push({
        id: crypto.randomUUID(),
        userId: user.id,
        date: today,
        timestamp: new Date().toISOString(),
        email,
        company,
        position: finalPosition,
        subject: finalSubject,
        emailStatus: "Failed",
        appStatus: "Pending",
        followupDate: "",
        notes: err?.message || "Gmail send error",
      });
      summary.details.push({
        email,
        company,
        status: "Failed",
        reason: err?.message || "Gmail send error",
      });
    }
  }

  writeDb(db);
  return {
    summary,
    stats: computeStats(db, user),
    applications: db.applications
      .filter((a) => a.userId === user.id)
      .reverse(),
    recruiters: db.recruiters
      .filter((r) => r.userId === user.id)
      .reverse(),
  };
}

export function updateApplicationStatus(user, id, appStatus) {
  const cleanStatus = String(appStatus || "").trim();
  if (!cleanStatus) {
    const err = new Error("Status is required.");
    err.statusCode = 400;
    throw err;
  }

  const db = readDb();
  const appItem = db.applications.find(
    (a) => a.id === id && a.userId === user.id
  );
  if (!appItem) {
    const err = new Error("Application not found.");
    err.statusCode = 404;
    throw err;
  }

  appItem.appStatus = cleanStatus;
  const rec = db.recruiters.find(
    (r) => r.userId === user.id && r.email === appItem.email
  );
  if (rec) rec.lastStatus = cleanStatus;

  writeDb(db);
  return { ok: true, stats: computeStats(db, user) };
}
