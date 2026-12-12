import {
  BarChart3,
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
];

export function TabNavigation({ activeTab, onChange }: TabNavigationProps) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-5">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            activeTab === id
              ? "bg-violet-600 text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </nav>
  );
}
