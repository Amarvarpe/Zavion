import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ExportButton from "./ExportButton";

export default function AdminHeader({ title, onMenu }) {
  const { admin } = useAuth();
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/10 bg-[#08070C]/90 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} className="rounded-lg p-2 text-white/60 hover:bg-white/5 lg:hidden"><Menu size={21}/></button>
        <div>
          <h1 className="text-xl font-semibold text-white sm:text-2xl">{title}</h1>
          <p className="hidden text-xs text-white/35 sm:block">Zavion workspace operations</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ExportButton
          path="/reports/dashboard"
          filenamePrefix="zavion-admin-report"
          label="Full Report"
        />
        <div className="hidden rounded-full border border-[#C89B3C]/20 bg-[#C89B3C]/10 px-3 py-2 text-xs text-[#E6C77A] sm:block">
          {admin?.name || "Admin"}
        </div>
      </div>
    </header>
  );
}
