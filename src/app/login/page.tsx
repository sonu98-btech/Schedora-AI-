import { LoginForm } from "@/components/login-form";
import Link from "next/link";

export default function Login() {
  return <main className="auth-page"><div className="auth-card"><Link href="/" className="brand"><span className="mark">S</span> Schedora AI</Link><p className="eyebrow">WELCOME BACK</p><h1>Sign in to your campus</h1><p className="muted">Use your institutional account to continue.</p><LoginForm /><Link href="/forgot-password" className="text-link">Forgot password?</Link></div></main>;
}
