# Revive system

## Setup

1. Create `.env.local` in the project root by copying `.env.example`.
2. Add real Supabase values from `Supabase Dashboard > Project Settings > API`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

3. Install dependencies and run:

```bash
npm install
npm run dev
```

If env values are missing, the app will still boot, but Supabase-backed features (auth/data APIs) will not work until configured.

## Demo Mode (No Supabase Required)

If `.env.local` does not contain Supabase values, the app runs in demo mode with sample data.

Use these demo logins (any password):

- `admin@demo.com`
- `owner@demo.com`
- `user@demo.com`
