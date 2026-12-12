import nodemailer from "nodemailer";
import { ENV, isSmtpConfigured } from "../config/env.js";
import { formatHtmlBody } from "../utils/email.js";

export async function sendMail({
  to,
  subject,
  body,
  senderName,
  resumeFilePath,
  resumeFileName,
}) {
  const html = formatHtmlBody(body);
  const text = body.replace(/\*\*(.+?)\*\*/g, "$1");

  if (!isSmtpConfigured()) {
    return { mode: "dry-run" };
  }

  const transporter = nodemailer.createTransport({
    service: ENV.SMTP_SERVICE,
    auth: {
      user: ENV.SMTP_USER,
      pass: ENV.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"${senderName}" <${ENV.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  };

  if (resumeFilePath) {
    mailOptions.attachments = [
      {
        filename: resumeFileName || "Resume.pdf",
        path: resumeFilePath,
      },
    ];
  }

  await transporter.sendMail(mailOptions);
  return { mode: "smtp" };
}
