import type { DashboardStats, Settings } from "../types";
import { ROLE_TEMPLATES } from "./roleTemplates";

export const GUEST_DEFAULT_SETTINGS: Settings = {
  candidateName: "Deepak Gupta",
  defaultPosition: "Frontend Developer",
  defaultExperience: "3.6 Years",
  currentCompany: "CETPA Infotech (Govt. Client: DFCCIL)",
  defaultSubject: "Application for {{position}} | {{experience}} Experience",
  defaultBody: ROLE_TEMPLATES["Frontend Developer"].body,
  templatesByRole: ROLE_TEMPLATES,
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
