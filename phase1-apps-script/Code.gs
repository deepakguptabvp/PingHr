/**
 * PingHR — Phase 1: Google Apps Script Backend
 * Automates bulk individual job applications via Gmail, logs history in Google Sheets,
 * prevents duplicate outreach, and attaches your resume from Google Drive.
 */

const SHEET_NAMES = {
  APPLICATIONS: "Applications",
  RECRUITERS: "Recruiters",
  DAILY_REPORT: "Daily Report",
  SETTINGS: "Settings",
  SCHEDULED: "Scheduled",
};

const DEFAULT_SETTINGS = [
  ["Candidate Name", "Deepak Gupta"],
  ["Experience", "3.6 Years"],
  ["Default Position", "Frontend Developer"],
  ["Default Subject", "Application for {{position}} | 3.6 Years Experience"],
  [
    "Default Body",
    "Dear Hiring Team,\n\nI am writing to express my interest in the **{{position}}** opportunity at your organization.\n\nCurrently, I am working with **CETPA Infotech (Govt. Client: DFCCIL)**, where I have contributed to enterprise-level web applications—building scalable UI components, role-based dashboards, REST API integrations, and centralized state management. One of my key accomplishments is the **digital transformation of the Leave Travel Concession (LTC) process**, replacing traditional paperwork with a production-ready web application serving **5,000+ users**.\n\n**Quick Profile Summary:**\n• **Position / Role:** Frontend / MERN Stack Developer\n• **Total Experience:** 3.6 Years\n• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS\n• **Backend & Integration:** Node.js, Express.js, MongoDB, REST API Integration\n• **Tools & AI:** Git, GitHub, Figma, Cursor, ChatGPT, Antigravity\n\nAs our client assignment is concluding due to organizational contractual changes, I am actively exploring full-time opportunities where I can leverage my technical expertise to build impactful frontend and full-stack applications.\n\nPlease find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.\n\n**Thanks & Regards**\nDeepak Gupta",
  ],
  ["Resume File ID", ""],
  ["Duplicate Cooldown Days", "30"],
  ["Follow-up Reminder Days", "7"],
  ["Daily Limit", "50"],
];

const GENERIC_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
  "rediffmail.com",
]);

/**
 * Adds a custom PingHR menu when the Google Sheet is opened.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("PingHR")
    .addItem("Initialize / Repair Sheets", "setupSheets")
    .addItem("Process Scheduled Queue Now", "processScheduledQueue")
    .addItem("Show Web App URL", "showWebAppUrl")
    .addToUi();
}

function showWebAppUrl() {
  const url = ScriptApp.getService().getUrl();
  const ui = SpreadsheetApp.getUi();
  if (url) {
    ui.alert("PingHR Web App URL", url, ui.ButtonSet.OK);
  } else {
    ui.alert(
      "Not Deployed Yet",
      "Deploy this script via Deploy -> New deployment -> Web app first.",
      ui.ButtonSet.OK,
    );
  }
}

/**
 * Creates all required tabs and headers if missing.
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheet_(
    ss,
    SHEET_NAMES.APPLICATIONS,
    [
      "Date",
      "Timestamp",
      "Recruiter Email",
      "Company",
      "Position",
      "Subject",
      "Email Status",
      "Application Status",
      "Follow-up Date",
      "Notes",
    ],
    "#4f46e5",
  );

  ensureSheet_(
    ss,
    SHEET_NAMES.RECRUITERS,
    [
      "Recruiter Email",
      "Company",
      "First Applied",
      "Last Applied",
      "Total Applications",
      "Last Status",
    ],
    "#7c3aed",
  );

  ensureSheet_(
    ss,
    SHEET_NAMES.DAILY_REPORT,
    [
      "Date",
      "Sent",
      "Failed",
      "Duplicate Skipped",
      "Invalid Skipped",
      "Total Processed",
    ],
    "#0f172a",
  );

  const settingsSheet = ensureSheet_(
    ss,
    SHEET_NAMES.SETTINGS,
    ["Setting Key", "Value"],
    "#334155",
  );

  if (settingsSheet.getLastRow() <= 1) {
    settingsSheet
      .getRange(2, 1, DEFAULT_SETTINGS.length, 2)
      .setValues(DEFAULT_SETTINGS);
    settingsSheet.autoResizeColumns(1, 2);
  }

  ensureSheet_(
    ss,
    SHEET_NAMES.SCHEDULED,
    [
      "Job ID",
      "Scheduled For",
      "ScheduledMs",
      "Recruiter Email",
      "Company",
      "Position",
      "Subject",
      "Body",
      "Status",
      "Notes",
    ],
    "#0284c7",
  );
}

function ensureSheet_(ss, name, headers, headerColor) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange
      .setBackground(headerColor)
      .setFontColor("#ffffff")
      .setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  }
  return sheet;
}

/**
 * Serves the PingHR Phase 1 HTML Web App.
 */
