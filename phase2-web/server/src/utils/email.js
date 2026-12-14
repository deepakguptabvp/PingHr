const GENERIC_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
  "rediffmail.com",
]);

export function parseEmailTokens(rawText) {
  return String(rawText || "")
    .replace(/mailto:/gi, "")
    .split(/[\s,;]+/)
    .map((s) => s.trim().replace(/^<|>$/g, ""))
    .filter(Boolean);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function inferCompanyFromEmail(email) {
  const domain = String(email.split("@")[1] || "").toLowerCase();
  if (!domain || GENERIC_DOMAINS.has(domain)) return "Generic";
  const mainPart = domain.split(".")[0] || domain;
  return mainPart.charAt(0).toUpperCase() + mainPart.slice(1);
}

export function applyTemplate(template, vars) {
  return String(template || "")
    .replace(/\{\{position\}\}/g, vars.position || "")
    .replace(/\{\{companyName\}\}/g, vars.companyName || "your organization")
    .replace(/\{\{experience\}\}/g, vars.experience || "")
    .replace(/\{\{currentCompany\}\}/g, vars.currentCompany || "my current organization")
    .replace(/\{\{candidateName\}\}/g, vars.candidateName || "");
}

export function formatHtmlBody(plainText) {
  const escaped = String(plainText || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  const paragraphs = escaped
    .split(/\n{2,}/)
    .map((p) => `<p style="margin: 0 0 12px 0;">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");

  return `<div style="font-family: Roboto, 'Segoe UI', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 1.65; color: #222222;">${paragraphs}</div>`;
}

export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}
