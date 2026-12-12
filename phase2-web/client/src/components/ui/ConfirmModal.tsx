interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: "primary" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  variant = "primary",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  const confirmBtnCls =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700"
      : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs px-4">
      <div className="w-full max-w-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-white dark:border-slate-700/80 rounded-2xl p-6 shadow-2xl">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
          {title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
          {message}
        </p>
        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer ${confirmBtnCls}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
