import { LogIn, MailCheck, ShieldCheck, Sparkles } from "lucide-react";
import { AlertBanner } from "../../components/ui/AlertBanner";
import type { AlertState } from "../../types";

interface LoginScreenProps {
  googleAuthConfigured: boolean;
  authError: string | null;
  alert?: AlertState | null;
}

export function LoginScreen({
  googleAuthConfigured,
  authError,
  alert = null,
}: LoginScreenProps) {
  return (
    <div className="app-wallpaper min-h-screen flex items-center justify-center px-4 py-10 text-slate-900">
      <AlertBanner alert={alert} />

      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/90 rounded-3xl p-8 shadow-2xl shadow-indigo-950/10">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white font-extrabold flex items-center justify-center text-2xl shadow-md shadow-violet-500/25">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight">
                Ping<span className="text-violet-600">HR</span>
              </h1>
              <span className="text-[11px] font-bold bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">
                v2.0
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Smart Job Application Automation
            </p>
          </div>
        </div>

        <h2 className="text-lg font-bold text-slate-900 mb-1.5">
          Sign in with your Gmail
        </h2>
        <p className="text-sm text-slate-600 mb-6">
          Send personalized job applications directly from your own Gmail,
          customize templates for your role, and track every recruiter reply.
        </p>

        <div className="space-y-2.5 mb-6 text-xs text-slate-700">
          <div className="flex items-center gap-2.5 bg-white/80 border border-slate-200/80 rounded-xl px-3.5 py-2.5 shadow-2xs">
            <MailCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Emails are sent directly from your own Gmail account</span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/80 border border-slate-200/80 rounded-xl px-3.5 py-2.5 shadow-2xs">
            <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
            <span>Your own custom templates, resume PDF &amp; analytics</span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/80 border border-slate-200/80 rounded-xl px-3.5 py-2.5 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Stays logged in for 30 days (auto-login)</span>
          </div>
        </div>

        {authError && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            Google sign-in failed ({authError}). Please try again.
          </div>
        )}

        {googleAuthConfigured ? (
          <a
            href="/api/auth/google"
            className="w-full inline-flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm px-5 py-3.5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
            </svg>
            <span>Login with Google</span>
            <LogIn className="w-4 h-4 text-slate-400" />
          </a>
        ) : (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1.5">
            <p className="font-bold">Google OAuth Setup Required</p>
            <p>
              Add <code>GOOGLE_CLIENT_ID</code> and{" "}
              <code>GOOGLE_CLIENT_SECRET</code> in{" "}
              <code>phase2-web/server/.env</code> and restart the backend to
              enable Google Sign-In.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
