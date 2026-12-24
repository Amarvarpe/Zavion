import { useState } from "react";
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

const mobileLinks = [
  ["/admin/agaman", "Agaman AI Leads"],
  ["/admin", "Dashboard"], ["/admin/enquiries", "Enquiries"], ["/admin/bookings", "Bookings"], ["/admin/calendar", "Booking Calendar"],
  ["/admin/media", "Media Manager"],
  ["/admin/customers", "Clients"], ["/admin/payments", "Payments"], ["/admin/spaces", "Spaces"],
];

export default function AdminLayout({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#08070C] text-white">
      <AdminSidebar />
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#0B0910] p-5">
            <div className="mb-8 flex items-center justify-between"><span className="tracking-[0.25em] text-[#E6C77A]">ZAVION</span><button onClick={() => setOpen(false)}><X/></button></div>
            <nav className="space-y-1">{mobileLinks.map(([to,label]) => <NavLink key={to} to={to} end={to==="/admin"} onClick={()=>setOpen(false)} className={({isActive})=>`block rounded-xl px-4 py-3 text-sm ${isActive?"bg-[#C89B3C]/15 text-[#E6C77A]":"text-white/60"}`}>{label}</NavLink>)}</nav>
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <AdminHeader title={title} onMenu={() => setOpen(true)} />
        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}


