// Chat logging — Vercel serverless function.
// POST {session_id, transcript:[{from,text}], lead?, finished?}
//   Graceful by design: with no env vars set it accepts the log, writes a
//   short summary to the Vercel function log, and returns ok — the site and
//   chatbot never break. Persistent storage is not wired yet; when it is,
//   save the session here and return stored:true.
//   Optional: if RESEND_API_KEY + NOTIFY_EMAIL are set in Vercel env vars,
//   a lead (or finished chat) is emailed once per request via Resend.
// GET ?action=list with header x-dashboard-password
//   Returns configured:false until storage + DASHBOARD_PASSWORD are set.
const env = process.env;
const clip = (v, n) => String(v ?? "").slice(0, n);

async function emailJawad(subject, text) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.NOTIFY_FROM || "PortfolioMind <onboarding@resend.dev>",
        to: [env.NOTIFY_EMAIL], subject, text,
      }),
    });
    return r.ok;
  } catch { return false; }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    // Dashboard list: no persistent storage yet, so report not configured
    // instead of erroring. Wrong-password check applies once configured.
    if (!env.DASHBOARD_PASSWORD) return res.status(200).json({ configured: false, rows: [] });
    if (req.headers["x-dashboard-password"] !== env.DASHBOARD_PASSWORD)
      return res.status(401).json({ error: "Wrong password" });
    return res.status(200).json({ configured: false, rows: [] });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Bad JSON" });

  const sessionId = clip(body.session_id, 80).replace(/[^A-Za-z0-9_-]/g, "");
  const transcript = (Array.isArray(body.transcript) ? body.transcript.slice(-60) : [])
    .map((m) => ({ from: m?.from === "me" ? "me" : "bot", text: clip(m?.text, 2000) }))
    .filter((m) => m.text);
  const lead = body.lead && typeof body.lead === "object"
    ? { name: clip(body.lead.name, 120), contact: clip(body.lead.contact, 160), project: clip(body.lead.project, 2000) }
    : null;
  if (!sessionId || (!transcript.length && !lead)) return res.status(400).json({ error: "Empty log" });

  console.log("chat-log", JSON.stringify({
    session_id: sessionId, messages: transcript.length,
    lead: Boolean(lead), finished: Boolean(body.finished),
    page: clip(body.page, 300), at: new Date().toISOString(),
  }));

  let emailed = false;
  if ((lead || body.finished) && transcript.length > 1) {
    const lines = transcript.map((m) => `${m.from === "me" ? "Visitor" : "PortfolioMind"}: ${m.text}`).join("\n");
    emailed = await emailJawad(
      lead ? `New lead via PortfolioMind — ${lead.name || "visitor"}` : "New PortfolioMind chat",
      `${lead ? `Name: ${lead.name}\nContact: ${lead.contact}\nProject: ${lead.project}\n\n` : ""}Chat:\n${lines}`);
  }
  return res.status(200).json({ ok: true, stored: false, emailed, configured: Boolean(env.DASHBOARD_PASSWORD) });
}
