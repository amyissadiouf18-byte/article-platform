import Link from "next/link";

const STATUS_MAP: Record<string, { bg: string; color: string; label: string; dot: string }> = {
  approved: { bg: "var(--approved-bg)", color: "var(--approved)", label: "Publié", dot: "#4caf50" },
  pending:  { bg: "var(--pending-bg)",  color: "var(--pending)",  label: "En attente", dot: "#ff9800" },
  rejected: { bg: "var(--rejected-bg)", color: "var(--rejected)", label: "Refusé", dot: "#f44336" },
};

function readTime(content: string) {
  const words = content?.split(" ").length || 0;
  return Math.max(1, Math.round(words / 200));
}

export default function ArticleCard({
  article,
  showStatus = false,
  featured = false,
}: {
  article: any;
  showStatus?: boolean;
  featured?: boolean;
}) {
  const status = STATUS_MAP[article.status] || STATUS_MAP.pending;
  const date = new Date(article.createdAt).toLocaleDateString("fr-FR", {
    day: "numeric", month: "short", year: "numeric",
  });
  const mins = readTime(article.content || article.excerpt || "");

  if (featured) {
    return (
      <Link href={`/articles/${article.id}`} style={{ textDecoration: "none", display: "block" }}>
        <div style={{
          background: "var(--ink)", color: "var(--cream)",
          padding: "40px", position: "relative", overflow: "hidden",
          cursor: "pointer", transition: "transform 0.25s, box-shadow 0.25s",
        }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-lg)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
        >
          <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120, background: "var(--gold)", opacity: 0.06, borderRadius: "0 0 0 100%" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            <span style={{ background: "var(--gold)", color: "var(--ink)", padding: "3px 10px", fontSize: 10, fontWeight: 700, letterSpacing: 2 }}>À LA UNE</span>
            {showStatus && (
              <span style={{ background: status.bg, color: status.color, padding: "3px 10px", fontSize: 10, fontWeight: 700 }}>{status.label}</span>
            )}
          </div>
          <h2 style={{ fontFamily: "Playfair Display, serif", fontSize: 28, fontWeight: 700, lineHeight: 1.25, marginBottom: 16, color: "var(--cream)" }}>
            {article.title}
          </h2>
          <p style={{ color: "rgba(245,240,232,0.6)", fontSize: 15, lineHeight: 1.7, marginBottom: 24 }}>
            {article.excerpt}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 12, color: "rgba(245,240,232,0.4)" }}>
            <span style={{ color: "var(--gold-light)", fontWeight: 600 }}>{article.authorName}</span>
            <span>·</span><span>{date}</span>
            <span>·</span><span>{mins} min de lecture</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div style={{
      background: "var(--card)", border: "1px solid var(--border-light)",
      display: "flex", flexDirection: "column",
      transition: "transform 0.2s, box-shadow 0.2s",
      cursor: "pointer",
    }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)"; (e.currentTarget as HTMLElement).style.borderColor = "var(--gold)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; (e.currentTarget as HTMLElement).style.borderColor = "var(--border-light)"; }}
    >
      <div style={{ padding: "24px 24px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontSize: 11, color: "var(--muted)", letterSpacing: 1.5, textTransform: "uppercase" }}>{date}</span>
          {showStatus && (
            <span style={{ background: status.bg, color: status.color, padding: "3px 10px", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: status.dot, display: "inline-block" }} />
              {status.label}
            </span>
          )}
        </div>
        <h3 style={{ fontFamily: "Playfair Display, serif", fontSize: 19, fontWeight: 600, lineHeight: 1.35, marginBottom: 10, color: "var(--ink)" }}>
          {article.title}
        </h3>
        <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.75, marginBottom: 20 }}>
          {article.excerpt.length > 120 ? article.excerpt.slice(0, 120) + "…" : article.excerpt}
        </p>
      </div>
      <div style={{
        marginTop: "auto", padding: "14px 24px",
        borderTop: "1px solid var(--border-light)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 24, height: 24, background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "var(--ink)" }}>
            {article.authorName?.[0]?.toUpperCase()}
          </div>
          <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>{article.authorName}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, color: "var(--muted-light)" }}>{mins} min</span>
          <Link href={`/articles/${article.id}`} style={{
            color: "var(--gold)", textDecoration: "none", fontSize: 13, fontWeight: 700, letterSpacing: 0.3,
          }}>
            Lire →
          </Link>
        </div>
      </div>
    </div>
  );
}
