import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, ArrowRight, CheckCircle2, Tablet, BellRing, MapPin, LogOut, DoorOpen, ClipboardList, Building2, Users, Factory, GraduationCap, Stethoscope, ShieldCheck, MessageCircle, RotateCcw, ChevronDown } from "lucide-react";
import { agamanMeta } from "../../features/agaman/metadata.js";
import "../../features/agaman/agaman.css";

const INDUSTRIES = ["Corporate / IT", "Business park", "Coworking", "Manufacturing", "Healthcare", "Education", "Other"];
const initial = { name: "", company: "", phone: "", email: "", city: "", industry: "", designation: "", entrances: "", message: "", website: "", consent: false };
const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const WHATSAPP = "https://wa.me/919096127892?text=" + encodeURIComponent("Hi Zavion, I would like to know more about Agaman AI Receptionist and request a demo.");
const FEATURES = [
  [DoorOpen, "Visitor check-in", "Welcome arrivals and capture the purpose of their visit through the entrance tablet."],
  [BellRing, "Host confirmation", "Coordinate with the concerned host to confirm or decline a meeting before the visitor proceeds."],
  [MapPin, "Intelligent directions", "Guide approved visitors to the right office, department or meeting area."],
  [LogOut, "Exit management", "Record departures and complete each visitor's journey."],
  [ClipboardList, "Visitor records", "Keep an organised record of arrivals, confirmations and exits."],
  [Tablet, "Tablet-first design", "A compact, digital welcome point at the entrance. No animated avatar needed."]
];
const USES = [
  [Building2, "Corporate & IT offices", "Coordinate client meetings and interview arrivals."],
  [Users, "Coworking & business parks", "Guide visitors to the correct tenant or meeting space."],
  [Factory, "Industrial facilities", "Organise visits to administrative offices."],
  [GraduationCap, "Education", "Direct parents and guests to relevant offices."],
  [Stethoscope, "Healthcare administration", "Guide non-clinical visitors to appropriate departments."]
];
const FAQS = [
  ["What is Agaman AI?", "Agaman is a tablet-based AI receptionist stationed at an office entrance. It handles visitor check-in, host meeting confirmation, directions and checkout."],
  ["Does Agaman use a virtual human avatar?", "No. Agaman is embedded in a tablet interface, designed as a practical digital reception point rather than a human-like avatar."],
  ["How does a host confirm a visit?", "Agaman coordinates a request with the concerned host before letting the visitor know whether the meeting is confirmed. The notification and approval setup will be discussed during your demo."],
  ["Does Agaman unlock the door automatically?", "Agaman's visitor confirmation workflow does not imply automatic physical lock control. Any access-control integration must be separately confirmed for your premises."],
  ["Can we configure directions for our office?", "Agaman is designed to guide visitors to the relevant office. During the demo, Zavion can discuss your premises layout and the required configuration."],
  ["What does it cost?", "Pricing depends on your site, number of entrances and installation requirements. Request a demo or quotation from the Zavion team."],
  ["How do we get started?", "Submit the demo request or contact Zavion by WhatsApp. Our team can discuss your requirements, show the product and plan the next steps."]
];
function useAgamanMetadata() {
  useEffect(() => {
    const directAgaman = document.title === agamanMeta.title;
    const oldTitle = directAgaman ? "Zavion - Where Ambition Finds Space | Kharadi, Pune" : document.title;
    const homeDescription = "Zavion - Where Ambition Finds Space. Premium flexible workspaces in Kharadi, Pune, including professional offices, coaching classrooms, meeting rooms and podcast studios.";
    const homeSocial = "Premium flexible workspaces in Kharadi, Pune — professional offices, coaching classrooms, meeting rooms and podcast studios.";
    const homeValues = {"description":homeDescription,"og:title":"Zavion - Where Ambition Finds Space","og:description":homeSocial,"og:url":"https://zavion.in/","og:image":"https://zavion.in/images/zavion-logo.png","og:image:alt":"Zavion - Where Ambition Finds Space","twitter:title":"Zavion - Where Ambition Finds Space","twitter:description":homeSocial,"twitter:image":"https://zavion.in/images/zavion-logo.png"};
    document.title = agamanMeta.title;
    const entries = [
      ["name", "description", agamanMeta.description], ["property", "og:title", agamanMeta.title], ["property", "og:description", agamanMeta.description],
      ["property", "og:url", agamanMeta.url], ["property", "og:image", agamanMeta.image], ["property", "og:image:alt", agamanMeta.imageAlt],
      ["name", "twitter:title", agamanMeta.title], ["name", "twitter:description", agamanMeta.description], ["name", "twitter:image", agamanMeta.image]
    ].map(([attr, key, value]) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      const created = !el; const old = directAgaman ? homeValues[key] : el?.getAttribute("content");
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr,key); document.head.append(el); }
      el.content = value;
      return { el, old, created };
    });
    return () => { document.querySelector("script[data-agaman-schema]")?.remove(); document.title = oldTitle; for (const {el, old, created} of entries) { if(created) el.remove(); else if(old != null) el.content = old; else el.removeAttribute("content"); } };
  }, []);
}
function ProductDemo() {
  const [stage, setStage] = useState(0);
  const [host, setHost] = useState("Operations");
  const [purpose, setPurpose] = useState("Meeting");
  const stages = ["Check in", "Host confirmation", "Directions", "Check out"];
  const restart = () => { setStage(0); setHost("Operations"); setPurpose("Meeting"); };
  return <section id="experience" className="ag-section ag-container">
    <div className="ag-experience">
      <div className="ag-experience-copy">
        <span className="ag-kicker">Explore the visitor journey</span>
        <h2>From hello to goodbye.</h2>
        <p>Try a guided walkthrough of the reception experience. See how Agaman coordinates each step of a typical office visit.</p>
        <ol className="ag-progress-list">
          {stages.map((name,i) => <li key={name} className={stage===i||(stage===4&&i===1)?"is-current":stage!==4&&stage>i||stage===4&&i===0?"is-complete":""}><span>{stage!==4&&stage>i||stage===4&&i===0?<CheckCircle2 size={18}/>:String(i+1).padStart(2,"0")}</span>{name}</li>)}
        </ol>
        <p className="ag-fine">Interactive illustration only. No real visitor data, host notification or access-control action is performed.</p>
      </div>
      <div className="ag-tablet-wrap">
        <div className="ag-tablet">
          <div className="ag-camera"/>
          <div className="ag-screen">
            <div className="ag-screen-head"><span className="ag-screen-brand">AGAMAN<span> AI</span></span><span>DEMO MODE</span></div>
            <div className="ag-screen-content" aria-live="polite">
              {stage===0 && <><DoorOpen size={34}/><h3>Welcome to the office.</h3><p>Tell us what brings you here.</p><label>Purpose<select value={purpose} onChange={e=>setPurpose(e.target.value)}><option>Meeting</option><option>Interview</option><option>General enquiry</option></select></label><label>Visiting department<select value={host} onChange={e=>setHost(e.target.value)}><option>Operations</option><option>Human Resources</option><option>Sales</option></select></label><button className="ag-btn ag-primary" onClick={()=>setStage(1)}>Request confirmation <ArrowRight size={17}/></button></>}
              {stage===1 && <><BellRing size={38}/><h3>Awaiting host confirmation</h3><p>A simulated request for your {purpose.toLowerCase()} has been sent to {host}.</p><button className="ag-btn ag-primary" onClick={()=>setStage(2)}>Simulate host approval <CheckCircle2 size={17}/></button><button className="ag-btn ag-secondary" onClick={()=>setStage(4)}>Simulate decline</button></>}
              {stage===2 && <><CheckCircle2 className="ag-green" size={38}/><h3>Meeting confirmed.</h3><p>Proceed to {host}.</p><div className="ag-directions"><MapPin size={21}/><div><strong>{host} — Example office</strong><span>Floor 1 · Room {host==="Operations"?"102":host==="Human Resources"?"104":"106"}</span><span>Continue through reception, then turn right.</span></div></div><button className="ag-btn ag-primary" onClick={()=>setStage(3)}>Check out <ArrowRight size={17}/></button></>}
              {stage===3 && <><CheckCircle2 className="ag-green" size={42}/><h3>Thank you for visiting.</h3><p>Your simulated visit is complete. Departure recorded.</p><button className="ag-btn ag-primary" onClick={restart}>Try again <RotateCcw size={17}/></button></>}
              {stage===4 && <><ShieldCheck size={38}/><h3>Visit not confirmed.</h3><p>Please contact reception for assistance. No entry authorisation has been issued in this demo.</p><button className="ag-btn ag-primary" onClick={restart}>Try again <RotateCcw size={17}/></button></>}
            </div>
            <div className="ag-screen-foot">Agaman AI Receptionist · by Zavion</div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
function LeadForm() {
  const location = useLocation();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error,setError] = useState("");
  const [reference,setReference] = useState("");
  const inFlight = useRef(false);
  const statusRef = useRef(null);
  const field = name => ({ value: form[name], onChange: e=>setForm(prev=>({...prev,[name]:e.target.value})) });
  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current=true; setBusy(true); setError("");
    try {
      const params = new URLSearchParams(location.search);
      const attribution = Object.fromEntries(["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].map(k=>[k,(params.get(k)||"").slice(0,150)]));
      const res = await fetch(API_BASE + "/agaman/leads", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...form,attribution}), signal:AbortSignal.timeout(20000) });
      const data = await res.json().catch(()=>({}));
      if (!res.ok || !data.reference) throw new Error(res.status===429?"Too many requests. Please try again later or contact Zavion.":res.status>=500?"The enquiry service is temporarily unavailable. Please try again or contact Zavion.":data.message||"Unable to submit. Please try again.");
      setReference(data.reference); setForm(initial);
      // Local conversion signal only; no third-party tracking is activated.
      window.dispatchEvent(new CustomEvent("agaman:lead", { detail:{ reference:data.reference } }));
      window.setTimeout(()=>statusRef.current?.focus(),0);
    } catch (err) { setError(err.name==="TimeoutError"||err instanceof TypeError?"Connection failed. Please check your internet and try again, or use WhatsApp.":err.message); }
    finally { inFlight.current=false; setBusy(false); }
  }
  if (reference) return <div className="ag-form ag-success" role="status" tabIndex="-1" ref={statusRef}><CheckCircle2 size={48}/><h3>Demo request received.</h3><p>Thank you for your interest in Agaman. The Zavion team can contact you to arrange the demonstration.</p><div className="ag-reference">Your reference <strong>{reference}</strong></div><button className="ag-btn ag-secondary" onClick={()=>setReference("")}>Submit another enquiry</button></div>;
  return <form className="ag-form" onSubmit={submit}>
    <h3>Request your demo</h3><p>Tell us a little about your business.</p>
    <div className="ag-form-grid">
      <label>Full name <span>*</span><input {...field("name")} autoComplete="name" maxLength={100} required placeholder="Your name"/></label>
      <label>Company <span>*</span><input {...field("company")} autoComplete="organization" maxLength={150} required placeholder="Company name"/></label>
      <label>Mobile number <span>*</span><input {...field("phone")} autoComplete="tel" type="tel" inputMode="tel" maxLength={30} required placeholder="+91 / 10-digit number"/></label>
      <label>Business email<input {...field("email")} autoComplete="email" type="email" maxLength={254} placeholder="name@company.com"/></label>
      <label>City <span>*</span><input {...field("city")} autoComplete="address-level2" maxLength={100} required placeholder="Your office location"/></label>
      <label>Industry <span>*</span><select {...field("industry")} required><option value="">Select industry</option>{INDUSTRIES.map(i=><option key={i}>{i}</option>)}</select></label>
      <label>Designation<input {...field("designation")} maxLength={100} autoComplete="organization-title" placeholder="Your role"/></label>
      <label>Number of entrances<select {...field("entrances")}><option value="">Select count</option>{["1","2–5","6+","Not sure"].map(i=><option key={i}>{i}</option>)}</select></label>
      <label className="ag-full">Tell us about your requirements<textarea {...field("message")} maxLength={1500} rows={3} placeholder="Visitor volume, office locations, or specific needs…"/></label>
    </div>
    <div className="ag-trap" aria-hidden="true"><label>Leave blank<input {...field("website")} tabIndex={-1} autoComplete="off"/></label></div>
    <label className="ag-consent"><input type="checkbox" required checked={form.consent} onChange={e=>setForm(prev=>({...prev,consent:e.target.checked}))}/><span>I agree that Zavion may contact me regarding my Agaman enquiry. See <a href="#privacy" onClick={()=>{const d=document.getElementById("privacy");if(d)d.open=true;}}>enquiry privacy notice</a>.</span></label>
    {error && <p className="ag-error" role="alert">{error}</p>}
    <button disabled={busy} className="ag-btn ag-primary ag-submit" type="submit">{busy?"Submitting…":"Request a free product demo"}<ArrowUpRight size={19}/></button>
    <p className="ag-fine">A demo request is not an order or a confirmed appointment.</p>
  </form>;
}
export default function Agaman() {
  useAgamanMetadata();
  const location=useLocation();
  useEffect(()=>{
    if(!location.hash){window.scrollTo({top:0,behavior:"instant"});return;}
    const target=document.getElementById(location.hash.slice(1));
    if(target?.tagName==="DETAILS")target.open=true;
    target?.scrollIntoView({block:"start"});
  },[location.pathname,location.hash]);
  return <main className="ag-page">
    <section className="ag-hero ag-container">
      <div className="ag-hero-copy">
        <div className="ag-launch"><span className="ag-launch-dot"/>Introducing Agaman · Launched by Zavion</div>
        <div className="ag-brand">AGAMAN<span> AI</span></div>
        <h1>Every arrival.<br/><em>Intelligently</em><br/>managed.</h1>
        <p>Meet your AI receptionist, stationed right at the entrance. Welcome visitors, confirm meetings, guide them to the right office and manage departures — all from a tablet.</p>
        <div className="ag-actions"><a className="ag-btn ag-primary" href="#request-demo">Book a free demo <ArrowUpRight size={19}/></a><a className="ag-btn ag-secondary" href="#experience">Explore the experience <ArrowRight size={17}/></a></div>
        <div className="ag-hero-note"><ShieldCheck size={17}/> Host-confirmed visits <span>·</span> Tablet-based reception</div>
      </div>
      <figure className="ag-hero-image">
        <img src="/agaman-assets/entrance.webp" alt="Concept of the Agaman AI tablet mounted beside a modern glass office entrance" width="1536" height="1024" fetchPriority="high"/>
        <figcaption>Product concept illustration</figcaption>
      </figure>
    </section>
    <div className="ag-band"><div className="ag-container ag-band-inner"><span><Tablet/> One welcome point</span><span><BellRing/> Host coordination</span><span><MapPin/> Office directions</span><span><LogOut/> Digital checkout</span></div></div>
    <section className="ag-section ag-container" id="features">
      <div className="ag-section-head"><span className="ag-kicker">Designed for modern premises</span><h2>Reception, reimagined.</h2><p>A smarter way to organise routine visitor interactions, from the first hello to the final goodbye.</p></div>
      <div className="ag-features">{FEATURES.map(([Icon,title,desc])=><article className="ag-feature" key={title}><div className="ag-icon"><Icon size={25}/></div><h3>{title}</h3><p>{desc}</p></article>)}</div>
    </section>
    <ProductDemo/>
    <section className="ag-section ag-container" id="industries">
      <div className="ag-section-head"><span className="ag-kicker">Built around your premises</span><h2>For offices that welcome people.</h2><p>Configure the reception experience around your visitors, hosts and workplace layout.</p></div>
      <div className="ag-industry-list">{USES.map(([Icon,title,desc])=><article key={title}><Icon size={24}/><div><h3>{title}</h3><p>{desc}</p></div><ArrowUpRight className="ag-industry-arrow" size={18}/></article>)}</div>
    </section>
    <section className="ag-demo-section" id="request-demo"><div className="ag-container ag-demo-grid">
      <div className="ag-demo-copy"><span className="ag-kicker">Let's talk about your workplace</span><h2>Put intelligence<br/>at your entrance.</h2><p>See how Agaman can support your reception workflow. Request a demonstration and discuss deployment, configuration and a tailored quotation with Zavion.</p>
      <ul><li><CheckCircle2/> Product walkthrough</li><li><CheckCircle2/> Site and workflow assessment</li><li><CheckCircle2/> Tailored deployment discussion</li></ul>
      <a className="ag-btn ag-secondary" href={WHATSAPP} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/> Chat with Zavion on WhatsApp</a><p className="ag-contact"><a href="tel:+919096127892">+91 90961 27892</a><br/><a href="mailto:info@zavion.in">info@zavion.in</a></p></div>
      <LeadForm/>
    </div></section>
    <section className="ag-section ag-container ag-faq" id="faq"><div className="ag-section-head"><span className="ag-kicker">Questions</span><h2>Good to know.</h2></div><div className="ag-faq-list">{FAQS.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={20}/></summary><p>{a}</p></details>)}</div></section>
    <footer className="ag-footer"><div className="ag-container"><div className="ag-footer-top"><div><div className="ag-brand">AGAMAN<span> AI</span></div><p>Launched by Zavion · Where Ambition Finds Space</p></div><div className="ag-footer-links"><Link to="/">Visit Zavion <ArrowUpRight size={15}/></Link><a href="#request-demo">Request demo</a><a href="#privacy">Privacy</a></div></div>
      <details id="privacy" className="ag-privacy"><summary>Enquiry privacy notice <ChevronDown size={16}/></summary><p>Zavion collects the information you submit in this demo form, including contact and business details, consent and campaign parameters, to respond to your enquiry and manage sales follow-up. Authorised Zavion staff can access this information. This marketing page does not collect operational visitor records. Do not enter sensitive visitor or employee information here. For correction or deletion requests, contact <a href="mailto:info@zavion.in">info@zavion.in</a>. WhatsApp is a separate service; its own privacy terms apply.</p></details>
      <div className="ag-footer-bottom">© {new Date().getFullYear()} Zavion. All rights reserved. <span>Agaman AI Receptionist</span></div>
    </div></footer>
  </main>;
}
