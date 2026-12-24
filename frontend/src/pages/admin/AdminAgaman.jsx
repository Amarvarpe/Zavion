import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Download, RefreshCw, Search, MessageCircle, X } from "lucide-react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
const STATUSES = ["New", "Contacted", "Demo scheduled", "Proposal sent", "Converted", "Closed"];
const input = "zavion-input";
const button = "rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold hover:border-[#C9A15A] disabled:opacity-50";
const gold = "rounded-lg bg-[#E6C77A] px-4 py-2 text-sm font-semibold text-[#16111d] disabled:opacity-50";
const panel = "rounded-2xl border border-white/10 bg-[#110D18] p-5";
const statusStyle = {"New":"bg-amber-400/15 text-amber-400","Contacted":"bg-blue-400/15 text-blue-400","Demo scheduled":"bg-purple-400/15 text-purple-400","Proposal sent":"bg-cyan-400/15 text-cyan-400","Converted":"bg-green-400/15 text-green-400","Closed":"bg-white/10 text-white/60"};
const fmt = val => val ? new Date(val).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}) : "—";
const message = e=>typeof e.response?.data?.message==="string"?e.response.data.message:"Request failed. Please try again.";
function LeadEditor({item,onClose,onSaved,isAdmin}){
  const [draft,setDraft]=useState({status:item.status,notes:item.notes||"",followUp:item.followUp||""});
  const [saving,setSaving]=useState(false);const [error,setError]=useState("");
  const save=async e=>{e.preventDefault();setSaving(true);setError("");try{await api.patch("/agaman/admin/leads/"+item._id,draft);onSaved();}catch(e){setError(message(e));}finally{setSaving(false);}};
  const remove=async()=>{if(!window.confirm("Permanently delete this Agaman lead? This cannot be undone."))return;setSaving(true);setError("");try{await api.delete("/agaman/admin/leads/"+item._id);onSaved();}catch(e){setError(message(e));}finally{setSaving(false);}};
  return <section className={panel+" mb-5"} aria-label="Lead details">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-white/45">{item.reference}</p><h2 className="text-xl font-semibold">{item.name} · {item.company}</h2><p className="text-sm text-white/60">{item.city} · {item.industry} · {fmt(item.createdAt)}</p></div><button className={button} onClick={onClose} disabled={saving}><X size={17} className="inline"/> Close</button></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm mb-5">
      <div><p className="text-white/50">Mobile</p><a className="text-[#E6C77A]" href={"tel:+91"+item.phone}>{item.phone}</a></div>
      <div><p className="text-white/50">Email</p>{item.email?<a className="break-all text-[#E6C77A]" href={"mailto:"+item.email}>{item.email}</a>:"—"}</div>
      <div><p className="text-white/50">Designation / entrances</p>{item.designation||"—"} / {item.entrances||"—"}</div>
      <div><p className="text-white/50">Source / campaign</p><span className="break-all">{item.source} / {item.attribution?.utm_campaign||"—"}</span></div>
      <div><p className="text-white/50">Consent recorded</p>{fmt(item.consentAt)}</div>
      <a className="inline-flex items-center gap-2 text-[#E6C77A]" href={"https://wa.me/91"+item.phone+"?text="+encodeURIComponent("Hi "+item.name+", this is Zavion regarding your Agaman AI demo request ("+item.reference+").")} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Contact on WhatsApp</a>
      <div className="sm:col-span-2 lg:col-span-3"><p className="text-white/50">Requirements</p><p className="whitespace-pre-wrap break-words">{item.message||"—"}</p></div>
    </div>
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm">Status<select className={input+" mt-1"} value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>
      <label className="text-sm">Follow-up date<input className={input+" mt-1"} type="date" value={draft.followUp} onChange={e=>setDraft({...draft,followUp:e.target.value})}/></label>
      <label className="text-sm sm:col-span-2">Sales notes<textarea className={input+" mt-1"} rows={3} maxLength={3000} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
      {error&&<p className="text-sm text-red-400 sm:col-span-2" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={saving} className={gold}>{saving?"Saving…":"Save changes"}</button>{isAdmin&&<button type="button" disabled={saving} onClick={remove} className="rounded-lg border border-red-400/40 px-4 py-2 text-sm text-red-400">Delete lead</button>}</div>
    </form>
  </section>;
}
export default function AdminAgaman(){
  const {isAdmin}=useAuth();
  const [stats,setStats]=useState(null);const [list,setList]=useState({items:[],total:0,pageSize:20});const [status,setStatus]=useState("All");const [search,setSearch]=useState("");const [q,setQ]=useState("");const [page,setPage]=useState(1);
  const [version,setVersion]=useState(0);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [selected,setSelected]=useState(null);const [exporting,setExporting]=useState(false);
  const refresh=useCallback(()=>setVersion(v=>v+1),[]);
  useEffect(()=>{const ctrl=new AbortController();setLoading(true);setError("");Promise.all([api.get("/agaman/admin/stats",{signal:ctrl.signal}),api.get("/agaman/admin/leads",{signal:ctrl.signal,params:{status,q,page}})]).then(([a,b])=>{if(ctrl.signal.aborted)return;setStats(a.data);setList(b.data);}).catch(e=>{if(!ctrl.signal.aborted)setError(message(e));}).finally(()=>{if(!ctrl.signal.aborted)setLoading(false);});return()=>ctrl.abort();},[status,q,page,version]);
  async function download(){setExporting(true);setError("");try{const {data}=await api.get("/agaman/admin/export",{params:{q,status},responseType:"blob"});const url=URL.createObjectURL(data);const a=document.createElement("a");a.href=url;a.download="Agaman-leads.xlsx";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){let errorText=message(e);try{if(e.response?.data instanceof Blob)errorText=JSON.parse(await e.response.data.text()).message||errorText;}catch{}setError(errorText);}finally{setExporting(false);}}
  const maxPage=Math.max(1,Math.ceil(list.total/list.pageSize));
  return <AdminLayout title="Agaman AI · Marketing">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><div className="text-xs uppercase tracking-widest text-[#E6C77A]">Agaman AI · Launched by Zavion</div><h1 className="mt-2 text-2xl font-semibold">Product leads</h1><p className="text-sm text-white/50">Demo enquiries and sales follow-up, separate from workspace bookings.</p></div>
      <div className="flex flex-wrap gap-2"><Link to="/agaman" target="_blank" rel="noopener" className={button}>View landing page <ArrowUpRight className="inline" size={16}/></Link><button className={button} onClick={refresh}><RefreshCw className="inline" size={16}/> Refresh</button>{isAdmin&&<button className={gold} onClick={download} disabled={exporting||loading}><Download size={16} className="inline"/> {exporting?"Exporting…":"Export filtered Excel"}</button>}</div>
    </div>
    <div className="grid grid-cols-2 gap-3 mb-5 xl:grid-cols-4">
      {[["Total leads",stats?.total],["New",stats?.byStatus?.New],["Demo scheduled",stats?.byStatus?.["Demo scheduled"]],["Converted",stats?.byStatus?.Converted]].map(([label,value])=><div key={label} className={panel}><p className="text-sm text-white/50">{label}</p><p className="mt-1 text-3xl font-semibold text-[#E6C77A]">{value??"—"}</p></div>)}
    </div>
    {stats?.sources?.length>0&&<div className={panel+" mb-5"}><h2 className="font-semibold mb-3">Lead sources</h2><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{stats.sources.map(s=><div className="rounded-lg bg-white/5 p-3 text-sm" key={s.source}><div className="break-words text-white/60">{s.source}</div><strong>{s.count}</strong></div>)}</div></div>}
    {selected&&<LeadEditor key={selected._id} item={selected} onClose={()=>setSelected(null)} onSaved={()=>{setSelected(null);refresh();}} isAdmin={isAdmin}/>}
    <div className={panel}>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <form onSubmit={e=>{e.preventDefault();setQ(search.trim());setPage(1);}} className="flex flex-1 min-w-[210px] gap-2 items-end"><label className="flex-1 text-xs text-white/60">Search<input className={input+" mt-1"} placeholder="Name, company, mobile…" value={search} onChange={e=>setSearch(e.target.value)} maxLength={100}/></label><button aria-label="Search leads" className={button}><Search size={18}/></button></form>
        <label className="text-xs text-white/60">Status<select className={input+" mt-1"} value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}>{["All",...STATUSES].map(s=><option key={s}>{s}</option>)}</select></label>
        <button className={button} onClick={()=>{setSearch("");setQ("");setStatus("All");setPage(1);}}>Clear filters</button>
      </div>
      {error&&<p role="alert" className="my-3 text-sm text-red-400">{error}</p>}
      {loading?<p className="py-8 text-white/50" role="status">Loading Agaman leads…</p>:<>{!list.items.length?<p className="py-10 text-center text-white/50">No demo enquiries match your filters.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[840px] text-left text-sm"><thead className="border-b border-white/10 text-xs uppercase text-white/50"><tr>{["Reference / received","Contact","Company / city","Source","Status","Follow-up","Action"].map(x=><th key={x} className="py-3 pr-4">{x}</th>)}</tr></thead><tbody>{list.items.map(item=><tr key={item._id} className="border-b border-white/10"><td className="py-4 pr-4"><p className="font-semibold">{item.reference}</p><p className="text-xs text-white/50">{fmt(item.createdAt)}</p></td><td className="py-4 pr-4"><p>{item.name}</p><a className="text-xs text-[#E6C77A]" href={"tel:+91"+item.phone}>{item.phone}</a></td><td className="py-4 pr-4"><p>{item.company}</p><p className="text-xs text-white/50">{item.city}</p></td><td className="max-w-36 break-all py-4 pr-4">{item.source}</td><td className="py-4 pr-4"><span className={"inline-block rounded-full px-2 py-1 text-xs "+(statusStyle[item.status]||"")}>{item.status}</span></td><td className="py-4 pr-4">{item.followUp||"—"}</td><td className="py-4"><button className={button} onClick={()=>{setSelected(item);window.scrollTo({top:0,behavior:"smooth"});}}>Open</button></td></tr>)}</tbody></table></div>}
      <div className="mt-4 flex flex-wrap gap-3 items-center justify-between text-sm text-white/60"><span>{list.total} matching leads · Page {page} of {maxPage}</span><div className="flex gap-2"><button className={button} disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><button className={button} disabled={page>=maxPage} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></>}
    </div>
  </AdminLayout>;
}
