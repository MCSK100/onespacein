import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { ThemeContext, useTheme, type ResolvedTheme, type ThemeMode } from "./theme-context";

const STORAGE_KEY = "worksphere-theme";

function storedMode(): ThemeMode {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" || value === "system" ? value : "system";
  } catch {
    return "system";
  }
}

/** Applied before first paint by the inline script in index.html; this keeps React state in sync. */
function initialMode(): ThemeMode {
  const attr = document.documentElement.dataset.themeMode;
  return attr === "light" || attr === "dark" || attr === "system" ? attr : storedMode();
}

function systemPrefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolve(mode: ThemeMode): ResolvedTheme {
  return mode === "system" ? (systemPrefersDark() ? "dark" : "light") : mode;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(initialMode);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolve(initialMode()));

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the toggle still applies for the session.
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = resolve(mode);
      setResolvedTheme(resolved);
      document.documentElement.classList.toggle("dark", resolved === "dark");
      document.documentElement.dataset.themeMode = mode;
      document.documentElement.style.colorScheme = resolved;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [mode]);

  const value = useMemo(() => ({ mode, resolvedTheme, setMode }), [mode, resolvedTheme, setMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

const MODE_OPTIONS: Array<{ value: ThemeMode; label: string; Icon: typeof Sun }> = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "system", label: "System", Icon: Monitor },
  { value: "dark", label: "Dark", Icon: Moon },
];

/**
 * Theme switcher for the sidebar. Expanded: labelled Light / System / Dark segmented control.
 * Collapsed: a single icon button that cycles the mode.
 */
export function ThemeToggle({ collapsed = false }: { collapsed?: boolean }) {
  const { mode, setMode, resolvedTheme } = useTheme();

  if (collapsed) {
    const next: ThemeMode = mode === "light" ? "dark" : mode === "dark" ? "system" : "light";
    const Icon = mode === "dark" ? Moon : mode === "light" ? Sun : Monitor;
    return (
      <button
        type="button"
        onClick={() => setMode(next)}
        aria-label={`Theme: ${mode}. Switch theme.`}
        title={`Theme: ${mode}`}
        className="grid h-10 w-10 place-items-center rounded-xl text-sub transition-colors hover:bg-raised2 hover:text-ink"
      >
        <Icon size={18} className="shrink-0" />
        <span className="sr-only">Resolved theme: {resolvedTheme}</span>
      </button>
    );
  }

  return (
    <div>
      <p className="mb-2 px-1 text-xs font-semibold text-sub">Theme</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-raised2 p-1" role="group" aria-label="Color theme">
        {MODE_OPTIONS.map(({ value, label, Icon }) => {
          const active = mode === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(value)}
              className={`flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
                active ? "bg-surface text-ink shadow-sm" : "text-sub hover:text-ink"
              }`}
            >
              <Icon size={14} className="shrink-0" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
