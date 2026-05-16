# JobBoard — full-stack demo

Employers post jobs, candidates search and apply with resume upload (PDF/Word). Built with **React (Vite)**, **Node.js (Express)**, **PostgreSQL**, and **Prisma**. Includes JWT auth, rate limiting, optional SMTP email notifications, and a responsive UI.

## Features

- Home page with hero search and featured jobs  
- Job listings with keyword search (`q` query)  
- Job detail + application form (multipart resume)  
- Employer dashboard: profile, CRUD jobs, applicant list, status updates  
- Candidate dashboard: profile (bio/skills), application tracker  
- Emails: confirmation to candidate + employer on apply; candidate notified on status change (via `nodemailer` when SMTP env vars are set; otherwise logged to the server console)

## Local setup

### 1. Database (PostgreSQL)

Use any Postgres 14+ instance. Example with Docker (optional):

```bash
docker compose up -d
```

Copy `server/.env.example` → `server/.env` and set `DATABASE_URL`, `JWT_SECRET`, and `CLIENT_ORIGIN` (`http://localhost:5173` for dev).

### 2. API

```bash
cd server
npm install
npx prisma db push
npm run db:seed   # optional demo users + jobs
npm run dev
```

Demo logins after seed:

- Employer: `employer@demo.jobboard` / `DemoPass123!`  
- Candidate: `candidate@demo.jobboard` / `DemoPass123!`

### 3. Web app

```bash
cd client
npm install
npm run dev
```

Vite proxies `/api` and `/uploads` to `http://localhost:4000`.

### Email (optional)

Fill `SMTP_*` and `MAIL_FROM` in `server/.env`. Without SMTP, the API still runs and prints intended emails to the console.

## Deploying (free tiers)

| Piece | Suggested provider |
|-------|---------------------|
| Frontend | [Netlify](https://www.netlify.com/) or [Cloudflare Pages](https://pages.cloudflare.com/) — build `client`, set publish dir to `dist`, SPA redirects |
| Backend | [Render](https://render.com/), [Railway](https://railway.app/), or [Fly.io](https://fly.io/) — run `npm run start` in `server`, set env vars |
| Database | [Neon](https://neon.tech/) or [Supabase](https://supabase.com/) Postgres — paste URL into `DATABASE_URL` |

Production frontend: set `VITE_API_URL` to your API origin (e.g. `https://api.yourapp.com`) **without** a trailing slash. Ensure `CLIENT_ORIGIN` on the server matches your Netlify/GitHub Pages URL for CORS.

**Note:** `000webhost` and static `github.io` hosts PHP/static sites only — use them for the React build only if you pair a separate API host; Netlify + Render is simpler.

## GitLab

Create a project on GitLab and push this repo:

```bash
git remote add gitlab https://gitlab.com/<you>/<repo>.git
git push -u gitlab main
```

## Project layout

- `client/` — React SPA  
- `server/` — Express API, Prisma schema, uploads under `server/uploads/`  

Resumes are stored on disk (`server/uploads`). For production at scale, swap the multer handler for S3-compatible storage.
