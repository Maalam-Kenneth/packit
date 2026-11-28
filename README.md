# Packit (Next.js + Supabase + Vercel + Gemini)

| Layer | Technology |
|---|---|
| Frontend + backend | Next.js (App Router, API route at `app/api/generate`) |
| Database + login | Supabase (Postgres + Supabase Auth, Row Level Security) |
| Hosting | Vercel |
| AI | Google Gemini API (called only from the server) |

Weather comes from Open-Meteo (free, no key).

## 1. Set up Supabase
1. Create a project at https://supabase.com.
2. Open **SQL Editor → New query**, paste everything in `supabase/schema.sql`, click **Run**.
3. (Easiest for testing) **Authentication → Providers → Email → turn off "Confirm email"**,
   otherwise new users must click a confirmation email before logging in.
4. **Project Settings → API**: copy the Project URL and the anon/publishable key.

## 2. Run locally
```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```
Get the Gemini key at https://aistudio.google.com/apikey.

## 3. Deploy to Vercel
1. Push this folder to GitHub (`.env.local` is git-ignored, so your keys are not uploaded).
2. On https://vercel.com: **Add New → Project →** import the repo.
3. Under **Environment Variables** add: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`.
4. Deploy. Then in Supabase **Authentication → URL Configuration**, set Site URL to your Vercel URL.

## How it works
- Login/signup, loading trips, ticking items, adding/removing items: the browser talks to Supabase directly.
  Row Level Security makes sure users only ever see their own data.
- "Make my list": the browser calls `POST /api/generate`. That server route checks the login,
  fetches weather, asks Gemini for the list (falls back to a basic list if Gemini is busy),
  and saves the trip and items to Supabase.
- `GEMINI_API_KEY` is never sent to the browser.
