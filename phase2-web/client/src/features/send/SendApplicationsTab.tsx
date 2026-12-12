import { useMemo, useState } from "react";
import { Eye, FileText, Mail } from "lucide-react";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import type { BatchSummary, Settings } from "../../types";
import {
  applyPreviewPlaceholders,
  countEmailTokens,
  renderFormattedPreview,
} from "../../utils/template";
import { BatchSummaryCard } from "./BatchSummaryCard";

interface SendApplicationsTabProps {
  settings: Settings | null;
  position: string;
  subject: string;
  body: string;
  sending: boolean;
  batchSummary: BatchSummary | null;
  onPositionChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onSend: (rawEmails: string) => Promise<boolean>;
}

export function SendApplicationsTab({
  settings,
  position,
  subject,
  body,
  sending,
  batchSummary,
  onPositionChange,
  onSubjectChange,
  onBodyChange,
  onSend,
}: SendApplicationsTabProps) {
  const [rawEmails, setRawEmails] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const emailTokenCount = useMemo(
    () => countEmailTokens(rawEmails),
    [rawEmails]
  );

  async function handleSubmit() {
    const ok = await onSend(rawEmails);
    if (ok) setRawEmails("");
  }

  return (
    <div className="space-y-5">
      <div className="bg-white/75 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-lg shadow-indigo-950/5">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 px-4 py-2.5 rounded-xl text-xs mb-5">
          <span className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-600" />
            <strong>Attached Resume:</strong>{" "}
            {settings?.resumeFileName ? (
              <span className="text-emerald-700 font-semibold">
                {settings.resumeFileName}
              </span>
            ) : (
              <span className="text-amber-700 font-semibold">
                Not uploaded yet (upload in Settings)
              </span>
            )}
          </span>
          <span className="text-slate-500">
            Cooldown: {settings?.cooldownDays ?? 30} days
          </span>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-semibold text-slate-800">
              Recruiter Email Addresses
            </label>
            <span className="text-xs text-slate-500">
              {emailTokenCount} email(s) detected
            </span>
          </div>
          <textarea
            rows={4}
            value={rawEmails}
            onChange={(e) => setRawEmails(e.target.value)}
            placeholder="Paste multiple emails separated by new lines, commas, or spaces&#10;e.g. hr@company1.com, talent@company2.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Position
            </label>
            <input
              type="text"
              value={position}
              onChange={(e) => onPositionChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Email Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
            />
          </div>
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-semibold text-slate-800">
              Email Body (supports **bold**, {"{{position}}"}, {"{{companyName}}"})
            </label>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 hover:text-violet-700 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {showPreview ? "Hide Preview" : "Live HTML Preview"}
            </button>
          </div>

          {showPreview ? (
            <div className="rounded-xl border border-violet-200 bg-violet-50/30 p-4 text-sm">
              <div className="text-xs font-semibold text-slate-500 mb-2 pb-2 border-b border-slate-200">
                Subject:{" "}
                <span className="text-slate-800">
                  {applyPreviewPlaceholders(subject, position)}
                </span>
              </div>
              {renderFormattedPreview(body, position)}
            </div>
          ) : (
            <textarea
              rows={9}
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
            />
          )}
        </div>

        <button
          onClick={() => setConfirmOpen(true)}
          disabled={sending}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Mail className="w-4 h-4" />
          {sending ? "Sending..." : "Send Applications"}
        </button>
      </div>

      {batchSummary && <BatchSummaryCard summary={batchSummary} />}

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Send Applications"
        message={
          emailTokenCount > 0
            ? `Are you sure you want to send applications to ${emailTokenCount} email(s) for "${position}"?`
            : "No email addresses detected yet. Proceed anyway?"
        }
        confirmLabel="Yes, Send"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          handleSubmit();
        }}
      />
    </div>
  );
}
