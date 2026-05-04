"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) return setError("Les mots de passe ne correspondent pas");
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setLoading(false); }
    else router.push("/login?registered=1");
  }

  const field = (key: keyof typeof form, label: string, type = "text") => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", color: "var(--muted)", marginBottom: 8 }}>{label}</label>
      <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required
        style={{ width: "100%", padding: "12px 16px", border: "1px solid var(--border)", background: "var(--cream)", fontSize: 15, outline: "none", fontFamily: "DM Sans, sans-serif" }}
      />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 440, padding: 24 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <span style={{ color: "var(--gold)", fontFamily: "Playfair Display, serif", fontWeight: 700, fontSize: 28 }}>
              Article<span style={{ color: "var(--cream)" }}>Hub</span>
            </span>
          </Link>
          <p style={{ color: "var(--muted)", marginTop: 8, fontSize: 14 }}>Créez votre compte auteur</p>
        </div>

        <div style={{ background: "var(--card)", border: "1px solid var(--border)", padding: 40 }}>
          {error && <div style={{ background: "#fce4ec", color: "#c62828", padding: "12px 16px", marginBottom: 24, fontSize: 14 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            {field("name", "Nom complet")}
            {field("email", "Email", "email")}
            {field("password", "Mot de passe", "password")}
            {field("confirm", "Confirmer le mot de passe", "password")}
            <button type="submit" disabled={loading} style={{
              width: "100%", background: "var(--gold)", color: "var(--ink)", border: "none",
              padding: "14px", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1, fontFamily: "DM Sans, sans-serif",
            }}>
              {loading ? "Création…" : "Créer mon compte"}
            </button>
          </form>
          <div style={{ marginTop: 24, textAlign: "center", borderTop: "1px solid var(--border)", paddingTop: 24 }}>
            <p style={{ fontSize: 13, color: "var(--muted)" }}>
              Déjà un compte ?{" "}
              <Link href="/login" style={{ color: "var(--gold)", fontWeight: 600, textDecoration: "none" }}>Se connecter</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
