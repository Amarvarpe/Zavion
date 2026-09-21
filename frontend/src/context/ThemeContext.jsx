import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "zavion-theme";

export const THEMES = [
  {
    id: "dark",
    labelKey: "themeDark",
    swatch: ["#0E0A15", "#C9A15A", "#6D3FA8"],
  },
  {
    id: "light",
    labelKey: "themeLight",
    swatch: ["#F7F4EE", "#A9761F", "#6D3FA8"],
  },
  {
    id: "bright",
    labelKey: "themeBright",
    swatch: ["#FFFFFF", "#B8790A", "#7C2DFF"],
  },
];

const ThemeContext = createContext(null);

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && THEMES.some((t) => t.id === stored)) return stored;
  } catch {
    /* localStorage unavailable — fall through to default */
  }
  return "dark";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore write errors (private browsing, quota, etc.) */
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      themes: THEMES,
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
