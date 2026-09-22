import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function InstagramIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="12"
        cy="12"
        r="4.2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="17.4" cy="6.7" r="1.1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 8h3V4.5c-.52-.07-1.62-.17-3.1-.17-3.07 0-5.17 1.87-5.17 5.3V12H6.5v3.9h2.23V24h4.18v-8.1h3.47l.55-3.9h-4.02V10c0-1.13.31-2 1.09-2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function WhatsAppIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.5 3.5A11.8 11.8 0 0 0 12.08 0C5.52 0 .18 5.34.18 11.9c0 2.1.55 4.15 1.6 5.96L.08 24l6.28-1.65a11.9 11.9 0 0 0 5.71 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.48-8.41ZM12.08 21.8h-.01a9.86 9.86 0 0 1-5.02-1.37l-.36-.21-3.73.98 1-3.64-.24-.37a9.84 9.84 0 0 1-1.51-5.29C2.21 6.46 6.64 2.03 12.09 2.03c2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.64-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.03 1.01-1.03 2.47s1.06 2.87 1.21 3.07c.15.2 2.08 3.17 5.04 4.45.7.3 1.25.48 1.68.61.71.23 1.35.2 1.86.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Footer() {
  const { t } = useLanguage();

  const instagramUrl = "https://www.instagram.com/zavionofficial/";
  const facebookUrl =
    "https://www.facebook.com/profile.php?id=61594128434721";

  const whatsappUrl = "https://wa.me/919096127892";

  const mapsUrl =
    "https://www.google.com/maps/search/?api=1&query=City+Vista+Kharadi+Pune+411014";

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
              className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#C9A15A] px-7 py-3.5 font-semibold text-[#08070A] shadow-[0_10px_40px_rgba(201,161,90,0.12)] transition-all duration-300 hover:bg-[#E4C98A] hover:shadow-[0_12px_45px_rgba(201,161,90,0.22)]"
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

        <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-[1.35fr_0.75fr_1fr]">

          {/* =================================================
              BRAND
          ================================================== */}

          <div>

            <Link
              to="/"
              className="group inline-block"
            >

              <h2 className="text-2xl font-semibold tracking-[0.3em] transition-colors duration-300 group-hover:text-[#C9A15A]">
                ZAVION
              </h2>

              <p className="mt-2 text-[9px] uppercase tracking-[0.35em] text-[#C9A15A]">
                {t("footer.tagline")}
              </p>

            </Link>


            <p className="mt-7 max-w-sm text-sm leading-7 text-white/50">
              {t("footer.brandText")}
            </p>


            {/* =================================================
                SOCIAL / CONTACT BUTTONS
            ================================================== */}

            <div className="mt-8 flex flex-wrap items-center gap-3">

              {/* Instagram */}

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Zavion on Instagram"
                className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-white/55 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A15A]/50 hover:bg-[#C9A15A]/10 hover:text-[#C9A15A]"
              >
                <InstagramIcon />

                <span className="sr-only">
                  Instagram
                </span>
              </a>


              {/* Facebook */}

              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Zavion on Facebook"
                className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-white/55 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A15A]/50 hover:bg-[#C9A15A]/10 hover:text-[#C9A15A]"
              >
                <FacebookIcon />

                <span className="sr-only">
                  Facebook
                </span>
              </a>


              {/* WhatsApp */}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Zavion on WhatsApp"
                className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-white/55 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A15A]/50 hover:bg-[#C9A15A]/10 hover:text-[#C9A15A]"
              >
                <WhatsAppIcon />

                <span className="sr-only">
                  WhatsApp
                </span>
              </a>

            </div>


            {/* Social label */}

            <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-white/25">
              Connect with Zavion
            </p>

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

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3"
              >

                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-[#C9A15A]"
                />

                <div>

                  <p className="text-sm text-white/70 transition-colors duration-300 group-hover:text-[#C9A15A]">
                    {t("footer.location")}
                  </p>

                  <p className="mt-1 text-xs text-white/35">
                    {t("footer.country")}
                  </p>

                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-[#C9A15A]/70 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    Open in Maps
                    <ExternalLink size={11} />
                  </span>

                </div>

              </a>


              {/* Phone */}

              <a
                href="tel:+919096127892"
                className="group flex items-center gap-3 text-sm text-white/70 transition-colors duration-300 hover:text-[#C9A15A]"
              >

                <Phone
                  size={17}
                  className="shrink-0 text-[#C9A15A]"
                />

                +91 90961 27892

              </a>


              {/* Email */}

              <a
                href="mailto:info@zavion.in"
                className="group flex items-center gap-3 text-sm text-white/70 transition-colors duration-300 hover:text-[#C9A15A]"
              >

                <Mail
                  size={17}
                  className="shrink-0 text-[#C9A15A]"
                />

                info@zavion.in

              </a>


              {/* WhatsApp CTA */}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-2 inline-flex items-center gap-2 rounded-full border border-[#C9A15A]/25 bg-[#C9A15A]/5 px-4 py-2.5 text-xs font-medium text-[#C9A15A] transition-all duration-300 hover:border-[#C9A15A]/60 hover:bg-[#C9A15A]/10"
              >

                <MessageCircle size={15} />

                Chat on WhatsApp

                <ArrowUpRight
                  size={13}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />

              </a>

            </div>

          </div>

        </div>


        {/* =====================================================
            BOTTOM BAR
        ====================================================== */}

        <div className="mt-16 border-t border-white/10 pt-7">

          <div className="flex flex-col gap-5 text-xs text-white/35 sm:flex-row sm:items-center sm:justify-between">

            <p>
              © {new Date().getFullYear()} Zavion. {t("footer.rights")}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">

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