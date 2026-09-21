import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Save,
  X,
} from "lucide-react";

/* ============================================================
   DATE HELPERS
============================================================ */

const pad = (n) => String(n).padStart(2, "0");

const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;

const getTodayKey = () => {
  const today = new Date();

  return toKey(today);
};

const fromKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);

  return new Date(y, m - 1, d);
};

const addDays = (date, amount) => {
  const d = new Date(date);

  d.setDate(d.getDate() + amount);

  return d;
};

/* ============================================================
   WEEK HELPERS
============================================================ */

const getWeekStart = (date = new Date()) => {
  const d = new Date(date);

  d.setHours(0, 0, 0, 0);

  /*
   * Monday = first day of week.
   *
   * Sunday (0) becomes -6 days.
   * Monday (1) becomes 0 days.
   */

  const day = d.getDay();

  const difference = day === 0 ? -6 : 1 - day;

  d.setDate(d.getDate() + difference);

  return d;
};

const formatDay = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);

const formatMonth = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(date);

/* ============================================================
   EMPTY SLOT
============================================================ */

const emptySlot = () => ({
  startTime: "09:00",
  endTime: "10:00",
  status: "available",
  notes: "",
});

/* ============================================================
   CALENDAR CELL
============================================================ */

function Cell({ record, onClick, disabled }) {
  const status = record?.dayStatus || "open";

  const label =
    status === "closed"
      ? "Closed"
      : status === "custom"
        ? "Custom"
        : "Open";

  const cls =
    status === "closed"
      ? "border-red-400/20 bg-red-400/10 text-red-200"
      : status === "custom"
        ? "border-[#C89B3C]/25 bg-[#C89B3C]/10 text-[#E6C77A]"
        : "border-emerald-400/15 bg-emerald-400/10 text-emerald-200";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-20 w-full rounded-xl border p-2 text-left transition ${
        disabled
          ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-white/20 opacity-35"
          : `hover:-translate-y-0.5 hover:border-white/25 ${cls}`
      }`}
    >
      <div className="text-[11px] font-semibold uppercase tracking-wider">
        {disabled ? "Past" : label}
      </div>

      {!disabled && status === "custom" && (
        <div className="mt-1 text-[10px] opacity-70">
          {record.slots?.length || 0} slots
        </div>
      )}

      {!disabled && record?.notes && (
        <div className="mt-1 truncate text-[10px] opacity-60">
          {record.notes}
        </div>
      )}
    </button>
  );
}

/* ============================================================
   ADMIN BOOKING CALENDAR
============================================================ */

export default function AdminBookingCalendar() {
  const [spaces, setSpaces] = useState([]);

  /*
   * Start on the current Monday.
   */

  const [anchor, setAnchor] = useState(() => getWeekStart());

  const [records, setRecords] = useState({});

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);

  const [editor, setEditor] = useState(null);

  /*
   * Current week start.
   *
   * This never changes during the current page session.
   */

  const currentWeekStart = useMemo(() => {
    return getWeekStart();
  }, []);

  /*
   * Seven dates displayed in the calendar.
   */

  const dates = useMemo(
    () =>
      Array.from(
        { length: 7 },
        (_, i) => addDays(anchor, i),
      ),
    [anchor],
  );

  const from = toKey(dates[0]);

  const to = toKey(dates[6]);

  /* ==========================================================
     LOAD DATA
  ========================================================== */

  const load = async () => {
    setLoading(true);

    setError("");

    try {
      const [spaceResponse, availabilityResponse] =
        await Promise.all([
          api.get("/spaces"),
          api.get(
            `/availability?from=${encodeURIComponent(
              from,
            )}&to=${encodeURIComponent(to)}`,
          ),
        ]);

      setSpaces(spaceResponse.data?.spaces || []);

      const map = {};

      (
        availabilityResponse.data?.availability || []
      ).forEach((item) => {
        map[`${item.space}-${item.dateKey}`] = item;
      });

      setRecords(map);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load the booking calendar.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================================
     LOAD WHEN WEEK CHANGES
  ========================================================== */

  useEffect(() => {
    load();

    // load intentionally omitted from dependencies because
    // it is recreated on render.
    // The week keys are the actual data dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  /* ==========================================================
     OPEN DATE EDITOR
  ========================================================== */

  const openEditor = (space, date) => {
    const dateKey = toKey(date);

    /*
     * HARD FRONTEND PROTECTION:
     * Never allow editing dates before today.
     */

    if (dateKey < getTodayKey()) {
      return;
    }

    setSelected({
      space,
      dateKey,
    });

    const existing =
      records[`${space._id}-${dateKey}`];

    setEditor({
      dayStatus:
        existing?.dayStatus || "open",

      slots: (existing?.slots || []).map(
        (slot) => ({
          ...slot,
        }),
      ),

      notes: existing?.notes || "",
    });
  };

  /* ==========================================================
     SAVE AVAILABILITY
  ========================================================== */

  const save = async () => {
    if (!selected || !editor) {
      return;
    }

    /*
     * Extra protection before saving.
     */

    if (selected.dateKey < getTodayKey()) {
      setError(
        "Past dates cannot be modified.",
      );

      return;
    }

    setSaving(true);

    setError("");

    try {
      const response = await api.put(
        "/availability",
        {
          spaceId: selected.space._id,
          dateKey: selected.dateKey,
          ...editor,
        },
      );

      setRecords((prev) => ({
        ...prev,

        [`${selected.space._id}-${selected.dateKey}`]:
          response.data.availability,
      }));

      setSelected(null);

      setEditor(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save availability.",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ==========================================================
     RESET DATE
  ========================================================== */

  const reset = async () => {
    if (!selected) {
      return;
    }

    /*
     * Extra protection against resetting past dates.
     */

    if (selected.dateKey < getTodayKey()) {
      setError(
        "Past dates cannot be modified.",
      );

      return;
    }

    setSaving(true);

    setError("");

    try {
      await api.delete("/availability", {
        data: {
          spaceId: selected.space._id,
          dateKey: selected.dateKey,
        },
      });

      setRecords((prev) => {
        const next = {
          ...prev,
        };

        delete next[
          `${selected.space._id}-${selected.dateKey}`
        ];

        return next;
      });

      setSelected(null);

      setEditor(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not reset this date.",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ==========================================================
     SLOT MANAGEMENT
  ========================================================== */

  const updateSlot = (
    index,
    field,
    value,
  ) => {
    setEditor((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,

        slots: current.slots.map(
          (slot, i) =>
            i === index
              ? {
                  ...slot,
                  [field]: value,
                }
              : slot,
        ),
      };
    });
  };

  const removeSlot = (index) => {
    setEditor((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,

        slots: current.slots.filter(
          (_, i) => i !== index,
        ),
      };
    });
  };

  /* ==========================================================
     NAVIGATION
  ========================================================== */

  const goPreviousWeek = () => {
    /*
     * Never navigate before the current week.
     */

    if (anchor <= currentWeekStart) {
      return;
    }

    const previousWeek = addDays(
      anchor,
      -7,
    );

    /*
     * Safety check.
     */

    if (previousWeek < currentWeekStart) {
      setAnchor(currentWeekStart);

      return;
    }

    setAnchor(previousWeek);
  };

  const goNextWeek = () => {
    setAnchor(
      addDays(anchor, 7),
    );
  };

  const goThisWeek = () => {
    setAnchor(
      getWeekStart(),
    );
  };

  const isPreviousDisabled =
    anchor <= currentWeekStart;

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <AdminLayout title="Booking Calendar">

      {/* ======================================================
          PAGE HEADER
      ======================================================= */}

      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">

        <div>

          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#E6C77A]">
            <CalendarDays size={15} />

            Receptionist availability
          </div>

          <h1 className="mt-2 text-2xl font-semibold">
            Space availability calendar
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-white/45">
            Mark a whole date open or closed, or
            choose exact time slots for a particular
            space. These settings are read by the
            public space pages.
          </p>

        </div>

        {/* Refresh */}

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-full
            border
            border-white/10
            px-4
            py-2
            text-sm
            text-white/65
            hover:bg-white/5
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <RotateCcw size={15} />

          Refresh
        </button>

      </div>

      {/* ======================================================
          ERROR
      ======================================================= */}

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* ======================================================
          WEEK NAVIGATION
      ======================================================= */}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#110D18] p-4">

        <div>

          <p className="text-lg font-semibold">
            {formatMonth(dates[3])}
          </p>

          <p className="text-xs text-white/35">
            {formatDay(dates[0])} –{" "}
            {formatDay(dates[6])}
          </p>

        </div>

        <div className="flex items-center gap-2">

          {/* PREVIOUS WEEK */}

          <button
            type="button"
            disabled={isPreviousDisabled}
            onClick={goPreviousWeek}
            aria-label="Previous week"
            title={
              isPreviousDisabled
                ? "Past weeks are not available"
                : "Previous week"
            }
            className="
              rounded-xl
              border
              border-white/10
              p-2
              text-white/60
              hover:bg-white/5
              disabled:cursor-not-allowed
              disabled:opacity-25
            "
          >
            <ChevronLeft size={18} />
          </button>

          {/* THIS WEEK */}

          <button
            type="button"
            onClick={goThisWeek}
            className="
              rounded-xl
              border
              border-white/10
              px-3
              py-2
              text-xs
              text-white/60
              hover:bg-white/5
            "
          >
            This week
          </button>

          {/* NEXT WEEK */}

          <button
            type="button"
            onClick={goNextWeek}
            aria-label="Next week"
            title="Next week"
            className="
              rounded-xl
              border
              border-white/10
              p-2
              text-white/60
              hover:bg-white/5
            "
          >
            <ChevronRight size={18} />
          </button>

        </div>
      </div>

      {/* ======================================================
          CALENDAR
      ======================================================= */}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#110D18] py-24 text-center text-white/40">
          Loading calendar…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0D0A12]">

          <div className="min-w-[980px] p-3">

            <div className="grid grid-cols-[220px_repeat(7,minmax(100px,1fr))] gap-2">

              {/* SPACE HEADER */}

              <div className="rounded-xl bg-white/[0.03] p-3 text-xs uppercase tracking-wider text-white/35">
                Space
              </div>

              {/* DATE HEADERS */}

              {dates.map((date) => {
                const dateKey = toKey(date);

                const isPast =
                  dateKey < getTodayKey();

                const isToday =
                  dateKey === getTodayKey();

                return (
                  <div
                    key={dateKey}
                    className={`rounded-xl p-3 text-xs font-medium ${
                      isPast
                        ? "bg-white/[0.015] text-white/20"
                        : isToday
                          ? "border border-[#C89B3C]/25 bg-[#C89B3C]/10 text-[#E6C77A]"
                          : "bg-white/[0.03] text-white/60"
                    }`}
                  >
                    <div>
                      {formatDay(date)}
                    </div>

                    {isToday && (
                      <div className="mt-1 text-[9px] uppercase tracking-wider text-[#C89B3C]">
                        Today
                      </div>
                    )}

                    {isPast && (
                      <div className="mt-1 text-[9px] uppercase tracking-wider text-white/15">
                        Past
                      </div>
                    )}
                  </div>
                );
              })}

              {/* =================================================
                  SPACE ROWS
              ================================================== */}

              {spaces.map((space) => (
                <div
                  key={space._id}
                  className="contents"
                >

                  {/* SPACE NAME */}

                  <div className="rounded-xl border border-white/10 bg-[#110D18] p-3">

                    <p className="font-medium">
                      {space.name}
                    </p>

                    <p className="mt-1 text-[11px] text-white/35">
                      {space.category ||
                        space.type ||
                        "Workspace"}
                    </p>

                  </div>

                  {/* DATES */}

                  {dates.map((date) => {
                    const dateKey =
                      toKey(date);

                    const isPast =
                      dateKey <
                      getTodayKey();

                    return (
                      <Cell
                        key={`${space._id}-${dateKey}`}
                        record={
                          records[
                            `${space._id}-${dateKey}`
                          ]
                        }
                        disabled={isPast}
                        onClick={() => {
                          if (!isPast) {
                            openEditor(
                              space,
                              date,
                            );
                          }
                        }}
                      />
                    );
                  })}

                </div>
              ))}

            </div>
          </div>
        </div>
      )}

      {/* ======================================================
          LEGEND
      ======================================================= */}

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/45">

        <span>
          <i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-emerald-300" />
          Open
        </span>

        <span>
          <i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#C89B3C]" />
          Custom time slots
        </span>

        <span>
          <i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-red-300" />
          Closed
        </span>

        <span>
          <i className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-white/20" />
          Past date
        </span>

      </div>

      {/* ======================================================
          EDITOR MODAL
      ======================================================= */}

      {selected && editor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 sm:p-8">

          <div className="mx-auto mt-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-[#110D18] shadow-2xl">

            {/* ==================================================
                MODAL HEADER
            =================================================== */}

            <div className="flex items-start justify-between border-b border-white/10 p-6">

              <div>

                <p className="text-xs uppercase tracking-[0.2em] text-[#E6C77A]">
                  {selected.space.name}
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  {fromKey(
                    selected.dateKey,
                  ).toLocaleDateString(
                    "en-IN",
                    {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </h2>

              </div>

              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setEditor(null);
                }}
                className="text-white/40 hover:text-white"
                aria-label="Close"
              >
                <X />
              </button>

            </div>

            {/* ==================================================
                MODAL CONTENT
            =================================================== */}

            <div className="space-y-6 p-6">

              {/* DAY AVAILABILITY */}

              <div>

                <label className="mb-2 block text-sm text-white/60">
                  Day availability
                </label>

                <div className="grid grid-cols-3 gap-2">

                  {[
                    ["open", "Open all day"],
                    ["custom", "Exact slots"],
                    ["closed", "Closed"],
                  ].map(
                    ([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        onClick={() =>
                          setEditor({
                            ...editor,
                            dayStatus:
                              value,
                          })
                        }
                        className={`rounded-xl border px-3 py-3 text-sm ${
                          editor.dayStatus ===
                          value
                            ? "border-[#C89B3C]/50 bg-[#C89B3C]/10 text-[#E6C77A]"
                            : "border-white/10 text-white/50 hover:bg-white/5"
                        }`}
                      >
                        {label}
                      </button>
                    ),
                  )}

                </div>

              </div>

              {/* =================================================
                  EXACT TIME SLOTS
              ================================================== */}

              {editor.dayStatus ===
                "custom" && (
                <div>

                  <div className="mb-3 flex items-center justify-between gap-3">

                    <div>

                      <p className="text-sm font-medium">
                        Time slots
                      </p>

                      <p className="mt-1 text-xs text-white/35">
                        Add non-overlapping slots
                        and mark each one
                        available or unavailable.
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setEditor({
                          ...editor,
                          slots: [
                            ...editor.slots,
                            emptySlot(),
                          ],
                        })
                      }
                      className="shrink-0 rounded-full border border-[#C89B3C]/30 px-3 py-2 text-xs text-[#E6C77A]"
                    >
                      + Add slot
                    </button>

                  </div>

                  <div className="space-y-3">

                    {editor.slots.map(
                      (slot, index) => (
                        <div
                          key={`${index}-${slot.startTime}-${slot.endTime}`}
                          className="rounded-xl border border-white/10 bg-black/10 p-3"
                        >

                          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">

                            {/* START */}

                            <label className="text-xs text-white/40">
                              Start

                              <input
                                type="time"
                                value={
                                  slot.startTime
                                }
                                onChange={(
                                  event,
                                ) =>
                                  updateSlot(
                                    index,
                                    "startTime",
                                    event
                                      .target
                                      .value,
                                  )
                                }
                                className="zavion-input mt-1"
                              />
                            </label>

                            {/* END */}

                            <label className="text-xs text-white/40">
                              End

                              <input
                                type="time"
                                value={
                                  slot.endTime
                                }
                                onChange={(
                                  event,
                                ) =>
                                  updateSlot(
                                    index,
                                    "endTime",
                                    event
                                      .target
                                      .value,
                                  )
                                }
                                className="zavion-input mt-1"
                              />
                            </label>

                            {/* STATUS */}

                            <label className="text-xs text-white/40">
                              Status

                              <select
                                value={
                                  slot.status
                                }
                                onChange={(
                                  event,
                                ) =>
                                  updateSlot(
                                    index,
                                    "status",
                                    event
                                      .target
                                      .value,
                                  )
                                }
                                className="zavion-input mt-1"
                              >
                                <option value="available">
                                  Available
                                </option>

                                <option value="unavailable">
                                  Blocked
                                </option>
                              </select>
                            </label>

                            {/* REMOVE */}

                            <button
                              type="button"
                              onClick={() =>
                                removeSlot(
                                  index,
                                )
                              }
                              className="rounded-xl border border-white/10 p-3 text-white/40 hover:text-red-200"
                              title="Remove slot"
                              aria-label="Remove slot"
                            >
                              <X size={17} />
                            </button>

                          </div>

                          {/* SLOT NOTE */}

                          <input
                            value={
                              slot.notes || ""
                            }
                            onChange={(
                              event,
                            ) =>
                              updateSlot(
                                index,
                                "notes",
                                event.target.value,
                              )
                            }
                            className="zavion-input mt-2"
                            placeholder="Optional note, e.g. maintenance"
                          />

                        </div>
                      ),
                    )}

                    {/* NO SLOTS */}

                    {editor.slots.length ===
                      0 && (
                      <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-white/35">
                        No slots yet. Add a time
                        slot to define the
                        day's exact schedule.
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* =================================================
                  RECEPTION NOTE
              ================================================== */}

              <div>

                <label className="mb-2 block text-sm text-white/60">
                  Reception note
                </label>

                <textarea
                  value={editor.notes}
                  onChange={(event) =>
                    setEditor({
                      ...editor,
                      notes: event.target.value,
                    })
                  }
                  className="zavion-input"
                  rows="3"
                  placeholder="Optional note for staff"
                />

              </div>

            </div>

            {/* ==================================================
                MODAL FOOTER
            =================================================== */}

            <div className="flex flex-col-reverse gap-2 border-t border-white/10 p-6 sm:flex-row sm:justify-between">

              {/* RESET */}

              <button
                type="button"
                disabled={saving}
                onClick={reset}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-full
                  border
                  border-red-400/20
                  px-4
                  py-3
                  text-sm
                  text-red-200
                  disabled:opacity-40
                "
              >
                <RotateCcw size={15} />

                Reset date
              </button>

              <div className="flex gap-2">

                {/* CANCEL */}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setSelected(null);
                    setEditor(null);
                  }}
                  className="
                    rounded-full
                    border
                    border-white/10
                    px-5
                    py-3
                    text-sm
                    text-white/60
                    disabled:opacity-40
                  "
                >
                  Cancel
                </button>

                {/* SAVE */}

                <button
                  type="button"
                  disabled={saving}
                  onClick={save}
                  className="
                    inline-flex
                    items-center
                    justify-center
                    gap-2
                    rounded-full
                    bg-gradient-to-r
                    from-[#C89B3C]
                    to-[#E6C77A]
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-[#08070A]
                    disabled:opacity-50
                  "
                >
                  <Save size={15} />

                  {saving
                    ? "Saving…"
                    : "Save availability"}
                </button>

              </div>

            </div>

          </div>
        </div>
      )}

    </AdminLayout>
  );
}