function doGet() {
  setupSheets();
  return HtmlService.createTemplateFromFile("Index")
    .evaluate()
    .setTitle("PingHR — Job Application Automation")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Loads settings, resume metadata, stats, and recent applications for the UI.
 */
function getInitialData() {
  setupSheets();
  const settings = getSettingsMap_();
  const resumeInfo = getResumeMetadata_(settings["Resume File ID"]);
  const stats = computeDashboardStats_(settings);
  const recentApplications = getRecentApplications_(25);
  const scheduledJobs = getScheduledJobs_();

  return {
    settings,
    resumeInfo,
    stats,
    recentApplications,
    scheduledJobs,
  };
}

/**
 * Saves updated settings from the Web App Settings tab.
 */
function saveSettings(newSettings) {
  setupSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
  const rows = sheet.getDataRange().getValues();

  const keyToRow = {};
  for (let i = 1; i < rows.length; i++) {
    keyToRow[String(rows[i][0]).trim()] = i + 1;
  }

  Object.keys(newSettings || {}).forEach((key) => {
    const val = newSettings[key] == null ? "" : String(newSettings[key]);
    if (keyToRow[key]) {
      sheet.getRange(keyToRow[key], 2).setValue(val);
    } else {
      sheet.appendRow([key, val]);
    }
  });

  return {
    ok: true,
    resumeInfo: getResumeMetadata_(newSettings["Resume File ID"]),
  };
}

/**
 * Core bulk email sender: validates, deduplicates, checks cooldown, sends via Gmail,
 * attaches Drive resume, and logs to Applications, Recruiters, and Daily Report.
 */
function sendApplications(payload) {
  setupSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_();

  const rawText = (payload && payload.rawEmails) || "";
  const position =
    (payload && payload.position && payload.position.trim()) ||
    settings["Default Position"] ||
    "Frontend Developer";
  const subjectTemplate =
    (payload && payload.subject && payload.subject.trim()) ||
    settings["Default Subject"];
  const bodyTemplate =
    (payload && payload.body && payload.body.trim()) ||
    settings["Default Body"];

  const candidateName = settings["Candidate Name"] || "Deepak Gupta";
  const parsedCooldown = parseInt(settings["Duplicate Cooldown Days"], 10);
  const cooldownDays = isNaN(parsedCooldown) ? 30 : Math.max(0, parsedCooldown);
  const followupDays = Math.max(
    1,
    parseInt(settings["Follow-up Reminder Days"], 10) || 7,
  );
  const dailyLimit = Math.max(1, parseInt(settings["Daily Limit"], 10) || 50);

  const resumeFileId = String(settings["Resume File ID"] || "").trim();
  let resumeBlob = null;
  if (resumeFileId) {
    try {
      resumeBlob = DriveApp.getFileById(resumeFileId).getBlob();
    } catch (err) {
      throw new Error(
        "Could not access Resume File ID in Google Drive. Please check Settings -> Resume File ID.",
      );
    }
  }

  const parsedTokens = parseEmailTokens_(rawText);
  if (parsedTokens.length === 0) {
    throw new Error("Please paste at least one recruiter email address.");
  }

  const rawSchedMs =
    payload && payload.scheduledTimestampMs
      ? Number(payload.scheduledTimestampMs)
      : 0;
  const isScheduled = rawSchedMs > 0;
  if (isScheduled && (isNaN(rawSchedMs) || rawSchedMs <= Date.now())) {
    throw new Error("Please select a future date & time for scheduling.");
  }

  const scheduledForStr = isScheduled
    ? Utilities.formatDate(
        new Date(rawSchedMs),
        Session.getScriptTimeZone(),
        "dd-MM-yyyy hh:mm a",
      )
    : "";

  const todayStr = formatDate_(new Date());
  const nowTimestamp = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "yyyy-MM-dd HH:mm:ss",
  );
  const followupDateStr = formatDate_(
    new Date(Date.now() + followupDays * 24 * 60 * 60 * 1000),
  );

  const sentTodayCount = countSentToday_(ss, todayStr);
  const recentEmailsMap = getRecentSentEmailsMap_(ss, cooldownDays);
  const seenInBatch = new Set();

  const summary = {
    totalEntered: parsedTokens.length,
    sent: 0,
    scheduled: 0,
    duplicateSkipped: 0,
    invalid: 0,
    failed: 0,
    scheduledFor: scheduledForStr,
    details: [],
  };

  const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
  const schedSheet = ss.getSheetByName(SHEET_NAMES.SCHEDULED);

  for (const token of parsedTokens) {
    const email = token.toLowerCase();

    if (!isValidEmail_(email)) {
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
        company: inferCompanyFromEmail_(email),
        status: "Duplicate",
        reason: "Repeated in pasted list",
      });
      continue;
    }
    seenInBatch.add(email);

    if (recentEmailsMap[email]) {
      summary.duplicateSkipped++;
      appSheet.appendRow([
        todayStr,
        nowTimestamp,
        email,
        inferCompanyFromEmail_(email),
        position,
        "-",
        "Duplicate",
        "Skipped",
        "",
        `Already emailed on ${recentEmailsMap[email]} (within ${cooldownDays} days)`,
      ]);
      summary.details.push({
        email,
        company: inferCompanyFromEmail_(email),
        status: "Duplicate",
        reason: `Contacted on ${recentEmailsMap[email]}`,
      });
      continue;
    }

    if (sentTodayCount + summary.sent >= dailyLimit) {
      summary.failed++;
      summary.details.push({
        email,
        company: inferCompanyFromEmail_(email),
        status: "Failed",
        reason: `Daily limit (${dailyLimit}) reached`,
      });
      continue;
    }

    const company = inferCompanyFromEmail_(email);
    const companyText = company === "Generic" ? "your organization" : company;

    const finalSubject = applyTemplate_(subjectTemplate, {
      position,
      companyName: companyText,
    });
    const finalBody = applyTemplate_(bodyTemplate, {
      position,
      companyName: companyText,
    });

    if (isScheduled) {
      const jobId = Utilities.getUuid().slice(0, 8);
      schedSheet.appendRow([
        jobId,
        scheduledForStr,
        rawSchedMs,
        email,
        company,
        position,
        finalSubject,
        finalBody,
        "Pending",
        "Waiting for scheduled time",
      ]);
      summary.scheduled++;
      summary.details.push({
        email,
        company,
        status: "Scheduled",
        reason: `Queued for ${scheduledForStr}`,
      });
      continue;
    }

    try {
      const mailOptions = {
        name: candidateName,
        htmlBody: formatHtmlBody_(finalBody),
      };
      if (resumeBlob) {
        mailOptions.attachments = [resumeBlob];
      }

      const plainFallback = finalBody.replace(/\*\*(.+?)\*\*/g, "$1");
      GmailApp.sendEmail(email, finalSubject, plainFallback, mailOptions);

      summary.sent++;
      appSheet.appendRow([
        todayStr,
        nowTimestamp,
        email,
        company,
        position,
        finalSubject,
        "Sent",
        "Applied",
        followupDateStr,
        resumeBlob ? "Resume attached" : "Sent without attachment",
      ]);

      upsertRecruiter_(ss, email, company, todayStr, "Applied");
      summary.details.push({
        email,
        company,
        status: "Sent",
        reason: "Delivered individually",
      });
    } catch (err) {
      summary.failed++;
      appSheet.appendRow([
        todayStr,
        nowTimestamp,
        email,
        company,
        position,
        finalSubject,
        "Failed",
        "Pending",
        "",
        err && err.message ? err.message : "Gmail send error",
      ]);
      summary.details.push({
        email,
        company,
        status: "Failed",
        reason: err && err.message ? err.message : "Send error",
      });
    }
  }

  if (isScheduled && summary.scheduled > 0) {
    ensureScheduledTrigger_();
  } else {
    updateDailyReport_(ss, todayStr, summary);
  }

  return {
    summary,
    stats: computeDashboardStats_(settings),
    recentApplications: getRecentApplications_(25),
    scheduledJobs: getScheduledJobs_(),
  };
}

