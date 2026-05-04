"use client";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user?.role === "admin") {
      fetch("/api/articles")
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setPendingCount(data.filter((a: any) => a.status === "pending").length);
        }).catch(() => {});
    }
  }, [user, pathname]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) { router.push(`/?q=${encodeURIComponent(search.trim())}`); setSearch(""); }
  }

  const isAdmin = user?.role === "admin";
  const dashPath = isAdmin ? "/dashboard/admin" : "/dashboard/user";

  return (
    <nav style={{
      background: "var(--ink)", borderBottom: "1px solid rgba(201,168,76,0.15)",
      padding: "0 32px", display: "flex", alignItems: "center",
      justifyContent: "space-between", height: 64,
      position: "sticky", top: 0, zIndex: 200,
    }}>
      <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Playfair Display, serif", fontWeight: 700, fontSize: 16, color: "var(--ink)" }}>A</div>
        <span style={{ color: "var(--cream)", fontFamily: "Playfair Display, serif", fontWeight: 600, fontSize: 20, letterSpacing: -0.5 }}>
          Article<span style={{ color: "var(--gold)" }}>Hub</span>
        </span>
      </Link>

      <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 360, margin: "0 32px" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)", fontSize: 13 }}>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un article…"
            style={{ width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(201,168,76,0.15)", color: "var(--cream)", padding: "9px 16px 9px 36px", fontSize: 13, outline: "none" }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,76,0.5)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(201,168,76,0.15)")}
          />
        </div>
      </form>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {session ? (
          <>
            <Link href={dashPath} style={{
              color: pathname.startsWith("/dashboard") ? "var(--gold)" : "var(--muted-light)",
              textDecoration: "none", fontSize: 13, fontWeight: 500,
              padding: "6px 14px", display: "flex", alignItems: "center", gap: 6,
            }}>
              {isAdmin ? "⚙️" : "✏️"} Dashboard
              {isAdmin && pendingCount > 0 && (
                <span style={{ background: "var(--gold)", color: "var(--ink)", borderRadius: "50%", width: 18, height: 18, fontSize: 10, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  {pendingCount}
                </span>
              )}
            </Link>

            <div ref={menuRef} style={{ position: "relative" }}>
              <button onClick={() => setMenuOpen(!menuOpen)} style={{
                background: menuOpen ? "rgba(201,168,76,0.12)" : "transparent",
                border: "1px solid rgba(201,168,76,0.2)",
                display: "flex", alignItems: "center", gap: 8,
                padding: "6px 12px", cursor: "pointer",
              }}>
                <div style={{ width: 28, height: 28, background: "var(--gold)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: "var(--ink)" }}>
                  {(user?.name || user?.email || "?")[0].toUpperCase()}
                </div>
                <span style={{ color: "var(--cream)", fontSize: 13, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user?.name || user?.email}
                </span>
                <span style={{ color: "var(--muted)", fontSize: 9 }}>▼</span>
              </button>

              {menuOpen && (
                <div style={{
                  position: "absolute", right: 0, top: "calc(100% + 8px)",
                  background: "#1f1710", border: "1px solid rgba(201,168,76,0.2)",
                  minWidth: 210, boxShadow: "var(--shadow-lg)", zIndex: 300,
                }}>
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(201,168,76,0.1)" }}>
                    <div style={{ color: "var(--cream)", fontSize: 14, fontWeight: 600 }}>{user?.name}</div>
                    <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 2 }}>{user?.email}</div>
                    <div style={{ marginTop: 8 }}>
                      <span style={{ background: isAdmin ? "var(--gold)" : "rgba(255,255,255,0.08)", color: isAdmin ? "var(--ink)" : "var(--muted-light)", padding: "2px 10px", fontSize: 10, fontWeight: 700, letterSpacing: 1.5 }}>
                        {isAdmin ? "ADMIN" : "AUTEUR"}
                      </span>
                    </div>
                  </div>
                  <div style={{ padding: "6px" }}>
                    {[
                      { href: dashPath, icon: "📊", label: "Mon tableau de bord" },
                      { href: "/", icon: "📰", label: "Voir les articles" },
                    ].map((item) => (
                      <Link key={item.href + item.label} href={item.href} onClick={() => setMenuOpen(false)} style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "10px 12px", color: "var(--muted-light)", textDecoration: "none", fontSize: 13,
                      }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(201,168,76,0.08)"; (e.currentTarget as HTMLElement).style.color = "var(--cream)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "var(--muted-light)"; }}
                      >
                        <span>{item.icon}</span> {item.label}
                      </Link>
                    ))}
                    <div style={{ height: 1, background: "rgba(201,168,76,0.1)", margin: "4px 0" }} />
                    <button onClick={() => signOut({ callbackUrl: "/" })} style={{
                      width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: 8,
                      padding: "10px 12px", background: "transparent", border: "none",
                      color: "#ef9a9a", cursor: "pointer", fontSize: 13,
                    }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(198,40,40,0.1)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <span>🚪</span> Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link href="/login" style={{ color: "var(--muted-light)", textDecoration: "none", fontSize: 13, padding: "8px 16px" }}>Connexion</Link>
            <Link href="/register" style={{ background: "var(--gold)", color: "var(--ink)", textDecoration: "none", padding: "9px 22px", fontSize: 13, fontWeight: 700 }}>
              S&apos;inscrire
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
