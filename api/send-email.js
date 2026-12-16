// Portfolio contact email — Vercel serverless function (Gmail SMTP).
// POST {name, email, subject, message}
// Sends two emails via Jawad's own Gmail (App Password in Vercel env vars):
//   1. Premium inbox notification to Jawad, replyTo = visitor.
//   2. Premium auto-reply to the visitor.
// Env vars (Vercel > Project > Settings > Environment Variables):
//   SMTP_USER = jawadulbahar@gmail.com
//   SMTP_PASS = Gmail App Password (16 chars, spaces optional)
// Without them the function returns 503 and the form shows an honest note.
import nodemailer from "nodemailer";

const env = process.env;
const OWNER_EMAIL = "jawadulbahar@gmail.com";
const PORTFOLIO = "https://jawad-portfolio-nine.vercel.app";
const GITHUB = "https://github.com/Jawad-Ul-Bahar";
const LINKEDIN = "https://www.linkedin.com/in/jawad-ul-bahar-041014311";

const clip = (v, n) => String(v ?? "").trim().slice(0, n);
const esc = (v) =>
  String(v).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl2br = (v) => esc(v).replace(/\n/g, "<br>");

const foot = `
  <div style="background:#fdf8ec;padding:24px;text-align:center;border-top:1px solid #eee3cb;font-family:Georgia,serif">
    <b style="color:#221c10">Jawad Ul Bahar</b><br>
    <small style="color:#7a7263">Full-Stack AI Developer &bull; Python &bull; React &bull; AI Automation</small>
    <div style="margin-top:12px">
      <a href="${PORTFOLIO}" style="color:#a8841a;font:700 14px Arial;text-decoration:none;margin:0 12px">Portfolio</a>
      <a href="${GITHUB}" style="color:#a8841a;font:700 14px Arial;text-decoration:none;margin:0 12px">GitHub</a>
      <a href="${LINKEDIN}" style="color:#a8841a;font:700 14px Arial;text-decoration:none;margin:0 12px">LinkedIn</a>
    </div>
  </div>`;

const card = (inner) => `
<div style="background:#f3efe6;padding:40px 16px;font-family:Georgia,serif">
  <div style="max-width:640px;margin:auto;background:#fffdf8;border:1px solid #e8dcc0;border-radius:18px;overflow:hidden">
    ${inner}
    ${foot}
  </div>
</div>`;

function inboxHtml({ name, email, subject, message }) {
  const row = (label, value) => `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid #eee3cb">
      <tr>
        <td style="padding:14px 0;color:#a8841a;font:700 12px Arial;letter-spacing:2px;vertical-align:top;width:110px">${label}</td>
        <td style="padding:14px 0;text-align:right;color:#332b1a;font-size:16px">${value}</td>
      </tr>
    </table>`;
  return card(`
    <div style="background:#fdf6e3;padding:36px 44px;border-bottom:2px solid #c9a227">
      <div style="color:#a8841a;letter-spacing:3px;font:700 12px Arial">&#10022; NEW PORTFOLIO INQUIRY</div>
      <div style="font-size:32px;line-height:1.25;margin-top:12px;color:#221c10">Someone wants to work<br>with you, Jawad</div>
      <div style="color:#7a7263;margin-top:10px;font-size:15px">Received via jawad-portfolio-nine.vercel.app</div>
    </div>
    <div style="padding:32px 44px">
      ${row("NAME", esc(name))}
      ${row("EMAIL", `<a href="mailto:${esc(email)}" style="color:#332b1a;text-decoration:none">${esc(email)}</a>`)}
      ${row("SUBJECT", esc(subject))}
      <div style="background:#faf5e9;border-left:3px solid #c9a227;padding:20px;margin:24px 0;font-style:italic;line-height:1.6;color:#332b1a;font-size:16px">&ldquo;${nl2br(message)}&rdquo;</div>
      <a href="mailto:${esc(email)}?subject=${encodeURIComponent("Re: " + subject)}" style="display:block;text-align:center;background:#c9a227;color:#ffffff;text-decoration:none;padding:16px;border-radius:10px;font:700 16px Arial">&#8617;&nbsp; Reply to ${esc(name)}</a>
    </div>`);
}

