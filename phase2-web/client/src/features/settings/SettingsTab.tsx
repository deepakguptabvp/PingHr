import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileText,
  LogIn,
  MailCheck,
  Save,
  Upload,
} from "lucide-react";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { SelectDropdown } from "../../components/ui/SelectDropdown";
import { POSITION_OPTIONS } from "../../constants/app";
import { getRoleTemplate, ROLE_TEMPLATES } from "../../constants/roleTemplates";
import type { AuthUser, Settings } from "../../types";

interface SettingsTabProps {
  user: AuthUser | null;
  gmailConnected: boolean;
  settings: Settings;
  saving: boolean;
  uploadingResume: boolean;
  onRequireAuth: (reason: string) => void;
  onSave: (updated: Settings) => void;
  onUploadResume: (file: File | undefined) => void;
}

export function SettingsTab({
  user,
  gmailConnected,
  settings,
  saving,
  uploadingResume,
  onRequireAuth,
  onSave,
  onUploadResume,
}: SettingsTabProps) {
  const [form, setForm] = useState<Settings>(settings);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function handleSaveClick() {
    if (!user) {
      onRequireAuth(
        "Sign in with your Gmail to save your personal templates and settings."
      );
      return;
    }
    setConfirmOpen(true);
  }

  return (
    <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20 space-y-5">
      {/* Connected Gmail Banner */}
      {user ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 px-4 py-3">
          <div className="flex items-center gap-3">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="w-9 h-9 rounded-xl object-cover ring-2 ring-emerald-200 dark:ring-emerald-500/40"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {user.name}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {user.email}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              gmailConnected
                ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                : "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300"
            }`}
          >
            <MailCheck className="w-3.5 h-3.5" />
            {gmailConnected ? "Gmail OAuth Active" : "Dry-Run Mode"}
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 px-4 py-3">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Gmail Not Linked Yet
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Sign in with Google to save your custom templates and upload your
              resume PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onRequireAuth(
                "Sign in with your Gmail to save your personal templates and resume PDF."
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 shadow-sm cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Login with Google
          </button>
        </div>
      )}

      {/* Resume Upload */}
      <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 bg-white/60 dark:bg-slate-900/55 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Resume PDF Attachment
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              {form.resumeFileName ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {form.resumeFileName}
                  </span>
                </>
              ) : (
                "None uploaded"
              )}
            </p>
          </div>
        </div>
        {user ? (
          <label className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs cursor-pointer transition">
            <Upload className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            {uploadingResume ? "Uploading..." : "Upload Resume PDF"}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => onUploadResume(e.target.files?.[0])}
            />
          </label>
        ) : (
          <button
            type="button"
            onClick={() =>
              onRequireAuth(
                "Sign in with your Gmail first to upload your resume PDF."
              )
            }
            className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs cursor-pointer transition"
          >
            <Upload className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            Upload Resume PDF
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Candidate Name
          </label>
          <input
            type="text"
            value={form.candidateName}
            onChange={(e) =>
              setForm({ ...form, candidateName: e.target.value })
            }
            placeholder="e.g. Your Full Name"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Current / Recent Company
          </label>
          <input
            type="text"
            value={form.currentCompany}
            onChange={(e) =>
              setForm({ ...form, currentCompany: e.target.value })
            }
            placeholder="e.g. Acme Tech Pvt Ltd"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Default Position / Role
          </label>
          <SelectDropdown
            value={form.defaultPosition}
            options={POSITION_OPTIONS}
            onChange={(val) => {
              const tpl = getRoleTemplate(val, form.templatesByRole);
              setForm({
                ...form,
                defaultPosition: val,
                defaultSubject: tpl.subject,
                defaultBody: tpl.body,
                templatesByRole: {
                  ...(form.templatesByRole || {}),
                  [form.defaultPosition]: {
                    subject: form.defaultSubject,
                    body: form.defaultBody,
                  },
                },
              });
            }}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Default Experience
          </label>
          <input
            type="text"
            value={form.defaultExperience}
            onChange={(e) =>
              setForm({ ...form, defaultExperience: e.target.value })
            }
            placeholder="e.g. 3.6 Years"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Duplicate Cooldown (Days)
          </label>
          <input
            type="number"
            min={0}
            value={form.cooldownDays}
            onChange={(e) =>
              setForm({ ...form, cooldownDays: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Follow-up Reminder (Days)
          </label>
          <input
            type="number"
            min={1}
            value={form.followupDays}
            onChange={(e) =>
              setForm({ ...form, followupDays: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
            Daily Sending Limit
          </label>
          <input
            type="number"
            min={1}
            value={form.dailyLimit}
            onChange={(e) =>
              setForm({ ...form, dailyLimit: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1 dark:text-slate-200">
          Default Subject Template
        </label>
        <input
          type="text"
          value={form.defaultSubject}
          onChange={(e) =>
            setForm({ ...form, defaultSubject: e.target.value })
          }
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-semibold dark:text-slate-200">
            Default Body Template
          </label>
          <button
            type="button"
            onClick={() => {
              const def =
                ROLE_TEMPLATES[form.defaultPosition] ||
                ROLE_TEMPLATES["Frontend Developer"];
              setForm({
                ...form,
                defaultSubject: def.subject,
                defaultBody: def.body,
              });
            }}
            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            Reset to role default
          </button>
        </div>
        <textarea
          rows={8}
          value={form.defaultBody}
          onChange={(e) => setForm({ ...form, defaultBody: e.target.value })}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 focus:bg-white dark:bg-slate-900/55 dark:focus:bg-slate-900/80 px-3.5 py-2.5 text-sm dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500"
        />
      </div>

      <button
        onClick={handleSaveClick}
        disabled={saving}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md shadow-violet-500/20 hover:opacity-95 disabled:opacity-60 cursor-pointer transition"
      >
        <Save className="w-4 h-4" />
        {saving ? "Saving..." : "Save Settings"}
      </button>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Save Settings"
        message="Are you sure you want to save these updated settings and email templates?"
        confirmLabel="Yes, Save"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onSave(form);
        }}
      />
    </div>
  );
}
