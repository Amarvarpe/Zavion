import { useEffect, useState } from "react";
import SpaceCard from "../../components/SpaceCard";
import api from "../../services/api";
import { useLanguage } from "../../context/LanguageContext";

// Keep the original Gallery images as the permanent Spaces thumbnails.
const originalSpaceImages = {
  "professional-office": "/images/office.png",
  "coaching-classroom": "/images/classroom.png",
  "podcast-studio": "/images/podcast.png",
  "meeting-room": "/images/meeting-room.png",
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));

function Spaces() {
  const { t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState("All");
  const [spaces, setSpaces] = useState([]);
  const [date, setDate] = useState(todayKey);
  const [availability, setAvailability] = useState({});
  const [loading, setLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSpaces = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/spaces");
        const loadedSpaces = response.data?.spaces || [];

        if (active) {
          setSpaces(
            loadedSpaces.map((space) => ({
              ...space,
              // Always use the original Gallery image for the card thumbnail.
              // Media Manager uploads are displayed on the Space Details page.
              image:
                originalSpaceImages[space.catalogId] || space.image,
            }))
          );
        }
      } catch {
        if (active) setError(t("spaces.errorLoad"));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSpaces();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let active = true;

    const loadAvailability = async () => {
      try {
        setAvailabilityLoading(true);
        const response = await api.get(
          `/availability?date=${encodeURIComponent(date)}`
        );
        if (!active) return;

        const map = {};
        (response.data?.availability || []).forEach((record) => {
          const id =
            typeof record.space === "object"
              ? record.space?._id
              : record.space;

          if (id) map[id] = record;
        });

        setAvailability(map);
      } catch {
        if (active) setAvailability({});
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    };

    loadAvailability();

    return () => {
      active = false;
    };
  }, [date]);

  // These VALUES intentionally match backend/data/spacesCatalog.js — only
  // the visible label is translated.
  const filters = [
    { value: "All", label: t("spaces.filterAll") },
    { value: "Office cabin", label: t("spaces.filterOfficeCabin") },
    { value: "Classroom", label: t("spaces.filterClassroom") },
    { value: "Studio", label: t("spaces.filterStudio") },
    { value: "Meeting", label: t("spaces.filterMeeting") },
  ];

  const filteredSpaces =
    activeFilter === "All"
      ? spaces
      : spaces.filter((space) => space.category === activeFilter);

  const availabilityLabel = (space) => {
    if (!space.available) return t("spaces.unavailable");

    const record = availability[space._id];
    if (!record || record.dayStatus === "open") {
      return t("spaces.availableAllDay");
    }

    if (record.dayStatus === "closed") {
      return t("spaces.unavailable");
    }

    const count = (record.slots || []).filter(
      (slot) => slot.status === "available"
    ).length;

    if (!count) return t("spaces.noAvailableSlots");

    return count === 1
      ? t("spaces.slotAvailable")
      : t("spaces.slotsAvailable", { count });
  };

  return (
    <main className="min-h-screen bg-[#08070C] pt-24 text-white">
      <section className="px-4 pb-8 sm:px-6 lg:px-8">
        <div className="zavion-container">
          <div className="zavion-section-header">
            <div className="zavion-section-label">
              <span className="text-xs font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
                {t("spaces.label")}
              </span>
            </div>

            <h1 className="zavion-section-title">
              {t("spaces.title1")}
              <span className="block zavion-gold-text">
                {t("spaces.title2")}
              </span>
            </h1>

            <p className="zavion-section-description">
              {t("spaces.description")}
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <label
              htmlFor="space-availability-date"
              className="text-sm text-white/45"
            >
              {t("spaces.checkAvailabilityFor")}
            </label>

            <input
              id="space-availability-date"
              type="date"
              value={date}
              min={todayKey()}
              onChange={(event) => setDate(event.target.value)}
              className="zavion-input w-full max-w-[220px]"
            />

            <span className="text-xs text-white/30">
              {availabilityLoading ? t("spaces.updating") : formatDate(date)}
            </span>
          </div>

          <div className="zavion-filter-wrapper">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`zavion-filter ${
                  activeFilter === filter.value ? "active" : ""
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-8 lg:pb-32">
        <div className="zavion-container">
          {loading && (
            <div className="py-24 text-center text-white/45">
              {t("spaces.loadingSpaces")}
            </div>
          )}

          {!loading && error && (
            <div className="py-24 text-center text-white/45">
              {error}
            </div>
          )}

          {!loading && !error && filteredSpaces.length > 0 && (
            <div className="zavion-spaces-grid">
              {filteredSpaces.map((space) => (
                <SpaceCard
                  key={space._id}
                  space={space}
                  availabilityStatus={availabilityLabel(space)}
                />
              ))}
            </div>
          )}

          {!loading && !error && filteredSpaces.length === 0 && (
            <div className="py-24 text-center">
              <h3 className="text-2xl font-semibold text-white">
                {t("spaces.noSpacesFound")}
              </h3>
              <p className="mt-3 text-white/45">
                {t("spaces.tryAnotherCategory")}
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Spaces;