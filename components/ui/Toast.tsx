"use client";
import { useEffect, useState } from "react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

let toastId = 0;
let addToastGlobal: ((msg: string, type: ToastType) => void) | null = null;

export function toast(message: string, type: ToastType = "info") {
  if (addToastGlobal) addToastGlobal(message, type);
}

const COLORS: Record<ToastType, { bg: string; border: string; icon: string }> = {
  success: { bg: "#1a2e1a", border: "#4caf50", icon: "✓" },
  error:   { bg: "#2e1a1a", border: "#f44336", icon: "✕" },
  info:    { bg: "#1a2025", border: "var(--gold)", icon: "ℹ" },
};

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    addToastGlobal = (message, type) => {
      const id = ++toastId;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
    };
    return () => { addToastGlobal = null; };
  }, []);

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map((t) => {
        const c = COLORS[t.type];
        return (
          <div key={t.id} style={{
            background: c.bg, border: `1px solid ${c.border}`,
            padding: "12px 20px", display: "flex", alignItems: "center", gap: 10,
            minWidth: 280, boxShadow: "var(--shadow-lg)",
            animation: "fadeIn 0.2s ease",
          }}>
            <span style={{ color: c.border, fontWeight: 700, fontSize: 14 }}>{c.icon}</span>
            <span style={{ color: "var(--cream)", fontSize: 13 }}>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
