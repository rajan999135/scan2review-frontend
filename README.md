# Scan2Review — Frontend

React + Vite admin dashboard and mobile-first customer landing page.

## Pages

| Route | Purpose |
|---|---|
| `/register` | Create an admin account |
| `/login` | Log in |
| `/dashboard` | List all your businesses, create new ones, see overview stats |
| `/business/:id` | One business: stats, QR preview + download, edit, private feedback |
| `/b/:slug` | **Public customer landing page** — what opens when someone scans the QR |

## Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Then edit `.env` and set:

```
VITE_API_URL=http://localhost:5001
```

Run it:

```bash
npm run dev
```

Vite will print something like:

```
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.42:5173/   ← this is your Mac's LAN IP
```

Open the **Local** URL in your browser to use the admin dashboard.

---

## Testing the QR on your phone (the real test)

The QR code the backend generates points to `PUBLIC_BASE_URL/b/<slug>`. Out of the box that's `http://localhost:5173/b/<slug>` — which works on your Mac but **fails on your phone**, because "localhost" on your phone means your phone, not your Mac.

You have two options:

### Option A (easy, same WiFi) — use your Mac's LAN IP

1. On your Mac, find your LAN IP:
   ```bash
   ipconfig getifaddr en0
   ```
   Example output: `192.168.1.42`

2. In **backend/.env**, change:
   ```
   PUBLIC_BASE_URL=http://192.168.1.42:5173
   FRONTEND_URL=http://192.168.1.42:5173
   ```

3. In **frontend/.env**, change:
   ```
   VITE_API_URL=http://192.168.1.42:5001
   ```

4. Restart both backend and frontend.

5. Make sure your phone is on the **same WiFi** as your Mac.

6. Scan the QR with your phone — it'll open the landing page on your phone, and the scan/click will show up live on your dashboard.

### Option B (works anywhere) — use a tunnel like ngrok

```bash
# install once
brew install ngrok

# tunnel your frontend
ngrok http 5173
```

ngrok gives you a public URL like `https://abc123.ngrok.io`. Put that in:
- `backend/.env` → `PUBLIC_BASE_URL=https://abc123.ngrok.io`
- Also tunnel your backend (another ngrok tab) and put that URL in `frontend/.env` → `VITE_API_URL=https://...`

Restart everything. The QR will now work from any phone, anywhere.

---

## Full end-to-end test (as a business owner)

1. **Open the dashboard** — `http://localhost:5173`
2. **Register** an account
3. Click **+ Create business**. Fill in:
   - Name: `FastFix Plumbing`
   - Slug: `fastfix-plumbing` (auto-filled)
   - Category: `Plumber`
   - Google review link: paste from your Google Business Profile (or any URL for testing, e.g. `https://google.com`)
   - Instagram link: optional
4. Click the business card → you land on the detail page
5. You'll see the **QR code**. Click **⬇ Download QR (PNG)** — that's the file you print on business cards
6. Click **👀 Preview landing page** — you'll see what customers see
7. Click **⭐ Leave a Google Review** — it redirects out AND increments the counter
8. Come back — you'll see **Scans: 1, Reviews generated: 1, Conversion: 100%**
9. Try **💬 Private feedback** — submit one — it shows up in the "Private feedback" section of the dashboard
10. The dashboard auto-refreshes every 10 seconds.

---

## Folder structure

```
frontend/
├── package.json
├── vite.config.js
├── index.html
├── .env.example
└── src/
    ├── main.jsx
    ├── App.jsx              ← router
    ├── index.css            ← single CSS file (clean, modern, mobile-first)
    ├── api.js               ← fetch wrapper + token storage
    ├── components/
    │   ├── ProtectedRoute.jsx
    │   └── TopBar.jsx
    └── pages/
        ├── Login.jsx
        ├── Register.jsx
        ├── Dashboard.jsx
        ├── BusinessDetail.jsx
        └── PublicLanding.jsx
```

## Deployment (when you're ready)

- **Frontend → Vercel**: push this folder to GitHub, import to Vercel, add env var `VITE_API_URL=https://<backend-url>`
- **Backend → Render**: push backend folder, add env vars from `.env`, set `PUBLIC_BASE_URL` to the Vercel URL.
