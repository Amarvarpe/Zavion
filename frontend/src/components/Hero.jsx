import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  GraduationCap,
  Mic2,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative min-h-[calc(100vh-94px)] overflow-hidden bg-[#05030A] text-white">

      {/* =========================================================
          BACKGROUND
      ========================================================= */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">

        {/* Purple atmosphere */}
        <div className="absolute -right-[12%] top-[5%] h-[650px] w-[650px] rounded-full bg-[#5B1AA8]/20 blur-[150px]" />

        <div className="absolute right-[15%] bottom-[-15%] h-[550px] w-[550px] rounded-full bg-[#7C2DFF]/15 blur-[140px]" />

        {/* Gold atmosphere */}
        <div className="absolute left-[-15%] bottom-[-25%] h-[500px] w-[500px] rounded-full bg-[#D99A2B]/10 blur-[150px]" />

        <div className="absolute right-[30%] top-[10%] h-[350px] w-[350px] rounded-full bg-[#F5C85B]/5 blur-[120px]" />

        {/* Subtle grid */}
        <div
          className="
            absolute inset-0
            opacity-[0.16]
            bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)]
            bg-[size:70px_70px]
          "
        />

        {/* Vertical light beams */}
        <div className="absolute left-[36%] top-0 h-[70%] w-px bg-gradient-to-b from-transparent via-[#C99A3D]/20 to-transparent" />

        <div className="absolute left-[58%] top-0 h-[80%] w-px bg-gradient-to-b from-transparent via-[#A855F7]/20 to-transparent" />

        {/* Bottom glow */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#C58B2C]/10 to-transparent" />

      </div>


      {/* =========================================================
          MAIN CONTENT
      ========================================================= */}

      <div className="relative mx-auto flex min-h-[calc(100vh-94px)] w-full max-w-[1440px] items-center px-6 py-16 sm:px-10 lg:px-16">

        <div className="grid w-full items-center gap-16 lg:grid-cols-[0.95fr_1.05fr] xl:gap-8">


          {/* =====================================================
              LEFT CONTENT
          ===================================================== */}

          <div className="relative z-20 max-w-[690px]">

            {/* Eyebrow */}

            <div className="mb-8 flex items-center gap-4">

              <span
                className="
                  h-px w-14
                  bg-gradient-to-r
                  from-[#D9A441]
                  to-[#B45CFF]
                "
              />

              <span className="text-[12px] font-semibold uppercase tracking-[0.32em] text-[#F3D477]">
                {t("hero.eyebrow")}
              </span>

            </div>


            {/* Heading */}

            <h1
              className="
                text-[54px]
                font-semibold
                leading-[0.98]
                tracking-[-0.045em]

                sm:text-[68px]

                md:text-[78px]

                lg:text-[76px]

                xl:text-[86px]
              "
            >

              <span className="block text-white">
                {t("hero.titleLine1")}
              </span>

              <span
                className="
                  block
                  bg-gradient-to-r
                  from-[#F7D66C]
                  via-[#DDA63B]
                  to-[#C27CFF]
                  bg-clip-text
                  text-transparent
                "
              >
                {t("hero.titleLine2")}
              </span>

            </h1>


            {/* Description */}

            <p className="mt-8 max-w-[640px] text-[16px] leading-8 text-white/65 sm:text-[18px]">
              {t("hero.description")}
            </p>


            {/* Buttons */}

            <div className="mt-10 flex flex-wrap items-center gap-5">

              <Link
                to="/spaces"
                className="
                  group
                  inline-flex
                  h-16
                  items-center
                  gap-4
                  rounded-full
                  bg-gradient-to-r
                  from-[#DCA83F]
                  to-[#F4CF6C]
                  px-8
                  text-[16px]
                  font-semibold
                  text-[#09070A]
                  shadow-[0_0_35px_rgba(225,171,66,0.28)]
                  transition
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-[0_0_45px_rgba(225,171,66,0.42)]
                "
              >

                {t("hero.exploreSpaces")}

                <ArrowRight
                  size={20}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />

              </Link>


              <Link
                to="/contact"
                className="
                  group
                  inline-flex
                  h-16
                  items-center
                  gap-3
                  rounded-full
                  border
                  border-[#8B42C8]/60
                  bg-white/[0.015]
                  px-8
                  text-[16px]
                  font-medium
                  text-white
                  transition
                  duration-300
                  hover:border-[#D8A744]
                  hover:bg-white/[0.04]
                "
              >

                {t("hero.talkToUs")}

                <ArrowUpRight
                  size={19}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />

              </Link>

            </div>


            {/* =================================================
                TRUST STATS
            ================================================= */}

            <div className="mt-16 max-w-[660px] border-t border-white/10 pt-7">

              <div className="grid grid-cols-3">

                {/* Flexible */}

                <div className="border-r border-white/10 pr-5">

                  <p className="text-[20px] font-semibold sm:text-[21px]">
                    {t("hero.statFlexible")}
                  </p>

                  <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/40 sm:text-[11px]">
                    {t("hero.statFlexibleSub")}
                  </p>

                </div>


                {/* Ready */}

                <div className="border-r border-white/10 px-5">

                  <p className="text-[20px] font-semibold sm:text-[21px]">
                    {t("hero.statReady")}
                  </p>

                  <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/40 sm:text-[11px]">
                    {t("hero.statReadySub")}
                  </p>

                </div>


                {/* Premium */}

                <div className="pl-5">

                  <p className="text-[20px] font-semibold sm:text-[21px]">
                    {t("hero.statPremium")}
                  </p>

                  <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/40 sm:text-[11px]">
                    {t("hero.statPremiumSub")}
                  </p>

                </div>

              </div>

            </div>

          </div>


          {/* =====================================================
              RIGHT LOGO EXPERIENCE
          ===================================================== */}

          <div className="relative hidden min-h-[650px] items-center justify-center lg:flex">

            {/* Large outer gold ring */}

            <div
              className="
                absolute
                h-[590px]
                w-[590px]
                rounded-full
                border
                border-[#C99639]/35
              "
            />

            {/* Purple inner ring */}

            <div
              className="
                absolute
                h-[470px]
                w-[470px]
                rounded-full
                border
                border-[#8A3DDB]/35
              "
            />

            {/* Inner glow */}

            <div
              className="
                absolute
                h-[360px]
                w-[360px]
                rounded-full
                bg-[#7026A8]/15
                blur-[55px]
              "
            />


            {/* =================================================
                LOGO
            ================================================= */}

            <div className="relative z-10">

              {/* Gold glow behind logo */}

              <div
                className="
                  absolute
                  left-1/2
                  top-1/2
                  h-[350px]
                  w-[350px]
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  bg-[#E5A93A]/10
                  blur-[70px]
                "
              />

              <img
                src="/images/zavion-logo-mark.png"
                alt="Zavion"
                className="
                  relative
                  z-10
                  h-auto
                  w-[300px]
                  max-w-[60vw]
                  object-contain
                  drop-shadow-[0_0_30px_rgba(221,163,57,0.25)]
                "
              />

              <p
                  relative
                  className="
                  z-10
                  mt-6
                  text-center
                  text-[34px]
                  font-normal
                  tracking-[0.30em]
                  bg-gradient-to-r
                  from-yellow-400
                  via-pink-300
                  to-purple-500
                  bg-clip-text
                  text-transparent
                  font-['Michroma']
                "
              >
                ZAVION
              </p>

              <p
                className="
                  relative
                  z-10
                  mt-2
                  text-center
                  text-[11px]
                  font-medium
                  uppercase
                  tracking-[0.4em]
                  text-[#E4C98A]/80
                "
              >
                {t("hero.tagline")}
              </p>

            </div>


            {/* =================================================
                OFFICE CARD
            ================================================= */}

            <div
              className="
                absolute
                left-[2%]
                top-[20%]
                z-20
                w-[150px]
                rounded-[20px]
                border
                border-white/10
                bg-[#110D18]/85
                p-5
                shadow-[0_20px_50px_rgba(0,0,0,0.35)]
                backdrop-blur-xl
              "
            >

              <Building2
                size={26}
                strokeWidth={1.7}
                className="text-[#E8B943]"
              />

              <p className="mt-4 text-[16px] font-semibold">
                {t("hero.cardOffice")}
              </p>

              <p className="mt-1 text-[13px] text-white/40">
                {t("hero.cardOfficeSub")}
              </p>

            </div>


            {/* =================================================
                CLASSROOM CARD
            ================================================= */}

            <div
              className="
                absolute
                right-[1%]
                top-[13%]
                z-20
                w-[155px]
                rounded-[20px]
                border
                border-[#8C42C7]/25
                bg-[#110D18]/85
                p-5
                shadow-[0_20px_50px_rgba(0,0,0,0.35)]
                backdrop-blur-xl
              "
            >

              <GraduationCap
                size={27}
                strokeWidth={1.7}
                className="text-[#F0C44F]"
              />

              <p className="mt-4 text-[16px] font-semibold">
                {t("hero.cardClassroom")}
              </p>

              <p className="mt-1 text-[13px] text-white/40">
                {t("hero.cardClassroomSub")}
              </p>

            </div>


            {/* =================================================
                STUDIO CARD
            ================================================= */}

            <div
              className="
                absolute
                bottom-[15%]
                right-[2%]
                z-20
                w-[145px]
                rounded-[20px]
                border
                border-[#8C42C7]/25
                bg-[#110D18]/85
                p-5
                shadow-[0_20px_50px_rgba(0,0,0,0.35)]
                backdrop-blur-xl
              "
            >

              <Mic2
                size={27}
                strokeWidth={1.7}
                className="text-[#B45CFF]"
              />

              <p className="mt-4 text-[16px] font-semibold">
                {t("hero.cardStudio")}
              </p>

              <p className="mt-1 text-[13px] text-white/40">
                {t("hero.cardStudioSub")}
              </p>

            </div>


            {/* =================================================
                GOLD LIGHT POINTS
            ================================================= */}

            <span className="absolute left-[12%] top-[46%] h-2 w-2 rounded-full bg-[#F1C04B] shadow-[0_0_18px_#F1C04B]" />

            <span className="absolute right-[17%] top-[26%] h-2 w-2 rounded-full bg-[#B45CFF] shadow-[0_0_18px_#B45CFF]" />

            <span className="absolute bottom-[26%] left-[23%] h-2 w-2 rounded-full bg-[#E4AA3B] shadow-[0_0_18px_#E4AA3B]" />


            {/* =================================================
                BOTTOM PLATFORM GLOW
            ================================================= */}

            <div
              className="
                absolute
                bottom-[6%]
                left-1/2
                h-10
                w-[520px]
                -translate-x-1/2
                rounded-[50%]
                border
                border-[#D79D39]/30
                bg-[#D79D39]/10
                shadow-[0_0_45px_rgba(218,157,57,0.28)]
                blur-[1px]
              "
            />

            <div
              className="
                absolute
                bottom-[8%]
                left-1/2
                h-1
                w-[280px]
                -translate-x-1/2
                rounded-full
                bg-[#F0B93F]
                shadow-[0_0_25px_8px_rgba(240,185,63,0.3)]
              "
            />

          </div>

        </div>

      </div>


      {/* Bottom fade */}

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#05030A] to-transparent" />

    </section>
  );
}

export default Hero;
