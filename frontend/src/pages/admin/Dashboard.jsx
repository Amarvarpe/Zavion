import { useEffect, useState } from "react";
import { CalendarCheck, CreditCard, MessageSquare, Users, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import StatCard from "../../components/admin/StatCard";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const PIE_COLORS = ["#C89B3C", "#8E6FC2", "#4FA8A0", "#D97757", "#6B8FE6", "#E6C77A"];

function ChartCard({ title, subtitle, children, empty }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#110D18] p-5">
      <div className="mb-4">
        <h2 className="font-semibold">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-white/35">{subtitle}</p>}
      </div>
      {empty ? <p className="py-10 text-center text-sm text-white/30">Not enough data yet.</p> : children}
    </section>
  );
}

const tooltipStyle = { background: "#0B0910", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 };

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/summary").then(r => setData(r.data)).catch(e => setError(e.response?.data?.message || "Could not load dashboard."));
    api.get("/dashboard/analytics").then(r => setAnalytics(r.data)).catch(() => {});
  }, []);

  return <AdminLayout title="Dashboard">
    {error && <div className="mb-5 rounded-xl bg-red-400/10 p-4 text-sm text-red-200">{error}</div>}
    {!data ? <div className="py-16 text-center text-white/35">Loading dashboard…</div> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open enquiries" value={data.stats.openEnquiries} hint="Need staff follow-up" icon={MessageSquare}/>
        <StatCard label="Current bookings" value={data.stats.activeBookings} hint="Reserved or active" icon={CalendarCheck}/>
        <StatCard label="Total clients" value={data.stats.customers} hint="In CRM" icon={Users}/>
        <StatCard label="Paid amount" value={money(data.stats.paidAmount)} hint={`Pending ${money(data.stats.pendingAmount)}`} icon={CreditCard}/>
      </div>

      {analytics && (
        <>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <ChartCard title="Monthly revenue trend" subtitle="Total booked value vs. amount collected" empty={!analytics.monthlyRevenue.some(m => m.revenue > 0)}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={analytics.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" stroke="rgba(255,255,255,0.35)" fontSize={11} />
                  <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => money(v)} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#C89B3C" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collected" name="Collected" fill="#4FA8A0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Bookings by space type" subtitle="Share of total bookings" empty={!analytics.bookingsBySpaceType.length}>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={analytics.bookingsBySpaceType} dataKey="count" nameKey="type" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {analytics.bookingsBySpaceType.map((entry, i) => (
                      <Cell key={entry.type} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v, n, p) => [`${v} (${p.payload.percent}%)`, p.payload.type]} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <ChartCard title="Enquiry funnel" subtitle="How enquiries progress through each stage" empty={!analytics.enquiryFunnel.some(f => f.value > 0)}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={analytics.enquiryFunnel} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                  <XAxis type="number" stroke="rgba(255,255,255,0.35)" fontSize={11} allowDecimals={false} />
                  <YAxis type="category" dataKey="stage" stroke="rgba(255,255,255,0.35)" fontSize={12} width={80} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" fill="#C89B3C" radius={[0, 4, 4, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <section className="rounded-2xl border border-white/10 bg-[#110D18] p-5">
              <h2 className="font-semibold">Key insights</h2>
              <p className="mt-1 text-xs text-white/35">Auto-generated from this month's activity</p>
              {analytics.keyInsights.length ? (
                <ul className="mt-4 space-y-3">
                  {analytics.keyInsights.map((text, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-white/70">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E6C77A]" />
                      {text}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-6 text-center text-sm text-white/30">Not enough data yet.</p>}
            </section>
          </div>
        </>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-[#110D18]">
          <div className="flex items-center justify-between border-b border-white/10 p-5"><div><h2 className="font-semibold">Recent enquiries</h2><p className="mt-1 text-xs text-white/35">Latest requests from the website</p></div><Link to="/admin/enquiries" className="flex items-center gap-1 text-xs text-[#E6C77A]">View all <ArrowUpRight size={14}/></Link></div>
          <div className="divide-y divide-white/5">{data.recentEnquiries.length ? data.recentEnquiries.map(e=><div key={e._id} className="flex items-center justify-between gap-4 p-5"><div><p className="font-medium">{e.name}</p><p className="mt-1 text-xs text-white/40">{e.phone} {e.purpose && `• ${e.purpose}`}</p></div><span className="rounded-full bg-[#C89B3C]/10 px-2.5 py-1 text-[11px] capitalize text-[#E6C77A]">{e.status}</span></div>) : <p className="p-6 text-sm text-white/35">No enquiries yet.</p>}</div>
        </section>
        <section className="rounded-2xl border border-white/10 bg-[#110D18]">
          <div className="flex items-center justify-between border-b border-white/10 p-5"><div><h2 className="font-semibold">Current clients / bookings</h2><p className="mt-1 text-xs text-white/35">What is happening now</p></div><Link to="/admin/bookings" className="flex items-center gap-1 text-xs text-[#E6C77A]">View all <ArrowUpRight size={14}/></Link></div>
          <div className="divide-y divide-white/5">{data.recentBookings.length ? data.recentBookings.map(b=><div key={b._id} className="flex items-center justify-between gap-4 p-5"><div><p className="font-medium">{b.customer?.name || "Unknown client"}</p><p className="mt-1 text-xs text-white/40">{b.space?.name || "Space"} • {new Date(b.startDate).toLocaleDateString()}</p></div><span className="text-sm text-[#E6C77A]">{money(b.amount)}</span></div>) : <p className="p-6 text-sm text-white/35">No active bookings.</p>}</div>
        </section>
      </div>
    </>}
  </AdminLayout>;
}
