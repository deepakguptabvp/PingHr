import { useState } from "react";
import { LogOut } from "lucide-react";
import type { AuthUser, DashboardStats } from "../../types";
import { ConfirmModal } from "../ui/ConfirmModal";

interface HeaderProps {
  user: AuthUser;
  stats: DashboardStats | null;
  onLogout: () => void;
}

export function Header({ user, stats, onLogout }: HeaderProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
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

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              stats?.gmailConnected
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {stats?.gmailConnected ? "Gmail Connected" : "Dry-Run Mode"}
          </span>
          <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-800">
            Today: {stats?.appliedToday ?? 0} / {stats?.dailyLimit ?? 50} sent
          </span>

          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md border border-slate-200/80 rounded-full pl-1.5 pr-3 py-1 shadow-sm">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xs font-semibold text-slate-700 max-w-[140px] truncate">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              title="Logout"
              className="ml-1 text-slate-400 hover:text-red-600 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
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
