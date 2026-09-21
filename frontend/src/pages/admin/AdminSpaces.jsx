import { useEffect, useState } from "react";
import api from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import ExportButton from "../../components/admin/ExportButton";

export default function AdminSpaces() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const response = await api.get("/spaces");
      setItems(response.data?.spaces || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load spaces.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 20000);
    return () => clearInterval(interval);
  }, []);

  const toggle = async (space) => {
    try {
      const response = await api.patch(`/spaces/${space._id}/availability`, {
        available: !space.available,
      });
      setItems((current) =>
        current.map((item) =>
          item._id === space._id ? response.data.space : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update availability.");
    }
  };

  return (
    <AdminLayout title="Spaces">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-white/45">
            These spaces come directly from the developer-managed
            <span className="text-[#E6C77A]"> spacesCatalog.js</span>.
          </p>
          <p className="mt-1 text-xs text-white/30">
            Core space details cannot be added, deleted or edited from the dashboard.
            Use Booking Calendar for date and time availability.
          </p>
        </div>

        <ExportButton
          path="/reports/spaces"
          filenamePrefix="zavion-spaces-report"
        />
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#110D18] py-24 text-center text-white/40">
          Loading spaces…
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((space) => (
            <div
              key={space._id}
              className="rounded-2xl border border-white/10 bg-[#110D18] p-5"
            >
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">{space.name}</h2>
                  <p className="mt-1 text-xs text-white/35">
                    {space.category || space.type || "Workspace"}
                  </p>
                </div>

                <span
                  className={`h-fit shrink-0 rounded-full px-2.5 py-1 text-[11px] ${
                    space.available
                      ? "bg-emerald-400/10 text-emerald-200"
                      : "bg-red-400/10 text-red-200"
                  }`}
                >
                  {space.available ? "Available" : "Unavailable"}
                </span>
              </div>

              <p className="mt-5 text-2xl text-[#E6C77A]">
                ₹{Number(space.price || 0).toLocaleString("en-IN")}
                <span className="text-xs text-white/35"> /{space.pricingType}</span>
              </p>

              <p className="mt-2 text-xs text-white/40">
                Capacity: {space.capacity}
              </p>

              <button
                type="button"
                onClick={() => toggle(space)}
                className="mt-5 text-xs text-[#E6C77A] hover:text-white"
              >
                {space.available ? "Mark unavailable" : "Mark available"}
              </button>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
