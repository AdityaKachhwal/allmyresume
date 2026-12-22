# AllMyResume

Every version of your career, in one place. Next.js + Supabase (Mumbai) + Vercel (Mumbai).

## Run locally
```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev                  # http://localhost:3000
```
Check `http://localhost:3000/api/health`. It should return `"ok": true`.

## Deploy
1. Push this folder to a GitHub repository.
2. In Vercel: Add New > Project > import the repository.
3. Add the two environment variables from `.env.example` (Settings > Environment Variables).
4. Deploy. `vercel.json` already sets the function region to Mumbai (`bom1`).
5. Open `https://YOUR-APP.vercel.app/api/health` and confirm `region` is `bom1` and `dbMs` is small.

## Modules
1. Foundation (this one)  2. Google sign-in  3. Database and private storage  4. Resume library  5. Resume page  6. Sharing  7. Polish and legal pages
