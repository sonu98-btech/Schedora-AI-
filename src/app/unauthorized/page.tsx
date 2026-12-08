import Link from "next/link";
export default function Unauthorized() { return <main className="auth-page"><div className="auth-card"><h1>Access denied</h1><p>You do not have permission to view this page.</p><Link className="button" href="/dashboard">Go to dashboard</Link></div></main>; }
