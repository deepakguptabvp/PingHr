import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import type { Settings } from "../../types";

interface SettingsTabProps {
  settings: Settings;
  saving: boolean;
  uploadingResume: boolean;
  onSave: (updated: Settings) => void;
  onUploadResume: (file: File | undefined) => void;
}

export function SettingsTab({
  settings,
  saving,
  uploadingResume,
  onSave,
  onUploadResume,
}: SettingsTabProps) {
  const [form, setForm] = useState<Settings>(settings);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  return (
    <div className="bg-white/75 backdrop-blur-xl border border-white/80 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 space-y-5">
      <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-800">
            Resume PDF Attachment
          </p>
          <p className="text-xs text-slate-500">
            Current:{" "}
            <span className="font-semibold text-slate-700">
              {form.resumeFileName || "None uploaded"}
            </span>
          </p>
        </div>
        <label className="inline-flex items-center gap-2 bg-white border border-slate-300 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
          <Upload className="w-4 h-4" />
          {uploadingResume ? "Uploading..." : "Upload Resume PDF"}
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => onUploadResume(e.target.files?.[0])}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">
            Candidate Name
          </label>
          <input
            type="text"
            value={form.candidateName}
            onChange={(e) =>
              setForm({ ...form, candidateName: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">
            Default Position
          </label>
          <input
            type="text"
            value={form.defaultPosition}
            onChange={(e) =>
              setForm({ ...form, defaultPosition: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">
            Duplicate Cooldown (Days)
          </label>
          <input
            type="number"
            min={0}
            value={form.cooldownDays}
            onChange={(e) =>
              setForm({ ...form, cooldownDays: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">
            Follow-up Reminder (Days)
          </label>
          <input
            type="number"
            min={1}
            value={form.followupDays}
            onChange={(e) =>
              setForm({ ...form, followupDays: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">
            Daily Sending Limit
          </label>
          <input
            type="number"
            min={1}
            value={form.dailyLimit}
            onChange={(e) =>
              setForm({ ...form, dailyLimit: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">
          Default Subject Template
        </label>
        <input
          type="text"
          value={form.defaultSubject}
          onChange={(e) =>
            setForm({ ...form, defaultSubject: e.target.value })
          }
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-1">
          Default Body Template
        </label>
        <textarea
          rows={8}
          value={form.defaultBody}
          onChange={(e) => setForm({ ...form, defaultBody: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        onClick={() => setConfirmOpen(true)}
        disabled={saving}
        className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
      >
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
