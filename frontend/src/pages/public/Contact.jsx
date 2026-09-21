import EnquiryForm from "../../components/EnquiryForm.jsx";
import { Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function Contact() {
  const { t } = useLanguage();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08070C] text-white">

      <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-[#6D3FA8]/15 blur-[130px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-[#C9A15A]/10 blur-[130px]" />

      <section className="zavion-container relative grid gap-16 px-6 py-24 pt-32 sm:px-8 sm:pt-40 lg:grid-cols-2">

        <div>

          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-[#C9A15A]" />
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
              {t("contact.label")}
            </span>
          </div>

          <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
            {t("contact.title1")}
            <span className="block zavion-gold-text">{t("contact.title2")}</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-white/55">
            {t("contact.text")}
          </p>

          <div className="mt-10 space-y-5">

            <div className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-[#C9A15A]" />
              <div>
                <p className="text-sm text-white/75">{t("contact.location")}</p>
                <p className="mt-1 text-xs text-white/35">{t("contact.country")}</p>
              </div>
            </div>

            <a
              href="tel:+91906127892"
              className="flex items-center gap-3 text-sm text-white/75 transition hover:text-[#E4C98A]"
            >
              <Phone size={17} className="shrink-0 text-[#C9A15A]" />
              +91 90961 27892
            </a>

            <a
              href="mailto:info@zavion.in"
              className="flex items-center gap-3 text-sm text-white/75 transition hover:text-[#E4C98A]"
            >
              <Mail size={17} className="shrink-0 text-[#C9A15A]" />
              info@zavion.in
            </a>

          </div>

        </div>

        <div className="zavion-card p-7 sm:p-9">
          <EnquiryForm />
        </div>

      </section>

    </main>
  );
}
