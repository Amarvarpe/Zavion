import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (isAuthenticated) navigate("/admin", { replace: true }); }, [isAuthenticated, navigate]);

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from?.pathname || "/admin", { replace: true });
    } catch (err) { setError(err.response?.data?.message || "Unable to sign in."); }
    finally { setBusy(false); }
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#050409] px-5 text-white">
      <div className="pointer-events-none absolute -left-20 top-10 h-80 w-80 rounded-full bg-[#6D3FA8]/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[#C89B3C]/10 blur-[120px]" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#0E0A15]/95 p-7 shadow-2xl sm:p-9">
        <div className="mb-8 flex items-center justify-between">
          <div><div className="text-2xl tracking-[0.28em] text-[#E6C77A]">ZAVION</div><p className="mt-2 text-xs uppercase tracking-[0.18em] text-white/35">Operations portal</p></div>
          <div className="rounded-2xl border border-[#C89B3C]/20 bg-[#C89B3C]/10 p-3 text-[#E6C77A]"><ShieldCheck size={22}/></div>
        </div>
        <h1 className="text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm leading-6 text-white/45">Private access for authorized Zavion staff only.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block"><span className="mb-2 block text-xs text-white/50">Email</span><input required type="email" autoComplete="username" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="zavion-input" placeholder="admin@zavion.in"/></label>
          <label className="block"><span className="mb-2 block text-xs text-white/50">Password</span><div className="relative"><LockKeyhole size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"/><input required type="password" autoComplete="current-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="zavion-input pl-11" placeholder="••••••••"/></div></label>
          {error && <div className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</div>}
          <button disabled={busy} className="group flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C89B3C] to-[#E6C77A] px-6 py-3.5 font-semibold text-[#08070A] disabled:opacity-50">{busy?"Signing in…":"Sign in securely"}<ArrowRight size={17} className="transition group-hover:translate-x-1"/></button>
        </form>
        <p className="mt-7 text-center text-[11px] text-white/25">Client pages cannot access admin data without a valid admin token.</p>
      </div>
    </main>
  );
}
