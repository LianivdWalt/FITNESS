# Nationals Fitness Tracker

A phone-first conditioning tracker for Eagle and Wharra ahead of SAWMGA Nationals
(28 Sep – 2 Oct 2026): a repeating 7-day training cycle with auto-suggested targets that
progress week over week and taper before competition, a day-by-day calendar, and a
session log per horse per day.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database/Auth**: Supabase (PostgreSQL, shared access — any signed-in user sees the
  same horses/logs)
- **State**: Zustand + React Query
- **Charts**: Recharts
- **Icons**: Lucide React
- **PWA**: installable to your phone's home screen, app shell cached for offline load
  (writing a new log still needs connectivity — no offline write queue yet)

## Getting Started

1. `npm install`
2. Set up Supabase — follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md), then create `.env`:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. `npm run dev` and open [http://localhost:5173](http://localhost:5173)

## The training cycle

Each week rotates through one of 3 templates (so consecutive weeks aren't identical) but
always adds up to the same totals: 2x lunge conditioning, 2x saddle conditioning, 1x
games & skills, 1x active rest/hack, 1x full rest. See `src/lib/trainingPlan.ts` for the
exact templates, baseline numbers, weekly progression, and taper-mode logic.

Suggested numbers pre-fill each day's log form as a starting target — you can always
type what actually happened.

## Project Structure

```
src/
├── components/
│   ├── layout/     # AppShell, BottomNav
│   ├── session/    # Per-session-type log forms
│   └── ui/         # Reusable UI bits
├── hooks/          # React Query hooks (horses, session logs)
├── lib/            # Supabase client, trainingPlan.ts (cycle/progression logic)
├── pages/          # Today, Calendar, Progress, Compare, Horses, Login
├── store/          # Zustand (selected horse)
└── types/          # TypeScript types
supabase/
└── schema.sql      # Database schema, RLS policies
```

## Deployment

Build with `npm run build`, deploy the `dist` folder to Vercel/Netlify/any static host,
and set the two `VITE_SUPABASE_*` environment variables on the hosting platform.
