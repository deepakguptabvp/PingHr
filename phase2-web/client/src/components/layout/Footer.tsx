import { Heart } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="max-w-6xl w-full mx-auto px-4 pb-6 pt-2">
      <div className="bg-white/95 dark:bg-slate-800/75 backdrop-blur-xl border border-white dark:border-slate-700/70 rounded-2xl px-5 py-3.5 shadow-lg shadow-indigo-950/5 dark:shadow-black/20 grid grid-cols-1 sm:grid-cols-3 items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        {/* Left: Brand */}
        <div className="flex items-center justify-center sm:justify-start gap-2 font-medium">
          <img
            src="/favicon.svg"
            alt="PingHR"
            className="w-4 h-4 rounded-sm"
          />
          <span className="font-bold text-slate-900 dark:text-white">
            PingHR
          </span>
          <span className="text-slate-400 dark:text-slate-500">&bull;</span>
          <span>Job Application Automation</span>
        </div>

        {/* Center: Credit with Heart */}
        <p className="flex items-center justify-center gap-1.5 font-medium text-center">
          <span>Developed &amp; managed with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
          <span>by</span>
          <span className="font-bold text-slate-900 dark:text-white">
            Deepak Gupta
          </span>
        </p>

        {/* Right: Copyright */}
        <p className="font-medium text-center sm:text-right">
          &copy; {currentYear}{" "}
          <span className="font-bold text-slate-900 dark:text-white">
            PingHR
          </span>
          . All rights reserved.
        </p>
      </div>
    </footer>
  );
}