/**
 * Updates Application Status for a specific row in the Applications sheet.
 */
function updateApplicationStatus(sheetRow, newStatus) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
  if (!appSheet || sheetRow < 2 || sheetRow > appSheet.getLastRow()) {
    throw new Error("Invalid application row.");
  }

  appSheet.getRange(sheetRow, 8).setValue(newStatus);
  const email = String(appSheet.getRange(sheetRow, 3).getValue())
    .trim()
    .toLowerCase();
  if (email) {
    updateRecruiterLastStatus_(ss, email, newStatus);
  }

  return {
    ok: true,
    stats: computeDashboardStats_(getSettingsMap_()),
  };
}

/* -------------------- Helper Functions -------------------- */

function getSettingsMap_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.SETTINGS);
  const rows = sheet.getDataRange().getValues();
  const map = {};
  for (let i = 1; i < rows.length; i++) {
    const k = String(rows[i][0] || "").trim();
    if (k) map[k] = rows[i][1];
  }
  return map;
}

function getResumeMetadata_(fileId) {
  const id = String(fileId || "").trim();
  if (!id) {
    return {
      configured: false,
      name: "Not configured (optional)",
      valid: false,
    };
  }
  try {
    const file = DriveApp.getFileById(id);
    return { configured: true, name: file.getName(), valid: true };
  } catch (e) {
    return {
      configured: true,
      name: "Invalid File ID or no access",
      valid: false,
    };
  }
}

