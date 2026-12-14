import crypto from "node:crypto";
import fs from "node:fs";
import mongoose from "mongoose";
import { ENV } from "../config/env.js";

export function createDefaultSettings(candidateName = "Candidate") {
  return {
    candidateName,
    defaultPosition: "Frontend Developer",
    defaultExperience: "3.6 Years",
    currentCompany: "CETPA Infotech (Govt. Client: DFCCIL)",
    defaultSubject: "Application for {{position}} | {{experience}} Experience",
    defaultBody: `Dear Hiring Team,\n\nI am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.\n\nCurrently, I am working with **{{currentCompany}}**, where I have contributed to enterprise-level web applications—building scalable UI components, role-based dashboards, REST API integrations, and centralized state management. One of my key accomplishments is the **digital transformation of the Leave Travel Concession (LTC) process**, replacing traditional paperwork with a production-ready web application serving **5,000+ users**.\n\n**Quick Profile Summary:**\n• **Position / Role:** {{position}}\n• **Total Experience:** {{experience}}\n• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS\n• **Backend & Integration:** Node.js, Express.js, MongoDB, REST API Integration\n• **Tools & AI:** Git, GitHub, Figma, Cursor, ChatGPT, Antigravity\n\nAs our client assignment is concluding due to organizational contractual changes, I am actively exploring full-time opportunities where I can leverage my technical expertise to build impactful frontend and full-stack applications.\n\nPlease find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.\n\n**Thanks & Regards**\nDeepak Gupta`,
    templatesByRole: {},
    cooldownDays: 30,
    followupDays: 7,
    dailyLimit: 50,
    resumeFileName: "",
    resumeBase64: "",
  };
}

/* -------------------- Mongoose Schemas -------------------- */

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true },
  name: String,
  picture: String,
  refreshToken: String,
  createdAt: String,
});

const settingsSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true, index: true },
  candidateName: String,
  defaultPosition: String,
  defaultExperience: String,
  currentCompany: String,
  defaultSubject: String,
  defaultBody: String,
  templatesByRole: { type: mongoose.Schema.Types.Mixed, default: {} },
  cooldownDays: Number,
  followupDays: Number,
  dailyLimit: Number,
  resumeFileName: String,
  resumeBase64: String,
});

const applicationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true, index: true },
  date: String,
  timestamp: String,
  email: String,
  company: String,
  position: String,
  subject: String,
  emailStatus: String,
  appStatus: String,
  followupDate: String,
  notes: String,
});

const recruiterSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  email: { type: String, required: true },
  company: String,
  firstApplied: String,
  lastApplied: String,
  totalApplications: Number,
  lastStatus: String,
});
recruiterSchema.index({ userId: 1, email: 1 }, { unique: true });

const UserModel = mongoose.models.User || mongoose.model("User", userSchema);
const SettingsModel =
  mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
const ApplicationModel =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
const RecruiterModel =
  mongoose.models.Recruiter || mongoose.model("Recruiter", recruiterSchema);

let mongoConnectPromise = null;

export async function ensureDbReady() {
  if (!ENV.MONGODB_URI) return;
  if (mongoose.connection.readyState === 1) return;
  if (!mongoConnectPromise) {
    mongoConnectPromise = mongoose
      .connect(ENV.MONGODB_URI, { bufferCommands: false })
      .catch((err) => {
        mongoConnectPromise = null;
        throw err;
      });
  }
  await mongoConnectPromise;
}

/* -------------------- Local JSON Fallback -------------------- */

function readLocalDb() {
  if (!fs.existsSync(ENV.DATA_DIR)) {
    fs.mkdirSync(ENV.DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ENV.DB_PATH)) {
    fs.writeFileSync(
      ENV.DB_PATH,
      JSON.stringify(
        { users: [], settingsByUser: {}, applications: [], recruiters: [] },
        null,
        2
      ),
      "utf8"
    );
  }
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

function writeLocalDb(db) {
  if (!fs.existsSync(ENV.DATA_DIR)) {
    fs.mkdirSync(ENV.DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(ENV.DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

function sanitizeSettings(raw, candidateName) {
  const merged = { ...createDefaultSettings(candidateName), ...(raw || {}) };
  return {
    candidateName: merged.candidateName,
    defaultPosition: merged.defaultPosition,
    defaultExperience: merged.defaultExperience,
    currentCompany: merged.currentCompany,
    defaultSubject: merged.defaultSubject,
    defaultBody: merged.defaultBody,
    templatesByRole:
      merged.templatesByRole && typeof merged.templatesByRole === "object"
        ? merged.templatesByRole
        : {},
    cooldownDays: merged.cooldownDays,
    followupDays: merged.followupDays,
    dailyLimit: merged.dailyLimit,
    resumeFileName: merged.resumeFileName || "",
    resumeFilePath: "",
  };
}

/* -------------------- Unified Repository API -------------------- */

export async function findUserById(userId) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    return UserModel.findOne({ id: userId }).lean();
  }
  return readLocalDb().users.find((u) => u.id === userId) || null;
}

export async function upsertGoogleUser({ email, name, picture, refreshToken }) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    let user = await UserModel.findOne({ email });
    if (user) {
      user.name = name || user.name;
      user.picture = picture || user.picture;
      if (refreshToken) user.refreshToken = refreshToken;
      await user.save();
      return user.toObject();
    }
    const created = await UserModel.create({
      id: crypto.randomUUID(),
      email,
      name: name || email.split("@")[0],
      picture: picture || "",
      refreshToken: refreshToken || "",
      createdAt: new Date().toISOString(),
    });
    await SettingsModel.create({
      userId: created.id,
      ...createDefaultSettings(created.name),
    });
    return created.toObject();
  }

  const db = readLocalDb();
  let user = db.users.find((u) => u.email === email);
  if (user) {
    user.name = name || user.name;
    user.picture = picture || user.picture;
    if (refreshToken) user.refreshToken = refreshToken;
  } else {
    user = {
      id: crypto.randomUUID(),
      email,
      name: name || email.split("@")[0],
      picture: picture || "",
      refreshToken: refreshToken || "",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    db.settingsByUser[user.id] = createDefaultSettings(user.name);
  }
  writeLocalDb(db);
  return user;
}

export async function getUserSettings(user) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const doc = await SettingsModel.findOne({ userId: user.id }).lean();
    return sanitizeSettings(doc, user.name);
  }
  const db = readLocalDb();
  return sanitizeSettings(db.settingsByUser[user.id], user.name);
}

