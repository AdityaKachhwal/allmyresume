# Module 2 setup: Google sign-in

Screen names in the Google and Supabase consoles change from time to time. If a label differs, look for the closest match.

## 1. Google Cloud: create sign-in credentials
1. Go to console.cloud.google.com and create a new project (name it AllMyResume).
2. APIs & Services > OAuth consent screen (or "Google Auth Platform"): choose **External**, set app name AllMyResume, your support email and developer email. Keep the default scopes (email, profile, openid).
3. While the app is in **Testing** mode, add your own Google address under **Test users**. Only test users can sign in until the app is published (Module 7).
4. Credentials > Create credentials > **OAuth client ID** > Application type **Web application**.
5. Under **Authorized redirect URIs** add: `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback` (Supabase shows this exact URL on its Google provider page; copy it from there).
6. Create, then copy the **Client ID** and **Client secret**.

## 2. Supabase: turn on Google
1. Authentication > Sign In / Providers > **Google**: enable it, paste the Client ID and Client secret, save.
2. Authentication > **URL Configuration**:
   - Site URL: `http://localhost:3000` for now (change to your live address when you deploy).
   - Redirect URLs: add `http://localhost:3000/**` and later `https://YOUR-APP.vercel.app/**` and your custom domain.

## 3. Run it
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Test checklist
- Signed out: opening `/` sends you to `/login`.
- Click Continue with Google, choose your account, and land on the Welcome screen with your name and photo in the sidebar.
- Reload the page: you stay signed in.
- Click the sign-out icon: you return to `/login`, and `/` redirects to `/login` again.
- `/api/health` still works while signed out.
