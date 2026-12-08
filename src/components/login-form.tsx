"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";

export function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  async function submit(form: FormData) {
    setError(""); setLoading(true);
    try {
      const result = await signIn("credentials", { login: form.get("login"), password: form.get("password"), redirect: false });
      if (result?.error) { setError("Invalid credentials or inactive account."); return; }
      window.location.href = "/dashboard";
    } catch { setError("Sign-in failed. Please try again."); }
    finally { setLoading(false); }
  }
  return <form action={submit} className="stack"><label>Institutional email or login ID<input name="login" required autoComplete="username" /></label><label>Password<div className="password-field"><input name="password" required type={visible ? "text" : "password"} autoComplete="current-password" /><button type="button" className="plain" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"}>{visible ? "Hide" : "Show"}</button></div></label>{error && <p role="alert" className="error">{error}</p>}<button className="button" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button></form>;
}
