# Complete Multi-Host Deployment Guide (GitHub, Vercel, Netlify, cPanel, WordPress & Docker)

> For full step-by-step operations, CMS editing without coding, School Management System workflows, maintenance schedules, and the ownership handover checklist, read **`PRODUCTION_HANDOVER_GUIDE.md`**.

---

## Pre-Configured Deployment Files Included

| File | Purpose |
| :--- | :--- |
| **`server/createApp.ts`** | Portable Express backend (used identically by Node.js, Vercel, and Netlify) |
| **`server.ts`** | Local dev (`vite` middleware) & standalone Node.js production server (`dist/server.cjs`) |
| **`api/index.ts` & `vercel.json`** | **Vercel** Serverless API + SPA rewrites |
| **`netlify/functions/api.ts` & `netlify.toml`** | **Netlify** Serverless Functions (`serverless-http`) + SPA redirects |
| **`app.js`** | **cPanel / Namecheap** "Setup Node.js App" (Phusion Passenger) startup wrapper |
| **`htaccess.example`** | **cPanel Apache** SPA routing rewrite rules (WordPress-safe; rename to `.htaccess`) |
| **`wordpress-plugin/krr-group-portal.php`** | Installable **WordPress** plugin with `[krr_portal]` and `[krr_school_portal]` shortcodes |
| **`Dockerfile`, `.dockerignore`, `Procfile`** | Container & PaaS deployment (**Docker, Railway, Render, Fly.io**) |
| **`.github/workflows/ci.yml`** | **GitHub Actions** automated `lint` + `build` verification on push/PR |

---

## Quick Deployment Matrix

| Hosting Target | How It Runs | Required Config |
| :--- | :--- | :--- |
| **Vercel** | Full-stack (`dist/` + Serverless `/api/*`) | Connect GitHub repo → set Environment Variables → Deploy |
| **Netlify** | Full-stack (`dist/` + Netlify Function `/api/*`) | Connect GitHub repo → set Environment Variables → Deploy |
| **cPanel Node.js** | Full-stack (`app.js` → `dist/server.cjs`) | Upload `dist/`, `app.js`, `package.json`, `firebase-applet-config.json` → set `NODE_ENV=production` → Run NPM Install → Restart |
| **cPanel Static** | Frontend (`dist/*` + `.htaccess`) + Remote API | Build with `VITE_API_BASE_URL=https://your-api-url`, set `ALLOWED_ORIGINS` on API, rename `htaccess.example` to `.htaccess` |
| **WordPress** | Embedded via `wordpress-plugin/krr-group-portal.php` | Install & activate plugin → set Portal URL → add `[krr_portal]` or `[krr_school_portal]` shortcode |
| **Docker / Railway / Render** | Full-stack container (`npm run start`) | Connect repo or `docker build` → inject `.env` variables |

---

## Build & Verification Commands

```bash
# Install dependencies
npm install

# Run TypeScript check
npm run lint

# Build production frontend (/dist) and standalone Node server (/dist/server.cjs)
npm run build

# Start production server locally
NODE_ENV=production npm run start
```

Verify health endpoint after deployment:
`GET https://yourdomain.com/api/health`

For detailed non-coder instructions and the complete Handover Checklist, open **`PRODUCTION_HANDOVER_GUIDE.md`**.
