import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";

import Hero from "../../components/Hero";
import SpaceCard from "../../components/SpaceCard";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";

function Home() {
  const { t } = useLanguage();
  const [spaces, setSpaces] = useState([]);

  // Same synced catalog data as the /spaces page and the admin dashboard.
  useEffect(() => {
    api.get("/spaces").then((r) => setSpaces(r.data.spaces || [])).catch(() => setSpaces([]));
  }, []);

  return (
    <main className="bg-[#08070C] text-[#FAF8F3]">

      {/* =====================================================
          HERO
      ====================================================== */}

      <Hero />


      {/* =====================================================
          ABOUT
      ====================================================== */}

      <section className="relative overflow-hidden px-6 py-24 sm:py-28 lg:px-8 lg:py-32">

        <div className="pointer-events-none absolute -left-40 top-1/3 h-72 w-72 rounded-full bg-[#6D3FA8]/10 blur-[120px]" />

        <div className="zavion-container relative">

          <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">

            {/* Small heading */}

            <div>

              <div className="flex items-center gap-3">

                <span className="h-px w-10 bg-[#C9A15A]" />

                <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
                  {t("home.aboutLabel")}
                </span>

              </div>

              <h2 className="mt-5 max-w-md text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl">
                {t("home.aboutTitle1")}
                <span className="block zavion-gold-text">
                  {t("home.aboutTitle2")}
                </span>
              </h2>

            </div>


            {/* Description */}

            <div className="max-w-2xl">

              <p className="text-lg leading-8 text-white/70">
                {t("home.aboutText1")}
              </p>

              <p className="mt-5 text-base leading-7 text-white/45">
                {t("home.aboutText2")}
              </p>


              <Link
                to="/about"
                className="group mt-8 inline-flex items-center gap-2 font-medium text-[#E4C98A] transition hover:text-white"
              >
                {t("home.discoverZavion")}

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />

              </Link>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          SPACES
      ====================================================== */}

      <section className="zavion-dark-section border-y border-white/10 px-6 py-24 sm:py-28 lg:px-8 lg:py-32">

        <div className="zavion-container">

          {/* Section heading */}

          <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

            <div>

              <div className="flex items-center gap-3">

                <span className="h-px w-10 bg-[#C9A15A]" />

                <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
                  {t("home.spacesLabel")}
                </span>

              </div>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
                {t("home.spacesTitle")}
              </h2>

              <p className="mt-4 max-w-xl text-base leading-7 text-white/45">
                {t("home.spacesText")}
              </p>

            </div>


            <Link
              to="/spaces"
              className="group inline-flex shrink-0 items-center gap-2 font-medium text-[#E4C98A] transition hover:text-white"
            >
              {t("home.viewAllSpaces")}

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />

            </Link>

          </div>


          {/* Cards */}

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

            {spaces.slice(0, 4).map((space) => (
              <SpaceCard
                key={space._id}
                space={space}
              />
            ))}

          </div>

        </div>

      </section>


      {/* =====================================================
          WHY ZAVION
      ====================================================== */}

      <section className="px-6 py-24 sm:py-28 lg:px-8 lg:py-32">

        <div className="zavion-container">

          <div className="max-w-2xl">

            <div className="flex items-center gap-3">

              <span className="h-px w-10 bg-[#C9A15A]" />

              <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
                {t("home.whyLabel")}
              </span>

            </div>

            <h2 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl">
              {t("home.whyTitle1")}
              <span className="block">
                {t("home.whyTitle2")}
              </span>
            </h2>

          </div>


          {/* Feature cards */}

          <div className="mt-12 grid gap-5 md:grid-cols-3">

            <FeatureCard
              title={t("home.featureFlexibleTitle")}
              text={t("home.featureFlexibleText")}
            />

            <FeatureCard
              title={t("home.featureProfessionalTitle")}
              text={t("home.featureProfessionalText")}
            />

            <FeatureCard
              title={t("home.featureReadyTitle")}
              text={t("home.featureReadyText")}
            />

          </div>

        </div>

      </section>


      {/* =====================================================
          HOW IT WORKS
      ====================================================== */}

      <section className="zavion-dark-section border-y border-white/10 px-6 py-24 sm:py-28 lg:px-8 lg:py-32">

        <div className="zavion-container">

          <div className="zavion-section-header">

            <div className="zavion-section-label">

              <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
                {t("home.processLabel")}
              </span>

            </div>

            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
              {t("home.processTitle")}
            </h2>

          </div>


          <div className="mt-14 grid gap-8 md:grid-cols-3">

            <ProcessStep
              number="01"
              title={t("home.step1Title")}
              text={t("home.step1Text")}
            />

            <ProcessStep
              number="02"
              title={t("home.step2Title")}
              text={t("home.step2Text")}
            />

            <ProcessStep
              number="03"
              title={t("home.step3Title")}
              text={t("home.step3Text")}
            />

          </div>

        </div>

      </section>


      {/* =====================================================
          CTA
      ====================================================== */}

      <section className="relative overflow-hidden bg-[#08070A] px-6 py-24 text-white sm:py-28 lg:px-8 lg:py-32">

        {/* background glow */}

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#6D3FA8]/20 blur-[100px]" />

        <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#C9A15A]/10 blur-[100px]" />


        <div className="relative mx-auto max-w-4xl text-center">

          <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#E4C98A]">
            {t("home.ctaLabel")}
          </p>

          <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
            {t("home.ctaTitle1")}
            <span className="block zavion-gold-text">
              {t("home.ctaTitle2")}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">
            {t("home.ctaText")}
          </p>


          <Link
            to="/contact"
            className="group mt-9 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-7 py-4 font-semibold text-[#08070A] shadow-[0_0_35px_rgba(225,171,66,0.25)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(225,171,66,0.4)]"
          >
            {t("common.enquireNow")}

            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />

          </Link>

        </div>

      </section>

    </main>
  );
}


/* =========================================================
   FEATURE CARD
========================================================= */

function FeatureCard({ title, text }) {
  return (
    <div className="zavion-card p-7">

      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A15A] to-[#E4C98A] text-[#08070A]">

        <Check size={18} />

      </div>

      <h3 className="mt-7 text-xl font-semibold text-white">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-white/50">
        {text}
      </p>

    </div>
  );
}


/* =========================================================
   PROCESS STEP
========================================================= */

function ProcessStep({ number, title, text }) {
  return (
    <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-7 backdrop-blur-sm">

      <span className="text-sm font-semibold tracking-[0.15em] text-[#C9A15A]">
        {number}
      </span>

      <h3 className="mt-8 text-2xl font-semibold text-white">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-white/50">
        {text}
      </p>

    </div>
  );
}


export default Home;
