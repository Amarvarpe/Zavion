import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-[#08070C] px-6 text-center text-white">

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D3FA8]/15 blur-[140px]" />

      <div className="relative">
        <p className="zavion-gold-text text-7xl font-bold">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em]">
          {t("notFound.title")}
        </h1>
        <p className="mt-3 text-white/45">
          {t("notFound.text")}
        </p>

        <Link
          to="/"
          className="group mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-7 py-3.5 font-semibold text-[#08070A] transition-all duration-300 hover:-translate-y-0.5"
        >
          {t("notFound.backHome")}
          <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

    </section>
  );
}
