import { useEffect, useRef, useState } from "react";
import { Check, Globe, Palette } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

/**
 * Compact "Theme" + "Language" control. Renders as two small pill buttons
 * that each open a dropdown panel. Designed to sit inline in the navbar
 * (desktop) or stack in the mobile menu.
 */
export default function PreferencesSwitcher({ variant = "navbar" }) {
  const { theme, setTheme, themes } = useTheme();
  const { language, setLanguage, languages, t } = useLanguage();
  const [openPanel, setOpenPanel] = useState(null); // "theme" | "language" | null
  const wrapRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpenPanel(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const activeTheme = themes.find((th) => th.id === theme);
  const activeLanguage = languages.find((l) => l.id === language);

  const isMobile = variant === "mobile";

  return (
    <div
      ref={wrapRef}
      className={
        isMobile
          ? "flex flex-col gap-2"
          : "relative flex items-center gap-2"
      }
    >
      {/* THEME TOGGLE */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenPanel((p) => (p === "theme" ? null : "theme"))}
          className={`flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/70 transition hover:border-[#C9A15A]/50 hover:text-white ${
            isMobile ? "w-full justify-between" : ""
          }`}
          aria-haspopup="listbox"
          aria-expanded={openPanel === "theme"}
        >
          <span className="flex items-center gap-2">
            <Palette size={14} />
            {t("prefs.theme")}
          </span>
          <span className="flex items-center gap-1.5 text-white/50">
            <span
              className="h-2.5 w-2.5 rounded-full border border-white/20"
              style={{ background: activeTheme?.swatch?.[0] }}
            />
            {t(`prefs.${activeTheme?.labelKey}`)}
          </span>
        </button>

        {openPanel === "theme" && (
          <div
            role="listbox"
            className={`z-50 rounded-2xl border border-white/10 bg-[#110D18] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] ${
              isMobile
                ? "relative mt-2 w-full"
                : "absolute right-0 top-full mt-2 w-48"
            }`}
          >
            {themes.map((th) => (
              <button
                key={th.id}
                type="button"
                role="option"
                aria-selected={theme === th.id}
                onClick={() => {
                  setTheme(th.id);
                  setOpenPanel(null);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  theme === th.id
                    ? "bg-[#6D3FA8]/25 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex overflow-hidden rounded-full border border-white/20">
                    {th.swatch.map((c, i) => (
                      <span
                        key={i}
                        className="h-4 w-2.5"
                        style={{ background: c }}
                      />
                    ))}
                  </span>
                  {t(`prefs.${th.labelKey}`)}
                </span>
                {theme === th.id && <Check size={15} className="text-[#E4C98A]" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* LANGUAGE TOGGLE */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenPanel((p) => (p === "language" ? null : "language"))}
          className={`flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/70 transition hover:border-[#C9A15A]/50 hover:text-white ${
            isMobile ? "w-full justify-between" : ""
          }`}
          aria-haspopup="listbox"
          aria-expanded={openPanel === "language"}
        >
          <span className="flex items-center gap-2">
            <Globe size={14} />
            {t("prefs.language")}
          </span>
          <span className="text-white/50">{activeLanguage?.nativeLabel}</span>
        </button>

        {openPanel === "language" && (
          <div
            role="listbox"
            className={`z-50 rounded-2xl border border-white/10 bg-[#110D18] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] ${
              isMobile
                ? "relative mt-2 w-full"
                : "absolute right-0 top-full mt-2 w-44"
            }`}
          >
            {languages.map((lng) => (
              <button
                key={lng.id}
                type="button"
                role="option"
                aria-selected={language === lng.id}
                onClick={() => {
                  setLanguage(lng.id);
                  setOpenPanel(null);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  language === lng.id
                    ? "bg-[#6D3FA8]/25 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{lng.nativeLabel}</span>
                {language === lng.id && <Check size={15} className="text-[#E4C98A]" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
