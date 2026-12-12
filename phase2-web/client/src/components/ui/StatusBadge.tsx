interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const cls =
    status === "Sent"
      ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
      : status === "Duplicate"
        ? "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300"
        : "bg-red-100 dark:bg-red-500/20 text-red-800 dark:text-red-300";

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${cls}`}>
      {status}
    </span>
  );
}
