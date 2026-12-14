import type { DashboardStats, Settings } from "../types";

export const GUEST_DEFAULT_SETTINGS: Settings = {
  candidateName: "Deepak Gupta",
  defaultPosition: "Frontend Developer",
  defaultExperience: "3.6 Years",
  currentCompany: "CETPA Infotech (Govt. Client: DFCCIL)",
  defaultSubject: "Application for {{position}} | {{experience}} Experience",
  defaultBody: `Dear Hiring Team,

I am writing to express my interest in the **{{position}}** opportunity at **{{companyName}}**.

Currently, I am working with **{{currentCompany}}**, where I have contributed to enterprise-level web applications—building scalable UI components, role-based dashboards, REST API integrations, and centralized state management. One of my key accomplishments is the **digital transformation of the Leave Travel Concession (LTC) process**, replacing traditional paperwork with a production-ready web application serving **5,000+ users**.

**Quick Profile Summary:**
• **Position / Role:** {{position}}
• **Total Experience:** {{experience}}
• **Frontend:** React.js, Next.js, TypeScript, JavaScript, Redux Toolkit, Tailwind CSS
• **Backend & Integration:** Node.js, Express.js, MongoDB, REST API Integration
• **Tools & AI:** Git, GitHub, Figma, Cursor, ChatGPT, Antigravity

As our client assignment is concluding due to organizational contractual changes, I am actively exploring full-time opportunities where I can leverage my technical expertise to build impactful frontend and full-stack applications.

Please find my resume attached for your consideration. I would welcome the opportunity to discuss how my skills align with your team.

**Thanks & Regards**
Deepak Gupta`,
  cooldownDays: 30,
  followupDays: 7,
  dailyLimit: 50,
  resumeFileName: "",
  resumeFilePath: "",
};

function buildEmpty30DaysChart() {
  const nowMs = Date.now();
  const chart: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    chart.push({
      date: new Date(nowMs - i * 86_400_000).toISOString().slice(0, 10),
      count: 0,
    });
  }
  return chart;
}

export const GUEST_DEFAULT_STATS: DashboardStats = {
  appliedToday: 0,
  appliedWeek: 0,
  appliedMonth: 0,
  totalRecruiters: 0,
  totalSent: 0,
  totalFailed: 0,
  interviews: 0,
  pendingFollowups: 0,
  dailyLimit: 50,
  gmailConnected: false,
  statusBreakdown: {},
  dailyChart: buildEmpty30DaysChart(),
};
