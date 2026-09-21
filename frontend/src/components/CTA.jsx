import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function CTA() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-[#08070A] px-6 py-24 text-center text-white">

      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#6D3FA8]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#C9A15A]/10 blur-[100px]" />

      <div className="relative mx-auto max-w-4xl">

        <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#E4C98A]">
          {t("cta.label")}
        </p>

        <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl lg:text-6xl">
          {t("cta.title1")}
          <span className="block zavion-gold-text">{t("cta.title2")}</span>
        </h2>

        <Link
          to="/contact"
          className="group mt-9 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-8 py-4 font-semibold text-[#08070A] shadow-[0_0_35px_rgba(225,171,66,0.25)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(225,171,66,0.4)]"
        >
          {t("common.enquireNow")}
          <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>

      </div>

    </section>
  );
}
