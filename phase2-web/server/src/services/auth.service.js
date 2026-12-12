import { google } from "googleapis";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import {
  findUserById as findUserInRepo,
  upsertGoogleUser,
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

  return upsertGoogleUser({
    email,
    name: profile.name || email.split("@")[0],
    picture: profile.picture || "",
    refreshToken: tokens.refresh_token || "",
  });
}

export function signSessionToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, ENV.JWT_SECRET, {
    expiresIn: "30d",
  });
}

export function verifySessionToken(token) {
  return jwt.verify(token, ENV.JWT_SECRET);
}

export function findUserById(userId) {
  return findUserInRepo(userId);
}
