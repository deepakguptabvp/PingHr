import { useState } from "react";
import { LogOut, MailCheck, MailWarning, Send } from "lucide-react";
import type { AuthUser, DashboardStats } from "../../types";
import { ConfirmModal } from "../ui/ConfirmModal";

interface HeaderProps {
  user: AuthUser;
  stats: DashboardStats | null;
  onLogout: () => void;
}

export function Header({ user, stats, onLogout }: HeaderProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const sentToday = stats?.appliedToday ?? 0;
  const dailyLimit = stats?.dailyLimit ?? 50;
  const quotaPct = Math.min(100, Math.round((sentToday / Math.max(1, dailyLimit)) * 100));

  return (
    <>
      <header className="bg-white/80 backdrop-blur-xl border border-white/90 rounded-2xl px-5 py-3.5 shadow-lg shadow-indigo-950/5 mb-4 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white font-extrabold flex items-center justify-center text-lg shadow-md shadow-violet-500/25">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Ping<span className="text-violet-600">HR</span>
              </h1>
              <span className="text-[11px] font-bold bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">
                v2.0
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Smart Job Application Automation
            </p>
          </div>
        </div>

        {/* Status & Account Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Gmail Connection Status */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
              stats?.gmailConnected
                ? "bg-emerald-50/90 text-emerald-800 border-emerald-200/80"
                : "bg-amber-50/90 text-amber-800 border-amber-200/80"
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
                <MailCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Gmail Connected</span>
              </>
            ) : (
              <>
                <MailWarning className="w-3.5 h-3.5 text-amber-600" />
                <span>Dry-Run Mode</span>
              </>
            )}
          </div>

          {/* Daily Quota Pill */}
          <div className="hidden sm:flex items-center gap-2.5 bg-slate-100/80 border border-slate-200/80 px-3.5 py-1.5 rounded-xl">
            <Send className="w-3.5 h-3.5 text-violet-600" />
            <div className="text-xs">
              <span className="font-bold text-slate-800">{sentToday}</span>
              <span className="text-slate-500"> / {dailyLimit} today</span>
            </div>
            <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>

          {/* User Profile + Logout Button */}
          <div className="flex items-center gap-2.5 pl-1">
            <div className="flex items-center gap-2 bg-slate-50/90 border border-slate-200/80 rounded-xl px-2.5 py-1.5">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-7 h-7 rounded-lg object-cover ring-1 ring-violet-200"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-bold text-slate-800 max-w-[130px] truncate">
                  {user.name}
                </p>
                <p className="text-[10px] text-slate-500 max-w-[140px] truncate">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200/90 hover:bg-red-50 hover:text-red-600 hover:border-red-200 shadow-xs transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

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
    </>
  );
}
