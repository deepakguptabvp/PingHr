import { useMemo, useState } from "react";
import { Eye, FileText, Mail, RotateCcw } from "lucide-react";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { SelectDropdown } from "../../components/ui/SelectDropdown";
import { POSITION_OPTIONS } from "../../constants/app";
import type { BatchSummary, Settings } from "../../types";
import {
  applyPreviewPlaceholders,
  countEmailTokens,
  renderFormattedPreview,
} from "../../utils/template";
import { BatchSummaryCard } from "./BatchSummaryCard";

interface SendApplicationsTabProps {
  isAuthenticated: boolean;
  settings: Settings | null;
  rawEmails: string;
  position: string;
  experience: string;
  currentCompany: string;
  subject: string;
  body: string;
  sending: boolean;
  batchSummary: BatchSummary | null;
  onRawEmailsChange: (value: string) => void;
  onPositionChange: (value: string) => void;
  onExperienceChange: (value: string) => void;
  onCurrentCompanyChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onResetRoleTemplate: () => void;
  onRequireAuth: (reason: string) => void;
  onSend: () => Promise<boolean>;
}

export function SendApplicationsTab({
  isAuthenticated,
  settings,
  rawEmails,
  position,
  experience,
  currentCompany,
  subject,
  body,
  sending,
  batchSummary,
  onRawEmailsChange,
  onPositionChange,
  onExperienceChange,
  onCurrentCompanyChange,
  onSubjectChange,
  onBodyChange,
  onResetRoleTemplate,
  onRequireAuth,
  onSend,
}: SendApplicationsTabProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const emailTokenCount = useMemo(
    () => countEmailTokens(rawEmails),
    [rawEmails]
  );

  function handleSendClick() {
    if (!isAuthenticated) {
      onRequireAuth(
        "Sign in with your Gmail to send applications directly from your account. Your email draft will be preserved."
      );
      return;
    }
    setConfirmOpen(true);
  }

  return (
    <div className="space-y-5">
      <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 dark:bg-slate-700/60 px-4 py-2.5 rounded-xl text-xs mb-5">
          <span className="flex items-center gap-2 dark:text-slate-200">
            <FileText className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <strong>Attached Resume:</strong>{" "}
            {settings?.resumeFileName ? (
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                {settings.resumeFileName}
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-400 font-semibold">
                Not uploaded yet (upload in Settings)
              </span>
            )}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Cooldown: {settings?.cooldownDays ?? 30} days
          </span>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Recruiter Email Addresses
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {emailTokenCount} email(s) detected
            </span>
          </div>
          <textarea
            rows={4}
            value={rawEmails}
            onChange={(e) => onRawEmailsChange(e.target.value)}
            placeholder="Paste multiple emails separated by new lines, commas, or spaces&#10;e.g. hr@company1.com, talent@company2.com"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2.5 text-sm dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              Position / Role
            </label>
            <SelectDropdown
              value={position}
              options={POSITION_OPTIONS}
              onChange={onPositionChange}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              Experience
            </label>
            <input
              type="text"
              value={experience}
              onChange={(e) => onExperienceChange(e.target.value)}
              placeholder="e.g. 3.6 Years"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              Current / Recent Company
            </label>
            <input
              type="text"
              value={currentCompany}
              onChange={(e) => onCurrentCompanyChange(e.target.value)}
              placeholder="e.g. Acme Tech Pvt Ltd"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
            Email Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => onSubjectChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
          />
        </div>

        <div className="mb-5">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Email Body (supports **bold**, {"{{position}}"}, {"{{companyName}}"}, {"{{experience}}"}, {"{{currentCompany}}"})
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onResetRoleTemplate}
                title="Reset to built-in template for this role"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Role Template
              </button>
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {showPreview ? "Hide Preview" : "Live HTML Preview"}
              </button>
            </div>
          </div>

          {showPreview ? (
            <div className="rounded-xl border border-violet-200 dark:border-violet-500/30 bg-violet-50/40 dark:bg-slate-900/55 p-4 text-sm">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                Subject:{" "}
                <span className="text-slate-800 dark:text-slate-100">
                  {applyPreviewPlaceholders(
                    subject,
                    position,
                    experience,
                    currentCompany,
                    settings?.candidateName
                  )}
                </span>
              </div>
              <div className="dark:[&_p]:text-slate-200 dark:[&_strong]:text-white">
                {renderFormattedPreview(
                  body,
                  position,
                  experience,
                  currentCompany,
                  settings?.candidateName
                )}
              </div>
            </div>
          ) : (
            <textarea
              rows={9}
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2.5 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-600"
            />
          )}
        </div>

        <button
          onClick={handleSendClick}
          disabled={sending}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md shadow-violet-500/20 hover:opacity-95 disabled:opacity-60 cursor-pointer"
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
          onSend();
        }}
      />
    </div>
  );
}
