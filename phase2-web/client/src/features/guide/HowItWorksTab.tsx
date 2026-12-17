import { ArrowRight, History, Send, Settings as SettingsIcon } from "lucide-react";
import type { TabId } from "../../types";

interface HowItWorksTabProps {
  onNavigate: (tab: TabId) => void;
}

const STEPS = [
  {
    step: "1",
    title: "Setup in Settings",
    description:
      "Sign in with Gmail, upload your Resume PDF, add your name, role & experience, and save.",
    cta: "Open Settings",
    tab: "settings" as TabId,
    icon: SettingsIcon,
    color: "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  },
  {
    step: "2",
    title: "Send Applications",
    description:
      "Paste HR emails, adjust role or message if needed, and click Send. Your resume attaches automatically.",
    cta: "Go to Send",
    tab: "send" as TabId,
    icon: Send,
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  {
    step: "3",
    title: "Track Progress",
    description:
      "View sent emails, recruiter list, and update your application status anytime.",
    cta: "View History",
    tab: "history" as TabId,
    icon: History,
    color: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  },
];

export function HowItWorksTab({ onNavigate }: HowItWorksTabProps) {
  return (
    <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl p-6 shadow-lg shadow-indigo-950/5 dark:shadow-black/20 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          How It Works
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Get started in 3 quick steps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STEPS.map(({ step, title, description, cta, tab, icon: Icon, color }) => (
          <div
            key={step}
            className="rounded-xl p-5 bg-slate-50/90 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/60 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                  STEP {step}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(tab)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer w-fit"
            >
              <span>{cta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Tip: Emails are sent from your own Gmail, and duplicate recruiters within your cooldown period are skipped automatically.
      </p>
    </div>
  );
}
