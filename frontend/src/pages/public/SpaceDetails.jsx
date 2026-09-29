import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const minutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export default function SpaceDetails() {
  const { id } = useParams();
  const { t } = useLanguage();

  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(todayKey);
  const [schedule, setSchedule] = useState(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);

  // Space details image slider
  const [images, setImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setLoading(true);

    api
      .get("/spaces")
      .then((r) =>
        setS((r.data.spaces || []).find((x) => x._id === id) || null)
      )
      .catch(() => setS(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;

    setScheduleLoading(true);

    api
      .get(`/availability?spaceId=${id}&date=${date}`)
      .then((r) => setSchedule(r.data))
      .catch(() => setSchedule(null))
      .finally(() => setScheduleLoading(false));
  }, [id, date]);

  // Load the original space image and images assigned in Media Manager.
  useEffect(() => {
    if (!s) return;

    let cancelled = false;

    const loadAssignedImages = async () => {
      try {
        const response = await fetch("/media-manifest.json", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Could not load media manifest.");
        }

        const manifest = await response.json();
        const assignedImages = manifest.spaces?.[s.catalogId];

        const uploadedImages = Array.isArray(assignedImages)
          ? assignedImages
          : assignedImages
            ? [assignedImages]
            : [];

        // Always keep the original image first.
        // Add uploaded images after it and remove duplicates.
        const combinedImages = [
          s.image,
          ...uploadedImages,
        ].filter(Boolean);

        if (!cancelled) {
          setImages([...new Set(combinedImages)]);
          setActiveImageIndex(0);
        }
      } catch {
        // If the manifest cannot be loaded, show the original image.
        if (!cancelled) {
          setImages(s.image ? [s.image] : []);
          setActiveImageIndex(0);
        }
      }
    };

    loadAssignedImages();

    return () => {
      cancelled = true;
    };
  }, [s]);

  const availableSlots = useMemo(() => {
    if (!schedule || !s?.available || schedule.dayStatus === "closed") {
      return [];
    }

    const raw =
      schedule.dayStatus === "custom"
        ? (schedule.slots || []).filter((x) => x.status === "available")
        : [];

    if (schedule.dayStatus !== "custom") return [];

    return raw.filter(
      (slot) =>
        slot.endTime &&
        slot.startTime &&
        minutes(slot.endTime) > minutes(slot.startTime)
    );
  }, [schedule, s]);

  if (loading) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#08070C] p-24 text-white/45">
        {t("common.loading")}
      </section>
    );
  }

  if (!s) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#08070C] p-24 text-white">
        <h1 className="text-4xl font-semibold">
          {t("spaceDetails.spaceNotFound")}
        </h1>
      </section>
    );
  }

  const dayLabel =
    schedule?.dayStatus === "closed" || !s.available || schedule?.booked
      ? t("spaces.unavailable")
      : schedule?.dayStatus === "custom"
        ? availableSlots.length === 1
          ? t("spaces.slotAvailable")
          : t("spaces.slotsAvailable", { count: availableSlots.length })
        : t("spaces.availableAllDay");

  const showPreviousImage = () => {
    setActiveImageIndex((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
  };

  const showNextImage = () => {
    setActiveImageIndex((current) => (current + 1) % images.length);
  };

  return (
    <main className="min-h-screen bg-[#08070C] pt-24 text-white">
      <section className="zavion-container px-4 py-16 sm:px-6 lg:px-8">
        <Link
          to="/spaces"
          className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          {t("spaceDetails.backToSpaces")}
        </Link>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Space image slider */}
          <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#291344] via-[#170B28] to-[#08070A] lg:min-h-[650px]">
            {images.length > 0 && (
              <img
                src={images[activeImageIndex]}
                alt={`${s.name} - Image ${activeImageIndex + 1}`}
                className="absolute inset-0 h-full w-full object-cover"
                onError={(e) => {
                  const fallbackUrl = s.image
                    ? new URL(s.image, window.location.origin).href
                    : null;

                  if (
                    fallbackUrl &&
                    e.currentTarget.src !== fallbackUrl
                  ) {
                    e.currentTarget.src = s.image;
                  } else {
                    e.currentTarget.style.display = "none";
                  }
                }}
              />
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur transition hover:bg-black/75"
                >
                  <ChevronLeft size={22} />
                </button>

                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur transition hover:bg-black/75"
                >
                  <ChevronRight size={22} />
                </button>

                <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/50 px-3 py-2 backdrop-blur">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`Show image ${index + 1}`}
                      aria-current={index === activeImageIndex}
                      className={`h-2 rounded-full transition-all ${
                        index === activeImageIndex
                          ? "w-6 bg-[#E4C98A]"
                          : "w-2 bg-white/60 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Existing space details — unchanged */}
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#E4C98A]">
              {s.category}
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
              {s.name}
            </h1>

            <p className="mt-6 text-lg leading-8 text-white/60">
              {s.description}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-sm text-white/45">
                  {t("spaceDetails.area")}
                </p>
                <p className="text-xl font-semibold">{s.area}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-sm text-white/45">
                  {t("spaceDetails.capacity")}
                </p>
                <p className="text-xl font-semibold">
                  {s.capacity} {t("spaceDetails.people")}
                </p>
              </div>
            </div>

            <p className="mt-8 text-3xl font-semibold">
              ₹{Number(s.price || 0).toLocaleString("en-IN")}
              <span className="text-base font-normal text-white/40">
                /{s.pricingType}
              </span>
            </p>

            <div className="mt-8 rounded-2xl border border-white/10 bg-[#110D18] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold">
                    {t("spaceDetails.checkAvailability")}
                  </p>
                  <p className="mt-1 text-xs text-white/40">
                    {t("spaceDetails.receptionistManaged")}
                  </p>
                </div>

                <input
                  type="date"
                  min={todayKey()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="zavion-input sm:max-w-[190px]"
                />
              </div>

              <div className="mt-4 rounded-xl border border-white/10 bg-black/10 p-4">
                <p className="text-sm font-medium">{dayLabel}</p>

                {scheduleLoading && (
                  <p className="mt-2 text-xs text-white/40">
                    {t("spaceDetails.checkingSchedule")}
                  </p>
                )}

                {!scheduleLoading &&
                  (schedule?.dayStatus === "closed" ||
                    schedule?.booked ||
                    !s.available) && (
                    <p className="mt-2 text-xs text-red-200/70">
                      {t("spaceDetails.unavailableOnDate")}
                    </p>
                  )}

                {!scheduleLoading &&
                  schedule?.dayStatus === "open" &&
                  s.available &&
                  !schedule?.booked && (
                    <p className="mt-2 text-xs text-emerald-200/70">
                      {t("spaceDetails.openAllDayNote")}
                    </p>
                  )}

                {!scheduleLoading &&
                  schedule?.dayStatus === "custom" &&
                  !schedule?.booked && (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {availableSlots.map((slot) => (
                        <div
                          key={`${slot._id || slot.startTime}-${slot.endTime}`}
                          className="flex items-center gap-2 rounded-lg border border-emerald-400/10 bg-emerald-400/5 px-3 py-2 text-sm text-emerald-100"
                        >
                          <Clock3 size={15} />
                          {slot.startTime} – {slot.endTime}
                        </div>
                      ))}

                      {availableSlots.length === 0 && (
                        <p className="text-xs text-white/40">
                          {t("spaceDetails.noSlotsPublished")}
                        </p>
                      )}
                    </div>
                  )}
              </div>
            </div>

            <h2 className="mt-8 text-xl font-semibold">
              {t("spaceDetails.amenities")}
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(s.amenities || []).map((a) => (
                <div key={a} className="flex items-center gap-2 text-white/65">
                  <Check size={18} className="text-[#C9A15A]" />
                  {a}
                </div>
              ))}
            </div>

            <Link
              to="/contact"
              className="group mt-10 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-8 py-4 font-medium text-[#08070A] transition-all duration-300 hover:-translate-y-0.5"
            >
              {t("spaceDetails.enquireAboutSpace")}
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}