import { useEffect, useState } from "react";
import { Header } from "./components/layout/Header";
import { TabNavigation } from "./components/layout/TabNavigation";
import { AlertBanner } from "./components/ui/AlertBanner";
import { LoginScreen } from "./features/auth/LoginScreen";
import { AnalyticsTab } from "./features/dashboard/AnalyticsTab";
import { HistoryTab } from "./features/history/HistoryTab";
import { RecruitersTab } from "./features/recruiters/RecruitersTab";
import { SendApplicationsTab } from "./features/send/SendApplicationsTab";
import { SettingsTab } from "./features/settings/SettingsTab";
import { useTheme } from "./hooks/useTheme";
import {
  fetchAuthMe,
  fetchBootstrap,
  logoutUser,
  saveSettings,
  sendApplications,
  updateApplicationStatus,
  uploadResumePdf,
} from "./services/api";
import type {
  AlertState,
  ApplicationItem,
  AuthUser,
  BatchSummary,
  DashboardStats,
  RecruiterItem,
  Settings,
  TabId,
} from "./types";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [authLoading, setAuthLoading] = useState(true);
  const [googleAuthConfigured, setGoogleAuthConfigured] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [tab, setTab] = useState<TabId>("send");
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);

  const [settings, setSettings] = useState<Settings | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [recruiters, setRecruiters] = useState<RecruiterItem[]>([]);

  const [position, setPosition] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [batchSummary, setBatchSummary] = useState<BatchSummary | null>(null);

  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const authError = new URLSearchParams(window.location.search).get(
    "authError"
  );

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), 5000);
    return () => clearTimeout(timer);
  }, [alert]);

  useEffect(() => {
    fetchAuthMe()
      .then((auth) => {
        setGoogleAuthConfigured(auth.googleAuthConfigured);
        if (auth.authenticated && auth.user) {
          setUser(auth.user);
          setLoading(true);
          return fetchBootstrap().then((data) => {
            setSettings(data.settings);
            setStats(data.stats);
            setApplications(data.applications || []);
            setRecruiters(data.recruiters || []);
            setPosition(data.settings.defaultPosition || "");
            setSubject(data.settings.defaultSubject || "");
            setBody(data.settings.defaultBody || "");
          });
        }
      })
      .catch((err) =>
        setAlert({
          msg: err instanceof Error ? err.message : "Could not load data",
          isError: true,
        })
      )
      .finally(() => {
        setAuthLoading(false);
        setLoading(false);
      });
  }, []);

  async function handleLogout() {
    try {
      await logoutUser();
      setUser(null);
      setSettings(null);
      setStats(null);
      setApplications([]);
      setRecruiters([]);
      setBatchSummary(null);
      setAlert({ msg: "Logged out successfully.", isError: false });
    } catch (err) {
      setAlert({
        msg: err instanceof Error ? err.message : "Logout failed",
        isError: true,
      });
    }
  }

  async function handleSend(rawEmails: string): Promise<boolean> {
    setSending(true);
    setAlert(null);
    try {
      const data = await sendApplications({ rawEmails, position, subject, body });
      setBatchSummary(data.summary);
      setStats(data.stats);
      setApplications(data.applications || []);
      setRecruiters(data.recruiters || []);
      setAlert({
        msg: `Processed ${data.summary.totalEntered} email(s): ${data.summary.sent} sent.`,
        isError: false,
      });
      return true;
    } catch (err) {
      setAlert({
        msg: err instanceof Error ? err.message : "Send error",
        isError: true,
      });
      return false;
    } finally {
      setSending(false);
    }
  }

  async function handleStatusChange(id: string, appStatus: string) {
    try {
      const data = await updateApplicationStatus(id, appStatus);
      setApplications((prev) =>
        prev.map((a) => (a.id === id ? { ...a, appStatus } : a))
      );
      setStats(data.stats);
      setAlert({ msg: "Application status updated.", isError: false });
    } catch (err) {
      setAlert({
        msg: err instanceof Error ? err.message : "Update failed",
        isError: true,
      });
    }
  }

  async function handleSaveSettings(updated: Settings) {
    setSavingSettings(true);
    setAlert(null);
    try {
      const data = await saveSettings(updated);
      setSettings(data.settings);
      setStats(data.stats);
      setPosition(data.settings.defaultPosition);
      setSubject(data.settings.defaultSubject);
      setBody(data.settings.defaultBody);
      setAlert({ msg: "Settings saved!", isError: false });
    } catch (err) {
      setAlert({
        msg: err instanceof Error ? err.message : "Save failed",
        isError: true,
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleResumeUpload(file: File | undefined) {
    if (!file) return;
    setUploadingResume(true);
    setAlert(null);
    try {
      const data = await uploadResumePdf(file);
      setSettings((prev) =>
        prev ? { ...prev, resumeFileName: data.resumeFileName } : prev
      );
      setAlert({
        msg: `Resume uploaded: ${data.resumeFileName}`,
        isError: false,
      });
    } catch (err) {
      setAlert({
        msg: err instanceof Error ? err.message : "Upload failed",
        isError: true,
      });
    } finally {
      setUploadingResume(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="app-wallpaper min-h-screen flex items-center justify-center text-slate-600 dark:text-slate-300 font-medium">
        Loading PingHR Phase 2...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        googleAuthConfigured={googleAuthConfigured}
        authError={authError}
        alert={alert}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="app-wallpaper min-h-screen text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Header
          user={user}
          stats={stats}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
        />
        <TabNavigation activeTab={tab} onChange={setTab} />
        <AlertBanner alert={alert} />

        {tab === "send" && (
          <SendApplicationsTab
            settings={settings}
            position={position}
            subject={subject}
            body={body}
            sending={sending}
            batchSummary={batchSummary}
            onPositionChange={setPosition}
            onSubjectChange={setSubject}
            onBodyChange={setBody}
            onSend={handleSend}
          />
        )}

        {tab === "dashboard" && stats && <AnalyticsTab stats={stats} />}

        {tab === "history" && (
          <HistoryTab
            applications={applications}
            onStatusChange={handleStatusChange}
          />
        )}

        {tab === "recruiters" && <RecruitersTab recruiters={recruiters} />}

        {tab === "settings" && settings && (
          <SettingsTab
            user={user}
            gmailConnected={Boolean(stats?.gmailConnected)}
            settings={settings}
            saving={savingSettings}
            uploadingResume={uploadingResume}
            onSave={handleSaveSettings}
            onUploadResume={handleResumeUpload}
          />
        )}
      </div>
    </div>
  );
}
