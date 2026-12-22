import Doc from "@/components/Doc";

export const metadata = { title: "Terms of Service", description: "Terms for using AllMyResume." };

export default function Page() {
  return <Doc title="Terms of Service" parts={[
    ["The service", "AllMyResume stores and organizes your resumes. It is provided as is, without guarantees."],
    ["Your content", "You own what you upload. Upload only files you have the right to store."],
    ["Acceptable use", "No unlawful or harmful files, and no attempts to access other accounts or disrupt the service."],
    ["Accounts", "Keep your Google or email sign-in secure. You may delete your account at any time. We may suspend accounts that break these terms."],
    ["Your copies", "Keep your own copy of important files."],
    ["Contact", "adi.sharma222@gmail.com"]
  ]} />;
}
