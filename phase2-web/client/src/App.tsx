import { useEffect, useState } from "react";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { TabNavigation } from "./components/layout/TabNavigation";
import { AlertBanner } from "./components/ui/AlertBanner";
import {
  GUEST_DEFAULT_SETTINGS,
  GUEST_DEFAULT_STATS,
} from "./constants/guestDefaults";
import {
  getRoleTemplate,
  ROLE_TEMPLATES,
  type RoleTemplate,
} from "./constants/roleTemplates";
import { LoginModal } from "./features/auth/LoginModal";
import { AnalyticsTab } from "./features/dashboard/AnalyticsTab";
import { HowItWorksTab } from "./features/guide/HowItWorksTab";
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

const DRAFT_STORAGE_KEY = "pinghr_send_draft";
const ROLE_CACHE_KEY = "pinghr_role_templates";
const SETTINGS_CACHE_KEY = "pinghr_user_settings";

function readRoleCache(): Record<string, RoleTemplate> {
  try {
    const raw = localStorage.getItem(ROLE_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeRoleCache(cache: Record<string, RoleTemplate>) {
  try {
    localStorage.setItem(ROLE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [authLoading, setAuthLoading] = useState(true);
  const [googleAuthConfigured, setGoogleAuthConfigured] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginReason, setLoginReason] = useState<string | undefined>(undefined);

  const [tab, setTab] = useState<TabId>("send");
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);

  const [settings, setSettings] = useState<Settings>(GUEST_DEFAULT_SETTINGS);
  const [stats, setStats] = useState<DashboardStats>(GUEST_DEFAULT_STATS);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [recruiters, setRecruiters] = useState<RecruiterItem[]>([]);

  const [rawEmails, setRawEmails] = useState("");
  const [position, setPosition] = useState(
    GUEST_DEFAULT_SETTINGS.defaultPosition
  );
  const [experience, setExperience] = useState(
    GUEST_DEFAULT_SETTINGS.defaultExperience
  );
  const [currentCompany, setCurrentCompany] = useState(
    GUEST_DEFAULT_SETTINGS.currentCompany
  );
  const [subject, setSubject] = useState(GUEST_DEFAULT_SETTINGS.defaultSubject);
  const [body, setBody] = useState(GUEST_DEFAULT_SETTINGS.defaultBody);
  const [sending, setSending] = useState(false);
  const [batchSummary, setBatchSummary] = useState<BatchSummary | null>(null);

  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const authError = new URLSearchParams(window.location.search).get(
    "authError"
  );

  useEffect(() => {
    if (authError) {
      setLoginModalOpen(true);
    }
  }, [authError]);

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), 5000);
    return () => clearTimeout(timer);
  }, [alert]);

  function restoreDraftIfPresent(fallbackSettings: Settings) {
    const rawDraft = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!rawDraft) {
      setPosition(fallbackSettings.defaultPosition || "");
      setExperience(fallbackSettings.defaultExperience || "");
      setCurrentCompany(fallbackSettings.currentCompany || "");
      setSubject(fallbackSettings.defaultSubject || "");
      setBody(fallbackSettings.defaultBody || "");
      return;
    }
    try {
      const draft = JSON.parse(rawDraft);
      setRawEmails(draft.rawEmails || "");
      setPosition(draft.position || fallbackSettings.defaultPosition || "");
      setExperience(
        draft.experience || fallbackSettings.defaultExperience || ""
      );
      setCurrentCompany(
        draft.currentCompany || fallbackSettings.currentCompany || ""
      );
      setSubject(draft.subject || fallbackSettings.defaultSubject || "");
      setBody(draft.body || fallbackSettings.defaultBody || "");
    } catch {
      setPosition(fallbackSettings.defaultPosition || "");
      setExperience(fallbackSettings.defaultExperience || "");
      setCurrentCompany(fallbackSettings.currentCompany || "");
      setSubject(fallbackSettings.defaultSubject || "");
      setBody(fallbackSettings.defaultBody || "");
    } finally {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    }
  }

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
            restoreDraftIfPresent(data.settings);
          });
        }
        restoreDraftIfPresent(GUEST_DEFAULT_SETTINGS);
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

  function saveDraftBeforeOAuth() {
    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        rawEmails,
        position,
        experience,
        currentCompany,
        subject,
        body,
      })
    );
  }

  function requireAuth(reason: string) {
    setLoginReason(reason);
    setLoginModalOpen(true);
  }

  async function handleLogout() {
    try {
      await logoutUser();
      setUser(null);
      setSettings(GUEST_DEFAULT_SETTINGS);
      setStats(GUEST_DEFAULT_STATS);
      setApplications([]);
      setRecruiters([]);
      setBatchSummary(null);
      setPosition(GUEST_DEFAULT_SETTINGS.defaultPosition);
      setExperience(GUEST_DEFAULT_SETTINGS.defaultExperience);
      setCurrentCompany(GUEST_DEFAULT_SETTINGS.currentCompany);
      setSubject(GUEST_DEFAULT_SETTINGS.defaultSubject);
      setBody(GUEST_DEFAULT_SETTINGS.defaultBody);
      setAlert({ msg: "Logged out successfully.", isError: false });
    } catch (err) {
      setAlert({
        msg: err instanceof Error ? err.message : "Logout failed",
        isError: true,
      });
    }
  }

  function handlePositionSwitch(nextRole: string) {
    const cache = readRoleCache();
    cache[position] = { subject, body };
    writeRoleCache(cache);

    const nextTpl = getRoleTemplate(nextRole, settings.templatesByRole, cache);
    setPosition(nextRole);
    setSubject(nextTpl.subject);
    setBody(nextTpl.body);
  }

  function handleSubjectChange(nextSubject: string) {
    setSubject(nextSubject);
    const cache = readRoleCache();
    cache[position] = { subject: nextSubject, body };
    writeRoleCache(cache);
  }

  function handleBodyChange(nextBody: string) {
    setBody(nextBody);
    const cache = readRoleCache();
    cache[position] = { subject, body: nextBody };
    writeRoleCache(cache);
  }

  function handleResetRoleTemplate() {
    const def = ROLE_TEMPLATES[position] || ROLE_TEMPLATES["Frontend Developer"];
    const cache = readRoleCache();
    delete cache[position];
    writeRoleCache(cache);
    setSubject(def.subject);
    setBody(def.body);
    setAlert({ msg: `Reset template for ${position}.`, isError: false });
  }

  async function handleSend(): Promise<boolean> {
    setSending(true);
    setAlert(null);
    try {
      const data = await sendApplications({
        rawEmails,
        position,
        experience,
        currentCompany,
        subject,
        body,
      });
      setBatchSummary(data.summary);
      setStats(data.stats);
      setApplications(data.applications || []);
      setRecruiters(data.recruiters || []);
      setRawEmails("");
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
      const updatedWithRoleMap: Settings = {
        ...updated,
        templatesByRole: {
          ...(updated.templatesByRole || {}),
          [updated.defaultPosition]: {
            subject: updated.defaultSubject,
            body: updated.defaultBody,
          },
        },
      };
      const data = await saveSettings(updatedWithRoleMap);
      const cache = readRoleCache();
      cache[data.settings.defaultPosition] = {
        subject: data.settings.defaultSubject,
        body: data.settings.defaultBody,
      };
      writeRoleCache(cache);
      try {
        localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data.settings));
      } catch {
        // ignore storage quota errors
      }
      setSettings(data.settings);
      setStats(data.stats);
      setPosition(data.settings.defaultPosition);
      setExperience(data.settings.defaultExperience);
      setCurrentCompany(data.settings.currentCompany);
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
      setSettings((prev) => ({
        ...prev,
        resumeFileName: data.resumeFileName,
      }));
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
        Loading PingHR...
      </div>
    );
  }

  return (
    <div className="app-wallpaper min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        <Header
          user={user}
          stats={stats}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenLogin={() =>
            requireAuth(
              "Sign in with your Gmail to send applications directly from your account."
            )
          }
          onLogout={handleLogout}
        />
        <TabNavigation activeTab={tab} onChange={setTab} />
        <AlertBanner alert={alert} />

        {tab === "send" && (
          <SendApplicationsTab
            isAuthenticated={Boolean(user)}
            settings={settings}
            rawEmails={rawEmails}
            position={position}
            experience={experience}
            currentCompany={currentCompany}
            subject={subject}
            body={body}
            sending={sending}
            batchSummary={batchSummary}
            onRawEmailsChange={setRawEmails}
            onPositionChange={handlePositionSwitch}
            onExperienceChange={setExperience}
            onCurrentCompanyChange={setCurrentCompany}
            onSubjectChange={handleSubjectChange}
            onBodyChange={handleBodyChange}
            onResetRoleTemplate={handleResetRoleTemplate}
            onRequireAuth={requireAuth}
            onSend={handleSend}
          />
        )}

        {tab === "dashboard" && <AnalyticsTab stats={stats} />}

        {tab === "history" && (
          <HistoryTab
            applications={applications}
            onStatusChange={handleStatusChange}
          />
        )}

        {tab === "recruiters" && <RecruitersTab recruiters={recruiters} />}

        {tab === "settings" && (
          <SettingsTab
            user={user}
            gmailConnected={Boolean(stats.gmailConnected)}
            settings={settings}
            saving={savingSettings}
            uploadingResume={uploadingResume}
            onRequireAuth={requireAuth}
            onSave={handleSaveSettings}
            onUploadResume={handleResumeUpload}
          />
        )}

        {tab === "how-it-works" && <HowItWorksTab onNavigate={setTab} />}
      </div>

      <Footer />

      <LoginModal
        open={loginModalOpen}
        googleAuthConfigured={googleAuthConfigured}
        authError={authError}
        reason={loginReason}
        onBeforeRedirect={saveDraftBeforeOAuth}
        onClose={() => setLoginModalOpen(false)}
      />
    </div>
  );
}
