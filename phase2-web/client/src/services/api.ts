import type {
  ApplicationItem,
  AuthMeResponse,
  BatchSummary,
  BootstrapResponse,
  DashboardStats,
  RecruiterItem,
  Settings,
} from "../types";

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    ...options,
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Backend server returned an invalid response.");
    }
  } else if (!res.ok) {
    throw new Error("Backend server is not reachable. Start server on port 4000.");
  }
  if (!res.ok) {
    throw new Error(String(data.error || "Request failed"));
  }
  return data as T;
}

export function fetchAuthMe(): Promise<AuthMeResponse> {
  return requestJson<AuthMeResponse>("/api/auth/me");
}

export function logoutUser(): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>("/api/auth/logout", {
    method: "POST",
  });
}

export function fetchBootstrap(): Promise<BootstrapResponse> {
  return requestJson<BootstrapResponse>("/api/bootstrap");
}

export function sendApplications(payload: {
  rawEmails: string;
  position: string;
  experience: string;
  currentCompany: string;
  subject: string;
  body: string;
}): Promise<{
  summary: BatchSummary;
  stats: DashboardStats;
  applications: ApplicationItem[];
  recruiters: RecruiterItem[];
}> {
  return requestJson("/api/applications/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateApplicationStatus(
  id: string,
  appStatus: string
): Promise<{ ok: boolean; stats: DashboardStats }> {
  return requestJson(`/api/applications/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appStatus }),
  });
}

export function saveSettings(
  settings: Settings
): Promise<{ ok: boolean; settings: Settings; stats: DashboardStats }> {
  return requestJson("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
}

export function uploadResumePdf(
  file: File
): Promise<{ ok: boolean; resumeFileName: string }> {
  const formData = new FormData();
  formData.append("resume", file);
  return requestJson("/api/settings/resume", {
    method: "POST",
    body: formData,
  });
}
