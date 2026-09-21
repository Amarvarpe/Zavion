import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { downloadReport } from "../../utils/downloadReport";

export default function ExportButton({ path, filenamePrefix, label = "Export to Excel" }) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    setBusy(true);
    try {
      await downloadReport(path, filenamePrefix);
    } catch {
      alert("Could not generate the report. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={busy}
      className="flex items-center gap-2 rounded-full border border-[#C89B3C]/30 bg-[#C89B3C]/10 px-4 py-2.5 text-sm font-medium text-[#E6C77A] transition hover:bg-[#C89B3C]/20 disabled:opacity-60"
    >
      {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
      {busy ? "Preparing…" : label}
    </button>
  );
}
