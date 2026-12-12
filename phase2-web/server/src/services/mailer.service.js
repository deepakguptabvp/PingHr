import fs from "node:fs";
import { google } from "googleapis";
import { isGoogleAuthConfigured } from "../config/env.js";
import { formatHtmlBody } from "../utils/email.js";
import { createOAuthClient } from "./auth.service.js";

function buildRawMimeMessage({
  from,
  to,
  subject,
  text,
  html,
  resumeFilePath,
  resumeFileName,
}) {
  const mixedBoundary = `pinghr_mixed_${Date.now()}`;
  const altBoundary = `pinghr_alt_${Date.now()}`;
  const hasAttachment = Boolean(resumeFilePath && fs.existsSync(resumeFilePath));

  const lines = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`,
    "MIME-Version: 1.0",
  ];

  if (hasAttachment) {
    lines.push(`Content-Type: multipart/mixed; boundary="${mixedBoundary}"`);
    lines.push("");
    lines.push(`--${mixedBoundary}`);
  }

  lines.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
  lines.push("");
  lines.push(`--${altBoundary}`);
  lines.push('Content-Type: text/plain; charset="UTF-8"');
  lines.push("Content-Transfer-Encoding: base64");
  lines.push("");
  lines.push(Buffer.from(text, "utf8").toString("base64"));
  lines.push("");
  lines.push(`--${altBoundary}`);
  lines.push('Content-Type: text/html; charset="UTF-8"');
  lines.push("Content-Transfer-Encoding: base64");
  lines.push("");
  lines.push(Buffer.from(html, "utf8").toString("base64"));
  lines.push("");
  lines.push(`--${altBoundary}--`);

  if (hasAttachment) {
    const fileBytes = fs.readFileSync(resumeFilePath).toString("base64");
    const safeFileName = (resumeFileName || "Resume.pdf").replace(/"/g, "");
    lines.push("");
    lines.push(`--${mixedBoundary}`);
    lines.push(`Content-Type: application/pdf; name="${safeFileName}"`);
    lines.push(
      `Content-Disposition: attachment; filename="${safeFileName}"`
    );
    lines.push("Content-Transfer-Encoding: base64");
    lines.push("");
    lines.push(fileBytes);
    lines.push("");
    lines.push(`--${mixedBoundary}--`);
  }

  return Buffer.from(lines.join("\r\n"))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function sendMail({
  user,
  to,
  subject,
  body,
  senderName,
  resumeFilePath,
  resumeFileName,
}) {
  const html = formatHtmlBody(body);
  const text = body.replace(/\*\*(.+?)\*\*/g, "$1");

  if (!isGoogleAuthConfigured() || !user?.refreshToken) {
    return { mode: "dry-run" };
  }

  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials({ refresh_token: user.refreshToken });

  const gmail = google.gmail({ version: "v1", auth: oauth2Client });
  const raw = buildRawMimeMessage({
    from: `"${senderName}" <${user.email}>`,
    to,
    subject,
    text,
    html,
    resumeFilePath,
    resumeFileName,
  });

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });

  return { mode: "gmail-oauth" };
}
