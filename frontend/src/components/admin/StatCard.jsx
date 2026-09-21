export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#110D18] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-white/35">{label}</p>
          <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
          {hint && <p className="mt-1 text-xs text-white/35">{hint}</p>}
        </div>
        {Icon && <div className="rounded-xl bg-[#C89B3C]/10 p-3 text-[#E6C77A]"><Icon size={20}/></div>}
      </div>
    </div>
  );
}
