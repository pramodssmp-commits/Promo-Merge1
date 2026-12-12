# PromoMerge — Deployment & Operations Guide

This guide details how to deploy **PromoMerge** to preview and production environments (e.g. Vercel, Netlify, Cloudflare Pages) with Supabase (Auth, PostgreSQL, and Private Storage).

> **Important:** Do not commit production secrets or service role keys to git. Follow the credential management guidelines below.

---

## 1. Hosting Setup (Vercel / Netlify / Cloudflare Pages)

### Option A: Vercel Deployment
1. Import the repository into your Vercel Dashboard.
2. Configure Project Settings:
   - **Framework Preset:** Vite
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. Add Environment Variables in Vercel Project Settings (see Section 2).

### Option B: Netlify Deployment
1. Connect repository in Netlify Dashboard.
2. Build Settings:
   - **Base directory:** (leave empty / root)
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Create `_redirects` file in `public/` if client-side routing fallback is required:
   ```text
   /* /index.html 200
   ```

---

## 2. Environment Variables

Configure the following environment variables in your hosting provider's dashboard:

| Variable | Scope | Purpose | Example |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Build & Runtime | Supabase Project API URL | `https://xyzproject.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Build & Runtime | Public anonymous API key (safe for client bundle) | `eyJhbGciOi...` |

> ⚠️ **Security Warning:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend environment variables (`VITE_*`). Only the `anon` key is permitted in browser client code.

---

## 3. Supabase Database & Migration Order

Execute the SQL scripts located in the `supabase/` folder in the following sequence via the Supabase Dashboard SQL Editor or Supabase CLI:

### Step 1: Database Schema & RLS Policies
Execute `supabase/migrations/20261119000000_promomerge_schema.sql`:
- Creates `profiles`, `listings`, `listing_roles`, `applications`, and `work_reports` tables.
- Enables Row Level Security (RLS) on all exposed tables.
- Creates granular security policies enforcing:
  - Workers only access their own applications and accepted assignment details.
  - Providers only update listings they own and applications attached to them.
  - Public discovery only sees published/paused listings without revealing private locations.

### Step 2: Storage Bucket & Object Access Control
Execute `supabase/storage_setup.sql`:
- Creates the private storage bucket `work-evidence` (`public = false`, 10MB file limit, restricted image/PDF MIME types).
- Configures storage RLS ensuring:
  - Workers upload evidence only to `work-evidence/{worker_id}/*`.
  - Only the worker and the authorized provider of that listing can read or download evidence files.

---

## 4. Supabase Authentication Redirect URLs

In your Supabase Dashboard:
1. Navigate to **Authentication → URL Configuration**.
2. Set **Site URL** to your primary production domain:
   ```text
   https://promomerge.yourdomain.com
   ```
3. Under **Redirect URLs**, add preview and staging patterns:
   ```text
   https://promomerge-*-yourteam.vercel.app/**
   http://localhost:5173/**
   ```

---

## 5. Deployment Verification Checklist

After deploying to staging or production, verify the following end-to-end user journeys:

- [ ] **Role Isolation:** Ensure worker accounts cannot access provider listing creation, pause/close actions, or review workflows.
- [ ] **Sensitive Location Protection:** Verify that unaccepted workers only see public meeting landmarks (e.g. *Near CMH Metro Exit A*). Check that exact addresses are unlocked only upon acceptance.
- [ ] **Application & Headcount Check:** Apply to a role as a worker, switch to provider, and accept. Verify that role headcount counts update accordingly and cannot exceed the configured limits.
- [ ] **Work Report & Privacy Verification:** Submit a report with photo evidence and verify that the privacy consent acknowledgment is recorded.
- [ ] **Provider Review Workflow:** Approve the report with provider feedback or request corrections. Ensure the worker's status and completed jobs tally update in real-time.
- [ ] **Mobile & Desktop Responsiveness:** Verify navigation on a mobile viewport (bottom navigation tab bar, touch-friendly tap targets, readable modal layouts).
