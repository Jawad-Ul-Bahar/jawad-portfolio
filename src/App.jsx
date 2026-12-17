import { useEffect, useRef, useState } from "react";
import { CONFIG } from "./config";
import { flagship, products, services } from "./data";
import { answer } from "./chatbot";

function useReveal(){
  useEffect(()=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:0,rootMargin:"0px 0px -40px 0px"});
    document.querySelectorAll(".rv").forEach(el=>io.observe(el));
    return ()=>io.disconnect();
  },[]);
}


const ROLES=["AI chatbots","Python automation","web applications","custom software","ML-powered tools"];
function Rotator(){const [i,setI]=useState(0);const [t,setT]=useState("");
 useEffect(()=>{const w=ROLES[i];let n=0,del=false;const id=setInterval(()=>{ if(!del){n++;setT(w.slice(0,n));if(n===w.length){del=true;n=w.length+14;}} else {n--;setT(w.slice(0,Math.max(0,n-14)));if(n<=14){clearInterval(id);setI((i+1)%ROLES.length);}} },55);return ()=>clearInterval(id);},[i]);
 return <span className="rotator">{t}<span className="caret"/></span>;}
function Counter({to,suffix=""}){const ref=useRef(null);const [v,setV]=useState(0);
 useEffect(()=>{const el=ref.current;const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();const t0=performance.now();const tick=t=>{const k=Math.min(1,(t-t0)/1400);setV(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}});io.observe(el);return ()=>io.disconnect();},[to]);
 return <b ref={ref}>{v}{suffix}</b>;}
const SKILLS=["Python","FastAPI","React","AI Automation","Chatbots","Machine Learning","SQL","MongoDB","Django","REST APIs","JavaScript","Git"];
function Marquee(){return <div className="marquee" aria-hidden="true"><div className="marquee-track">{[...SKILLS,...SKILLS].map((s,i)=><span key={i}>{s}<i>◆</i></span>)}</div></div>;}

const SESSION_ID = Math.random().toString(36).slice(2) + Date.now().toString(36);
function logChat(transcript, extra={}){
  // Fire-and-forget: if logging is not configured yet, the bot still works.
  try{ fetch("/api/chat-log",{method:"POST",keepalive:true,
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({session_id:SESSION_ID,transcript,page:location.href,...extra})}).catch(()=>{}); }catch{}
}

function Dashboard(){
  const [pw,setPw]=useState(""); const [rows,setRows]=useState(null); const [err,setErr]=useState("");
  const load=async(e)=>{ e.preventDefault(); setErr("");
    try{ const r=await fetch("/api/chat-log?action=list",{headers:{"x-dashboard-password":pw}});
      const d=await r.json();
      if(!r.ok){ setErr(d.error||"Could not load chats."); return; }
      if(!d.configured){ setErr("Chat logging is not configured yet — see the setup guide."); setRows([]); return; }
      setRows(d.rows);
    }catch{ setErr("Could not reach the chat log service."); } };
  return <main className="section dash">
    <h2>PortfolioMind chats</h2>
    <p className="sub">Private dashboard — visitor chats and leads.</p>
    {rows===null
      ? <form className="cform" onSubmit={load}>
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Dashboard password" required/>
          <button className="btn gold" type="submit">View chats</button>
          {err && <p className="dash-err">{err}</p>}
        </form>
      : rows.length===0 ? <p className="sub">{err||"No chats yet."}</p>
      : rows.map(r=><article key={r.session_id} className="card dash-row">
          <p className="tag">{new Date(r.updated_at).toLocaleString()}</p>
          {r.lead && <p><b>Lead:</b> {r.lead.name} — {r.lead.contact}<br/>{r.lead.project}</p>}
          {(r.transcript||[]).map((m,i)=><p key={i}><b>{m.from==="me"?"Visitor":"Bot"}:</b> {m.text}</p>)}
        </article>)}
    <p><a href="#top">← Back to site</a></p>
  </main>;
}


