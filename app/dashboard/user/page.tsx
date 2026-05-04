"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import StatusBadge from "@/components/ui/StatusBadge";
import ToastContainer, { toast } from "@/components/ui/Toast";

type Tab = "articles" | "new" | "edit";

export default function UserDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("articles");
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [form, setForm] = useState({ title: "", excerpt: "", content: "" });
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role === "admin") router.push("/dashboard/admin");
  }, [status, session, router]);

  const fetchArticles = () => {
    fetch("/api/articles?filter=mine")
      .then((r) => r.json())
      .then((d) => { setArticles(Array.isArray(d) ? d : []); setLoading(false); });
  };

  useEffect(() => { if (status === "authenticated") fetchArticles(); }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      toast("Tous les champs sont requis.", "error"); return;
    }
    setSaving(true);
    const url = editTarget ? `/api/articles/${editTarget.id}` : "/api/articles";
    const method = editTarget ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) {
      toast(editTarget ? "Article mis à jour et resoumis pour validation." : "Article soumis pour validation !", "success");
      setForm({ title: "", excerpt: "", content: "" });
      setEditTarget(null);
      setTab("articles");
      fetchArticles();
    } else {
      const d = await res.json();
      toast(d.error || "Une erreur est survenue.", "error");
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer définitivement cet article ?")) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Article supprimé.", "info"); fetchArticles(); }
    else toast("Erreur lors de la suppression.", "error");
  }

  function startEdit(article: any) {
    setEditTarget(article);
    setForm({ title: article.title, excerpt: article.excerpt, content: article.content });
    setPreview(false);
    setTab("edit");
  }

  const filteredArticles = articles
    .filter((a) => statusFilter === "all" || a.status === statusFilter)
    .filter((a) => !searchQ || a.title.toLowerCase().includes(searchQ.toLowerCase()) || a.excerpt.toLowerCase().includes(searchQ.toLowerCase()));

  const stats = {
    total: articles.length,
    approved: articles.filter((a) => a.status === "approved").length,
    pending: articles.filter((a) => a.status === "pending").length,
    rejected: articles.filter((a) => a.status === "rejected").length,
  };

  if (status === "loading") return (
    <div style={{ minHeight: "100vh", background: "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <Navbar />
      <ToastContainer />

      {/* Top banner */}
      <div style={{ background: "var(--ink)", borderBottom: "3px solid var(--gold)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <p style={{ color: "var(--gold)", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>Espace auteur</p>
            <h1 style={{ fontSize: 30, color: "var(--cream)" }}>Bonjour, {session?.user?.name?.split(" ")[0]} 👋</h1>
          </div>
          <button onClick={() => { setTab("new"); setEditTarget(null); setForm({ title: "", excerpt: "", content: "" }); }} style={{
            background: "var(--gold)", color: "var(--ink)", border: "none",
            padding: "12px 28px", fontWeight: 700, fontSize: 14, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            ✏️ Nouvel article
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 36 }}>
          {[
            { label: "Total",      value: stats.total,    color: "var(--ink)",      icon: "📝", filterVal: "all"      },
            { label: "Publiés",    value: stats.approved, color: "var(--approved)", icon: "✅", filterVal: "approved" },
            { label: "En attente", value: stats.pending,  color: "var(--pending)",  icon: "⏳", filterVal: "pending"  },
            { label: "Refusés",    value: stats.rejected, color: "var(--rejected)", icon: "❌", filterVal: "rejected" },
          ].map((s) => (
            <div key={s.filterVal} onClick={() => { setTab("articles"); setStatusFilter(s.filterVal); setSearchQ(""); }} style={{
              background: "var(--card)", border: "1px solid var(--border-light)",
              padding: "20px 22px", cursor: "pointer", transition: "all 0.2s",
            }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = s.color; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border-light)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontSize: 36, fontWeight: 700, fontFamily: "Playfair Display, serif", color: s.color }}>{s.value}</div>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 1, marginTop: 6 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "2px solid var(--border)", marginBottom: 28 }}>
          {(["articles", "new"] as Tab[]).map((t) => (
            <button key={t} onClick={() => { setTab(t); setEditTarget(null); setForm({ title: "", excerpt: "", content: "" }); setPreview(false); setStatusFilter("all"); setSearchQ(""); }} style={{
              background: "transparent", border: "none", padding: "11px 26px", cursor: "pointer",
              fontSize: 14, fontWeight: tab === t ? 600 : 400,
              color: tab === t ? "var(--ink)" : "var(--muted)",
              borderBottom: tab === t ? "2px solid var(--gold)" : "2px solid transparent",
              marginBottom: -2, transition: "color 0.2s",
            }}>
              {t === "articles" ? `📋 Mes articles (${articles.length})` : "✏️ Nouvel article"}
            </button>
          ))}
          {tab === "edit" && (
            <button style={{
              background: "transparent", border: "none", padding: "11px 26px", cursor: "pointer",
              fontSize: 14, fontWeight: 600, color: "var(--ink)",
              borderBottom: "2px solid var(--gold)", marginBottom: -2,
            }}>
              ✏️ Modifier : {editTarget?.title?.slice(0, 30)}{(editTarget?.title?.length || 0) > 30 ? "…" : ""}
            </button>
          )}
        </div>

        {/* New / Edit Form */}
        {(tab === "new" || tab === "edit") && (
          <div style={{ display: "grid", gridTemplateColumns: preview ? "1fr 1fr" : "1fr", gap: 32 }}>
            <div style={{ maxWidth: preview ? "100%" : 760 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <h2 style={{ fontSize: 22 }}>{tab === "edit" ? "Modifier l'article" : "Nouvel article"}</h2>
                <button onClick={() => setPreview(!preview)} style={{
                  background: preview ? "var(--gold)" : "transparent",
                  border: "1px solid var(--border)", color: preview ? "var(--ink)" : "var(--muted)",
                  padding: "7px 16px", cursor: "pointer", fontSize: 13, fontWeight: 500,
                }}>
                  {preview ? "✓ Aperçu actif" : "👁 Aperçu"}
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                {[
                  { key: "title", label: "Titre de l'article", type: "input", placeholder: "Un titre accrocheur…" },
                  { key: "excerpt", label: "Extrait (résumé visible en carte)", type: "input", placeholder: "Résumez l'essentiel en 1-2 phrases…" },
                  { key: "content", label: "Contenu complet", type: "textarea", placeholder: "Rédigez votre article ici…" },
                ].map(({ key, label, type, placeholder }) => (
                  <div key={key} style={{ marginBottom: 22 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "var(--muted)" }}>{label}</label>
                      {key === "content" && (
                        <span style={{ fontSize: 11, color: "var(--muted-light)" }}>
                          {form.content.split(" ").filter(Boolean).length} mots · ~{Math.max(1, Math.round(form.content.split(" ").filter(Boolean).length / 200))} min
                        </span>
                      )}
                    </div>
                    {type === "input" ? (
                      <input value={(form as any)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        placeholder={placeholder}
                        style={{ width: "100%", padding: "12px 16px", border: "1px solid var(--border)", background: "white", fontSize: 15, outline: "none", transition: "border-color 0.2s" }}
                        onFocus={(e) => (e.target.style.borderColor = "var(--gold)")}
                        onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                      />
                    ) : (
                      <textarea value={(form as any)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        placeholder={placeholder} rows={16}
                        style={{ width: "100%", padding: "12px 16px", border: "1px solid var(--border)", background: "white", fontSize: 15, outline: "none", resize: "vertical", lineHeight: 1.7, transition: "border-color 0.2s" }}
                        onFocus={(e) => (e.target.style.borderColor = "var(--gold)")}
                        onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                      />
                    )}
                  </div>
                ))}
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <button type="submit" disabled={saving} style={{
                    background: "var(--gold)", color: "var(--ink)", border: "none",
                    padding: "13px 32px", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.7 : 1, display: "flex", alignItems: "center", gap: 8,
                  }}>
                    {saving ? <><span className="spinner" style={{ borderTopColor: "var(--ink)", borderColor: "rgba(0,0,0,0.2)" }} /> Envoi…</> : tab === "edit" ? "💾 Mettre à jour" : "🚀 Soumettre pour validation"}
                  </button>
                  {tab === "edit" && (
                    <button type="button" onClick={() => { setTab("articles"); setEditTarget(null); setForm({ title: "", excerpt: "", content: "" }); }} style={{
                      background: "transparent", border: "1px solid var(--border)", color: "var(--muted)",
                      padding: "13px 22px", cursor: "pointer", fontSize: 14,
                    }}>
                      Annuler
                    </button>
                  )}
                </div>
                {tab === "edit" && (
                  <p style={{ marginTop: 12, fontSize: 12, color: "var(--pending)" }}>
                    ⚠ La modification remet l'article en attente de validation.
                  </p>
                )}
              </form>
            </div>

            {/* Preview */}
            {preview && (
              <div style={{ background: "var(--card)", border: "1px solid var(--border)", padding: "32px", borderLeft: "3px solid var(--gold)" }}>
                <p style={{ fontSize: 11, color: "var(--gold)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>Aperçu</p>
                {form.title ? <h2 style={{ fontSize: 28, marginBottom: 16 }}>{form.title}</h2> : <div style={{ height: 36, background: "var(--border)", marginBottom: 16 }} />}
                {form.excerpt && <p style={{ color: "var(--muted)", fontSize: 15, fontStyle: "italic", marginBottom: 24, lineHeight: 1.7 }}>{form.excerpt}</p>}
                {form.content ? (
                  <div className="prose" style={{ whiteSpace: "pre-wrap", fontSize: 15, lineHeight: 1.8 }}>{form.content}</div>
                ) : (
                  <div style={{ color: "var(--muted-light)", fontSize: 14 }}>Le contenu apparaîtra ici…</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Articles list */}
        {tab === "articles" && (
          <div>
            {/* Filters */}
            {articles.length > 0 && (
              <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
                <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="🔍 Filtrer mes articles…"
                  style={{ flex: 1, minWidth: 220, padding: "9px 14px", border: "1px solid var(--border)", background: "var(--card)", fontSize: 13, outline: "none" }}
                />
                {["all", "approved", "pending", "rejected"].map((s) => (
                  <button key={s} onClick={() => setStatusFilter(s)} style={{
                    background: statusFilter === s ? "var(--ink)" : "var(--card)",
                    color: statusFilter === s ? "var(--gold)" : "var(--muted)",
                    border: "1px solid var(--border)", padding: "8px 16px",
                    cursor: "pointer", fontSize: 12, fontWeight: statusFilter === s ? 600 : 400,
                    transition: "all 0.15s",
                  }}>
                    {s === "all" ? "Tous" : s === "approved" ? "✅ Publiés" : s === "pending" ? "⏳ En attente" : "❌ Refusés"}
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: 60 }}><div className="spinner" /></div>
            ) : filteredArticles.length === 0 ? (
              <div style={{ textAlign: "center", padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                {articles.length === 0 ? (
                  <>
                    <p style={{ color: "var(--muted)", marginBottom: 20 }}>Vous n&apos;avez pas encore d&apos;articles.</p>
                    <button onClick={() => setTab("new")} style={{ background: "var(--gold)", color: "var(--ink)", border: "none", padding: "12px 28px", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
                      Écrire mon premier article
                    </button>
                  </>
                ) : (
                  <>
                    <p style={{ color: "var(--muted)", marginBottom: 20 }}>Aucun article ne correspond au filtre sélectionné.</p>
                    <button onClick={() => { setStatusFilter("all"); setSearchQ(""); }} style={{ background: "var(--gold)", color: "var(--ink)", border: "none", padding: "10px 24px", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>
                      Réinitialiser les filtres
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {filteredArticles.map((article) => (
                  <div key={article.id} style={{
                    background: "var(--card)", border: "1px solid var(--border-light)",
                    padding: "20px 24px", display: "flex", gap: 16, alignItems: "flex-start",
                    borderLeft: article.status === "pending" ? "3px solid var(--pending)" : article.status === "approved" ? "3px solid var(--approved)" : "3px solid var(--rejected)",
                    transition: "box-shadow 0.2s",
                  }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-sm)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 7, flexWrap: "wrap" }}>
                        <h3 style={{ fontSize: 17, fontFamily: "Playfair Display, serif" }}>{article.title}</h3>
                        <StatusBadge status={article.status} />
                      </div>
                      <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6, marginBottom: 8 }}>{article.excerpt}</p>
                      <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--muted-light)" }}>
                        <span>📅 {new Date(article.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>
                        <span>📖 {Math.max(1, Math.round((article.content || "").split(" ").length / 200))} min de lecture</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexShrink: 0, alignItems: "center" }}>
                      <button onClick={() => startEdit(article)} style={{
                        background: "transparent", border: "1px solid var(--border)", color: "var(--muted)",
                        padding: "7px 14px", cursor: "pointer", fontSize: 12, fontWeight: 500, transition: "all 0.15s",
                      }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--gold)"; (e.currentTarget as HTMLElement).style.color = "var(--ink)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.color = "var(--muted)"; }}
                      >
                        ✏️ Modifier
                      </button>
                      <button onClick={() => handleDelete(article.id)} style={{
                        background: "transparent", border: "1px solid #fce4ec", color: "var(--rejected)",
                        padding: "7px 12px", cursor: "pointer", fontSize: 12, transition: "all 0.15s",
                      }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--rejected-bg)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