function parseEmailTokens_(rawText) {
  const cleaned = String(rawText || "").replace(/mailto:/gi, "");
  const parts = cleaned
    .split(/[\s,;]+/)
    .map((s) => s.trim().replace(/^<|>$/g, ""))
    .filter(Boolean);
  return parts;
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function inferCompanyFromEmail_(email) {
  const domain = String(email.split("@")[1] || "").toLowerCase();
  if (!domain || GENERIC_DOMAINS.has(domain)) return "Generic";
  const mainPart = domain.split(".")[0] || domain;
  return mainPart.charAt(0).toUpperCase() + mainPart.slice(1);
}

function applyTemplate_(template, vars) {
  return String(template || "")
    .replace(/\{\{position\}\}/g, vars.position || "")
    .replace(/\{\{companyName\}\}/g, vars.companyName || "your organization");
}

function formatHtmlBody_(plainText) {
  const escaped = String(plainText || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const paragraphs = escaped
    .split(/\n{2,}/)
    .map(
      (p) => `<p style="margin: 0 0 12px 0;">${p.replace(/\n/g, "<br>")}</p>`,
    )
    .join("");

  return `<div style="font-family: Roboto, 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 1.65; color: #222222;">${paragraphs}</div>`;
}

function formatDate_(dateObj) {
  return Utilities.formatDate(
    dateObj,
    Session.getScriptTimeZone(),
    "yyyy-MM-dd",
  );
}

function countSentToday_(ss, todayStr) {
  const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
  const rows = appSheet.getDataRange().getValues();
  let count = 0;
  for (let i = 1; i < rows.length; i++) {
    const rowDate = normalizeCellDate_(rows[i][0]);
    if (rowDate === todayStr && rows[i][6] === "Sent") {
      count++;
    }
  }
  return count;
}

function getRecentSentEmailsMap_(ss, cooldownDays) {
  const map = {};
  if (cooldownDays <= 0) return map;

  const cutoffMs = Date.now() - cooldownDays * 24 * 60 * 60 * 1000;
  const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
  const rows = appSheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][6] !== "Sent") continue;
    const email = String(rows[i][2] || "")
      .trim()
      .toLowerCase();
    const dateStr = normalizeCellDate_(rows[i][0]);
    const rowTime = Date.parse(dateStr);
    if (email && !isNaN(rowTime) && rowTime >= cutoffMs) {
      map[email] = dateStr;
    }
  }
  return map;
}

