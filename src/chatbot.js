// PortfolioMind client-side knowledge — answers from fixed knowledge, never invents.
const KB = [
  { k:["who","jawad","about","yourself","background"], a:"Jawad Ul Bahar is a Full-Stack AI Developer from Karachi, Pakistan. His core is Python, React and AI automation, with SQL and MongoDB. He holds a Higher Diploma in Software Engineering from Aptech and also a BSc." },
  { k:["skill","stack","technology","technologies","language"], a:"Core stack: Python (FastAPI, Django, automation, machine learning), React, JavaScript, SQL and MongoDB. He has also shipped products in .NET and PHP/Laravel." },
  { k:["clienthunter","lead"], a:"ClientHunter is Jawad's lead-discovery tool: it finds well-running businesses with no website, scores the opportunity, and prepares a free audit plus a ready-to-send message. See it on GitHub: github.com/Jawad-Ul-Bahar/ClientHunter" },
  { k:["assurex","claim","accuracy","techwiz"], a:"AssureX is an AI warranty-claim engine — tabular ML, a vision model and OCR decide each claim, with uncertain cases sent to a human. It scored 92% on the synthetic test set and was a Top 10 project at Aptech Techwiz." },
  { k:["portfoliomind","chatbot","bot","assistant"], a:"PortfolioMind is the assistant you are talking to. Jawad built one reusable engine and implemented it in every product — it answers from each project's own live data, so it never invents answers." },
  { k:["price","pricing","cost","charge","rate","budget"], a:"Pricing is kept affordable and depends on the project. The offer is simple: demo first, no advance payment — you pay after handover. Message Jawad on WhatsApp or email from the contact section and he will quote honestly." },
  { k:["job","hire","recruiter","opportunity","opportunities","available","vacancy","position"], a:"For project or role enquiries, you are welcome to contact Jawad directly. His GitHub is github.com/Jawad-Ul-Bahar and LinkedIn is linked in the footer. The fastest way to reach him is the contact section below." },
  { k:["service","build","website","software","offer","do you"], a:"Jawad builds AI chatbots and automation first, then complete web applications, APIs and backends, and custom software. Every build ships with a demo first — no advance payment." },
  { k:["education","diploma","degree","aptech","bsc","study"], a:"Higher Diploma in Software Engineering from Aptech, plus a BSc. He also has internship experience at SciteForte." },
  { k:["contact","whatsapp","email","reach","talk"], a:"Use the contact section on this page — there is a WhatsApp form and an email form, plus GitHub and LinkedIn links. Jawad replies personally." },
  { k:["project","work","portfolio","product"], a:"Flagships: ClientHunter (lead discovery), AssureX (AI claim engine, Top 10 at Aptech Techwiz) and PortfolioMind (this assistant). Plus five more shipped products — ZUFÉ store, VaxiCare, EventSphere, Pharmora and Online Images Hub — each with its own AI assistant." },
  { k:["demo","advance","payment","pay"], a:"The process: Jawad understands the problem, builds a demo first, you approve it, then the full build — payment only after handover. No advance charges." },
];
export function answer(q){
  const words = q.toLowerCase().replace(/[^a-z ]/g," ").split(/\s+/).filter(Boolean)
    .map(w=>w.length>3&&w.endsWith("s")?w.slice(0,-1):w);
  let best=null, score=0;
  for(const e of KB){ const s=e.k.filter(k=>words.includes(k.length>3&&k.endsWith("s")?k.slice(0,-1):k)).length; if(s>score){score=s;best=e;} }
  if(best) return best.a;
  return "I don't have that answer yet — I only answer from Jawad's real portfolio, I never make things up. Ask me about his skills, projects, pricing or services, or message him directly from the contact section.";
}
