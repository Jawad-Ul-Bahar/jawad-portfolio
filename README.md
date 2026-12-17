# Jawad Ul Bahar | Full-Stack AI Developer | Python • React • AI Automation | SQL & MongoDB

🌐 **Live site:** [https://jawad-portfolio-nine.vercel.app](https://jawad-portfolio-nine.vercel.app)

Personal portfolio website with **PortfolioMind**, an AI assistant trained on
Jawad's skills, projects and services. Built with React + Vite, deployed on
Vercel (free tier). English-only UI, light theme with dark toggle, fully
responsive.

## What's inside

- Hero with rotating roles, animated stats and proof badges
- Flagship projects (ClientHunter, AssureX, PortfolioMind) and 6 product cards,
  each linking to its GitHub repo and demo video
- Services (AI-first), About with verified internship certificate, process
- Contact: two separate forms — WhatsApp (opens a prefilled wa.me message) and
  Email (sends via Gmail SMTP through `api/send-email.js` — premium
  off-white/gold inbox template to Jawad plus an auto-reply to the visitor;
  no mail app opens)
- PortfolioMind chat widget: answers from built-in knowledge in the visitor's
  browser (never sleeps), honest fallback, lead-capture form
- Chat logging via a Vercel serverless function (`api/chat-log.js`) that works
  gracefully with no env vars; optional Resend email copy of leads
- Downloadable CV (PDF in `public/`)

## How to run

Exact versions used to build and verify this site:

- **Node.js 24.22.1** (LTS from https://nodejs.org — any recent LTS works)
- npm 10.9.4 (comes with Node.js)
- React 19.3.1, Vite 8.4.3, @vitejs/plugin-react 6.3.1 (installed by npm)

Steps:

1. Install Node.js LTS from https://nodejs.org (tick "Add to PATH" if asked).
2. Download/clone this repo and extract it if needed.
3. **Windows:** double-click `run.bat` — it installs packages and opens the
   site in your browser.
4. **Manual (any OS):** in the project folder run:
   ```
   npm install
   npm run dev -- --open
   ```
   Then open http://localhost:5173 if the browser does not open itself.
5. Production build check: `npm run build` then `npm run preview`.

Note: locally the `/api/chat-log` function is not served by Vite, so chat
logging quietly does nothing in dev — the chatbot itself works fully. On
Vercel the function runs automatically.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. On https://vercel.com sign in with GitHub, **Add New → Project**, import
   this repository. Framework preset **Vite** is detected from `vercel.json`
   (build `npm run build`, output `dist`) — no settings to change.
3. Deploy. Every future push to `main` redeploys automatically.
4. Env vars (Vercel → Project → Settings → Environment Variables), see
   `.env.example`: `SMTP_USER` + `SMTP_PASS` (Gmail App Password) power the
   email form; without them the form honestly reports email is not
   configured. Optional: `DASHBOARD_PASSWORD`, and `RESEND_API_KEY` +
   `NOTIFY_EMAIL` for an email copy of leads/chats.

## Troubleshooting

- `npm is not recognized` — Node.js is not installed or not on PATH; reinstall
  Node.js LTS and reopen the terminal.
- Port 5173 busy — Vite picks the next free port and prints the URL; use that.
- Email form says "not configured" — set `SMTP_USER` and `SMTP_PASS`
  (Gmail App Password, not the account password) in Vercel env vars and
  redeploy. Locally Vite does not serve `/api/send-email`, so test the form
  on the deployed site.
