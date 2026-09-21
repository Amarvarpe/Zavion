import { createContext, useContext, useEffect, useMemo, useState } from "react";
import translations from "../i18n/translations";

const STORAGE_KEY = "zavion-language";

export const LANGUAGES = [
  { id: "en", label: "English", nativeLabel: "English" },
  { id: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { id: "mr", label: "Marathi", nativeLabel: "मराठी" },
];

const LanguageContext = createContext(null);

function getInitialLanguage() {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && LANGUAGES.some((l) => l.id === stored)) return stored;
  } catch {
    /* localStorage unavailable — fall through to default */
  }
  return "en";
}

function resolve(dict, key) {
  return key
    .split(".")
    .reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    document.documentElement.setAttribute("lang", language);
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* ignore write errors */
    }
  }, [language]);

  const t = useMemo(() => {
    return (key, vars) => {
      const value =
        resolve(translations[language], key) ?? resolve(translations.en, key) ?? key;

      if (typeof value === "string" && vars) {
        return Object.keys(vars).reduce(
          (str, varKey) => str.replaceAll(`{${varKey}}`, vars[varKey]),
          value,
        );
      }

      return value;
    };
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      languages: LANGUAGES,
      t,
    }),
    [language, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
}