function upsertRecruiter_(ss, email, company, todayStr, status) {
  const sheet = ss.getSheetByName(SHEET_NAMES.RECRUITERS);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === email) {
      const currentCount = parseInt(rows[i][4], 10) || 0;
      sheet.getRange(i + 1, 4).setValue(todayStr);
      sheet.getRange(i + 1, 5).setValue(currentCount + 1);
      sheet.getRange(i + 1, 6).setValue(status);
      return;
    }
  }
  sheet.appendRow([email, company, todayStr, todayStr, 1, status]);
}

function updateRecruiterLastStatus_(ss, email, newStatus) {
  const sheet = ss.getSheetByName(SHEET_NAMES.RECRUITERS);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === email) {
      sheet.getRange(i + 1, 6).setValue(newStatus);
      return;
    }
  }
}

function updateDailyReport_(ss, todayStr, summary) {
  const sheet = ss.getSheetByName(SHEET_NAMES.DAILY_REPORT);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (normalizeCellDate_(rows[i][0]) === todayStr) {
      const sent = (parseInt(rows[i][1], 10) || 0) + summary.sent;
      const failed = (parseInt(rows[i][2], 10) || 0) + summary.failed;
      const dup = (parseInt(rows[i][3], 10) || 0) + summary.duplicateSkipped;
      const inv = (parseInt(rows[i][4], 10) || 0) + summary.invalid;
      const total = sent + failed + dup + inv;
      sheet
        .getRange(i + 1, 2, 1, 5)
        .setValues([[sent, failed, dup, inv, total]]);
      return;
    }
  }
  const total =
    summary.sent + summary.failed + summary.duplicateSkipped + summary.invalid;
  sheet.appendRow([
    todayStr,
    summary.sent,
    summary.failed,
    summary.duplicateSkipped,
    summary.invalid,
    total,
  ]);
}

function computeDashboardStats_(settings) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
  const recSheet = ss.getSheetByName(SHEET_NAMES.RECRUITERS);

  const appRows = appSheet.getDataRange().getValues();
  const recRows = recSheet.getDataRange().getValues();

  const todayStr = formatDate_(new Date());
  const nowMs = Date.now();
  const weekAgoMs = nowMs - 7 * 24 * 60 * 60 * 1000;
  const monthPrefix = todayStr.slice(0, 7);

  let appliedToday = 0;
  let appliedWeek = 0;
  let appliedMonth = 0;
  let totalSent = 0;
  let totalFailed = 0;
  let interviews = 0;
  let pendingFollowups = 0;

  for (let i = 1; i < appRows.length; i++) {
    const dateStr = normalizeCellDate_(appRows[i][0]);
    const emailStatus = String(appRows[i][6] || "");
    const appStatus = String(appRows[i][7] || "");
    const followupStr = normalizeCellDate_(appRows[i][8]);

    if (emailStatus === "Sent") {
      totalSent++;
      if (dateStr === todayStr) appliedToday++;
      const ms = Date.parse(dateStr);
      if (!isNaN(ms) && ms >= weekAgoMs) appliedWeek++;
      if (dateStr.startsWith(monthPrefix)) appliedMonth++;

      if (appStatus === "Applied" && followupStr && followupStr <= todayStr) {
        pendingFollowups++;
      }
    } else if (emailStatus === "Failed") {
      totalFailed++;
    }

    if (appStatus === "Interview Scheduled") interviews++;
  }

  return {
    appliedToday,
    appliedWeek,
    appliedMonth,
    totalRecruiters: Math.max(0, recRows.length - 1),
    totalSent,
    totalFailed,
    interviews,
    pendingFollowups,
    dailyLimit: parseInt(settings["Daily Limit"], 10) || 50,
  };
}

