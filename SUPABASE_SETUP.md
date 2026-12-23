# Supabase Cloud Database Setup (Free Tier)

Your site stays hosted on **GitHub Pages** (`https://ricky-im.github.io/teRICKatVELIN/`), while **Supabase** stores your shared memories, polaroids, settings, photos, and videos in the cloud so every device sees the exact same archive.

Until the two keys below are configured, the app automatically falls back to local IndexedDB without breaking.

---

## Step 1: Create a Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and sign in (GitHub sign-in works nicely).
2. Click **New Project**.
3. Name it `teRICKatVELIN`, set any database password, choose the closest region (e.g. **Singapore**), and click **Create new project**.

## Step 2: Run the Database Schema
1. In your Supabase dashboard, open **SQL Editor → New query**.
2. Copy everything from [`supabase/schema.sql`](./supabase/schema.sql) and paste it in.
3. Click **Run**.
   - This creates the `memories`, `snaps`, and `settings` tables (seeded with start date `2026-02-21` and PIN `210226`), plus a public `media` Storage bucket for photos and videos.

## Step 3: Copy Your Public Keys
1. In Supabase, open **Project Settings → API** (or **Data API**).
2. Copy:
   - **Project URL** (`https://xxxxxxxxxxxx.supabase.co`)
   - **anon / publishable public key** *(do **NOT** use the `service_role` secret key!)*

## Step 4: Add GitHub Repository Secrets (for GitHub Pages)
1. Open `https://github.com/ricky-im/teRICKatVELIN/settings/secrets/actions`
2. Click **New repository secret** and add these two secrets:
   - Name: `VITE_SUPABASE_URL` → Value: your Project URL
   - Name: `VITE_SUPABASE_ANON_KEY` → Value: your `anon` / publishable key
3. Push any commit (or go to **Actions → Deploy to GitHub Pages → Run workflow**).

Once that Action finishes, every chapter, photo, video, and polaroid uploaded from any phone or computer is saved to your real shared Supabase database!

## Optional: Local Development
Copy `.env.example` to `.env.local` and paste the same two keys to test Supabase locally with `npm run dev`.

---

> **Security Note:** Because this site uses a simple PIN lock rather than Supabase Auth accounts, the public `anon` key has access to read/write the archive tables and media bucket. Never share or commit your `service_role` key.
