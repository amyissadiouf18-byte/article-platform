"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import StatusBadge from "@/components/ui/StatusBadge";
import ToastContainer, { toast } from "@/components/ui/Toast";

type Tab = "pending" | "all" | "users" | "stats";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("pending");
  const [articles, setArticles] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState<Record<string, boolean>>({});
  const [searchQ, setSearchQ] = useState("");
  const [sortField, setSortField] = useState("newest");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role !== "admin") router.push("/dashboard/user");
  }, [status, session, router]);

  const fetchAll = async () => {
    const [artRes, usrRes] = await Promise.all([fetch("/api/articles"), fetch("/api/users")]);
    const [arts, usrs] = await Promise.all([artRes.json(), usrRes.json()]);
    setArticles(Array.isArray(arts) ? arts : []);
    setUsers(Array.isArray(usrs) ? usrs : []);
    setLoading(false);
  };

  useEffect(() => { if (status === "authenticated") fetchAll(); }, [status]);

  async function updateStatus(id: string, newStatus: "approved" | "rejected") {
    setActioning((p) => ({ ...p, [id]: true }));
    const res = await fetch(`/api/articles/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      toast(newStatus === "approved" ? "Article approuvé et publié !" : "Article refusé.", newStatus === "approved" ? "success" : "error");
      await fetchAll();
    } else toast("Erreur lors de la mise à jour.", "error");
    setActioning((p) => ({ ...p, [id]: false }));
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer définitivement cet article ?")) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Article supprimé.", "info"); fetchAll(); }
    else toast("Erreur lors de la suppression.", "error");
  }

  const pending = articles.filter((a) => a.status === "pending");
  const approved = articles.filter((a) => a.status === "approved");
  const rejected = articles.filter((a) => a.status === "rejected");

  const displayArticles = useMemo(() => {
    // Si un filtre de statut précis est actif, partir de tous les articles
    // Sinon, l'onglet "pending" affiche uniquement les articles en attente
    let list = (tab === "pending" && statusFilter === "all") ? pending : articles;
    if (statusFilter !== "all") list = list.filter((a) => a.status === statusFilter);
    if (searchQ) {
      const q = searchQ.toLowerCase();
      list = list.filter((a) => a.title.toLowerCase().includes(q) || a.authorName.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q));
    }
    if (sortField === "oldest") list = [...list].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    else list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }, [tab, articles, searchQ, sortField, statusFilter, pending]);

  const topAuthors = useMemo(() => {
    const map: Record<string, { name: string; total: number; approved: number }> = {};
    articles.forEach((a) => {
      if (!map[a.authorId]) map[a.authorId] = { name: a.authorName, total: 0, approved: 0 };
      map[a.authorId].total++;
      if (a.status === "approved") map[a.authorId].approved++;
    });
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [articles]);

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
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <p style={{ color: "var(--gold)", fontSize: 11, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>Administration</p>
            <h1 style={{ fontSize: 30, color: "var(--cream)" }}>Tableau de bord</h1>
          </div>
          {pending.length > 0 && (
            <div style={{ background: "rgba(201,168,76,0.12)", border: "1px solid rgba(201,168,76,0.3)", padding: "10px 20px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>⏳</span>
              <div>
                <div style={{ color: "var(--gold)", fontWeight: 700, fontSize: 15 }}>{pending.length} article{pending.length > 1 ? "s" : ""} en attente</div>
                <div style={{ color: "var(--muted-light)", fontSize: 12 }}>nécessite{pending.length > 1 ? "nt" : ""} votre validation</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>

        {/* Stats grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14, marginBottom: 36 }}>
          {([
            { label: "Total articles", value: articles.length,                               icon: "📝", color: "var(--ink)",      tabTarget: "all",     statusVal: "all"      },
            { label: "En attente",     value: pending.length,                                icon: "⏳", color: "var(--pending)",  tabTarget: "pending", statusVal: "pending",  urgent: pending.length > 0 },
            { label: "Publiés",        value: approved.length,                               icon: "✅", color: "var(--approved)", tabTarget: "all",     statusVal: "approved" },
            { label: "Refusés",        value: rejected.length,                               icon: "❌", color: "var(--rejected)", tabTarget: "all",     statusVal: "rejected" },
            { label: "Utilisateurs",   value: users.filter((u) => u.role === "user").length, icon: "👥", color: "#1565c0",         tabTarget: "users",   statusVal: "all"      },
          ] as any[]).map((s) => (
            <div key={s.label} onClick={() => { setTab(s.tabTarget as Tab); setStatusFilter(s.statusVal); setSearchQ(""); }} style={{
              background: (s as any).urgent ? "var(--ink)" : "var(--card)",
              border: (s as any).urgent ? "1px solid rgba(201,168,76,0.3)" : "1px solid var(--border-light)",
              padding: "18px 20px", cursor: "pointer",
              transition: "all 0.2s",
            }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <div style={{ fontSize: 30, fontWeight: 700, fontFamily: "Playfair Display, serif", color: (s as any).urgent ? "var(--gold)" : s.color }}>{s.value}</div>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
              </div>
              <div style={{ fontSize: 11, color: (s as any).urgent ? "var(--gold-light)" : "var(--muted)", textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "2px solid var(--border)", marginBottom: 28, overflowX: "auto" }}>
          {([
            { key: "pending", label: `⏳ En attente (${pending.length})` },
            { key: "all",     label: `📋 Tous les articles (${articles.length})` },
            { key: "users",   label: `👥 Utilisateurs (${users.length})` },
            { key: "stats",   label: "📊 Statistiques" },
          ] as { key: Tab; label: string }[]).map((t) => (
            <button key={t.key} onClick={() => { setTab(t.key); setStatusFilter("all"); setSearchQ(""); }} style={{
              background: "transparent", border: "none", padding: "11px 24px", cursor: "pointer",
              fontSize: 13, fontWeight: tab === t.key ? 600 : 400,
              color: tab === t.key ? "var(--ink)" : "var(--muted)",
              borderBottom: tab === t.key ? "2px solid var(--gold)" : "2px solid transparent",
              marginBottom: -2, whiteSpace: "nowrap", transition: "color 0.2s",
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Articles tabs (pending + all) */}
        {(tab === "pending" || tab === "all") && (
          <div>
            {/* Search & sort */}
            <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
              <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="🔍 Filtrer les articles…"
                style={{ flex: 1, minWidth: 240, padding: "9px 14px", border: "1px solid var(--border)", background: "var(--card)", fontSize: 13, outline: "none" }}
              />
              <select value={sortField} onChange={(e) => setSortField(e.target.value)} style={{
                background: "var(--card)", border: "1px solid var(--border)", color: "var(--ink)",
                padding: "9px 14px", fontSize: 13, outline: "none",
              }}>
                <option value="newest">Plus récents</option>
                <option value="oldest">Plus anciens</option>
              </select>
            </div>
            {/* Status filter buttons */}
            <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
              {([
                { val: "all",      label: "Tous",        count: articles.length  },
                { val: "pending",  label: "⏳ En attente", count: pending.length  },
                { val: "approved", label: "✅ Publiés",    count: approved.length },
                { val: "rejected", label: "❌ Refusés",    count: rejected.length },
              ] as any[]).map((f) => (
                <button key={f.val} onClick={() => setStatusFilter(f.val)} style={{
                  background: statusFilter === f.val ? "var(--ink)" : "var(--card)",
                  color: statusFilter === f.val ? "var(--gold)" : "var(--muted)",
                  border: "1px solid var(--border)", padding: "7px 14px",
                  cursor: "pointer", fontSize: 12, fontWeight: statusFilter === f.val ? 600 : 400,
                  transition: "all 0.15s", display: "flex", alignItems: "center", gap: 6,
                }}>
                  {f.label}
                  <span style={{ background: statusFilter === f.val ? "rgba(201,168,76,0.2)" : "var(--border)", padding: "1px 6px", fontSize: 11, fontWeight: 700 }}>{f.count}</span>
                </button>
              ))}
              {(statusFilter !== "all" || searchQ) && (
                <button onClick={() => { setStatusFilter("all"); setSearchQ(""); }} style={{ background: "transparent", border: "1px dashed var(--border)", color: "var(--muted)", padding: "7px 12px", cursor: "pointer", fontSize: 12 }}>
                  ✕ Réinitialiser
                </button>
              )}
            </div>

            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: 60 }}><div className="spinner" /></div>
            ) : displayArticles.length === 0 ? (
              <div style={{ textAlign: "center", padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>{tab === "pending" && statusFilter === "all" ? "🎉" : "📭"}</div>
                <p style={{ color: "var(--muted)", fontSize: 16, marginBottom: 20 }}>
                  {tab === "pending" && statusFilter === "all" ? "Aucun article en attente. Tout est à jour !" : "Aucun article ne correspond au filtre."}
                </p>
                {statusFilter !== "all" && (
                  <button onClick={() => { setStatusFilter("all"); setSearchQ(""); }} style={{ background: "var(--gold)", color: "var(--ink)", border: "none", padding: "10px 24px", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {displayArticles.map((article) => (
                  <div key={article.id} style={{
                    background: "var(--card)", border: "1px solid var(--border-light)",
                    borderLeft: `3px solid ${article.status === "pending" ? "var(--pending)" : article.status === "approved" ? "var(--approved)" : "var(--rejected)"}`,
                    overflow: "hidden", transition: "box-shadow 0.2s",
                  }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-sm)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
                  >
                    <div style={{ padding: "20px 24px", display: "flex", gap: 16, alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
                          <h3 style={{ fontSize: 17, fontFamily: "Playfair Display, serif" }}>{article.title}</h3>
                          <StatusBadge status={article.status} />
                        </div>
                        <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6, marginBottom: 10 }}>{article.excerpt}</p>
                        <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--muted-light)", flexWrap: "wrap" }}>
                          <span>✍️ <strong style={{ color: "var(--ink)" }}>{article.authorName}</strong></span>
                          <span>📅 {new Date(article.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>
                          <span>📖 ~{Math.max(1, Math.round((article.content || "").split(" ").length / 200))} min</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {actioning[article.id] ? (
                          <div className="spinner" />
                        ) : (
                          <>
                            {article.status !== "approved" && (
                              <button onClick={() => updateStatus(article.id, "approved")} style={{
                                background: "var(--approved-bg)", color: "var(--approved)", border: "1px solid #a5d6a7",
                                padding: "8px 16px", cursor: "pointer", fontSize: 12, fontWeight: 700, transition: "all 0.15s",
                              }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#c8e6c9"; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--approved-bg)"; }}
                              >
                                ✓ Approuver
                              </button>
                            )}
                            {article.status !== "rejected" && (
                              <button onClick={() => updateStatus(article.id, "rejected")} style={{
                                background: "var(--rejected-bg)", color: "var(--rejected)", border: "1px solid #ef9a9a",
                                padding: "8px 16px", cursor: "pointer", fontSize: 12, fontWeight: 700, transition: "all 0.15s",
                              }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#ffcdd2"; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--rejected-bg)"; }}
                              >
                                ✗ Refuser
                              </button>
                            )}
                            <button onClick={() => setExpandedId(expandedId === article.id ? null : article.id)} style={{
                              background: expandedId === article.id ? "var(--gold-dim)" : "transparent",
                              border: "1px solid var(--border)", color: "var(--muted)",
                              padding: "8px 14px", cursor: "pointer", fontSize: 12, transition: "all 0.15s",
                            }}>
                              {expandedId === article.id ? "▲ Réduire" : "▼ Lire"}
                            </button>
                            <button onClick={() => handleDelete(article.id)} style={{
                              background: "transparent", border: "1px solid var(--border)", color: "var(--muted)",
                              padding: "8px 10px", cursor: "pointer", fontSize: 12, transition: "all 0.15s",
                            }}
                              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--rejected)"; (e.currentTarget as HTMLElement).style.color = "var(--rejected)"; }}
                              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.color = "var(--muted)"; }}
                            >
                              🗑️
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {expandedId === article.id && (
                      <div style={{
                        padding: "20px 24px", borderTop: "1px solid var(--border)",
                        background: "#fefcf7", fontSize: 14, lineHeight: 1.85,
                        color: "var(--ink)", whiteSpace: "pre-wrap",
                        maxHeight: 400, overflowY: "auto",
                      }}>
                        {article.content}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users tab */}
        {tab === "users" && (
          <div>
            <div style={{ background: "var(--card)", border: "1px solid var(--border)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid var(--border)", background: "#f5f0e8" }}>
                    {["Auteur", "Email", "Rôle", "Inscrit le", "Articles publiés", "En attente"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "13px 18px", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "var(--muted)", fontWeight: 700 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, i) => {
                    const ua = articles.filter((a) => a.authorId === user.id);
                    return (
                      <tr key={user.id} style={{ borderBottom: "1px solid var(--border-light)", background: i % 2 === 0 ? "var(--card)" : "var(--cream)" }}>
                        <td style={{ padding: "14px 18px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 32, height: 32, background: user.role === "admin" ? "var(--gold)" : "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: user.role === "admin" ? "var(--ink)" : "var(--gold)", flexShrink: 0 }}>
                              {user.name[0].toUpperCase()}
                            </div>
                            <span style={{ fontWeight: 500, fontSize: 14 }}>{user.name}</span>
                          </div>
                        </td>
                        <td style={{ padding: "14px 18px", color: "var(--muted)", fontSize: 13 }}>{user.email}</td>
                        <td style={{ padding: "14px 18px" }}>
                          <span style={{
                            background: user.role === "admin" ? "var(--ink)" : "#e8f0fe",
                            color: user.role === "admin" ? "var(--gold)" : "#1565c0",
                            padding: "3px 10px", fontSize: 10, fontWeight: 700, letterSpacing: 1,
                          }}>
                            {user.role === "admin" ? "ADMIN" : "AUTEUR"}
                          </span>
                        </td>
                        <td style={{ padding: "14px 18px", color: "var(--muted)", fontSize: 13 }}>
                          {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <span style={{ color: "var(--approved)", fontWeight: 700, fontSize: 16, fontFamily: "Playfair Display, serif" }}>
                            {ua.filter((a) => a.status === "approved").length}
                          </span>
                        </td>
                        <td style={{ padding: "14px 18px" }}>
                          <span style={{ color: ua.filter((a) => a.status === "pending").length > 0 ? "var(--pending)" : "var(--muted)", fontWeight: ua.filter((a) => a.status === "pending").length > 0 ? 700 : 400, fontSize: 14 }}>
                            {ua.filter((a) => a.status === "pending").length}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Stats tab */}
        {tab === "stats" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {/* Publication rate */}
            <div style={{ background: "var(--card)", border: "1px solid var(--border)", padding: 28 }}>
              <h3 style={{ fontSize: 18, marginBottom: 20 }}>Taux de publication</h3>
              {[
                { label: "Approuvés", value: approved.length, color: "var(--approved)" },
                { label: "En attente", value: pending.length, color: "var(--pending)" },
                { label: "Refusés", value: rejected.length, color: "var(--rejected)" },
              ].map((s) => {
                const pct = articles.length > 0 ? Math.round((s.value / articles.length) * 100) : 0;
                return (
                  <div key={s.label} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                      <span style={{ color: "var(--ink)", fontWeight: 500 }}>{s.label}</span>
                      <span style={{ color: s.color, fontWeight: 700 }}>{s.value} ({pct}%)</span>
                    </div>
                    <div style={{ background: "var(--border)", height: 6 }}>
                      <div style={{ background: s.color, height: "100%", width: `${pct}%`, transition: "width 0.5s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Top authors */}
            <div style={{ background: "var(--card)", border: "1px solid var(--border)", padding: 28 }}>
              <h3 style={{ fontSize: 18, marginBottom: 20 }}>Top auteurs</h3>
              {topAuthors.length === 0 ? (
                <p style={{ color: "var(--muted)" }}>Aucun article publié.</p>
              ) : topAuthors.map((author, i) => (
                <div key={author.name} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: i < topAuthors.length - 1 ? "1px solid var(--border-light)" : "none" }}>
                  <div style={{ width: 28, height: 28, background: i === 0 ? "var(--gold)" : "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11, color: i === 0 ? "var(--ink)" : "var(--gold)", flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{author.name}</div>
                    <div style={{ color: "var(--muted)", fontSize: 12 }}>{author.total} article{author.total > 1 ? "s" : ""} · {author.approved} publié{author.approved > 1 ? "s" : ""}</div>
                  </div>
                  <div style={{ fontSize: 22, fontFamily: "Playfair Display, serif", fontWeight: 700, color: "var(--gold)" }}>{author.total}</div>
                </div>
              ))}
            </div>

            {/* Recent activity */}
            <div style={{ background: "var(--card)", border: "1px solid var(--border)", padding: 28, gridColumn: "1 / -1" }}>
              <h3 style={{ fontSize: 18, marginBottom: 20 }}>Activité récente</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {articles.slice(0, 8).map((a) => (
                  <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 14px", background: "var(--cream)", border: "1px solid var(--border-light)" }}>
                    <span style={{ fontSize: 16 }}>{a.status === "approved" ? "✅" : a.status === "pending" ? "⏳" : "❌"}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{a.title}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>par {a.authorName}</div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted-light)", textAlign: "right" }}>
                      {new Date(a.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