function getRecentApplications_(limit) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
  const rows = appSheet.getDataRange().getValues();
  const items = [];

  for (let i = rows.length - 1; i >= 1 && items.length < limit; i--) {
    items.push({
      sheetRow: i + 1,
      date: normalizeCellDate_(rows[i][0]),
      email: String(rows[i][2] || ""),
      company: String(rows[i][3] || ""),
      position: String(rows[i][4] || ""),
      emailStatus: String(rows[i][6] || ""),
      appStatus: String(rows[i][7] || ""),
      followupDate: normalizeCellDate_(rows[i][8]),
    });
  }
  return items;
}

function normalizeCellDate_(val) {
  if (!val) return "";
  if (val instanceof Date) return formatDate_(val);
  return String(val).trim();
}

/* -------------------- Scheduled Queue & Trigger -------------------- */

/**
 * Runs via time-driven trigger (every 5 mins when queue is non-empty).
 * Sends any Pending scheduled applications whose scheduled time has arrived,
 * then removes the trigger automatically once no Pending jobs remain.
 */
function processScheduledQueue() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;

  try {
    setupSheets();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const schedSheet = ss.getSheetByName(SHEET_NAMES.SCHEDULED);
    const appSheet = ss.getSheetByName(SHEET_NAMES.APPLICATIONS);
    const rows = schedSheet.getDataRange().getValues();
    if (rows.length <= 1) {
      deleteScheduledTriggers_();
      return;
    }

    const settings = getSettingsMap_();
    const candidateName = settings["Candidate Name"] || "Deepak Gupta";
    const followupDays = Math.max(
      1,
      parseInt(settings["Follow-up Reminder Days"], 10) || 7,
    );
    const dailyLimit = Math.max(1, parseInt(settings["Daily Limit"], 10) || 50);
    const resumeFileId = String(settings["Resume File ID"] || "").trim();

    let resumeBlob = null;
    if (resumeFileId) {
      try {
        resumeBlob = DriveApp.getFileById(resumeFileId).getBlob();
      } catch (e) {
        resumeBlob = null;
      }
    }

    const nowMs = Date.now();
    const todayStr = formatDate_(new Date());
    const nowTimestamp = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "yyyy-MM-dd HH:mm:ss",
    );
    const followupDateStr = formatDate_(
      new Date(nowMs + followupDays * 24 * 60 * 60 * 1000),
    );

    let sentTodayCount = countSentToday_(ss, todayStr);
    let pendingRemaining = 0;
    const batchSummary = {
      sent: 0,
      failed: 0,
      duplicateSkipped: 0,
      invalid: 0,
    };

    for (let i = 1; i < rows.length; i++) {
      const status = String(rows[i][8] || "").trim();
      if (status !== "Pending") continue;

      const scheduledMs = Number(rows[i][2]) || 0;
      if (scheduledMs > nowMs) {
        pendingRemaining++;
        continue;
      }

      const email = String(rows[i][3] || "")
        .trim()
        .toLowerCase();
      const company = String(rows[i][4] || "").trim();
      const position = String(rows[i][5] || "").trim();
      const finalSubject = String(rows[i][6] || "");
      const finalBody = String(rows[i][7] || "");

      if (sentTodayCount >= dailyLimit) {
        schedSheet.getRange(i + 1, 9).setValue("Failed");
        schedSheet
          .getRange(i + 1, 10)
          .setValue(`Daily limit (${dailyLimit}) reached`);
        batchSummary.failed++;
        continue;
      }

      try {
        const mailOptions = {
          name: candidateName,
          htmlBody: formatHtmlBody_(finalBody),
        };
        if (resumeBlob) {
          mailOptions.attachments = [resumeBlob];
        }
        const plainFallback = finalBody.replace(/\*\*(.+?)\*\*/g, "$1");
        GmailApp.sendEmail(email, finalSubject, plainFallback, mailOptions);

        sentTodayCount++;
        batchSummary.sent++;
        schedSheet.getRange(i + 1, 9).setValue("Sent");
        schedSheet.getRange(i + 1, 10).setValue(`Sent at ${nowTimestamp}`);

        appSheet.appendRow([
          todayStr,
          nowTimestamp,
          email,
          company,
          position,
          finalSubject,
          "Sent",
          "Applied",
          followupDateStr,
          resumeBlob
            ? "Scheduled send (Resume attached)"
            : "Scheduled send (No attachment)",
        ]);
        upsertRecruiter_(ss, email, company, todayStr, "Applied");
      } catch (err) {
        batchSummary.failed++;
        const errMsg =
          err && err.message ? err.message : "Scheduled Gmail send error";
        schedSheet.getRange(i + 1, 9).setValue("Failed");
        schedSheet.getRange(i + 1, 10).setValue(errMsg);

        appSheet.appendRow([
          todayStr,
          nowTimestamp,
          email,
          company,
          position,
          finalSubject,
          "Failed",
          "Pending",
          "",
          errMsg,
        ]);
      }
    }

    if (batchSummary.sent > 0 || batchSummary.failed > 0) {
      updateDailyReport_(ss, todayStr, batchSummary);
    }

    if (pendingRemaining === 0) {
      deleteScheduledTriggers_();
    }
  } finally {
    lock.releaseLock();
  }
}

