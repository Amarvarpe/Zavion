import { NavLink } from "react-router-dom";
import { LayoutDashboard, MessageSquare, CalendarDays, Users, CreditCard, Building2, Image, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/admin/enquiries", "Enquiries", MessageSquare],
  ["/admin/agaman", "Agaman AI Leads", ShieldCheck],
  ["/admin/bookings", "Bookings", CalendarDays],
  ["/admin/calendar", "Booking Calendar", CalendarDays],
  ["/admin/customers", "Clients", Users],
  ["/admin/payments", "Payments", CreditCard],
  ["/admin/spaces", "Spaces", Building2],
  ["/admin/media", "Media Manager", Image],
];

export default function AdminSidebar() {
  const { admin, logout } = useAuth();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#0B0910] lg:flex lg:flex-col">
      <div className="border-b border-white/10 px-6 py-7">
        <div className="text-xl font-semibold tracking-[0.28em] text-[#E6C77A]">ZAVION</div>
        <div className="mt-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-white/35">
          <ShieldCheck size={13} /> Secure admin
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === "/admin"}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive ? "bg-[#C89B3C]/15 text-[#E6C77A] border border-[#C89B3C]/25" : "text-white/55 hover:bg-white/5 hover:text-white"}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 px-3">
          <p className="text-sm text-white">{admin?.name}</p>
          <p className="truncate text-xs text-white/35">{admin?.email}</p>
        </div>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/55 hover:bg-white/5 hover:text-white">
          <LogOut size={18} /> Sign out
        </button>
      </div>
    </aside>
  );
}

