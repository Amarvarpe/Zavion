import { useLanguage } from "../../context/LanguageContext";

function Gallery() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#0B0910] pt-24 text-white">
      {/* =====================================================
          HEADER
      ====================================================== */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="zavion-container">

          {/* SECTION HEADER */}
          <div className="zavion-section-header">
            <div className="zavion-section-label">
              <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#6D3FA8]">
                {t("gallery.label")}
              </span>
            </div>

            <h1 className="zavion-section-title">
              {t("gallery.title1")}
              <span className="text-[#E6C77A]">
                {" "}
                {t("gallery.title2")}
              </span>
            </h1>

            <p className="zavion-section-description">
              {t("gallery.description")}
            </p>
          </div>

          {/* =================================================
              GALLERY GRID
          ================================================== */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* =================================================
                OFFICE
            ================================================== */}
            <GalleryCard
              image="/images/office.png"
              title={t("gallery.officeTitle")}
              category={t("gallery.officeCategory")}
              description={t("gallery.officeDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

            {/* =================================================
                CLASSROOM
            ================================================== */}
            <GalleryCard
              image="/images/classroom.png"
              title={t("gallery.classroomTitle")}
              category={t("gallery.classroomCategory")}
              description={t("gallery.classroomDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

            {/* =================================================
                PODCAST
            ================================================== */}
            <GalleryCard
              image="/images/podcast.png"
              title={t("gallery.podcastTitle")}
              category={t("gallery.podcastCategory")}
              description={t("gallery.podcastDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

            {/* =================================================
                MEETING ROOM
            ================================================== */}
            <GalleryCard
              image="/images/meeting-room.png"
              title={t("gallery.meetingTitle")}
              category={t("gallery.meetingCategory")}
              description={t("gallery.meetingDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

          </div>
        </div>
      </section>
    </main>
  );
}


/* =========================================================
   GALLERY CARD
========================================================= */

function GalleryCard({
  image,
  title,
  category,
  description,
  exploreLabel,
}) {
  return (
    <article
      className="
        group
        relative
        overflow-hidden
        rounded-2xl
        bg-[#1B0C32]
        border
        border-white/5
        transition-all
        duration-500
        hover:border-[#6D3FA8]/40
        hover:shadow-[0_20px_60px_rgba(109,63,168,0.18)]
      "
    >
      {/* =====================================================
          IMAGE
      ====================================================== */}
      <div className="relative h-[360px] overflow-hidden sm:h-[400px]">

        <img
          src={image}
          alt={title}
          loading="lazy"
          className="
            h-full
            w-full
            object-cover
            transition-transform
            duration-700
            ease-out
            group-hover:scale-105
          "
        />

        {/* =================================================
            DARK GRADIENT OVERLAY
        ================================================== */}
        <div
          className="
            absolute
            inset-0
            bg-gradient-to-t
            from-black/85
            via-black/25
            to-transparent
          "
        />

        {/* =================================================
            TOP CATEGORY
        ================================================== */}
        <div className="absolute left-5 top-5">
          <span
            className="
              inline-flex
              rounded-full
              border
              border-white/20
              bg-black/45
              px-3
              py-1.5
              text-xs
              font-medium
              text-white
              backdrop-blur-md
            "
          >
            {category}
          </span>
        </div>

        {/* =================================================
            CARD CONTENT
        ================================================== */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">

          {/* TITLE */}
          <h2
            className="
              text-2xl
              font-semibold
              tracking-tight
              text-white
              sm:text-3xl
            "
          >
            {title}
          </h2>

          {/* DESCRIPTION */}
          <p
            className="
              mt-3
              max-w-lg
              text-sm
              leading-6
              text-white/75
            "
          >
            {description}
          </p>

          {/* =================================================
              EXPLORE BUTTON
          ================================================== */}
          <div className="mt-5">
            <span
              className="
                inline-flex
                items-center
                gap-2
                text-sm
                font-medium
                text-[#E0C27A]
                transition-colors
                duration-300
                group-hover:text-[#F0D58F]
              "
            >
              {exploreLabel}

              <span
                className="
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                "
              >
                →
              </span>
            </span>
          </div>

        </div>
      </div>
    </article>
  );
}

export default Gallery;