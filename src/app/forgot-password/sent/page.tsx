import Link from "next/link";
export default function Page() { return <main className="auth-page"><div className="auth-card"><h1>Check your inbox</h1><p className="muted">If an account exists for that email, a reset link has been sent.</p><Link className="button" href="/login">Back to sign in</Link></div></main>; }
