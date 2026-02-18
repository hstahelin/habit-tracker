# Habit Tracker

A mobile-first Habit Tracker built with Next.js App Router, TypeScript, Supabase Auth + Postgres, and Tailwind CSS.

## Tech Stack

- Next.js (App Router) + TypeScript
- Supabase (Postgres + Auth)
- Google OAuth only
- Tailwind CSS
- Vercel-compatible deployment

## Prerequisites

- Node.js 20.x or newer
- npm 10.x or newer (or pnpm 9+, if you prefer)

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a Supabase project:
- Go to [supabase.com](https://supabase.com), create a new project.
- Open your project dashboard.

3. Run schema SQL and enable RLS:
- In Supabase, open **SQL Editor**.
- Paste the contents of `supabase/schema.sql`.
- Run the script.
- Confirm both `habits` and `habit_completions` tables exist with RLS enabled.

4. Configure Google OAuth (Supabase + Google Cloud):
- In **Google Cloud Console**:
  - Create OAuth credentials for a Web application.
  - Add Authorized redirect URI:
    - `https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`
- In **Supabase**:
  - Go to **Authentication > Providers > Google**.
  - Enable Google provider.
  - Paste Google Client ID and Client Secret.
- In **Supabase Authentication URL settings**:
  - Site URL:
    - `http://localhost:3000`
  - Additional Redirect URLs:
    - `http://localhost:3000/auth/callback`
    - `https://<YOUR_VERCEL_PROJECT>.vercel.app/auth/callback`

5. Environment variables:

```bash
cp .env.example .env.local
```

Set values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<YOUR_SUPABASE_ANON_KEY>
```

6. Run locally:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Manual Test Checklist

- [ ] Login with Google works and redirects to `/app`.
- [ ] Creating a new habit works from the bottom “New Habit” action.
- [ ] Dashboard percentages render and update (0-100, rounded whole percent).
- [ ] Habit detail grid toggles completion and persists after refresh.
- [ ] Invalid dates (e.g., Feb 30) are disabled and not clickable.
- [ ] Future dates are disabled and not clickable.
- [ ] Progress bar colors match thresholds:
  - [ ] `>= 70%` green
  - [ ] `40-69%` yellow
  - [ ] `< 40%` red

## Timezone Rule

- “Today” is derived from the browser local timezone.
- Completion dates are stored as `YYYY-MM-DD`.
- Utility used: `lib/date.ts#getLocalISODate()`.

## Deploy to Vercel

1. Push repo to GitHub.
2. Import project in Vercel.
3. Add environment variables in Vercel Project Settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In Supabase Authentication URL settings, add your Vercel callback URL:
- `https://<YOUR_VERCEL_PROJECT>.vercel.app/auth/callback`
5. Deploy.

## Exact npm Commands

```bash
npm install
npm run dev
npm run build
npm run start
npm run lint
```
