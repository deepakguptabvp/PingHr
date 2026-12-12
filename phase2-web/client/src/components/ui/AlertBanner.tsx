import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { AlertState } from "../../types";

interface AlertBannerProps {
  alert: AlertState | null;
}

export function AlertBanner({ alert }: AlertBannerProps) {
  if (!alert) return null;

  return (
    <div
      className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold mb-5 ${
        alert.isError
          ? "bg-red-50 text-red-800 border border-red-200"
          : "bg-emerald-50 text-emerald-800 border border-emerald-200"
      }`}
    >
      {alert.isError ? (
        <AlertCircle className="w-4 h-4 shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0" />
      )}
      <span>{alert.msg}</span>
    </div>
  );
}
