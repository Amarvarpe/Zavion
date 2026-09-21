export default function BookingTable({ bookings, onStatusChange }) {
  if (!bookings.length) return <div className="rounded-2xl border border-white/10 bg-[#110D18] p-10 text-center text-sm text-white/40">No bookings found.</div>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#110D18]">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-white/35">
          <tr><th className="px-5 py-4">Client</th><th className="px-5 py-4">Space</th><th className="px-5 py-4">Dates</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {bookings.map((b) => <tr key={b._id} className="hover:bg-white/[0.02]">
            <td className="px-5 py-4"><div className="font-medium">{b.customer?.name || "—"}</div><div className="text-xs text-white/35">{b.customer?.phone || ""}</div></td>
            <td className="px-5 py-4 text-white/65">{b.space?.name || "—"}</td>
            <td className="px-5 py-4 text-white/65">{new Date(b.startDate).toLocaleDateString()} – {new Date(b.endDate).toLocaleDateString()}</td>
            <td className="px-5 py-4 text-[#E6C77A]">₹{Number(b.amount||0).toLocaleString("en-IN")}</td>
            <td className="px-5 py-4"><select value={b.status} onChange={(e)=>onStatusChange(b._id,e.target.value)} className="rounded-lg border border-white/10 bg-[#0B0910] px-2 py-1.5 text-xs text-white"><option value="reserved">Reserved</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}
