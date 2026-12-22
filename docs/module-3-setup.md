# Module 3 setup: email sign-up, database and private storage

## A. Email sign-up (works alongside Google)
Email and password sign-in is enabled by default in Supabase.
1. Supabase > Authentication > Sign In / Providers > **Email**: make sure it is enabled. Leave **Confirm email** on.
2. Supabase > Authentication > URL Configuration: Redirect URLs must include `http://localhost:3000/**` (and your live address later). The confirmation link in the email returns through this.
3. Supabase's built-in email sender has a low hourly limit and is meant for testing. Before a public launch, add your own email sender (custom SMTP) under Authentication > Emails. Check Supabase's current limits.
4. Password reset ("Forgot password") is not in this module. It comes with Settings in Module 7.

## B. Create the database and private bucket
1. Open Supabase > **SQL Editor** > New query.
2. Paste the whole contents of `supabase/migrations/001_init.sql` and press **Run**. It should finish with "Success". Run it only once; running it twice fails because the tables already exist.
3. Check: Table Editor shows `resumes` and `share_links`, and Storage shows a bucket named `resumes` marked **private**.

## C. Add the server key
1. Supabase > Project Settings > API > copy the **service_role** key. Treat it like a password: it bypasses all privacy rules.
2. Add it to `.env.local` as `SUPABASE_SERVICE_ROLE_KEY=...` (see `.env.example`).
3. Never put it in a variable starting with `NEXT_PUBLIC_`. In Vercel, add it as a normal (server) environment variable later.

## D. Prove the privacy rules
```bash
npm install
npm run verify:privacy
```
The script creates two throwaway users, tries every way one could reach the other's rows and files, then deletes the users and files. Every line must say PASS and the last line must read `0 failed`.

## Test checklist
- Create an account with email, confirm through the email, and sign in.
- Sign in with Google (once configured) still works.
- `npm run verify:privacy` shows all PASS.
- In Table Editor, the tables have the lock icon (Row Level Security on).
