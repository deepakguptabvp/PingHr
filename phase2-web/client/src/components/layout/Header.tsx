import type { DashboardStats } from "../../types";

interface HeaderProps {
  stats: DashboardStats | null;
}

export function Header({ stats }: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-lg shadow-sm">
          P
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Ping<span className="text-violet-600">HR</span>{" "}
            <span className="text-xs font-semibold bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full ml-1">
              Phase 2
            </span>
          </h1>
          <p className="text-xs text-slate-500">
            Full-Stack Job Application Automation
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
            stats?.smtpConfigured
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {stats?.smtpConfigured ? "SMTP Connected" : "Dry-Run Mode (No SMTP)"}
        </span>
        <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-800">
          Today: {stats?.appliedToday ?? 0} / {stats?.dailyLimit ?? 50} sent
        </span>
      </div>
    </header>
  );
}
