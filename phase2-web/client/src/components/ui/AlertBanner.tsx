import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { AlertState } from "../../types";

interface AlertBannerProps {
  alert: AlertState | null;
}

export function AlertBanner({ alert }: AlertBannerProps) {
  if (!alert) return null;

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <div
        key={alert.msg}
        className={`animate-toast-down pointer-events-auto inline-flex items-center gap-2.5 w-fit max-w-[90vw] px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg backdrop-blur-md ${
          alert.isError
            ? "bg-red-50/95 dark:bg-red-950/90 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/80"
            : "bg-emerald-50/95 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/80"
        }`}
      >
        {alert.isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        <span>{alert.msg}</span>
      </div>
    </div>
  );
}
