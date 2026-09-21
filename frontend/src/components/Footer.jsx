import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#08070A] text-white">

      {/* =====================================================
          FOOTER CTA
      ====================================================== */}

      <div className="border-b border-white/10">

        <div className="zavion-footer-container px-6 py-20 sm:py-24 lg:px-8">

          <div className="mx-auto max-w-4xl text-center">

            <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#C9A15A]">
              {t("footer.ctaLabel")}
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl lg:text-6xl">
              {t("footer.ctaTitle1")}
              <span className="block text-[#C9A15A]">
                {t("footer.ctaTitle2")}
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/50">
              {t("footer.ctaText")}
            </p>

            <Link
              to="/contact"
              className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#C9A15A] px-7 py-3.5 font-semibold text-[#08070A] transition-all duration-300 hover:bg-[#E4C98A]"
            >
              {t("common.enquireNow")}

              <ArrowUpRight
                size={18}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>

          </div>

        </div>

      </div>


      {/* =====================================================
          MAIN FOOTER
      ====================================================== */}

      <div className="zavion-footer-container px-6 py-16 sm:py-20 lg:px-8">

        <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr]">


          {/* =================================================
              BRAND
          ================================================== */}

          <div>

            <Link
              to="/"
              className="inline-block"
            >

              <h2 className="text-2xl font-semibold tracking-[0.3em]">
                ZAVION
              </h2>

              <p className="mt-2 text-[9px] uppercase tracking-[0.35em] text-[#C9A15A]">
                {t("footer.tagline")}
              </p>

            </Link>


            <p className="mt-7 max-w-sm text-sm leading-7 text-white/50">
              {t("footer.brandText")}
            </p>


            {/* Social Links */}

            <div className="mt-7 flex items-center gap-3">

              <a
                href="#"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-xs font-semibold text-white/60 transition hover:border-[#C9A15A] hover:text-[#C9A15A]"
              >
                IG
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-xs font-semibold text-white/60 transition hover:border-[#C9A15A] hover:text-[#C9A15A]"
              >
                IN
              </a>

            </div>

          </div>


          {/* =================================================
              NAVIGATION
          ================================================== */}

          <div>

            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">
              {t("footer.exploreHeading")}
            </h3>

            <nav className="mt-6 flex flex-col gap-4">

              <FooterLink
                to="/"
                label={t("footer.navHome")}
              />

              <FooterLink
                to="/spaces"
                label={t("footer.navSpaces")}
              />

              <FooterLink
                to="/about"
                label={t("footer.navAbout")}
              />

              <FooterLink
                to="/gallery"
                label={t("footer.navGallery")}
              />

              <FooterLink
                to="/contact"
                label={t("footer.navContact")}
              />

            </nav>

          </div>


          {/* =================================================
              CONTACT
          ================================================== */}

          <div>

            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">
              {t("footer.getInTouch")}
            </h3>

            <div className="mt-6 space-y-5">

              {/* Location */}

              <div className="flex items-start gap-3">

                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-[#C9A15A]"
                />

                <div>

                  <p className="text-sm text-white/70">
                    {t("footer.location")}
                  </p>

                  <p className="mt-1 text-xs text-white/35">
                    {t("footer.country")}
                  </p>

                </div>

              </div>


              {/* Phone */}

              <a
                href="tel:+919096127892"
                className="flex items-center gap-3 text-sm text-white/70 transition hover:text-[#C9A15A]"
              >

                <Phone
                  size={17}
                  className="shrink-0 text-[#C9A15A]"
                />

                +91 9096127892

              </a>


              {/* Email */}

              <a
                href="mailto:info@zavion.in"
                className="flex items-center gap-3 text-sm text-white/70 transition hover:text-[#C9A15A]"
              >

                <Mail
                  size={17}
                  className="shrink-0 text-[#C9A15A]"
                />

                info@zavion.in

              </a>

            </div>

          </div>

        </div>


        {/* =================================================
            BOTTOM BAR
        ================================================== */}

        <div className="mt-16 border-t border-white/10 pt-7">

          <div className="flex flex-col gap-4 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">

            <p>
              © {new Date().getFullYear()} Zavion. {t("footer.rights")}
            </p>

            <div className="flex items-center gap-6">

              <Link
                to="/privacy"
                className="transition hover:text-white"
              >
                {t("footer.privacy")}
              </Link>

              <Link
                to="/terms"
                className="transition hover:text-white"
              >
                {t("footer.terms")}
              </Link>

            </div>

          </div>

        </div>

      </div>

    </footer>
  );
}


/* =========================================================
   FOOTER NAVIGATION LINK
========================================================= */

function FooterLink({ to, label }) {
  return (
    <Link
      to={to}
      className="group flex w-fit items-center gap-2 text-sm text-white/50 transition-all duration-300 hover:text-white"
    >

      <span>
        {label}
      </span>

      <ArrowUpRight
        size={14}
        className="opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
      />

    </Link>
  );
}


export default Footer;
