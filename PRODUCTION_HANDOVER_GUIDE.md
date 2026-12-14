# KRR Group & School Management System — Complete Production, Maintenance & Handover Guide

> **Written for Owners, Administrators, School Directors, and Non-Technical Staff.**  
> You do **not** need to write or edit source code to manage your website, company branding, pages, media files (up to 2 GB), developer API keys, or the complete School Management System.

---

## Table of Contents

1. [Private Admin Terminal Access (Security First)](#1-private-admin-terminal-access-security-first)
2. [How to Change Everything Without Writing Code (CMS & White-Label)](#2-how-to-change-everything-without-writing-code-cms--white-label)
3. [How to Operate the School Management System](#3-how-to-operate-the-school-management-system)
4. [How to Operate the Paid Developer API Platform](#4-how-to-operate-the-paid-developer-api-platform)
5. [Step-by-Step Deployment Guides (Zero Coding Required)](#5-step-by-step-deployment-guides-zero-coding-required)
   - [5A. GitHub (Automatic Verification & Code Backup)](#5a-github-automatic-verification--code-backup)
   - [5B. Vercel (Recommended Full-Stack Cloud Hosting)](#5b-vercel-recommended-full-stack-cloud-hosting)
   - [5C. Netlify (Full-Stack Serverless Hosting)](#5c-netlify-full-stack-serverless-hosting)
   - [5D. cPanel Node.js Hosting (Namecheap / Hostinger / Business Plans)](#5d-cpanel-nodejs-hosting-namecheap--hostinger--business-plans)
   - [5E. cPanel Shared Static Hosting + Remote API](#5e-cpanel-shared-static-hosting--remote-api)
   - [5F. WordPress Integration (Installable Plugin & Shortcodes)](#5f-wordpress-integration-installable-plugin--shortcodes)
   - [5G. Docker / VPS / Railway / Render](#5g-docker--vps--railway--render)
6. [Routine Maintenance & Monthly Checklist](#6-routine-maintenance--monthly-checklist)
7. [Ownership Handover Checklist](#7-ownership-handover-checklist)
8. [Troubleshooting Quick Reference](#8-troubleshooting-quick-reference)

---

## 1. Private Admin Terminal Access (Security First)

To protect your platform from unauthorized visitors and automated bots:
- There are **no public Admin or Staff Login links** anywhere in the website navigation, footer, or search engine `robots.txt`.
- Visiting `/executive` directly while signed out automatically sends visitors back to the public homepage (`/`).

### How Staff & Administrators Sign In
1. Open your browser and go directly to:
   **`https://yourdomain.com/MADECC-TERMINAL`**
2. Bookmark this link privately on your computer or phone. **Do not** add it to public website menus or social profiles.
3. Enter your **Executive Command Key** and click **Authenticate**.

### Built-In Default Access Keys (Change Before Public Launch!)
| Role | Built-In Key | What They Can Do |
| :--- | :--- | :--- |
| **CEO / Master Admin** | `KRR-CEO-KEY` (or your `MASTER_CEO_COMMAND_KEY` env var) | Full control: School SMS, CMS, Brand Studio, Security Keys, System Health, Billing |
| **Project Manager** | `KRR-PM-KEY` | Engineering projects, budgets, BOQ, site operations |
| **Content Editor** | `KRR-EDT-KEY` | Blog articles, CMS pages, media library |
| **Accountant / Finance** | `KRR-ACC-KEY` / `KRR-FIN-KEY` | Financial records, school tuition invoices, developer payment proofs |

> **Important Security Action Before Launch:**  
> Set a private environment variable named **`MASTER_CEO_COMMAND_KEY`** in your hosting panel (Vercel, Netlify, or cPanel) using a strong custom phrase (for example: `KRR-2026-Private-Command-9841`).  
> Inside the Executive Dashboard, open **Security Terminal** to issue individual staff keys and track audit logs.

---

## 2. How to Change Everything Without Writing Code (CMS & White-Label)

Once signed in at `/MADECC-TERMINAL`, you land inside the **Executive Dashboard** (`/executive`). Every business and academic asset is editable from the left sidebar:

### A. Company Profile, Contact Info & Branding (`Company Profile CMS` & `Brand Studio`)
- Update **Company Name**, **Location**, **Emails**, **Telephone Numbers**, **WhatsApp Numbers**, **Logo**, **Colors**, **Taglines**, **Hero Slides**, and **Footer Information**.
- **One-Click Industry White-Label Presets**: Inside **Brand Studio**, you can switch the entire portal identity—including choosing **`Academic & School Management`** if you want the homepage and navigation tailored primarily for an Academy/School.
- Click **Save Brand Configuration**. Changes take effect immediately across the website.

### B. Creating & Editing Website Pages (`Pages & Sections CMS`)
1. Open **Pages & Sections CMS** in the sidebar.
2. Click **+ New Page**, set a title and URL slug (for example: `library` becomes `https://yourdomain.com/page/library`).
3. Add modular sections (**Hero**, **Rich Text**, **Services/Programs**, **Statistics**, **CTA Banner**, **FAQ**, **Gallery**) and reorder or toggle visibility anytime.
4. Choose **Draft** to preview or **Published** to make it live, and manage **Header Navigation** and **Footer Links** from the same module.

### C. Uploading Images, Videos & Large Files up to 2 GB (`Media Library`)
- Open **Media Library** to upload photos, PDFs, prospectus booklets, CAD blueprints, or training videos.
- Shows live step-by-step progress (`Preparing upload... 10% → 100% → Complete`) with support for retry/cancel and folder organization.
- **For files larger than ~4.5 MB on Vercel/Netlify (up to 2 GB):** configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_BUCKET` in your hosting environment variables. The system will automatically switch to **Direct-to-Cloud Signed Uploads** so large files bypass serverless limits cleanly.
- Copy any uploaded asset's URL to reuse inside **Pages CMS**, **Company Profile**, or **News/Blog Articles**.

### D. Inquiries, Quotes, Tenders, Careers & Live Diagnostics
- **Messages & Quotes**, **Tenders**, **Careers**, and **Consultations** tabs let you review and answer every public form submission.
- **System Settings & Health** runs a live diagnostic check verifying Firestore Cloud sync, Gemini AI assistant readiness, Email (SMTP) status, Cloudinary CDN, and Supabase 2 GB storage.

---

## 3. How to Operate the School Management System

Your platform includes a full **Public School Portal** and a full **Executive School Management Suite (SMS)**.

### Public Pages (For Students, Parents & Applicants)
- **`/school`** — **School & Academy Portal**:
  - Displays live **Academic Programs / Courses** filterable by department (Civil Engineering, Structural Design, Construction Management, CAD & BIM, etc.).
  - Displays the **Weekly Class Timetable** and campus announcements.
  - Includes the **Student & Parent Lookup Portal** (`/school#student-portal`): students or parents enter their **Student ID** (e.g., `STU-2026-001`) or **Admission Application ID** (e.g., `ADM-2026-001`) to safely view their enrollment status, course assignments, attendance rate, grades/GPA, and fee balance without exposing sensitive private records.
- **`/admissions`** — **Online Admissions & Application Tracker**:
  - Prospective students fill out the online application form and receive an instant reference code (`ADM-2026-XXX`).
  - Applicants can check their admission decision on the same page using their reference code.

### Executive Admin Controls (`Executive Dashboard → School & Academy SMS`)
Inside the Executive Dashboard, click **School & Academy SMS** in the sidebar. You get 8 dedicated management tabs:
1. **Overview**: Real-time counts of active students, pending admissions, courses, attendance rate, and collected vs. pending tuition fees.
2. **Admissions**: Review incoming applications from `/admissions`. Click **Approve & Enroll** to automatically generate an official **Student ID**, enroll the applicant in **Students**, and generate their initial **Tuition Fee Invoice**—or click **Decline**.
3. **Students**: Add new students manually, search/filter by program or status (`Active`, `Suspended`, `Graduated`), or update student records.
4. **Courses & Programs**: Create, update, or remove academic programs (code, department, instructor, tuition fee in XAF, credit hours, capacity, description). Changes appear immediately on `/school` and `/admissions`.
5. **Attendance**: Select a date and mark students **Present**, **Absent**, **Late**, or **Excused** with one click.
6. **Grades & Assessments**: Record exam, quiz, project, or final scores (`0–100`); letter grades (`A`, `B`, `C`, etc.) calculate automatically.
7. **Tuition & Fees**: Issue custom invoices (Tuition, Registration, Lab, Examination) and mark payments as **Paid** or **Partial**.
8. **Timetable**: Add or remove weekly class slots (Day, Time, Course, Room, Instructor). Updates appear live on `/school`.

---

## 4. How to Operate the Paid Developer API Platform

- **Public Pages**:
  - `/developers` — Developer Platform Overview + **Interactive Live API Playground**
  - `/developers/pricing` — API Plans & Mobile Money / Orange Money payment instructions
  - `/developers/docs` — Endpoint documentation (`/api/v1/boq/calculate`, `/api/v1/structural/concrete-volume`, `/api/v1/structural/rebar-schedule`, `/api/v1/rates/central-africa`)
  - `/developers/dashboard` — Developers view and manage their issued API keys
- **Admin Management (`Executive Dashboard → Developer API Platform`)**:
  - Review customer **Payment Proofs** submitted after Mobile Money / Orange Money transfer.
  - Approve payments to activate entitlements and issue live API keys (`krr_live_...`), or revoke keys if needed.

---

## 5. Step-by-Step Deployment Guides (Zero Coding Required)

Before deploying anywhere, make sure you have your secret keys ready (store them in your hosting dashboard's **Environment Variables**—never paste secrets into source files):
- `GEMINI_API_KEY`: Needed if you want the AI chat assistant active.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: Needed to send real confirmation emails from your domain (e.g., `notifications@krrgroup.online`).
- `MASTER_CEO_COMMAND_KEY`: Your chosen private CEO login password for `/MADECC-TERMINAL`.
- Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`.

---

### 5A. GitHub (Automatic Verification & Code Backup)

1. Sign in to [GitHub.com](https://github.com) and create a **Private** repository (e.g., `krr-group-platform`).
2. Upload your project folder (never upload `.env` or `node_modules/`—`.gitignore` already excludes them).
3. Every time code is pushed to `main`, the included workflow **`.github/workflows/ci.yml`** automatically runs type-checking (`npm run lint`) and production build verification (`npm run build`) so you know your build is healthy before deploying.

---

### 5B. Vercel (Recommended Full-Stack Cloud Hosting)

Your repository is pre-configured with **`vercel.json`** and **`api/index.ts`**. Both the React website and the entire Express API run automatically together on Vercel.

1. Sign in to [Vercel.com](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository.
3. Leave **Framework Preset** as `Vite` (Vercel reads `vercel.json` automatically: Build Command `npm run build`, Output Directory `dist`).
4. Expand **Environment Variables** and add:
   - `NODE_ENV` = `production`
   - `APP_URL` = `https://your-domain.com`
   - `PUBLIC_SITE_URL` = `https://your-domain.com`
   - `GEMINI_API_KEY` = *(your key)*
   - `MASTER_CEO_COMMAND_KEY` = *(your strong private password)*
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
   - *(Optional)* `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`
   - *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
5. Click **Deploy**.
6. After deploy finishes, go to **Settings → Domains** to attach `krrgroup.online` (or your custom domain), then visit `https://your-domain.com/api/health` to confirm `status: "ok"`.

> **Note on Vercel Serverless Body Limit:** Vercel Functions accept request payloads up to ~4.5 MB. To support uploads up to 2 GB, connect **Supabase Storage** via `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` so uploads go directly from the browser to Supabase.

---

### 5C. Netlify (Full-Stack Serverless Hosting)

Your repository is pre-configured with **`netlify.toml`** and **`netlify/functions/api.ts`** (`serverless-http`). All `/api/*` calls are automatically handled by Netlify Functions while pages are served from Netlify's global CDN.

1. Sign in to [Netlify.com](https://app.netlify.com) and click **Add new site → Import an existing project**.
2. Connect GitHub and select your repository.
3. Netlify automatically detects `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
4. Open **Site configuration → Environment variables** and add the same variables listed in **Step 5B** above.
5. Click **Deploy site**.
6. Attach your custom domain under **Domain management** and test `https://your-domain.com/api/health`.

---

### 5D. cPanel Node.js Hosting (Namecheap / Hostinger / Business Plans)

If your cPanel includes **"Setup Node.js App"** (Phusion Passenger), you can run the entire website and API directly inside cPanel using **`app.js`** → **`dist/server.cjs`**:

1. Build the project once (`npm install && npm run build`) so the `dist/` folder contains both the frontend and `dist/server.cjs`.
2. Open **cPanel → Setup Node.js App → Create Application**:
   - **Node.js version:** `20.x` (or `22.x`)
   - **Application mode:** `Production`
   - **Application root:** e.g. `krr_platform`
   - **Application URL:** your domain (e.g. `krrgroup.online`)
   - **Application startup file:** `app.js`
3. Open **cPanel → File Manager**, navigate to your application root (`krr_platform`), and upload:
   - `dist/` folder (entire folder)
   - `app.js`
   - `package.json`
   - `package-lock.json` *(if present)*
   - `firebase-applet-config.json`
   *(Do **not** upload `node_modules/`.)*
4. Back in **Setup Node.js App**, add your **Environment Variables** (`NODE_ENV=production`, `GEMINI_API_KEY`, `MASTER_CEO_COMMAND_KEY`, `SMTP_*`, etc.).
5. Click **Run NPM Install** (or via cPanel Terminal: `npm ci --omit=dev`).
6. Click **Restart** at the top of the Node.js App screen and open `https://your-domain.com/api/health`.

---

### 5E. cPanel Shared Static Hosting + Remote API

If your shared cPanel plan does **not** have "Setup Node.js App" (Apache only):
1. Deploy your backend once on **Vercel** or **Netlify** (free/pro tier) following **5B** or **5C**, note its URL (for example `https://api.krrgroup.online`), and add your cPanel site's URL to **`ALLOWED_ORIGINS`** on Vercel/Netlify (e.g. `ALLOWED_ORIGINS="https://krrgroup.online,https://www.krrgroup.online"`).
2. Build the static frontend with `VITE_API_BASE_URL="https://api.krrgroup.online"` set before running `npm run build`.
3. In **cPanel → File Manager → `public_html/`**:
   - Upload **all files inside `dist/`** (`index.html`, `assets/`, etc.) into `public_html/`.
   - Upload **`htaccess.example`** into `public_html/` and rename it to **`.htaccess`**.
   - *(Notice: `htaccess.example` already skips `/wp-admin`, `/wp-content`, `/wp-json`, and `/api`, so it will not break WordPress or server APIs if they share the domain.)*

---

### 5F. WordPress Integration (Installable Plugin & Shortcodes)

Your repository includes a ready-to-install WordPress plugin at **`wordpress-plugin/krr-group-portal.php`**. This lets you embed the School Portal, Admissions Form, Developer Portal, or Full KRR Platform seamlessly inside any WordPress page!

#### Method 1: Embed Inside Any WordPress Site (Recommended)
1. Deploy your KRR Platform first on **Vercel**, **Netlify**, **cPanel Node.js**, or a subdomain (e.g. `https://portal.krrgroup.online`).
2. Compress **`wordpress-plugin/krr-group-portal.php`** (inside a folder named `krr-group-portal/`) into a `.zip` file (`krr-group-portal.zip`).
3. In your **WordPress Admin Dashboard**:
   - Go to **Plugins → Add New Plugin → Upload Plugin**.
   - Upload `krr-group-portal.zip` and click **Activate**.
4. Go to **Settings → KRR Group Portal**, paste your Portal Base URL (e.g. `https://portal.krrgroup.online`), and click **Save Changes**.
5. Edit any WordPress Page or Post and add a **Shortcode** block:
   - **`[krr_portal]`** — Embeds the full KRR Group homepage.
   - **`[krr_school_portal]`** — Embeds the School & Academy Portal (`/school`) directly on your WordPress Admissions/School page.
   - **`[krr_portal path="/admissions" height="1050px"]`** — Embeds the Online Admissions form & status tracker.
   - **`[krr_portal path="/developers"]`** — Embeds the Developer API Platform.

#### Method 2: Hosting WordPress + Static KRR Portal on the Same cPanel Domain
- If WordPress owns the root `public_html/`, put the built KRR static files in a subfolder such as `public_html/portal/` (building with `VITE_BASE_PATH="/portal/"`), place `.htaccess` inside `public_html/portal/`, and link WordPress menu items or the `[krr_portal]` plugin to `https://yourdomain.com/portal`.

---

### 5G. Docker / VPS / Railway / Render

Your repository includes **`Dockerfile`**, **`.dockerignore`**, and **`Procfile`**:
- **Railway / Render / Heroku / Fly.io**: Connect your GitHub repository directly. The platform reads **`Procfile`** (`web: npm run start`) or **`Dockerfile`**, runs `npm run build`, exposes port `3000` (or `$PORT`), and passes `/api/health` checks automatically.
- **Self-Hosted Docker VPS**:
  ```bash
  docker build -t krr-platform .
  docker run -d -p 3000:3000 --env-file .env --name krr-platform krr-platform
  ```

---

## 6. Routine Maintenance & Monthly Checklist

| Frequency | Task | Where to Do It |
| :--- | :--- | :--- |
| **Daily / Weekly** | Review new Admissions, Student Inquiries, Quote Requests, and Payment Proofs | `/MADECC-TERMINAL` → Executive Dashboard |
| **Monthly** | Download a backup copy of your Brand & CMS configuration | Executive Dashboard → **Brand Studio** → **Export Brand JSON** |
| **Monthly** | Run live system health check (AI, Email SMTP, Cloud Database, Storage) | Executive Dashboard → **System Settings** → **Run Diagnostics** |
| **Quarterly** | Rotate `MASTER_CEO_COMMAND_KEY` and review active staff keys | Hosting Environment Variables + **Security Terminal** |
| **Quarterly** | Verify `firestore.rules` match your repository (`firebase-applet-config.json`) | Firebase Console → Firestore → Rules |

---

## 7. Ownership Handover Checklist

When handing this system from the developer/agency to the business owner or school director:
1. [ ] **Transfer GitHub Repository**: Owner holds Admin ownership of the private GitHub repo.
2. [ ] **Transfer Hosting Account**: Owner controls Vercel / Netlify / cPanel / DNS (`krrgroup.online`).
3. [ ] **Transfer Firebase Project**: Owner is listed as **Owner** in Google Firebase Console (`gen-lang-client-0590188373`).
4. [ ] **Change Private Master Key**: Set a brand-new `MASTER_CEO_COMMAND_KEY` in hosting Environment Variables and remove temporary setup keys if desired.
5. [ ] **Verify Email Notifications**: Submit a test message on `/contact` or `/admissions` and confirm notification delivery to `madecccons@gmail.com` / `notifications@krrgroup.online`.
6. [ ] **Verify School Portal & Lookup**: Submit a test admission at `/admissions`, approve it inside `School & Academy SMS`, and test looking up the generated Student ID at `/school#student-portal`.
7. [ ] **Share Private Terminal Link Securely**: Send `https://yourdomain.com/MADECC-TERMINAL` and assigned staff keys strictly via encrypted private channels—never publicly.

---

## 8. Troubleshooting Quick Reference

- **Visiting `/MADECC-TERMINAL` or `/school` after refresh gives a 404 page:**
  - On **cPanel Static**: confirm `htaccess.example` was renamed to `.htaccess` inside `public_html/`.
  - On **Vercel / Netlify**: confirm `vercel.json` or `netlify.toml` is present at the repository root.
- **Forms submit, or School/CMS shows "Offline / Demo Fallback" or no emails arrive:**
  - Open `https://yourdomain.com/api/health` in your browser.
  - Check `smtpConfigured` (verify `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`).
  - Check `geminiConfigured` (verify `GEMINI_API_KEY` is set on the server, without `VITE_`).
  - If hosting static frontend on cPanel/WordPress, confirm `VITE_API_BASE_URL` points to your live API server URL and that server's `ALLOWED_ORIGINS` includes your website domain.
- **Large video/document upload (>5 MB) fails on Vercel or Netlify:**
  - Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_BUCKET` (create a bucket in Supabase Storage) so uploads go directly from browser to Supabase without passing through serverless payload limits.