export async function getUserResumeForMail(user) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const doc = await SettingsModel.findOne({ userId: user.id }).lean();
    return {
      resumeFileName: doc?.resumeFileName || "",
      resumeBase64: doc?.resumeBase64 || "",
    };
  }
  const db = readLocalDb();
  const s = db.settingsByUser[user.id] || {};
  let resumeBase64 = s.resumeBase64 || "";
  if (!resumeBase64 && s.resumeFilePath && fs.existsSync(s.resumeFilePath)) {
    resumeBase64 = fs.readFileSync(s.resumeFilePath).toString("base64");
  }
  return {
    resumeFileName: s.resumeFileName || "",
    resumeBase64,
  };
}

export async function saveUserSettings(user, updates) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const existing = await SettingsModel.findOne({ userId: user.id }).lean();
    const merged = {
      ...createDefaultSettings(user.name),
      ...(existing || {}),
      ...updates,
      userId: user.id,
    };
    await SettingsModel.findOneAndUpdate(
      { userId: user.id },
      { $set: merged },
      { upsert: true, new: true }
    );
    return sanitizeSettings(merged, user.name);
  }

  const db = readLocalDb();
  const merged = {
    ...createDefaultSettings(user.name),
    ...(db.settingsByUser[user.id] || {}),
    ...updates,
  };
  db.settingsByUser[user.id] = merged;
  writeLocalDb(db);
  return sanitizeSettings(merged, user.name);
}

export async function saveUserResume(user, { fileName, base64 }) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const existing = await SettingsModel.findOne({ userId: user.id }).lean();
    const merged = {
      ...createDefaultSettings(user.name),
      ...(existing || {}),
      userId: user.id,
      resumeFileName: fileName,
      resumeBase64: base64,
    };
    await SettingsModel.findOneAndUpdate(
      { userId: user.id },
      { $set: merged },
      { upsert: true }
    );
    return { resumeFileName: fileName };
  }

  const db = readLocalDb();
  const current = db.settingsByUser[user.id] || createDefaultSettings(user.name);
  db.settingsByUser[user.id] = {
    ...current,
    resumeFileName: fileName,
    resumeBase64: base64,
  };
  writeLocalDb(db);
  return { resumeFileName: fileName };
}

export async function getUserApplications(userId) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const docs = await ApplicationModel.find({ userId }).lean();
    return docs.reverse();
  }
  return readLocalDb()
    .applications.filter((a) => a.userId === userId)
    .reverse();
}

export async function createApplication(doc) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    await ApplicationModel.create(doc);
    return;
  }
  const db = readLocalDb();
  db.applications.push(doc);
  writeLocalDb(db);
}

export async function updateApplicationStatusById(userId, id, appStatus) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const updated = await ApplicationModel.findOneAndUpdate(
      { id, userId },
      { $set: { appStatus } },
      { new: true }
    ).lean();
    if (!updated) return null;
    await RecruiterModel.findOneAndUpdate(
      { userId, email: updated.email },
      { $set: { lastStatus: appStatus } }
    );
    return updated;
  }

  const db = readLocalDb();
  const appItem = db.applications.find(
    (a) => a.id === id && a.userId === userId
  );
  if (!appItem) return null;
  appItem.appStatus = appStatus;
  const rec = db.recruiters.find(
    (r) => r.userId === userId && r.email === appItem.email
  );
  if (rec) rec.lastStatus = appStatus;
  writeLocalDb(db);
  return appItem;
}

export async function getUserRecruiters(userId) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    const docs = await RecruiterModel.find({ userId }).lean();
    return docs.reverse();
  }
  return readLocalDb()
    .recruiters.filter((r) => r.userId === userId)
    .reverse();
}

export async function upsertRecruiter(userId, email, company, today) {
  await ensureDbReady();
  if (ENV.MONGODB_URI) {
    await RecruiterModel.findOneAndUpdate(
      { userId, email },
      {
        $set: { company, lastApplied: today, lastStatus: "Applied" },
        $setOnInsert: { firstApplied: today },
        $inc: { totalApplications: 1 },
      },
      { upsert: true }
    );
    return;
  }

  const db = readLocalDb();
  const existing = db.recruiters.find(
    (r) => r.userId === userId && r.email === email
  );
  if (existing) {
    existing.lastApplied = today;
    existing.totalApplications += 1;
    existing.lastStatus = "Applied";
  } else {
    db.recruiters.push({
      userId,
      email,
      company,
      firstApplied: today,
      lastApplied: today,
      totalApplications: 1,
      lastStatus: "Applied",
    });
  }
  writeLocalDb(db);
}
