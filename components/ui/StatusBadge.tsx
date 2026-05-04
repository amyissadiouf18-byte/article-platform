const STATUS_MAP: Record<string, { bg: string; color: string; dot: string; label: string }> = {
  approved: { bg: "var(--approved-bg)", color: "var(--approved)", dot: "#4caf50", label: "Publié" },
  pending:  { bg: "var(--pending-bg)",  color: "var(--pending)",  dot: "#ff9800", label: "En attente" },
  rejected: { bg: "var(--rejected-bg)", color: "var(--rejected)", dot: "#f44336", label: "Refusé" },
};

export default function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] || { bg: "#eee", color: "#555", dot: "#999", label: status };
  return (
    <span style={{
      background: s.bg, color: s.color,
      padding: "3px 10px", fontSize: 11, fontWeight: 700,
      display: "inline-flex", alignItems: "center", gap: 5,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {s.label}
    </span>
  );
}