function linkify(text){
  const parts = String(text).split(/(https?:\/\/[^\s·]+|[^\s·]+@[^\s·]+\.[^\s·]+)/g);
  return parts.map((part,i)=>{
    if(/^https?:\/\//.test(part)) return <a key={i} href={part} target="_blank" rel="noreferrer" style={{color:"inherit",textDecoration:"underline",overflowWrap:"anywhere"}}>{part}</a>;
    if(/^[^\s·]+@[^\s·]+\.[^\s·]+$/.test(part)) return <a key={i} href={"mailto:"+part} style={{color:"inherit",textDecoration:"underline",overflowWrap:"anywhere"}}>{part}</a>;
    return part;
  });
}
function Chat(){
  const [open,setOpen]=useState(false);
  const [msgs,setMsgs]=useState([{from:"bot",text:"Hi, I'm PortfolioMind — Jawad's AI assistant. Ask me about his skills, projects, pricing or services."}]);
  const [input,setInput]=useState("");
  const [lead,setLead]=useState(false);
  const [sent,setSent]=useState(false);
  const boxRef=useRef(null);
  useEffect(()=>{ if(boxRef.current) boxRef.current.scrollTop=boxRef.current.scrollHeight; },[msgs,open,lead]);
  const send=(text)=>{
    const q=(text??input).trim(); if(!q) return;
    const reply=answer(q,msgs);
    setMsgs(m=>[...m,{from:"me",text:q}]); setInput("");
    setTimeout(()=>{ setMsgs(m=>{ const next=[...m,{from:"bot",text:reply}]; logChat(next); return next; }); },450);
  };
  const submitLead=async(e)=>{
    e.preventDefault();
    const f=new FormData(e.target);
    const leadData={name:f.get("name"),contact:f.get("contact"),project:f.get("project")};
    logChat(msgs,{lead:leadData,finished:true});
    const isEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadData.contact||"");
    try{
      const r=await fetch("/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name:leadData.name,email:isEmail?leadData.contact:CONFIG.email,subject:"Project enquiry via PortfolioMind",message:`Contact: ${leadData.contact}\nProject: ${leadData.project}`})});
      if(!r.ok) throw new Error("send failed");
      setSent(true);
    }catch{ setMsgs(m=>[...m,{from:"bot",text:`I could not send that just now — please message Jawad directly on WhatsApp +92 313 3998234 or email ${CONFIG.email}.`}]); }
  };
  return (<>
    <button className="chat-fab" onClick={()=>{ if(open && msgs.length>1) logChat(msgs,{finished:true}); setOpen(!open); }} aria-label="Ask PortfolioMind">{open?"✕":<><span className="fab-icon" aria-hidden="true">💬</span><span className="fab-label"> Ask PortfolioMind</span></>}</button>
    {open && <div className="chat-panel">
      <div className="chat-head"><b>PortfolioMind</b><span>Jawad's AI assistant — knows his work</span></div>
      <div className="chat-msgs" ref={boxRef}>
        {msgs.map((m,i)=><div key={i} className={"msg "+m.from}>{linkify(m.text)}</div>)}
        {lead && !sent && <form className="lead-form" onSubmit={submitLead}>
          <input name="name" placeholder="Your name" autoComplete="name" required/>
          <input name="contact" placeholder="WhatsApp or email" required/>
          <textarea name="project" placeholder="What do you want built?" rows="2" required/>
          <button className="btn gold" type="submit">Send to Jawad</button>
        </form>}
        {sent && <div className="msg bot">Thanks — your details have been sent to Jawad. He will reply personally.</div>}
      </div>
      <div className="chat-chips">
        {["What are his skills?","Pricing?","Is he open to a job?"].map(c=><button key={c} onClick={()=>send(c)}>{c}</button>)}
        <button onClick={()=>setLead(true)}>Start a project</button>
      </div>
      <form className="chat-input" onSubmit={e=>{e.preventDefault();send();}}>
        <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about Jawad…"/>
        <button type="submit" aria-label="Send message">➤</button>
      </form>
      <div className="chat-note">Answers come from Jawad's real portfolio — never invented. Chats are saved so Jawad can follow up.</div>
    </div>}
  </>);
}

const SOCIAL_ICONS={
  github:<path d="M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>,
  linkedin:<path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0Z"/>,
  whatsapp:<path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35ZM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.87-9.89 9.87Zm8.42-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.47-8.41Z"/>,
  email:<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13Zm1.8.5L12 12.4 20.2 6H3.8Zm16.4 2.3-8.2 6.4-8.2-6.4V18h16.4V8.3Z"/>,
  download:<path d="M12 3v10.6l3.6-3.6L17 11.4l-5 5-5-5L8.4 10 12 13.6V3h0ZM5 19h14v2H5v-2Z"/>
};
function SocialIcon({name}){return <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{SOCIAL_ICONS[name]}</svg>;}

function Contact(){
  const [openForm,setOpenForm]=useState(null);
  const [waNote,setWaNote]=useState("");
  const [emNote,setEmNote]=useState(""); const [sending,setSending]=useState(false);
  const toggle=(which)=>setOpenForm(openForm===which?null:which);
  const wa=(e)=>{ e.preventDefault(); const form=e.target; const f=new FormData(form);
    const phone=f.get("phone")?.trim();
    const text=`Hi Jawad, I'm ${(f.get("name")||"").trim()}.${phone?` My phone: ${phone}.`:""} Project type: ${f.get("projectType")}. ${(f.get("message")||"").trim()}`;
    const win=window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`,"_blank");
    if(win){ form.reset(); setWaNote("✓ WhatsApp opened with your message ready — just press send there."); }
    else setWaNote("Your browser blocked the WhatsApp window — please allow popups for this site and press Send again. Your message is still here."); };
  const em=(e)=>{ e.preventDefault(); const form=e.target; const f=new FormData(form);
    if(sending) return;
    const payload={name:(f.get("name")||"").trim(),email:(f.get("from")||"").trim(),subject:(f.get("subject")||"").trim()||"Project enquiry",message:(f.get("message")||"").trim()};
    setSending(true); setEmNote("Sending…");
    const send=()=>fetch("/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)})
      .then(async res=>{ if(!res.ok){ const d=await res.json().catch(()=>({})); throw new Error(d.error||"send failed"); } });
    send().then(()=>{ form.reset(); setEmNote("✓ Message sent — Jawad will reply soon, usually within one business day."); })
      .catch(err=>setEmNote(err.message&&err.message!=="send failed"?err.message:"Could not send right now — your message is still here, please press Send again or use WhatsApp."))
      .finally(()=>setSending(false)); };
  return <section id="contact" className="section rv">
    <p className="eyebrow">07 · Contact</p>
    <h2>Have a project in mind? Let's build it.</h2>
    <p className="sub">Pick whichever way suits you — both forms reach me directly, and I reply personally.</p>
    <div className="contact-mobile-toggle">
      <button type="button" className={openForm==="whatsapp"?"on":""} aria-expanded={openForm==="whatsapp"} onClick={()=>toggle("whatsapp")}>Message on WhatsApp</button>
      <button type="button" className={openForm==="email"?"on":""} aria-expanded={openForm==="email"} onClick={()=>toggle("email")}>Send an Email</button>
    </div>
    <div className="contact-grid">
      <div className={"contact-card"+(openForm==="whatsapp"?" open":"")}>
        <h3><span className="contact-icon">💬</span> Message on WhatsApp</h3>
        <p>Fastest reply — your message opens ready to send in WhatsApp.</p>
        <form className="cform" onSubmit={wa}>
          <input name="name" placeholder="Your name" autoComplete="name" required/>
          <input name="phone" type="tel" placeholder="Your phone (optional)" autoComplete="tel"/>
          <select name="projectType" defaultValue="Website" aria-label="Project type">
            <option>Website</option>
            <option>Software</option>
            <option>AI chatbot / automation</option>
            <option>Something else</option>
          </select>
          <textarea name="message" placeholder="Tell me about your project — website, software, chatbot?" rows="3" required/>
          <button className="btn gold" type="submit">Send via WhatsApp</button>
          {waNote&&<p className="form-note" role="status">{waNote}</p>}
        </form>
      </div>
      <div className={"contact-card"+(openForm==="email"?" open":"")}>
        <h3><span className="contact-icon">✉️</span> Send an Email</h3>
        <p>Prefer email? Write it here and it lands straight in my inbox.</p>
        <form className="cform" onSubmit={em}>
          <input name="name" placeholder="Your name" autoComplete="name" required/>
          <input name="from" type="email" placeholder="Your email" autoComplete="email" required/>
          <input name="subject" placeholder="Subject"/>
          <textarea name="message" placeholder="Tell me about your project" rows="3" required/>
          <button className="btn gold" type="submit" disabled={sending}>{sending?"Sending…":"Send via Email"}</button>
          {emNote&&<p className="form-note" role="status">{emNote}</p>}
        </form>
      </div>
    </div>
    <div className="socials">
      <a href={CONFIG.github} target="_blank" rel="noreferrer" aria-label="GitHub"><SocialIcon name="github"/><span className="social-label">GitHub ↗</span></a>
      <a href={CONFIG.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><SocialIcon name="linkedin"/><span className="social-label">LinkedIn ↗</span></a>
      <a href={`https://wa.me/${CONFIG.whatsappNumber}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><SocialIcon name="whatsapp"/><span className="social-label">WhatsApp ↗</span></a>
      <a href={`mailto:${CONFIG.email}`} aria-label="Email"><SocialIcon name="email"/><span className="social-label">Email ↗</span></a>
      <a href="/Jawad-Ul-Bahar-CV.pdf" download aria-label="Download CV"><SocialIcon name="download"/><span className="social-label">Download CV ↓</span></a>
    </div>
  </section>;
}

export default function App(){
  const [dash,setDash]=useState(()=>location.hash==="#/dashboard");
  useEffect(()=>{ const f=()=>setDash(location.hash==="#/dashboard");
    addEventListener("hashchange",f); return ()=>removeEventListener("hashchange",f); },[]);
  const [dark,setDark]=useState(()=>{ const q=new URLSearchParams(location.search).get("theme");
    if(q==="dark"||q==="light") return q==="dark";
    try{ const saved=localStorage.getItem("theme"); if(saved) return saved==="dark"; }catch{}
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches||false; });
  useEffect(()=>{ document.documentElement.dataset.theme=dark?"dark":"light";
    document.documentElement.style.colorScheme=dark?"dark":"light";
    try{ localStorage.setItem("theme",dark?"dark":"light"); }catch{}
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#0d0c0a":"#faf7f0"); },[dark]);
  useReveal();
  if(dash) return <Dashboard/>;
  return <div>
    <nav>
      <a className="logo" href="#top"><span className="logo-mark">J</span><img className="logo-photo" src="/img/jawad-photo.png" alt="Jawad Ul Bahar"/><span>Jawad Ul Bahar</span></a>
      <div className="nav-links">
        <a href="#work">Work</a><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a>
        <a href={CONFIG.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={CONFIG.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <button className="theme-btn" onClick={()=>setDark(!dark)} aria-label={dark?"Switch to light mode":"Switch to dark mode"} aria-pressed={dark} title={dark?"Light mode":"Dark mode"}>{dark?"☀ Light":"🌙 Dark"}</button>
      </div>
    </nav>
    <header id="top" className="hero"><div className="mesh"><span className="blob b1"/><span className="blob b2"/><span className="blob b3"/></div><div className="hero-grid"><div className="hero-copy">
      <p className="kicker">Jawad Ul Bahar | Full-Stack AI Developer | Python • React • AI Automation | SQL &amp; MongoDB</p>
      <h1>I build <span className="grad">AI-powered software</span> that works for your business.</h1><p className="role-line">Specialising in <Rotator/></p>
      <p className="sub">Chatbots that answer from your own live data, automation that saves hours, and complete web products — built end to end and tested before handover. Based in Karachi, working remotely with clients in Pakistan and abroad, with flexible overlap hours by arrangement.</p>
      <div className="cta">
        <a className="btn gold" href="#contact">Let's Work Together</a>
        <a className="btn ghost" href="#work">View My Work</a>
        <a className="btn ghost" href="/Jawad-Ul-Bahar-CV.pdf" download>Download CV</a>
      </div>
      </div><div className="photo-wrap"><div className="photo-card"><img className="hero-photo" src="/img/jawad-photo.png" alt="Jawad Ul Bahar"/><div className="photo-badge pb1">🤖 AI assistant in every build</div><div className="photo-badge pb2">🏆 Top 10 — Aptech Techwiz</div><div className="photo-badge pb3">🌍 Remote · Pakistan &amp; abroad</div></div></div></div>
      <div className="stats">
        <div><Counter to={8}/><span>shipped products</span></div>
        <div><Counter to={92} suffix="%"/><span>AssureX accuracy (synthetic test set)</span></div>
        <div><Counter to={71} suffix="/71"/><span>ClientHunter tests passing</span></div>
        <div><Counter to={26} suffix="/26"/><span>PortfolioMind tests passing</span></div>
      </div>
    </header><Marquee/>
    <section id="work" className="section">
      <p className="eyebrow rv">01 · Selected work</p><h2 className="rv">Flagship work</h2><p className="sec-sub rv">Three products that carry the proof — real systems, real demos, code you can inspect.</p>
      {flagship.map(p=><article key={p.name} className="flag rv">
        <a className="shot" href={p.video} target="_blank" rel="noreferrer">
          <img src={p.img} alt={p.name} loading="lazy"/><span className="play">▶ Watch demo</span>
        </a>
        <div>
          <p className="tag">{p.tag}</p><h3>{p.name}</h3><p>{p.desc}</p>
          <p className="stack">{p.stack}</p>
          <div className="links"><a href={p.repo} target="_blank" rel="noreferrer">GitHub repo ↗</a><a href={p.video} target="_blank" rel="noreferrer">Demo video ↗</a></div>
        </div>
      </article>)}
      <p className="eyebrow rv" style={{marginTop:"3rem"}}>02 · Product range</p><h2 className="rv">More shipped products</h2>
      <div className="grid">
        {products.map(p=><article key={p.name} className="card rv">
          <a className="shot" href={p.video||p.repo} target="_blank" rel="noreferrer"><img src={p.img} alt={p.name} loading="lazy"/><span className="play">{p.video?"▶ Demo":"View work ↗"}</span></a>
          <h3>{p.name}</h3><p>{p.desc}</p>
          <div className="links"><a href={p.repo} target="_blank" rel="noreferrer">GitHub ↗</a>{p.video
            ? <a href={p.video} target="_blank" rel="noreferrer">Video ↗</a>
            : <a href={p.all} target="_blank" rel="noreferrer">All 6 projects ↗</a>}</div>
        </article>)}
      </div>
    </section>
    <section id="services" className="section rv">
      <p className="eyebrow">03 · Services</p><h2>What I can build for you</h2>
      <div className="grid two">
        {services.map((s,i)=><article key={s.t} className="card svc"><span className="svc-num">0{i+1}</span><h3>{s.t}</h3><p>{s.d}</p></article>)}
      </div>
    </section>
    <section id="about" className="section rv">
      <p className="eyebrow">04 · About</p><h2>About</h2>
      <p>I'm Jawad, a developer from Karachi. I design the system, break the problem into parts, and build with modern AI-assisted workflows — then review, test and refine everything myself. That is how eight products shipped fast without cutting corners.</p>
      <div className="edu">
        <div><b>Higher Diploma in Software Engineering</b><span>Aptech</span></div>
        <div><b>BSc</b><span>Bachelor of Science</span></div>
        <div><b>Software Developer Intern</b><span>Scitforte — three-month internship</span></div>
        <div><b>Top 10 project</b><span>AssureX at Aptech Techwiz</span></div>
      </div>
      <div className="cert-wrap">
        <a className="cert" href="/img/scitforte-certificate.jpg" target="_blank" rel="noreferrer">
          <img src="/img/scitforte-certificate.jpg" alt="Scitforte internship certificate" loading="lazy"/>
          <span className="cert-strip"><b>✓ Verified credential</b><small>Scitforte · Software Developer Intern · Three months — click to view full size</small></span>
        </a>
        <aside className="cert-panel">
          <p className="eyebrow">Verified experience</p>
          <h3>Software Developer Intern</h3>
          <p className="cert-company">Scitforte · Three-month internship program</p>
          <ul className="cert-highlights">
            <li><b>Recognised contribution</b><span>Valuable contributions to the team, acknowledged by the company on completion.</span></li>
          </ul>
          <ul className="cert-facts">
            <li><b>Role</b><span>Software Developer Intern</span></li>
            <li><b>Company</b><span>Scitforte</span></li>
            <li><b>Duration</b><span>Three months, completed</span></li>
            <li><b>Signed by</b><span>CEO &amp; COO, Scitforte</span></li>
          </ul>
          <div className="links">
            <a href="/img/scitforte-certificate.jpg" target="_blank" rel="noreferrer">View certificate ↗</a>
            <a href="/Jawad-Ul-Bahar-CV.pdf" download>Download CV ↓</a>
          </div>
        </aside>
      </div>
    </section>
    <section className="section rv">
      <p className="eyebrow">05 · Process</p><h2>How working with me goes</h2>
      <ol className="process">
        <li><b>Understand</b><span>We talk through what your business actually needs.</span></li>
        <li><b>Demo first</b><span>You see a working demo before committing to anything.</span></li>
        <li><b>Build</b><span>The full product, tested, with progress you can check.</span></li>
        <li><b>Handover</b><span>Payment after handover, with no advance charges — terms agreed clearly before the build.</span></li>
      </ol>
    </section>
    <section className="section proof-sec rv"><p className="eyebrow">06 · Proof, not promises</p><h2>Every claim on this page can be checked</h2><div className="grid three">
<article className="card quote"><p>“92% accuracy — labelled synthetic, never inflated to 100%. Uncertain claims go to a human.”</p><b>AssureX, honestly reported</b></article>
<article className="card quote"><p>“The assistant on this page answers from my real portfolio and never invents an answer.”</p><b>PortfolioMind, live above</b></article>
<article className="card quote"><p>“Eight products, each with a demo video and a public repo. Click anything and verify it.”</p><b>GitHub, open for inspection</b></article></div></section>
    <Contact/>
    <footer><div className="foot-grid">
      <div><p className="foot-name">Jawad Ul Bahar</p><p>Full-Stack AI Developer — Python • React • AI Automation | SQL &amp; MongoDB</p><p>Karachi, Pakistan (UTC+5) · Remote with clients in Pakistan and abroad</p></div>
      <div><b>Explore</b><a href="#work">Work</a><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a></div>
      <div><b>Connect</b><a href={CONFIG.github} target="_blank" rel="noreferrer">GitHub</a><a href={CONFIG.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={`https://wa.me/${CONFIG.whatsappNumber}`} target="_blank" rel="noreferrer">WhatsApp</a><a href={`mailto:${CONFIG.email}`}>Email</a><a href="/Jawad-Ul-Bahar-CV.pdf" download>Download CV</a></div>
      <div><b>Start</b><p>Tell me what you want to build — I reply personally, usually within one business day.</p><a className="btn gold" href="#contact">Let's Work Together</a></div>
    </div><div className="foot-base">© {new Date().getFullYear()} Jawad Ul Bahar — built with React, shipped with proof.</div></footer>
    <Chat/>
  </div>;
}
