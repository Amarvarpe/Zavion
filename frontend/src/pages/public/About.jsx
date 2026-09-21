import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function About() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#08070C] text-white">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <section className="relative overflow-hidden px-6 pb-16 pt-32 sm:px-8 sm:pt-40">

        <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#6D3FA8]/15 blur-[130px]" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-[#C9A15A]/10 blur-[130px]" />

        <div className="zavion-container relative">

          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-[#C9A15A]" />
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
              {t("about.label")}
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
            {t("about.title1")}
            <span className="block zavion-gold-text">{t("about.title2")}</span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/55">
            {t("about.intro")}
          </p>

        </div>

      </section>


      {/* =====================================================
          STORY
      ====================================================== */}

      <section className="border-y border-white/10 px-6 py-20 sm:px-8 sm:py-24">

        <div className="zavion-container grid gap-14 lg:grid-cols-2 lg:gap-24">

          <div className="space-y-6 text-lg leading-8 text-white/65">
            <p>
              {t("about.story1")}
            </p>
            <p>
              {t("about.story2")}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ValueCard
              title={t("about.valueFlexTitle")}
              text={t("about.valueFlexText")}
            />
            <ValueCard
              title={t("about.valuePremiumTitle")}
              text={t("about.valuePremiumText")}
            />
            <ValueCard
              title={t("about.valueReadyTitle")}
              text={t("about.valueReadyText")}
            />
            <ValueCard
              title={t("about.valueBuiltTitle")}
              text={t("about.valueBuiltText")}
            />
          </div>

        </div>

      </section>


      {/* =====================================================
          CTA
      ====================================================== */}

      <section className="relative overflow-hidden px-6 py-24 text-center sm:px-8">

        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] -translate-x-1/2 rounded-full bg-[#6D3FA8]/15 blur-[120px]" />

        <div className="zavion-container relative">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            {t("about.ctaTitle")}
          </h2>

          <Link
            to="/contact"
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-7 py-3.5 font-semibold text-[#08070A] transition-all duration-300 hover:-translate-y-0.5"
          >
            {t("common.enquireNow")}
            <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

      </section>

    </main>
  );
}

function ValueCard({ title, text }) {
  return (
    <div className="zavion-card p-6">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#E4C98A] text-[#08070A]">
        <Check size={16} />
      </div>
      <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/50">{text}</p>
    </div>
  );
}
