import { useState } from "react";
import { StatCard } from "../../components/ui/StatCard";
import type { DashboardStats } from "../../types";

interface AnalyticsTabProps {
  stats: DashboardStats;
}

type DayRange = 7 | 15 | 30;

const RANGE_OPTIONS: { value: DayRange; label: string }[] = [
  { value: 7, label: "7 Days" },
  { value: 15, label: "15 Days" },
  { value: 30, label: "30 Days" },
];

export function AnalyticsTab({ stats }: AnalyticsTabProps) {
  const [range, setRange] = useState<DayRange>(7);

  const visibleChart = stats.dailyChart.slice(-range);
  const maxDaily = Math.max(1, ...visibleChart.map((d) => d.count));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Applied Today" value={stats.appliedToday} />
        <StatCard label="This Week" value={stats.appliedWeek} />
        <StatCard label="This Month" value={stats.appliedMonth} />
        <StatCard label="Unique Recruiters" value={stats.totalRecruiters} />
        <StatCard label="Pending Follow-ups" value={stats.pendingFollowups} />
        <StatCard
          label="Interviews"
          value={stats.interviews}
          valueClassName="text-violet-700 dark:text-violet-400"
        />
      </div>

      <div className="grid grid-cols-1 gap-5">
        <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-base dark:text-slate-100">
              Activity Tracking for <strong>Last {range} Days</strong>
            </h3>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRange(opt.value)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    range === opt.value
                      ? "bg-violet-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`flex items-end h-52 pt-4 ${
              range === 30 ? "gap-1" : range === 15 ? "gap-1.5" : "gap-3"
            }`}
          >
            {visibleChart.map((d) => {
              const pct = Math.round((d.count / maxDaily) * 100);

              return (
                <div
                  key={d.date}
                  title={`${d.date}: ${d.count} sent`}
                  className="flex-1 flex flex-col items-center h-full justify-end min-w-0"
                >
                  <div className="flex-1 w-full flex flex-col items-center justify-end gap-1">
                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 leading-none">
                      {d.count > 0 || range === 7 ? d.count : ""}
                    </span>
                    <div
                      className="w-full max-w-[36px] bg-gradient-to-t from-violet-600 to-indigo-500 rounded-t-md transition-all"
                      style={{ height: `${Math.max(5, pct)}%` }}
                    />
                  </div>
                  <div className="h-10 flex items-center justify-center w-full overflow-visible">
                    <span
                      className={`font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap leading-none ${
                        range === 7
                          ? "text-[11px]"
                          : "text-[9.5px] -rotate-60 origin-center"
                      }`}
                    >
                      {d.date.slice(5)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20">
          <h3 className="text-base font-bold mb-4 dark:text-white">
            Pipeline Breakdown
          </h3>
          {Object.keys(stats.statusBreakdown).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No applications logged yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(stats.statusBreakdown).map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between text-sm bg-slate-50/80 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5"
                >
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {status}
                  </span>
                  <span className="font-bold bg-violet-100 dark:bg-violet-500/20 text-violet-800 dark:text-violet-300 px-2.5 py-0.5 rounded-full">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
