import type { RecruiterItem } from "../../types";

interface RecruitersTabProps {
  recruiters: RecruiterItem[];
}

export function RecruitersTab({ recruiters }: RecruitersTabProps) {
  return (
    <div className="bg-white/75 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-lg shadow-indigo-950/5">
      <h3 className="text-base font-bold mb-4">Recruiters CRM</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-2 pr-3">Recruiter Email</th>
              <th className="py-2 pr-3">Company</th>
              <th className="py-2 pr-3">First Applied</th>
              <th className="py-2 pr-3">Last Applied</th>
              <th className="py-2 pr-3">Total</th>
              <th className="py-2">Last Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recruiters.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-500">
                  No recruiters recorded yet.
                </td>
              </tr>
            ) : (
              recruiters.map((r) => (
                <tr key={r.email}>
                  <td className="py-2.5 pr-3 font-medium">{r.email}</td>
                  <td className="py-2.5 pr-3">{r.company}</td>
                  <td className="py-2.5 pr-3">{r.firstApplied}</td>
                  <td className="py-2.5 pr-3">{r.lastApplied}</td>
                  <td className="py-2.5 pr-3 font-bold">
                    {r.totalApplications}
                  </td>
                  <td className="py-2.5">{r.lastStatus}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
