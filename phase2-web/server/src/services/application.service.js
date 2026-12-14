import crypto from "node:crypto";
import {
  createApplication,
  getUserApplications,
  getUserRecruiters,
  getUserResumeForMail,
  getUserSettings,
  updateApplicationStatusById,
  upsertRecruiter,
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

export async function processBatchSend(
  user,
  { rawEmails, position, experience, currentCompany, subject, body }
) {
  const tokens = parseEmailTokens(rawEmails);
  if (tokens.length === 0) {
    const err = new Error("Please enter at least one recruiter email address.");
    err.statusCode = 400;
    throw err;
  }

  const [settings, userApps, resumeData] = await Promise.all([
    getUserSettings(user),
    getUserApplications(user.id),
    getUserResumeForMail(user),
  ]);

  const finalPosition =
    String(position || "").trim() || settings.defaultPosition;
  const finalExperience =
    String(experience || "").trim() || settings.defaultExperience;
  const finalCurrentCompany =
    String(currentCompany || "").trim() || settings.currentCompany || "";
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
      await createApplication({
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
      experience: finalExperience,
      currentCompany: finalCurrentCompany,
      candidateName: settings.candidateName || user.name || "",
    });
    const finalBody = applyTemplate(bodyTpl, {
      position: finalPosition,
      companyName: companyText,
      experience: finalExperience,
      currentCompany: finalCurrentCompany,
      candidateName: settings.candidateName || user.name || "",
    });

    try {
      const result = await sendMail({
        user,
        to: email,
        subject: finalSubject,
        body: finalBody,
        senderName: settings.candidateName,
        resumeBase64: resumeData.resumeBase64,
        resumeFileName: resumeData.resumeFileName,
      });

      summary.sent++;
      await createApplication({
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
            : resumeData.resumeFileName
              ? `Attached ${resumeData.resumeFileName}`
              : "Sent without attachment",
      });

      await upsertRecruiter(user.id, email, company, today);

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
      await createApplication({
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

  const [stats, applications, recruiters] = await Promise.all([
    computeStats(user),
    getUserApplications(user.id),
    getUserRecruiters(user.id),
  ]);

  return { summary, stats, applications, recruiters };
}

export async function updateApplicationStatus(user, id, appStatus) {
  const cleanStatus = String(appStatus || "").trim();
  if (!cleanStatus) {
    const err = new Error("Status is required.");
    err.statusCode = 400;
    throw err;
  }

  const updated = await updateApplicationStatusById(user.id, id, cleanStatus);
  if (!updated) {
    const err = new Error("Application not found.");
    err.statusCode = 404;
    throw err;
  }

  const stats = await computeStats(user);
  return { ok: true, stats };
}
