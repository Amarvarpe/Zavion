import { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";

const defaultGalleryImages = {
  office: "/images/office.png",
  classroom: "/images/classroom.png",
  podcast: "/images/podcast.png",
  "meeting-room": "/images/meeting-room.png",
};

const normalizeImages = (value, fallback) => {
  if (Array.isArray(value)) {
    const images = value.filter(
      (image) => typeof image === "string" && image.trim()
    );

    return images.length ? images : [fallback];
  }

  if (typeof value === "string" && value.trim()) {
    return [value];
  }

  return [fallback];
};

function Gallery() {
  const { t } = useLanguage();
  const [galleryImages, setGalleryImages] = useState(() =>
    Object.fromEntries(
      Object.entries(defaultGalleryImages).map(([key, image]) => [
        key,
        [image],
      ])
    )
  );

  useEffect(() => {
    let active = true;

    const loadGalleryImages = async () => {
      try {
        const response = await fetch("/media-manifest.json", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const manifest = await response.json();
        const assignedGallery = manifest.gallery || {};

        if (active) {
          setGalleryImages(
            Object.fromEntries(
              Object.entries(defaultGalleryImages).map(([key, fallback]) => [
                key,
                normalizeImages(assignedGallery[key], fallback),
              ])
            )
          );
        }
      } catch {
        // Keep the existing default Gallery images if the manifest is unavailable.
      }
    };

    loadGalleryImages();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#0B0910] pt-24 text-white">
      {/* HEADER */}
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="zavion-container">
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

          {/* GALLERY GRID */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            <GalleryCard
              images={galleryImages.office}
              title={t("gallery.officeTitle")}
              category={t("gallery.officeCategory")}
              description={t("gallery.officeDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

            <GalleryCard
              images={galleryImages.classroom}
              title={t("gallery.classroomTitle")}
              category={t("gallery.classroomCategory")}
              description={t("gallery.classroomDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

            <GalleryCard
              images={galleryImages.podcast}
              title={t("gallery.podcastTitle")}
              category={t("gallery.podcastCategory")}
              description={t("gallery.podcastDesc")}
              exploreLabel={t("gallery.exploreSpace")}
            />

            <GalleryCard
              images={galleryImages["meeting-room"]}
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
   GALLERY CARD WITH IMAGE SLIDER
========================================================= */

function GalleryCard({
  images = [],
  title,
  category,
  description,
  exploreLabel,
}) {
  const validImages = images.length ? images : ["/images/office.png"];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  const showPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? validImages.length - 1 : current - 1
    );
  };

  const showNext = () => {
    setActiveIndex((current) =>
      current === validImages.length - 1 ? 0 : current + 1
    );
  };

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
      <div className="relative h-[360px] overflow-hidden sm:h-[400px]">
        {/* ACTIVE IMAGE */}
        <img
          key={validImages[activeIndex]}
          src={validImages[activeIndex]}
          alt={`${title} photo ${activeIndex + 1}`}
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

        {/* DARK GRADIENT OVERLAY */}
        <div
          className="
            absolute
            inset-0
            bg-gradient-to-t
            from-black/85
            via-black/25
            to-transparent
            pointer-events-none
          "
        />

        {/* TOP CATEGORY */}
        <div className="absolute left-5 top-5 z-10">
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

        {/* SLIDER ARROWS */}
        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label={`Previous ${title} photo`}
              className="
                absolute
                left-3
                top-1/2
                z-20
                grid
                h-10
                w-10
                -translate-y-1/2
                place-items-center
                rounded-full
                border
                border-white/20
                bg-black/55
                text-2xl
                text-white
                backdrop-blur-md
                transition
                hover:border-[#E6C77A]
                hover:bg-black/80
              "
            >
              ‹
            </button>

            <button
              type="button"
              onClick={showNext}
              aria-label={`Next ${title} photo`}
              className="
                absolute
                right-3
                top-1/2
                z-20
                grid
                h-10
                w-10
                -translate-y-1/2
                place-items-center
                rounded-full
                border
                border-white/20
                bg-black/55
                text-2xl
                text-white
                backdrop-blur-md
                transition
                hover:border-[#E6C77A]
                hover:bg-black/80
              "
            >
              ›
            </button>
          </>
        )}

        {/* CARD CONTENT */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 sm:p-8">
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

          {/* IMAGE INDICATORS */}
          {validImages.length > 1 && (
            <div className="mt-4 flex items-center gap-2">
              {validImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show ${title} photo ${index + 1}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className={`h-2 rounded-full transition-all ${
                    activeIndex === index
                      ? "w-6 bg-[#E6C77A]"
                      : "w-2 bg-white/55 hover:bg-white"
                  }`}
                />
              ))}

              <span className="ml-2 text-xs text-white/65">
                {activeIndex + 1} / {validImages.length}
              </span>
            </div>
          )}

          {/* EXPLORE LABEL */}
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