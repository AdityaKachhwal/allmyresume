import Doc from "@/components/Doc";

export const metadata = { title: "Privacy Policy", description: "How AllMyResume handles your data." };

export default function Page() {
  return <Doc title="Privacy Policy" parts={[
    ["What we collect", "If you sign in with Google: your name, email address and profile picture. If you sign in with email: your email address, any name you give, and sign-in credentials handled by Supabase Auth. In both cases: the resumes you upload, their details and download counts."],
    ["How we use it", "Only to sign you in and run your resume library. We do not sell your data.If you create a share link, anyone who has it can view that resume until it expires or you revoke it. We count views."],
    ["Who processes it", "Supabase (sign-in, database and file storage, Mumbai region) and Vercel (hosting). Google handles Google sign-in. Our email provider delivers sign-in emails. Google Fonts serves fonts to your browser."],
    ["Cookies and storage", "Cookies keep you signed in. Your browser stores your theme choice."],
    ["Your choices", "Google and email users can export their data or delete their account in Settings. Deletion removes resume files, records and the account. Provider backups may persist for a limited time."],
    ["Contact", "adi.sharma222@gmail.com"]
  ]} />;
}
