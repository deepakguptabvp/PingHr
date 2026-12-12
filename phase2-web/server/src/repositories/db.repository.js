import fs from "node:fs";
import { ENV } from "../config/env.js";

const DEFAULT_DB = {
  settings: {
    candidateName: "Deepak Gupta",
    defaultPosition: "Frontend Developer",
    defaultSubject:
      "Application for {{position}} | Deepak Gupta | 3.6 Years Experience",
    defaultBody:
      "Dear Hiring Team,\n\nI am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.\n\nCurrently, I am working with **CETPA Infotech (Govt. Client: DFCCIL)**, where I have contributed to enterprise-level web applications—building scalable UI components, role-based dashboards, REST API integrations, and centralized state management. One of my key accomplishments is the **digital transformation of the Leave Travel Concession (LTC) process**, replacing traditional paperwork with a production-ready web application serving **5,000+ users**.\n\n**Quick Profile Summary:**\n• **Position / Role:** Frontend / MERN Stack Developer\n• **Total Experience:** 3.6 Years\n• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS\n• **Backend & Integration:** Node.js, Express.js, MongoDB, REST API Integration\n• **Tools & AI:** Git, GitHub, Figma, Cursor, ChatGPT, Antigravity\n\nAs our client assignment is concluding due to organizational contractual changes, I am actively exploring full-time opportunities where I can leverage my technical expertise to build impactful frontend and full-stack applications.\n\nPlease find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.\n\n**Thanks & Regards**\nDeepak Gupta",
    cooldownDays: 30,
    followupDays: 7,
    dailyLimit: 50,
    resumeFileName: "",
    resumeFilePath: "",
  },
  applications: [],
  recruiters: [],
};

function ensureDb() {
  if (!fs.existsSync(ENV.DATA_DIR)) {
    fs.mkdirSync(ENV.DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ENV.DB_PATH)) {
    fs.writeFileSync(ENV.DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
  }
}

export function readDb() {
  ensureDb();
  const parsed = JSON.parse(fs.readFileSync(ENV.DB_PATH, "utf8"));
  return {
    settings: { ...DEFAULT_DB.settings, ...(parsed.settings || {}) },
    applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    recruiters: Array.isArray(parsed.recruiters) ? parsed.recruiters : [],
  };
}

export function writeDb(db) {
  ensureDb();
  fs.writeFileSync(ENV.DB_PATH, JSON.stringify(db, null, 2), "utf8");
}
