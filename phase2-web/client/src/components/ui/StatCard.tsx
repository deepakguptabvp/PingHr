interface StatCardProps {
  label: string;
  value: number | string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  valueClassName = "text-slate-900",
}: StatCardProps) {
  return (
    <div className="bg-white/75 backdrop-blur-xl border border-white/80 rounded-xl p-4 shadow-lg shadow-indigo-950/5">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className={`text-2xl font-extrabold mt-1 ${valueClassName}`}>
        {value}
      </div>
    </div>
  );
}
