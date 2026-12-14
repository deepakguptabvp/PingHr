import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface SelectDropdownProps {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SelectDropdown({
  value,
  options,
  onChange,
  placeholder = "Select option",
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const allOptions =
    value && !options.includes(value) ? [value, ...options] : [...options];

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-sm text-left transition cursor-pointer ${
          open
            ? "border-violet-600 bg-white dark:bg-slate-900/80 ring-2 ring-violet-500/30"
            : "border-slate-300 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-900/55 hover:bg-white dark:hover:bg-slate-900/75"
        } text-slate-900 dark:text-slate-100`}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-violet-600 dark:text-violet-400" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl shadow-xl shadow-indigo-950/10 dark:shadow-black/40 p-1.5 space-y-0.5">
          {allOptions.map((opt) => {
            const selected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition cursor-pointer ${
                  selected
                    ? "bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-semibold"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70"
                }`}
              >
                <span className="truncate">{opt}</span>
                {selected && (
                  <Check className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
