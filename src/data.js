const GH = "https://github.com/Jawad-Ul-Bahar";
export const flagship = [
  { name:"ClientHunter", img:"/img/clienthunter.webp", tag:"Lead discovery & outreach tool",
    desc:"Finds well-running local businesses with no website, scores the opportunity, and prepares a free audit plus a ready-to-send message. Built for my own client hunting — and it works.",
    stack:"Python • FastAPI • SQLite • OpenStreetMap", repo:`${GH}/ClientHunter`, video:`${GH}/ClientHunter/blob/main/clienthunter-demo.mp4` },
  { name:"AssureX Claim Engine", img:"/img/assurex.webp", tag:"AI warranty-claim adjudication",
    desc:"A claim goes in, three checks run — tabular ML, a vision model on the damage photo, and OCR on documents — and a decision dossier comes out. 92% accuracy on the synthetic test set; uncertain cases go to a human reviewer. Top 10 project at Aptech Techwiz.",
    stack:"Python • FastAPI • XGBoost • Keras • OCR", repo:`${GH}/AssureX-Claim-Engine`, video:`${GH}/AssureX-Claim-Engine/blob/main/assurex-demo-full.mp4` },
  { name:"PortfolioMind", img:"/img/portfoliomind.webp", tag:"AI portfolio assistant",
    desc:"A reusable AI assistant answering from curated, verified knowledge about my portfolio — skills, projects and pricing — with honest fallback instead of invented answers. The chat widget on this page is the same engine, running live.",
    stack:"Python • FastAPI • Knowledge retrieval • Embed widget", repo:`${GH}/PortfolioMind`, video:`${GH}/PortfolioMind/blob/main/portfoliomind-demo.mp4` },
];
export const products = [
  { name:"ZUFÉ Fashion Store", img:"/img/zufe.webp", desc:"E-commerce store with live Ask ZUFÉ assistant answering price and stock from the database.", repo:`${GH}/ZUFE-Fashion-Store`, video:`${GH}/ZUFE-Fashion-Store/blob/main/zufe-demo-2x.mp4` },
  { name:"VaxiCare", img:"/img/vaxicare.webp", desc:"Vaccination booking for parents, hospitals and admins, with an assistant that knows live stock.", repo:`${GH}/Vaccination-Management-System`, video:`${GH}/Vaccination-Management-System/blob/main/vaxicare-demo-2x.mp4` },
  { name:"EventSphere", img:"/img/eventsphere.webp", desc:"College event platform — registration, QR check-in, and an assistant that knows seats and fees live.", repo:`${GH}/EventSphere`, video:`${GH}/EventSphere/blob/main/eventsphere-demo-2x.mp4` },
  { name:"InnovaMedix Pharmora", img:"/img/pharmora.webp", desc:"Pharma catalog, quotes, careers and admin — with Pharmora Assistant on the live catalog.", repo:`${GH}/Online-Pharma`, video:`${GH}/Online-Pharma/blob/main/innovamedix-pharmora-demo-2x.mp4` },
  { name:"Online Images Hub", img:"/img/imageshub.webp", desc:"Photo-print ordering with live pricing and an AI Print Assistant that tracks your order.", repo:`${GH}/Online-Images-Hub`, video:`${GH}/Online-Images-Hub/blob/main/online-images-hub-demo-2x.mp4` },
  { name:"Frontend Work", img:"/img/frontend.webp", desc:"Six polished React and JavaScript storefronts and landing pages — Luxe Jewellery, GlamGlow, Oxford Sofas and more, each documented on GitHub.", repo:`${GH}/Luxe-Jewellery`, video:null, all:`${GH}?tab=repositories` },
];
export const services = [
  { t:"AI Chatbots & Automation", d:"An assistant on your website that answers from your own live data — prices, stock, bookings — and captures leads while you sleep." },
  { t:"Web Applications", d:"Complete products end to end: store, booking system, admin panel, payments — built, tested and handed over working." },
  { t:"APIs & Backends", d:"Fast, clean backends in Python and FastAPI that your frontend or mobile app can rely on." },
  { t:"Custom Software", d:"Practical custom software for day-to-day business work, built around how your team actually operates." },
];
