"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/ui/Navbar";
import StatusBadge from "@/components/ui/StatusBadge";

export default function ArticlePage() {
  const { id } = useParams();
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/articles/${id}`)
      .then((r) => { if (!r.ok) throw new Error("Non autorisé ou introuvable"); return r.json(); })
      .then((d) => { setArticle(d); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [id]);

  const readMins = article ? Math.max(1, Math.round((article.content || "").split(" ").length / 200)) : 0;

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <Navbar />
      <div style={{ display: "flex", justifyContent: "center", padding: 80 }}><div className="spinner" /></div>
    </div>
  );

  if (error || !article) return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <Navbar />
      <div style={{ textAlign: "center", padding: 80 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🔒</div>
        <h2 style={{ marginBottom: 12 }}>Article non disponible</h2>
        <p style={{ color: "var(--muted)", marginBottom: 28 }}>Cet article est introuvable ou vous n&apos;avez pas accès.</p>
        <Link href="/" style={{ background: "var(--gold)", color: "var(--ink)", padding: "12px 28px", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
          ← Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <Navbar />
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "48px 24px 80px" }}>

        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 36, fontSize: 13, color: "var(--muted)" }}>
          <Link href="/" style={{ color: "var(--muted)", textDecoration: "none" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--gold)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--muted)")}
          >
            Accueil
          </Link>
          <span>›</span>
          <span style={{ color: "var(--ink)" }}>Article</span>
        </div>

        {/* Non-approved banner */}
        {article.status !== "approved" && (
          <div style={{ background: article.status === "pending" ? "var(--pending-bg)" : "var(--rejected-bg)", border: `1px solid ${article.status === "pending" ? "#ffcc80" : "#ef9a9a"}`, padding: "12px 18px", marginBottom: 32, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16 }}>{article.status === "pending" ? "⏳" : "❌"}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, color: article.status === "pending" ? "var(--pending)" : "var(--rejected)" }}>
                {article.status === "pending" ? "En attente de validation" : "Article refusé"}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                {article.status === "pending" ? "Cet article est visible uniquement par vous et l'administrateur." : "Cet article a été refusé. Vous pouvez le modifier et le resoumettre."}
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
            <span style={{ background: "var(--ink)", color: "var(--gold)", padding: "4px 12px", fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
              Article
            </span>
            {article.status !== "approved" && <StatusBadge status={article.status} />}
          </div>

          <h1 style={{ fontSize: "clamp(26px, 4.5vw, 44px)", lineHeight: 1.2, marginBottom: 20 }}>
            {article.title}
          </h1>

          {/* Author + meta */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 24, borderBottom: "1px solid var(--border)" }}>
            <div style={{ width: 42, height: 42, background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "var(--ink)", fontSize: 16, flexShrink: 0 }}>
              {article.authorName?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{article.authorName}</div>
              <div style={{ color: "var(--muted)", fontSize: 13, display: "flex", gap: 12, marginTop: 2 }}>
                <span>{new Date(article.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>
                <span>·</span>
                <span>{readMins} min de lecture</span>
              </div>
            </div>
          </div>
        </div>

        {/* Excerpt */}
        <p style={{ fontSize: 19, color: "var(--muted)", lineHeight: 1.7, fontStyle: "italic", marginBottom: 36, paddingBottom: 28, borderBottom: "1px dashed var(--border)" }}>
          {article.excerpt}
        </p>

        {/* Content */}
        <div className="prose" style={{ whiteSpace: "pre-wrap" }}>
          {article.content}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 56, paddingTop: 28, borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <Link href="/" style={{ color: "var(--muted)", textDecoration: "none", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--gold)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--muted)")}
          >
            ← Retour aux articles
          </Link>
          <div style={{ display: "flex", gap: 12, fontSize: 13, color: "var(--muted)" }}>
            <span>✍️ {article.authorName}</span>
            <span>·</span>
            <span>📖 {readMins} min</span>
          </div>
        </div>
      </div>
    </div>
  );
}
