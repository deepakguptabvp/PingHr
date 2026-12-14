import { useMemo, useState } from "react";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { APP_STATUSES } from "../../constants/app";
import type { ApplicationItem } from "../../types";

interface HistoryTabProps {
  applications: ApplicationItem[];
  onStatusChange: (id: string, appStatus: string) => void;
}

export function HistoryTab({ applications, onStatusChange }: HistoryTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.appStatus === statusFilter;
      const matchesQuery =
        !q ||
        item.email.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.position.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, searchQuery, statusFilter]);

  return (
    <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-base font-bold dark:text-white">
          Application History
        </h3>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search email, company, role..."
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3 py-1.5 text-sm dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3 py-1.5 text-sm dark:text-slate-100"
          >
            <option value="All">All Statuses</option>
            {APP_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 pr-3">Recruiter Email</th>
              <th className="py-2 pr-3">Company</th>
              <th className="py-2 pr-3">Position</th>
              <th className="py-2 pr-3">Email</th>
              <th className="py-2">Application Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-6 text-center text-slate-500 dark:text-slate-400"
                >
                  No applications found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-3 whitespace-nowrap dark:text-slate-300">
                    {item.date}
                  </td>
                  <td className="py-2.5 pr-3 font-medium dark:text-slate-100">
                    {item.email}
                  </td>
                  <td className="py-2.5 pr-3 dark:text-slate-300">
                    {item.company}
                  </td>
                  <td className="py-2.5 pr-3 dark:text-slate-300">
                    {item.position}
                  </td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge status={item.emailStatus} />
                  </td>
                  <td className="py-2.5">
                    <select
                      value={item.appStatus}
                      onChange={(e) => onStatusChange(item.id, e.target.value)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium dark:text-slate-100"
                    >
                      {APP_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