function autoReplyHtml({ name }) {
  const first = esc(name.split(/\s+/)[0] || name);
  return card(`
    <div style="background:#fdf6e3;padding:36px 44px;border-bottom:2px solid #c9a227;text-align:center">
      <div style="width:64px;height:64px;line-height:64px;border-radius:50%;background:#c9a227;color:#ffffff;font-size:30px;margin:0 auto 16px;font-family:Georgia,serif">J</div>
      <div style="color:#a8841a;letter-spacing:3px;font:700 12px Arial">&#10022; MESSAGE RECEIVED</div>
      <div style="font-size:32px;line-height:1.25;margin-top:12px;color:#221c10">Thanks for reaching out,<br>${first}</div>
    </div>
    <div style="padding:32px 44px">
      <p style="line-height:1.7;font-size:16px;color:#332b1a;margin:0">Your message has reached me safely. I personally read every inquiry, and I will get back to you shortly, usually within one business day.</p>
      <div style="background:#faf5e9;border:1px solid #e8dcc0;border-radius:12px;padding:20px;margin:24px 0;line-height:1.7;color:#332b1a;font-size:16px">
        <b style="color:#a8841a">How I Work</b><br>
        I personally review every message and reply within one business day. If your matter is urgent, feel free to call or message me: <b>+92 313 3998234</b>
      </div>
      <p style="line-height:1.7;font-size:16px;color:#332b1a;margin:0 0 20px">Meanwhile, feel free to explore my recent work and live demos:</p>
      <a href="${PORTFOLIO}" style="display:block;text-align:center;background:#c9a227;color:#ffffff;text-decoration:none;padding:16px;border-radius:10px;font:700 16px Arial">View My Portfolio &nbsp;&rarr;</a>
    </div>`);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Bad JSON" });

  const name = clip(body.name, 120);
  const email = clip(body.email, 160);
  const subject = clip(body.subject, 200) || "Project enquiry";
  const message = clip(body.message, 5000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: "Please fill name, a valid email and your message." });

  if (!env.SMTP_USER || !env.SMTP_PASS) {
    console.log("send-email: SMTP env vars not set");
    return res.status(503).json({ error: "Email is not configured yet. Please use WhatsApp instead." });
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: env.SMTP_USER, pass: String(env.SMTP_PASS).replace(/\s+/g, "") },
  });
  const from = `"Jawad Ul Bahar Portfolio" <${env.SMTP_USER}>`;

  try {
    await transporter.sendMail({
      from,
      to: OWNER_EMAIL,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
      subject: "New portfolio inquiry — Jawad Ul Bahar",
      text: `New portfolio inquiry\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}\n\n— Sent from ${PORTFOLIO}`,
      html: inboxHtml({ name, email, subject, message }),
    });
  } catch (err) {
    console.error("send-email inbox failed:", err?.code || err?.message);
    return res.status(502).json({ error: "Could not send right now. Please try again or use WhatsApp." });
  }

  // Auto-reply is best-effort: the inquiry already reached Jawad.
  try {
    await transporter.sendMail({
      from,
      to: email,
      replyTo: OWNER_EMAIL,
      subject: "Thanks for reaching out — Jawad Ul Bahar",
      text: `Thanks for reaching out, ${name}.\n\nYour message has reached me safely. I personally review every message and reply within one business day. If your matter is urgent, feel free to call or message me: +92 313 3998234\n\nPortfolio: ${PORTFOLIO}\n\nJawad Ul Bahar\nFull-Stack AI Developer • Python • React • AI Automation`,
      html: autoReplyHtml({ name }),
    });
  } catch (err) {
    console.error("send-email auto-reply failed:", err?.code || err?.message);
  }

  return res.status(200).json({ ok: true });
}
