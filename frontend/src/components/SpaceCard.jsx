import { Link } from "react-router-dom";
import { ArrowUpRight, Users, Maximize2 } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

function SpaceCard({ space, availabilityStatus }) {
  const { t } = useLanguage();

  const status =
    availabilityStatus ||
    (space?.available ? t("spaces.availableAllDay") : t("spaces.unavailable"));

  const statusLower = String(status).toLowerCase();
  const unavailable =
    statusLower.includes("unavailable") ||
    statusLower.includes("closed") ||
    statusLower.includes("no available") ||
    statusLower.includes(t("spaces.unavailable").toLowerCase());

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#110D18] shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A15A]/30 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
      <div className="relative h-[250px] shrink-0 overflow-hidden bg-gradient-to-br from-[#291344] via-[#170B28] to-[#08070A]">
        {space?.image && (
          <img
            src={space.image}
            alt={space.name || "Zavion space"}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#08070A]/90 via-transparent to-[#08070A]/10" />
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:40px_40px]" />

        <div className="absolute left-5 top-5">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            {space?.category || t("spaceCard.categoryDefault")}
          </span>
        </div>

        <div className="absolute right-5 top-5">
          <div className="inline-flex max-w-[190px] items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-3 py-1.5 text-xs font-semibold text-[#08070A] shadow-[0_4px_15px_rgba(0,0,0,0.25)]">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${unavailable ? "bg-red-500" : "bg-green-500"}`} />
            <span className="truncate">{status}</span>
          </div>
        </div>

        <div className="absolute bottom-5 left-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#E4C98A]">
            {t("spaceCard.zavionSpaces")}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h2 className="text-xl font-semibold leading-7 tracking-tight text-white">
          {space?.name || t("spaceCard.nameDefault")}
        </h2>

        <p className="mt-2 line-clamp-2 min-h-[48px] text-sm leading-6 text-white/45">
          {space?.description || t("spaceCard.descriptionDefault")}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="flex h-[52px] items-center gap-2 overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] px-3 text-sm text-white/60">
            <Maximize2 size={15} strokeWidth={1.8} className="shrink-0 text-[#A855F7]" />
            <span className="truncate">{space?.area || "-"}</span>
          </div>

          <div className="flex h-[52px] items-center gap-2 overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] px-3 text-sm text-white/60">
            <Users size={15} strokeWidth={1.8} className="shrink-0 text-[#A855F7]" />
            <span className="truncate">{space?.capacity || "-"}</span>
          </div>
        </div>

        <div className="mt-auto">
          <div className="my-5 h-px w-full bg-white/10" />

          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/35">
                {t("spaceCard.startingFrom")}
              </p>

              <div className="mt-1 flex items-baseline">
                <span className="text-2xl font-semibold tracking-tight text-white">
                  ₹{Number(space?.price || 0).toLocaleString("en-IN")}
                </span>
                <span className="ml-1 text-sm text-white/35">
                  /{space?.pricingType || "hour"}
                </span>
              </div>
            </div>

            <Link
              to={`/spaces/${space?._id}`}
              aria-label={`${t("spaceCard.view")} ${space?.name || t("spaceCard.nameDefault")}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] text-[#08070A] shadow-[0_5px_20px_rgba(201,161,90,0.15)] transition-all duration-300 hover:scale-105 hover:brightness-110"
            >
              <ArrowUpRight size={19} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default SpaceCard;
