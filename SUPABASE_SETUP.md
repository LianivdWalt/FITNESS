# Supabase Setup Guide for the Nationals Fitness Tracker

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click **"New Project"**
4. Fill in:
   - **Name**: `horse-fitness-tracker` (or your preferred name)
   - **Database Password**: choose a strong password and save it securely
   - **Region**: closest to you
   - **Pricing Plan**: Free tier is fine
5. Click **"Create new project"** and wait 2-3 minutes for provisioning

## Step 2: Get Your API Keys

1. In the project dashboard, go to **Settings** → **API**
2. Copy the **Project URL** and the **anon/public key**

## Step 3: Configure Environment Variables

1. In the project root, copy the example env file:
   ```bash
   cp .env.example .env
   ```
2. Fill in `.env`:
   ```env
   VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   ```
3. `.env` is already in `.gitignore` — never commit it.

## Step 4: Run the Database Schema

1. In the Supabase dashboard, open **SQL Editor** → **New query**
2. Paste the entire contents of `supabase/schema.sql`
3. Click **Run**
4. You should see 3 new tables in **Table Editor**: `profiles`, `horses`, `session_logs`

## Step 5: Configure Authentication

1. Go to **Authentication** → **Providers**, confirm **Email** is enabled
2. For your own convenience during setup, you can disable email confirmation under
   **Authentication** → **Settings** → **Email Auth** (re-enable later if you want)

## Step 6: Add users

There's no self-serve signup page — everyone who needs access (you, a groom, a trainer)
gets added directly in the Supabase dashboard: **Authentication** → **Users** → **Add user**.
Set an email and password there (check **Auto Confirm User** so they can log in right away).
Since this app uses shared access, any user you add sees the same horses/logs.

## Step 7: Test the Connection

1. `npm run dev`
2. Log in with a user you created in Step 6
3. Add a horse and confirm it appears after a refresh

## Troubleshooting

- **"Missing Supabase environment variables"**: check `.env` exists with the exact variable
  names above, then restart `npm run dev`.
- **"relation does not exist"**: re-run the full `schema.sql` — check all 3 tables exist.
- **RLS errors on insert/update**: confirm you're signed in; policies require `auth.role() = 'authenticated'`.
