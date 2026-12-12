interface StatCardProps {
  label: string;
  value: number | string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  valueClassName = "text-slate-900 dark:text-white",
}: StatCardProps) {
  return (
    <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-xl p-4 shadow-lg shadow-indigo-950/5 dark:shadow-black/20">
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className={`text-2xl font-extrabold mt-1 ${valueClassName}`}>
        {value}
      </div>
    </div>
  );
}