function cancelScheduledJob(jobId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const schedSheet = ss.getSheetByName(SHEET_NAMES.SCHEDULED);
  if (!schedSheet) throw new Error("Scheduled sheet not found.");

  const rows = schedSheet.getDataRange().getValues();
  let found = false;
  let pendingLeft = 0;

  for (let i = 1; i < rows.length; i++) {
    const rowId = String(rows[i][0] || "");
    const status = String(rows[i][8] || "");
    if (rowId === jobId && status === "Pending") {
      schedSheet.getRange(i + 1, 9).setValue("Cancelled");
      schedSheet.getRange(i + 1, 10).setValue("Cancelled from Web App");
      found = true;
    } else if (status === "Pending") {
      pendingLeft++;
    }
  }

  if (!found) {
    throw new Error("Pending scheduled job not found.");
  }
  if (pendingLeft === 0) {
    deleteScheduledTriggers_();
  }

  return {
    ok: true,
    scheduledJobs: getScheduledJobs_(),
  };
}

function getScheduledJobs_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const schedSheet = ss.getSheetByName(SHEET_NAMES.SCHEDULED);
  if (!schedSheet) return [];

  const rows = schedSheet.getDataRange().getValues();
  const items = [];
  for (let i = rows.length - 1; i >= 1 && items.length < 30; i--) {
    const status = String(rows[i][8] || "");
    if (status === "Pending" || status === "Sent" || status === "Failed") {
      const schedMs = Number(rows[i][2]);
      const formattedSched = !isNaN(schedMs) && schedMs > 0
        ? Utilities.formatDate(
            new Date(schedMs),
            Session.getScriptTimeZone(),
            "dd-MM-yyyy hh:mm a",
          )
        : rows[i][1] instanceof Date
        ? Utilities.formatDate(
            rows[i][1],
            Session.getScriptTimeZone(),
            "dd-MM-yyyy hh:mm a",
          )
        : String(rows[i][1] || "");

      items.push({
        jobId: String(rows[i][0] || ""),
        scheduledFor: formattedSched,
        email: String(rows[i][3] || ""),
        company: String(rows[i][4] || ""),
        position: String(rows[i][5] || ""),
        status,
        notes: String(rows[i][9] || ""),
      });
    }
  }
  return items;
}

function ensureScheduledTrigger_() {
  const triggers = ScriptApp.getProjectTriggers();
  const alreadyExists = triggers.some(
    (t) => t.getHandlerFunction() === "processScheduledQueue",
  );
  if (!alreadyExists) {
    ScriptApp.newTrigger("processScheduledQueue")
      .timeBased()
      .everyMinutes(5)
      .create();
  }
}

function deleteScheduledTriggers_() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach((t) => {
    if (t.getHandlerFunction() === "processScheduledQueue") {
      ScriptApp.deleteTrigger(t);
    }
  });
}
