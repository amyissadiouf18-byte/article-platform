"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) {
      setError("Email ou mot de passe incorrect");
      setLoading(false);
    } else {
      // Fetch session to know role
      const r = await fetch("/api/auth/session");
      const s = await r.json();
      if (s?.user?.role === "admin") router.push("/dashboard/admin");
      else router.push("/dashboard/user");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, padding: 24 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <span style={{ color: "var(--gold)", fontFamily: "Playfair Display, serif", fontWeight: 700, fontSize: 28 }}>
              Article<span style={{ color: "var(--cream)" }}>Hub</span>
            </span>
          </Link>
          <p style={{ color: "var(--muted)", marginTop: 8, fontSize: 14 }}>Connectez-vous à votre compte</p>
        </div>

        <div style={{ background: "var(--card)", border: "1px solid var(--border)", padding: 40 }}>
          {error && (
            <div style={{ background: "#fce4ec", color: "#c62828", padding: "12px 16px", marginBottom: 24, fontSize: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
                Email
              </label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                style={{ width: "100%", padding: "12px 16px", border: "1px solid var(--border)", background: "var(--cream)", fontSize: 15, outline: "none", fontFamily: "DM Sans, sans-serif" }}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>
                Mot de passe
              </label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                style={{ width: "100%", padding: "12px 16px", border: "1px solid var(--border)", background: "var(--cream)", fontSize: 15, outline: "none", fontFamily: "DM Sans, sans-serif" }}
              />
            </div>
            <button type="submit" disabled={loading} style={{
              width: "100%", background: "var(--gold)", color: "var(--ink)", border: "none",
              padding: "14px", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1, letterSpacing: 0.5, fontFamily: "DM Sans, sans-serif",
            }}>
              {loading ? "Connexion…" : "Se connecter"}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: "center", borderTop: "1px solid var(--border)", paddingTop: 24 }}>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>
              Pas de compte ?{" "}
              <Link href="/register" style={{ color: "var(--gold)", fontWeight: 600, textDecoration: "none" }}>S&apos;inscrire</Link>
            </p>
          </div>
        </div>

        <div style={{ marginTop: 24, background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.2)", padding: 16, fontSize: 12, color: "var(--muted)" }}>
          <strong style={{ color: "var(--gold-light)" }}>Compte admin par défaut :</strong><br />
          Email : admin@platform.com &nbsp;|&nbsp; Mot de passe : admin123
        </div>
      </div>
    </div>
  );
}
