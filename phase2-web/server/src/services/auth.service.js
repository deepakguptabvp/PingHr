import crypto from "node:crypto";
import { google } from "googleapis";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import {
  createDefaultSettings,
  readDb,
  writeDb,
} from "../repositories/db.repository.js";

const OAUTH_SCOPES = [
  "openid",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/gmail.send",
];

export function createOAuthClient() {
  return new google.auth.OAuth2(
    ENV.GOOGLE_CLIENT_ID,
    ENV.GOOGLE_CLIENT_SECRET,
    ENV.GOOGLE_REDIRECT_URI
  );
}

export function getGoogleAuthUrl() {
  const client = createOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: OAUTH_SCOPES,
  });
}

export async function handleGoogleCallback(code) {
  const client = createOAuthClient();
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);

  const oauth2 = google.oauth2({ version: "v2", auth: client });
  const { data: profile } = await oauth2.userinfo.get();

  const email = String(profile.email || "").toLowerCase();
  if (!email) {
    throw new Error("Could not read email from Google account.");
  }

  const db = readDb();
  let user = db.users.find((u) => u.email === email);

  if (user) {
    user.name = profile.name || user.name;
    user.picture = profile.picture || user.picture;
    if (tokens.refresh_token) {
      user.refreshToken = tokens.refresh_token;
    }
  } else {
    user = {
      id: crypto.randomUUID(),
      email,
      name: profile.name || email.split("@")[0],
      picture: profile.picture || "",
      refreshToken: tokens.refresh_token || "",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    db.settingsByUser[user.id] = createDefaultSettings(user.name);
  }

  writeDb(db);
  return user;
}

export function signSessionToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    ENV.JWT_SECRET,
    { expiresIn: "30d" }
  );
}

export function verifySessionToken(token) {
  return jwt.verify(token, ENV.JWT_SECRET);
}

export function findUserById(userId) {
  const db = readDb();
  return db.users.find((u) => u.id === userId) || null;
}
