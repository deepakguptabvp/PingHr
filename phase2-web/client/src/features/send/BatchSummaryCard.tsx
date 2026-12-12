import { StatCard } from "../../components/ui/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import type { BatchSummary } from "../../types";

interface BatchSummaryCardProps {
  summary: BatchSummary;
}

export function BatchSummaryCard({ summary }: BatchSummaryCardProps) {
  return (
    <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20">
      <h3 className="text-base font-bold mb-4 dark:text-white">
        Batch Result Summary
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <StatCard label="Entered" value={summary.totalEntered} />
        <StatCard
          label="Sent"
          value={summary.sent}
          valueClassName="text-emerald-700 dark:text-emerald-400"
        />
        <StatCard
          label="Duplicate Skipped"
          value={summary.duplicateSkipped}
          valueClassName="text-amber-700 dark:text-amber-400"
        />
        <StatCard
          label="Failed / Invalid"
          value={summary.failed + summary.invalid}
          valueClassName="text-red-700 dark:text-red-400"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2 pr-3">Company</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {summary.details.map((d, idx) => (
              <tr key={`${d.email}-${idx}`}>
                <td className="py-2.5 pr-3 font-medium dark:text-slate-100">
                  {d.email}
                </td>
                <td className="py-2.5 pr-3 dark:text-slate-300">{d.company}</td>
                <td className="py-2.5 pr-3">
                  <StatusBadge status={d.status} />
                </td>
                <td className="py-2.5 text-slate-600 dark:text-slate-400">
                  {d.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
