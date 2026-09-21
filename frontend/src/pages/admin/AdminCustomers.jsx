import { useEffect, useState } from "react";
import api from "../../services/api";
import AdminLayout from "../../components/admin/AdminLayout";
import ExportButton from "../../components/admin/ExportButton";

export default function AdminCustomers() {
  const [items,setItems]=useState([]); const [form,setForm]=useState({name:"",phone:"",email:"",company:""}); const [show,setShow]=useState(false);
  const load=()=>api.get("/customers").then(r=>setItems(r.data.customers)); useEffect(()=>{load()},[]);
  const create=async(e)=>{e.preventDefault();const r=await api.post("/customers",form);setItems([r.data.customer,...items]);setShow(false);setForm({name:"",phone:"",email:"",company:""});};
  return <AdminLayout title="Clients">
    <div className="mb-5 flex items-center justify-between gap-3"><p className="text-sm text-white/40">Your client and business contact list.</p><div className="flex items-center gap-3"><ExportButton path="/reports/clients" filenamePrefix="zavion-clients-report"/><button onClick={()=>setShow(true)} className="rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-5 py-2.5 text-sm font-semibold text-[#08070A]">+ Add client</button></div></div>
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#110D18]"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-white/10 text-xs uppercase tracking-wider text-white/35"><tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">Phone</th><th className="px-5 py-4">Email</th><th className="px-5 py-4">Company</th></tr></thead><tbody className="divide-y divide-white/5">{items.map(c=><tr key={c._id}><td className="px-5 py-4 font-medium">{c.name}</td><td className="px-5 py-4 text-white/55">{c.phone}</td><td className="px-5 py-4 text-white/55">{c.email||"—"}</td><td className="px-5 py-4 text-white/55">{c.company||"—"}</td></tr>)}</tbody></table></div>
    {show&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-5"><form onSubmit={create} className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#110D18] p-6"><h2 className="text-lg font-semibold">Add client</h2><div className="mt-5 space-y-3"><input required className="zavion-input" placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input required className="zavion-input" placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/><input type="email" className="zavion-input" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><input className="zavion-input" placeholder="Company / business" value={form.company} onChange={e=>setForm({...form,company:e.target.value})}/></div><div className="mt-5 flex gap-3"><button type="button" onClick={()=>setShow(false)} className="zavion-outline-button flex-1">Cancel</button><button className="zavion-gold-button flex-1">Save client</button></div></form></div>}
  </AdminLayout>;
}
