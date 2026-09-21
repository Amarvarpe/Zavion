import { useEffect, useState } from "react";
import api from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import BookingTable from "../../components/admin/BookingTable";
import ExportButton from "../../components/admin/ExportButton";

export default function AdminBookings() {
  const [bookings,setBookings]=useState([]); const [customers,setCustomers]=useState([]); const [spaces,setSpaces]=useState([]); const [show,setShow]=useState(false); const [error,setError]=useState("");
  const [form,setForm]=useState({customer:"",space:"",startDate:"",endDate:"",amount:"",status:"reserved",notes:""});
  const load=()=>Promise.all([api.get("/bookings"),api.get("/customers"),api.get("/spaces")]).then(([b,c,s])=>{setBookings(b.data.bookings);setCustomers(c.data.customers);setSpaces(s.data.spaces);});
  useEffect(()=>{load().catch(e=>setError(e.response?.data?.message||"Could not load bookings."));},[]);
  const update=async(id,status)=>{const r=await api.patch(`/bookings/${id}`,{status});setBookings(bookings.map(b=>b._id===id?r.data.booking:b));};
  const create=async(e)=>{e.preventDefault();setError("");try{const r=await api.post("/bookings",form);setBookings([r.data.booking,...bookings]);setShow(false);setForm({customer:"",space:"",startDate:"",endDate:"",amount:"",status:"reserved",notes:""});}catch(err){setError(err.response?.data?.message||"Could not create booking.");}};
  return <AdminLayout title="Bookings">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-white/40">Manage current and upcoming client/business reservations.</p><div className="flex items-center gap-3"><ExportButton path="/reports/bookings" filenamePrefix="zavion-bookings-report"/><button onClick={()=>setShow(true)} className="rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-5 py-2.5 text-sm font-semibold text-[#08070A]">+ New booking</button></div></div>
    {error&&<div className="mb-4 rounded-xl bg-red-400/10 p-4 text-sm text-red-200">{error}</div>}
    <BookingTable bookings={bookings} onStatusChange={update}/>
    {show&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-5"><form onSubmit={create} className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#110D18] p-6"><div className="mb-5 flex justify-between"><h2 className="text-lg font-semibold">New booking</h2><button type="button" onClick={()=>setShow(false)} className="text-white/40">✕</button></div><div className="grid gap-4 sm:grid-cols-2">
      <select required value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})} className="zavion-input"><option value="">Select client</option>{customers.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>
      <select required value={form.space} onChange={e=>setForm({...form,space:e.target.value})} className="zavion-input"><option value="">Select space</option>{spaces.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select>
      <input required type="date" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})} className="zavion-input"/>
      <input required type="date" value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})} className="zavion-input"/>
      <input required type="number" min="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} className="zavion-input" placeholder="Total amount (₹)"/>
      <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="zavion-input"><option>reserved</option><option>active</option><option>completed</option><option>cancelled</option></select>
      <textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} className="zavion-input sm:col-span-2" rows="3" placeholder="Notes"/></div><button className="mt-5 w-full rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] py-3 font-semibold text-[#08070A]">Create booking</button></form></div>}
  </AdminLayout>;
}
