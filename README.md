#  Jaivika

Production-oriented women’s fashion boutique application built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — browser-safe public anon key
- `SUPABASE_SERVICE_ROLE_KEY` — server-only key, never expose it to browser code
- `NEXT_PUBLIC_SITE_URL` — public site URL
- `RESEND_API_KEY` — optional email provider key
- `EMAIL_FROM` — optional verified sender address

## Supabase setup

Database migrations and secure RLS policies will be added before deployment. Do not grant admin rights from client-side code or hardcode a password.

## Vercel

Set the environment variables in the Vercel project. Never use `SUPABASE_SERVICE_ROLE_KEY` in a `NEXT_PUBLIC_` variable.

## Contact

- Email: sathisashankreddy@gmail.com
- WhatsApp: +91 83418 36788
