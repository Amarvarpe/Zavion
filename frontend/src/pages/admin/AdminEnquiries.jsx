import { useEffect, useMemo, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import api from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import ExportButton from "../../components/admin/ExportButton";
import {
  ENQUIRER_TYPES,
  isValidPhone,
  PHONE_ERROR_MESSAGE,
} from "../../utils/validation";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  enquirerType: "",
  purpose: "",
  message: "",
  source: "Walk-in",
  status: "new",
  followUpDate: "",
};

// A distinct color per enquirer type so the receptionist can tell leads
// apart at a glance without reading every row.
const TYPE_STYLES = {
  Student: "bg-[#6D3FA8]/15 text-[#C9A6F0] border-[#6D3FA8]/30",
  "Working Professional": "bg-[#C89B3C]/15 text-[#E6C77A] border-[#C89B3C]/30",
  "Business / Office":
    "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
  Other: "bg-white/5 text-white/50 border-white/10",
};

function TypeBadge({ type }) {
  const style = TYPE_STYLES[type] || TYPE_STYLES.Other;
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${style}`}
    >
      {type || "Other"}
    </span>
  );
}

export default function AdminEnquiries() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [busy, setBusy] = useState(true);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formPhoneError, setFormPhoneError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [transcriptFor, setTranscriptFor] = useState(null);

  const load = () => {
    setBusy(true);
    const params = new URLSearchParams({
      status: filter,
      enquirerType: typeFilter,
    });
    api
      .get(`/enquiries?${params.toString()}`)
      .then((r) => setItems(r.data.enquiries))
      .finally(() => setBusy(false));
  };
  useEffect(load, [filter, typeFilter]);

  const counts = useMemo(() => {
    const c = {
      Student: 0,
      "Working Professional": 0,
      "Business / Office": 0,
      Other: 0,
    };
    items.forEach((e) => {
      c[e.enquirerType || "Other"] = (c[e.enquirerType || "Other"] || 0) + 1;
    });
    return c;
  }, [items]);

  const update = async (id, status) => {
    const r = await api.patch(`/enquiries/${id}`, { status });
    setItems(items.map((x) => (x._id === id ? r.data.enquiry : x)));
  };

  const openAdd = () => {
    setForm({ ...emptyForm });
    setFormPhoneError("");
    setSaveError("");
    setShow(true);
  };
  const closeAdd = () => {
    setForm({ ...emptyForm });
    setShow(false);
  };

  const create = async (e) => {
    e.preventDefault();
    if (!isValidPhone(form.phone)) {
      setFormPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const payload = { ...form };
      if (!payload.followUpDate) delete payload.followUpDate;
      await api.post("/enquiries", payload);
      closeAdd();
      load();
    } catch (err) {
      setSaveError(
        err.response?.data?.message || "Could not save this enquiry.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Enquiries">
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ENQUIRER_TYPES.map((t) => (
          <div
            key={t}
            className="rounded-2xl border border-white/10 bg-[#110D18] p-4"
          >
            <p className="text-xs text-white/40">{t}</p>
            <p className="mt-1 text-2xl font-semibold text-white">
              {counts[t] || 0}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/40">
          Website, chatbot, and manually added leads (calls, walk-ins,
          referrals) — all stored in MongoDB, visible only to admins.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#110D18] px-4 py-2.5 text-sm"
          >
            <option value="all">All enquirer types</option>
            {ENQUIRER_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#110D18] px-4 py-2.5 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="follow-up">Follow-up</option>
            <option value="converted">Converted</option>
            <option value="closed">Closed</option>
          </select>
          <ExportButton
            path="/reports/enquiries"
            filenamePrefix="zavion-enquiries-report"
          />
          <button
            onClick={openAdd}
            className="rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-5 py-2.5 text-sm font-semibold text-[#08070A]"
          >
            + Add enquiry
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#110D18]">
        {busy ? (
          <div className="p-10 text-center text-white/35">Loading…</div>
        ) : (
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-white/35">
              <tr>
                <th className="px-5 py-4">Enquiry</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Purpose</th>
                <th className="px-5 py-4">Message</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((e) => (
                <tr key={e._id}>
                  <td className="px-5 py-4">
                    <div className="font-medium">{e.name}</div>
                    <div className="text-xs text-white/35">
                      {e.phone}
                      {e.email && ` • ${e.email}`}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <TypeBadge type={e.enquirerType} />
                  </td>
                  <td className="px-5 py-4 text-white/60">
                    {e.purpose || "—"}
                  </td>
                  <td className="max-w-xs px-5 py-4 text-white/45">
                    {e.message || "—"}
                  </td>
                  <td className="px-5 py-4 text-white/45">
                    <div className="flex items-center gap-2">
                      {e.source || "Website"}
                      {e.source === "Chatbot" &&
                        Array.isArray(e.chatTranscript) &&
                        e.chatTranscript.length > 0 && (
                          <button
                            onClick={() => setTranscriptFor(e)}
                            title="View chat transcript"
                            className="rounded-full border border-[#C89B3C]/30 bg-[#C89B3C]/10 p-1 text-[#E6C77A] hover:bg-[#C89B3C]/20"
                          >
                            <MessageCircle size={13} />
                          </button>
                        )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={e.status}
                      onChange={(ev) => update(e._id, ev.target.value)}
                      className="rounded-lg border border-white/10 bg-[#0B0910] px-2 py-1.5 text-xs"
                    >
                      <option>new</option>
                      <option>contacted</option>
                      <option>follow-up</option>
                      <option>converted</option>
                      <option>closed</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-xs text-white/35">
                    {new Date(e.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-white/30"
                  >
                    No enquiries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-5">
          <form
            onSubmit={create}
            className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#110D18] p-6"
          >
            <h2 className="text-lg font-semibold">Add enquiry manually</h2>
            <p className="mt-1 text-xs text-white/35">
              For enquiries received by phone, walk-in, or referral — not
              submitted through the website.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <input
                required
                className="zavion-input"
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <div>
                <input
                  required
                  type="tel"
                  className={`zavion-input w-full ${
                    formPhoneError ? "border-red-400/60" : ""
                  }`}
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={(e) => {
                    const value = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);

                    setForm({
                      ...form,
                      phone: value,
                    });

                    if (formPhoneError) setFormPhoneError("");
                  }}
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                />
                {formPhoneError && (
                  <p className="mt-1 text-xs text-red-300">{formPhoneError}</p>
                )}
              </div>
              <input
                className="zavion-input"
                placeholder="Email (optional)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <select
                className="zavion-input"
                value={form.enquirerType}
                onChange={(e) =>
                  setForm({ ...form, enquirerType: e.target.value })
                }
              >
                <option value="">Enquirer type…</option>
                {ENQUIRER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                className="zavion-input sm:col-span-2"
                placeholder="Purpose (e.g. Office space)"
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              />

              <select
                className="zavion-input"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
              >
                <option value="Walk-in">Walk-in</option>
                <option value="Call">Phone call</option>
                <option value="Referral">Referral</option>
                <option value="Social Media">Social Media</option>
                <option value="Website">Website</option>
                <option value="Other">Other</option>
              </select>

              <select
                className="zavion-input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="follow-up">Follow-up</option>
                <option value="converted">Converted</option>
                <option value="closed">Closed</option>
              </select>

              <label className="sm:col-span-2 text-xs text-white/40">
                Follow-up date (optional)
                <input
                  type="date"
                  className="zavion-input mt-1 w-full"
                  value={form.followUpDate}
                  onChange={(e) =>
                    setForm({ ...form, followUpDate: e.target.value })
                  }
                />
              </label>

              <textarea
                className="zavion-input sm:col-span-2"
                rows="3"
                placeholder="Message / notes"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            {saveError && (
              <p className="mt-3 text-sm text-red-300">{saveError}</p>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={closeAdd}
                className="zavion-outline-button flex-1"
              >
                Cancel
              </button>
              <button disabled={saving} className="zavion-gold-button flex-1">
                {saving ? "Saving…" : "Save enquiry"}
              </button>
            </div>
          </form>
        </div>
      )}

      {transcriptFor && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-5">
          <div className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-2xl border border-white/10 bg-[#110D18] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Chat transcript</h2>
                <p className="mt-1 text-xs text-white/35">
                  {transcriptFor.name} • {transcriptFor.phone}
                </p>
              </div>
              <button
                onClick={() => setTranscriptFor(null)}
                className="rounded-full p-1.5 text-white/50 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2.5 overflow-y-auto pr-1">
              {transcriptFor.chatTranscript.map((t, i) => (
                <div
                  key={i}
                  className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={
                      t.role === "user"
                        ? "max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-3.5 py-2 text-xs text-[#08070A]"
                        : "max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-sm border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white/80"
                    }
                  >
                    {t.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
