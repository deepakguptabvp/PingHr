import {
  BarChart3,
  HelpCircle,
  History,
  Send,
  Settings as SettingsIcon,
  Users,
} from "lucide-react";
import type { TabId } from "../../types";

interface TabNavigationProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: typeof Send }[] = [
  { id: "send", label: "Send Applications", icon: Send },
  { id: "dashboard", label: "Analytics", icon: BarChart3 },
  { id: "history", label: "History & Pipeline", icon: History },
  { id: "recruiters", label: "Recruiters CRM", icon: Users },
  { id: "settings", label: "Settings", icon: SettingsIcon },
  { id: "how-it-works", label: "How it Works", icon: HelpCircle },
];

export function TabNavigation({ activeTab, onChange }: TabNavigationProps) {
  return (
    <nav className="inline-flex flex-wrap gap-1.5 bg-white/95 dark:bg-slate-800/70 backdrop-blur-xl border border-white dark:border-slate-700/70 p-1.5 rounded-2xl shadow-sm mb-5">
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              isActive
                ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800/80"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
