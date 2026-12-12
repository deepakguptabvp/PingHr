import { isGoogleAuthConfigured } from "../config/env.js";
import { getUserSettings } from "../repositories/db.repository.js";
import { todayIsoDate } from "../utils/email.js";

export function computeStats(db, user) {
  const today = todayIsoDate();
  const nowMs = Date.now();
  const weekAgoMs = nowMs - 7 * 24 * 60 * 60 * 1000;
  const monthPrefix = today.slice(0, 7);

  const userApps = db.applications.filter((a) => a.userId === user.id);
  const userRecruiters = db.recruiters.filter((r) => r.userId === user.id);
  const settings = getUserSettings(db, user);

  let appliedToday = 0;
  let appliedWeek = 0;
  let appliedMonth = 0;
  let totalSent = 0;
  let totalFailed = 0;
  let interviews = 0;
  let pendingFollowups = 0;

  const statusBreakdown = {};
  const last30DaysMap = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date(nowMs - i * 86_400_000).toISOString().slice(0, 10);
    last30DaysMap[d] = 0;
  }

  for (const item of userApps) {
    statusBreakdown[item.appStatus] =
      (statusBreakdown[item.appStatus] || 0) + 1;

    if (item.emailStatus === "Sent") {
      totalSent++;
      if (item.date === today) appliedToday++;
      const ms = Date.parse(item.date);
      if (!Number.isNaN(ms) && ms >= weekAgoMs) appliedWeek++;
      if (item.date.startsWith(monthPrefix)) appliedMonth++;
      if (last30DaysMap[item.date] !== undefined) {
        last30DaysMap[item.date]++;
      }
      if (
        item.appStatus === "Applied" &&
        item.followupDate &&
        item.followupDate <= today
      ) {
        pendingFollowups++;
      }
    } else if (item.emailStatus === "Failed") {
      totalFailed++;
    }

    if (item.appStatus === "Interview Scheduled") interviews++;
  }

  return {
    appliedToday,
    appliedWeek,
    appliedMonth,
    totalRecruiters: userRecruiters.length,
    totalSent,
    totalFailed,
    interviews,
    pendingFollowups,
    dailyLimit: Number(settings.dailyLimit) || 50,
    gmailConnected: Boolean(isGoogleAuthConfigured() && user.refreshToken),
    statusBreakdown,
    dailyChart: Object.entries(last30DaysMap).map(([date, count]) => ({
      date,
      count,
    })),
  };
}
