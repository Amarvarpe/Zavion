import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import PreferencesSwitcher from "./common/PreferencesSwitcher";

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();

  const navItems = [
    { name: t("nav.home"), path: "/" },
    { name: t("nav.spaces"), path: "/spaces" },
    { name: t("nav.about"), path: "/about" },
    { name: t("nav.gallery"), path: "/gallery" },
    { name: "Agaman AI", path: "/agaman" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0710]/95 text-white backdrop-blur-xl">

      <div className="mx-auto flex h-[82px] max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">

        {/* ================= LOGO ================= */}

        <Link
          to="/"
          className="group flex items-center"
          onClick={() => setMobileOpen(false)}
        >
          <img
             src="/images/zavion-logo-mark.png"
             alt="Zavion"
             className="
               h-12
               w-auto
               object-contain
             "
              />

          <span className="ml-3 hidden text-[19px] font-semibold tracking-[0.30em] bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-500 bg-clip-text text-transparent sm:block font-['Michroma']">
  ZAVION
</span>
        </Link>


        {/* ================= DESKTOP NAVIGATION ================= */}

        <nav className="hidden items-center gap-6 lg:flex">

          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative py-2 text-sm font-medium transition ${
                  isActive
                    ? "text-[#E4C98A]"
                    : "text-white/70 hover:text-white"
                }`
              }
            >
              {item.name}

              {/* Active underline */}
              <span
                className={({ isActive }) =>
                  isActive
                    ? "absolute -bottom-1 left-0 h-[1px] w-full bg-[#C9A15A]"
                    : "hidden"
                }
              />
            </NavLink>
          ))}

          <PreferencesSwitcher />

          {/* Enquire Button */}

          <Link
            to="/contact"
            className="group ml-1 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-5 py-2.5 text-sm font-semibold text-[#0A0710] shadow-[0_0_25px_rgba(201,161,90,0.18)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(201,161,90,0.3)]"
          >
            {t("nav.enquireNow")}

            <ArrowUpRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>

        </nav>


        {/* ================= MOBILE MENU BUTTON ================= */}

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:border-[#C9A15A]/50 hover:bg-white/10 lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>

      </div>


      {/* ================= MOBILE NAVIGATION ================= */}

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0A0710] lg:hidden">

          <nav className="mx-auto max-w-7xl px-5 py-6 sm:px-6">

            <div className="flex flex-col gap-2">

              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#6D3FA8]/20 text-[#E4C98A]"
                        : "text-white/70 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}

              <div className="mt-3">
                <PreferencesSwitcher variant="mobile" />
              </div>

              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-5 py-3.5 text-sm font-semibold text-[#0A0710]"
              >
                {t("nav.enquireNow")}
                <ArrowUpRight size={16} />
              </Link>

            </div>

          </nav>

        </div>
      )}

    </header>
  );
}

export default Navbar;
