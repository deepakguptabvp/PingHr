import fs from "node:fs";
import { ENV } from "../config/env.js";

export function createDefaultSettings(candidateName = "Candidate") {
  return {
    candidateName,
    defaultPosition: "Software Developer",
    defaultSubject: "Application for {{position}} | " + candidateName,
    defaultBody: `Dear Hiring Team,\n\nI am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.\n\n**Quick Profile Summary:**\n• **Position / Role:** {{position}}\n• **Experience:** Add your experience\n• **Core Skills:** Add your primary tech stack\n\nPlease find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.\n\n**Thanks & Regards**\n${candidateName}`,
    cooldownDays: 30,
    followupDays: 7,
    dailyLimit: 50,
    resumeFileName: "",
    resumeFilePath: "",
  };
}

const EMPTY_DB = {
  users: [],
  settingsByUser: {},
  applications: [],
  recruiters: [],
};

function ensureDb() {
  if (!fs.existsSync(ENV.DATA_DIR)) {
    fs.mkdirSync(ENV.DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ENV.DB_PATH)) {
    fs.writeFileSync(ENV.DB_PATH, JSON.stringify(EMPTY_DB, null, 2), "utf8");
  }
}

export function readDb() {
  ensureDb();
  const parsed = JSON.parse(fs.readFileSync(ENV.DB_PATH, "utf8"));
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    settingsByUser:
      parsed.settingsByUser && typeof parsed.settingsByUser === "object"
        ? parsed.settingsByUser
        : {},
    applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    recruiters: Array.isArray(parsed.recruiters) ? parsed.recruiters : [],
  };
}

export function writeDb(db) {
  ensureDb();
  fs.writeFileSync(ENV.DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export function getUserSettings(db, user) {
  const existing = db.settingsByUser[user.id];
  return {
    ...createDefaultSettings(user.name || "Candidate"),
    ...(existing || {}),
  };
}
