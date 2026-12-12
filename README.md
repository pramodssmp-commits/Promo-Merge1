# PromoMerge — Community Work & Micro-Engagement Platform

[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue)]()
[![React](https://img.shields.io/badge/React-19-cyan)]()
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8)]()
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%7C%20Postgres%20%7C%20Storage-emerald)]()

PromoMerge is a mobile-first community platform connecting local retail businesses, event organizers, venues, and authorized institutions with students and local workers for micro-engagements, event operations, and temporary promotional shifts.

---

## 🎯 Product Mission & Core Value

PromoMerge bridges local work opportunities with transparent compensation, clear responsibilities, and safe evidence-based verification:
1. **Work Providers** post structured opportunities with defined headcount, role responsibilities, transparent pay terms (e.g. ₹700 per worker for one 4-hour shift), and legal venue permission confirmation.
2. **Workers / Promoters** discover shifts by neighborhood and category, apply to specific roles with a concise introduction, and track their selection status.
3. **Sensitive Location Privacy**: Sensitive reporting addresses and supervisor contact numbers remain securely locked until the provider accepts the worker's application.
4. **Field Proof & Completion Reports**: Workers submit quantitative metrics (counts of people approached, pamphlets circulated, units installed), aggregate customer observations (strictly without collecting personal data), and private photo evidence with consent affirmations.
5. **Review & Compensation Records**: Providers inspect submitted metrics, verify evidence photos, and approve or request corrections with clear feedback notes.

---

## 👥 Two Role Paths & User Personas

| Role Path | Persona | Description | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Worker / Promoter** | 🧑‍🎓 `Aarav Sharma` (`worker@promomerge.demo`) | 3rd-year college student & active community promoter | Discover opportunities, apply for roles, view unlocked reporting locations, track assignments, submit shift reports with photo evidence. |
| **Work Provider** | 🏬 `Ananya Sen` (`provider@promomerge.demo`) | Store Director & Outreach Lead at FreshBite Organic Market | Post opportunities via a 5-step wizard with live preview, manage applicants per role, inspect work reports, approve completions or request corrections. |
| **Moderator (Trust & Safety)** | 🛡️ `Priya Menon` (`moderator@promomerge.demo`) | Trust & Safety Council Lead | Audit organizer permission declarations, verify privacy compliance, monitor platform activity logs. |

---

## 🚀 Pre-Seeded Demo Opportunities

The application is pre-loaded with rich, clearly marked demo listings:
1. **Indiranagar Weekend Store Launch Pamphlet Campaign (FreshBite Organic Market)**
   - *Rate:* ₹700 per worker for one 4-hour shift (₹2,100 team budget)
   - *Role 1:* Outreach Promoter (Distributes flyers, greets pedestrians, tallies counts)
   - *Role 2:* Field Proof Reporter (Coordinates replenishment, captures permitted setup photos, summarizes feedback)
   - *Permission Confirmed:* Written merchant association authorization #BBMP-COMM-2026-441
2. **Private Venue Temporary No-Parking Marker & Traffic Cone Setup (Skyline Convention Grounds)**
   - Perimeter marker installation and traffic lane stanchions with private venue safety clearance.
3. **Independent Film Shoot Location Assistant & Set Grip Support (Monsoon Reel Media)**
   - Pedestrian boundary management and quiet-on-set staging support with shoot clearance.
4. **Civic Urban Afforestation Drive Volunteer Coordinator (Bengaluru Urban Eco Council)**
   - Municipal park tree-planting participant check-in and sapling inventory coordination.
5. **Technology Conference Attendee Badge & NFC Check-In Lead (DevCon South India)**
   - Fast-throughput digital badge verification and registration queue guidance.

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** React 19, TypeScript (Strict with `verbatimModuleSyntax`), Vite 8
- **Styling & UI:** Tailwind CSS v4, Lucide Icons, Custom accessible palette (Deep Forest Green `#0c281e`, Warm Ivory `#fbf9f5`, Fresh Lime `#84cc16`, Restrained Coral `#ef4444`)
- **Backend & Database:** Supabase Auth, PostgreSQL with complete Row-Level Security (RLS) policies, and private Storage Bucket (`work-evidence`)
- **Dual-Mode Resilient Engine:**
  - **Live Supabase Mode:** Active when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are provided.
  - **Resilient Local Demo Mode:** Active out of the box with zero external dependencies. Full state persistence across refreshes in browser `localStorage`, with one-click persona switching and state reset.

---

## 💻 Local Setup & Development Instructions

### 1. Prerequisites
- Node.js `v18+` or `v20+` (tested on Node v24)
- npm `v10+`

### 2. Clone and Install
```bash
git clone <repo-url>
cd PromoMerge
npm install
```

### 3. Environment Variables (Optional for Remote Supabase)
To run in **Resilient Local Demo Mode**, no configuration is needed! The app runs immediately out of the box.

To connect your remote Supabase instance, copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Build and Typecheck
```bash
npm run build
npm run lint
```

---

## 🔒 Security, Authorization & Privacy Rules

- **Role-Based Access Control (RBAC):** Worker and Provider flows are strictly isolated. Workers cannot edit listings or approve applications. Providers only manage opportunities they create.
- **Sensitive Location Protection:** Exact meeting details (`meetingLocationPrivate`) and direct supervisor contact numbers are masked from the public discovery feed and unaccepted applicants. They are unveiled exclusively after a provider accepts an application.
- **Privacy & No Personal Data Capture:** Work reports explicitly restrict workers from recording customer phone numbers, personal names, or non-consensual face photographs. Every submission enforces a mandatory privacy declaration.
- **Private Work Evidence Storage:** Photo evidence files are stored in a private Supabase Storage bucket (`work-evidence`) with RLS restricting access exclusively to the submitting worker and the listing provider.

---

## 🗄️ Database Migrations

SQL schema and security policies are located in `supabase/migrations/`:
- `supabase/migrations/20261119000000_promomerge_schema.sql`: Full DDL for profiles, listings, listing_roles, applications, work_reports, and comprehensive RLS policies.
- `supabase/storage_setup.sql`: Storage bucket configuration and private object policies for `work-evidence`.
