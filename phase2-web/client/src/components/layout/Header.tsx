import { useState } from "react";
import { LogIn, LogOut, MailCheck, MailWarning, Send } from "lucide-react";
import type { Theme } from "../../hooks/useTheme";
import type { AuthUser, DashboardStats } from "../../types";
import { ConfirmModal } from "../ui/ConfirmModal";
import { ThemeToggle } from "../ui/ThemeToggle";

interface HeaderProps {
  user: AuthUser | null;
  stats: DashboardStats | null;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export function Header({
  user,
  stats,
  theme,
  onToggleTheme,
  onOpenLogin,
  onLogout,
}: HeaderProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const sentToday = stats?.appliedToday ?? 0;
  const dailyLimit = stats?.dailyLimit ?? 50;
  const quotaPct = Math.min(
    100,
    Math.round((sentToday / Math.max(1, dailyLimit)) * 100)
  );

  return (
    <>
      <header className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl px-5 py-3.5 shadow-lg shadow-indigo-950/5 dark:shadow-black/20 mb-4 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <img
            src="/favicon.svg"
            alt="PingHR Logo"
            className="w-10 h-10 rounded-xl shadow-md shadow-violet-500/25"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Ping
                <span className="text-violet-600 dark:text-violet-400">HR</span>
              </h1>
              <span className="text-[11px] font-bold bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 px-2 py-0.5 rounded-full">
                v2.0
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Smart Job Application Automation
            </p>
          </div>
        </div>

        {/* Status & Account Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Gmail Connection Status */}
          {user ? (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                stats?.gmailConnected
                  ? "bg-emerald-50/90 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30"
                  : "bg-amber-50/90 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/30"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    stats?.gmailConnected ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    stats?.gmailConnected ? "bg-emerald-600" : "bg-amber-600"
                  }`}
                />
              </span>
              {stats?.gmailConnected ? (
                <>
                  <MailCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Gmail Connected</span>
                </>
              ) : (
                <>
                  <MailWarning className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Dry-Run Mode</span>
                </>
              )}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border bg-slate-100/90 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-600/80">
              <MailWarning className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Gmail Not Linked</span>
            </div>
          )}

          {/* Daily Quota Pill */}
          <div className="hidden sm:flex items-center gap-2.5 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-1.5 rounded-xl">
            <Send className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
            <div className="text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {sentToday}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {" "}
                / {dailyLimit} today
              </span>
            </div>
            <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          {/* User Profile + Logout OR Login Button */}
          {user ? (
            <div className="flex items-center gap-2 pl-0.5">
              <div className="flex items-center gap-2 bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-2.5 py-1.5">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-violet-200 dark:ring-violet-500/40"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="hidden md:block leading-tight">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 max-w-[130px] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 max-w-[140px] truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/90 hover:bg-red-50 dark:hover:bg-red-500/15 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/40 shadow-xs transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 shadow-md shadow-violet-500/20 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login with Google</span>
            </button>
          )}
        </div>
      </header>

      {user && (
        <ConfirmModal
          open={confirmOpen}
          title="Confirm Logout"
          message={`Are you sure you want to logout from ${user.email}?`}
          confirmLabel="Yes, Logout"
          variant="danger"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            onLogout();
          }}
        />
      )}
    </>
  );
}
