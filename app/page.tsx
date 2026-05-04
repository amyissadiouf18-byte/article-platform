"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import Navbar from "@/components/ui/Navbar";
import ArticleCard from "@/components/ui/ArticleCard";
import ToastContainer from "@/components/ui/Toast";

function HomeContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [authors, setAuthors] = useState<string[]>([]);
  const [authorFilter, setAuthorFilter] = useState("all");

  useEffect(() => {
    fetch("/api/articles")
      .then((r) => r.json())
      .then((data) => {
        const approved = Array.isArray(data) ? data.filter((a: any) => a.status === "approved") : [];
        setArticles(approved);
        const unique = Array.from(new Set(approved.map((a: any) => a.authorName))) as string[];
        setAuthors(unique);
        setLoading(false);
      });
  }, [session]);

  const filtered = useMemo(() => {
    let list = [...articles];
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.content?.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q)
      );
    }
    if (authorFilter !== "all") list = list.filter((a) => a.authorName === authorFilter);
    if (sort === "oldest") list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    else list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }, [articles, query, authorFilter, sort]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <Navbar />
      <ToastContainer />

      {/* Hero */}
      {!query && (
        <section style={{
          background: "var(--ink)", color: "var(--cream)",
          padding: "72px 24px", textAlign: "center", position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 50px, rgba(201,168,76,0.04) 50px, rgba(201,168,76,0.04) 51px), repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(201,168,76,0.04) 50px, rgba(201,168,76,0.04) 51px)",
          }} />
          <div style={{ position: "absolute", top: -60, left: -60, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 70%)" }} />
          <div style={{ position: "absolute", bottom: -40, right: -40, width: 240, height: 240, borderRadius: "50%", background: "radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)" }} />

          <div style={{ position: "relative", maxWidth: 680, margin: "0 auto" }}>
            <div style={{ display: "inline-block", border: "1px solid rgba(201,168,76,0.3)", padding: "6px 20px", marginBottom: 24 }}>
              <span style={{ color: "var(--gold)", fontSize: 11, letterSpacing: 4, textTransform: "uppercase" }}>Plateforme éditoriale</span>
            </div>
            <h1 style={{ fontSize: "clamp(36px, 5.5vw, 68px)", fontWeight: 700, lineHeight: 1.1, marginBottom: 20 }}>
              Le savoir prend toute<br />
              <em style={{ color: "var(--gold)" }}>sa valeur</em> partagé
            </h1>
            <p style={{ color: "rgba(245,240,232,0.55)", fontSize: 17, lineHeight: 1.7, marginBottom: 36 }}>
              Publiez vos articles, faites-les valider, touchez une audience engagée.
            </p>
            {!session ? (
              <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/register" style={{ background: "var(--gold)", color: "var(--ink)", padding: "13px 30px", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
                  Commencer à écrire →
                </Link>
                <Link href="/login" style={{ border: "1px solid rgba(201,168,76,0.35)", color: "var(--gold-light)", padding: "13px 30px", textDecoration: "none", fontWeight: 500, fontSize: 14 }}>
                  Se connecter
                </Link>
              </div>
            ) : (
              <Link href={(session.user as any)?.role === "admin" ? "/dashboard/admin" : "/dashboard/user"} style={{ background: "var(--gold)", color: "var(--ink)", padding: "13px 30px", textDecoration: "none", fontWeight: 700, fontSize: 14, display: "inline-block" }}>
                Mon espace →
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Stats bar */}
      {!query && articles.length > 0 && (
        <div style={{ background: "#f0ebe0", borderBottom: "1px solid var(--border)", padding: "14px 32px", display: "flex", justifyContent: "center", gap: 48 }}>
          {[
            { v: articles.length, l: "Articles publiés" },
            { v: new Set(articles.map((a) => a.authorId)).size, l: "Auteurs" },
          ].map((s) => (
            <div key={s.l} style={{ textAlign: "center" }}>
              <span style={{ fontFamily: "Playfair Display, serif", fontWeight: 700, fontSize: 22 }}>{s.v}</span>
              <span style={{ color: "var(--muted)", fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", marginLeft: 8 }}>{s.l}</span>
            </div>
          ))}
        </div>
      )}

      {/* Main content */}
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 24px" }}>

        {/* Search result header */}
        {query && (
          <div style={{ marginBottom: 32 }}>
            <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 8 }}>Résultats pour</p>
            <h2 style={{ fontSize: 28 }}>&ldquo;{query}&rdquo;</h2>
            <p style={{ color: "var(--muted)", marginTop: 6, fontSize: 14 }}>{filtered.length} article{filtered.length !== 1 ? "s" : ""} trouvé{filtered.length !== 1 ? "s" : ""}</p>
            <Link href="/" style={{ color: "var(--gold)", fontSize: 13, textDecoration: "none", display: "inline-block", marginTop: 8 }}>← Effacer la recherche</Link>
          </div>
        )}

        {/* Filters toolbar */}
        {articles.length > 0 && (
          <div style={{ display: "flex", gap: 12, marginBottom: 36, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {!query && (
                <select value={authorFilter} onChange={(e) => setAuthorFilter(e.target.value)} style={{
                  background: "var(--card)", border: "1px solid var(--border)", color: "var(--ink)",
                  padding: "8px 14px", fontSize: 13, outline: "none", cursor: "pointer",
                }}>
                  <option value="all">Tous les auteurs</option>
                  {authors.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              )}
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} style={{
              background: "var(--card)", border: "1px solid var(--border)", color: "var(--ink)",
              padding: "8px 14px", fontSize: 13, outline: "none", cursor: "pointer",
            }}>
              <option value="newest">Plus récents</option>
              <option value="oldest">Plus anciens</option>
            </select>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: 80 }}>
            <div className="spinner" style={{ margin: "0 auto" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 80 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <p style={{ color: "var(--muted)", fontSize: 18, marginBottom: 20 }}>
              {query ? "Aucun article ne correspond à cette recherche." : "Aucun article publié pour l'instant."}
            </p>
            {session && !query && (
              <Link href="/dashboard/user" style={{ color: "var(--gold)", fontWeight: 700, textDecoration: "none", fontSize: 15 }}>
                Soyez le premier à écrire →
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Featured article */}
            {featured && !query && (
              <div style={{ marginBottom: 40 }}>
                <ArticleCard article={featured} featured />
              </div>
            )}

            {/* Section title */}
            {!query && rest.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 32 }}>
                <h2 style={{ fontSize: 26, whiteSpace: "nowrap" }}>Tous les articles</h2>
                <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
              </div>
            )}

            {/* Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 28 }}>
              {(query ? filtered : rest).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer style={{ background: "var(--ink)", color: "var(--muted)", padding: "32px 32px", textAlign: "center", borderTop: "1px solid rgba(201,168,76,0.1)", marginTop: 40 }}>
        <div style={{ fontFamily: "Playfair Display, serif", color: "var(--gold)", fontWeight: 700, fontSize: 18, marginBottom: 8 }}>
          Article<span style={{ color: "var(--cream)" }}>Hub</span>
        </div>
        <p style={{ fontSize: 12, color: "var(--muted)" }}>Plateforme éditoriale avec validation.</p>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "var(--cream)" }} />}>
      <HomeContent />
    </Suspense>
  );
}
