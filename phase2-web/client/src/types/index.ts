export type TabId =
  | "send"
  | "dashboard"
  | "history"
  | "recruiters"
  | "settings"
  | "how-it-works";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

export interface AuthMeResponse {
  authenticated: boolean;
  googleAuthConfigured: boolean;
  user: AuthUser | null;
}

export interface AlertState {
  msg: string;
  isError: boolean;
}

export interface Settings {
  candidateName: string;
  defaultPosition: string;
  defaultExperience: string;
  currentCompany: string;
  defaultSubject: string;
  defaultBody: string;
  templatesByRole?: Record<string, { subject: string; body: string }>;
  cooldownDays: number;
  followupDays: number;
  dailyLimit: number;
  resumeFileName: string;
  resumeFilePath: string;
}

export interface DashboardStats {
  appliedToday: number;
  appliedWeek: number;
  appliedMonth: number;
  totalRecruiters: number;
  totalSent: number;
  totalFailed: number;
  interviews: number;
  pendingFollowups: number;
  dailyLimit: number;
  gmailConnected: boolean;
  statusBreakdown: Record<string, number>;
  dailyChart: { date: string; count: number }[];
}

export interface ApplicationItem {
  id: string;
  date: string;
  timestamp: string;
  email: string;
  company: string;
  position: string;
  subject: string;
  emailStatus: "Sent" | "Duplicate" | "Failed";
  appStatus: string;
  followupDate: string;
  notes: string;
}

export interface RecruiterItem {
  email: string;
  company: string;
  firstApplied: string;
  lastApplied: string;
  totalApplications: number;
  lastStatus: string;
}

export interface BatchSummary {
  totalEntered: number;
  sent: number;
  duplicateSkipped: number;
  invalid: number;
  failed: number;
  details: {
    email: string;
    company: string;
    status: "Sent" | "Duplicate" | "Invalid" | "Failed";
    reason: string;
  }[];
}

export interface BootstrapResponse {
  settings: Settings;
  stats: DashboardStats;
  applications: ApplicationItem[];
  recruiters: RecruiterItem[];
}
