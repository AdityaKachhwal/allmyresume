export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}<nav className="legal"><a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></nav></>;
}
