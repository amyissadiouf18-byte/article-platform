"use client";
import { useEffect, useState } from "react";
import SwaggerUI from "swagger-ui-react";
import "swagger-ui-react/swagger-ui.css";

export default function ApiDocsPage() {
  const [spec, setSpec] = useState<any>(null);

  useEffect(() => {
    fetch("/api/docs")
      .then((r) => r.json())
      .then(setSpec);
  }, []);

  return (
    <>
      <style>{`
        /* ── Reset & base ───────────────────────────── */
        * { box-sizing: border-box; }
        body { margin: 0; background: #0f0d0a; font-family: 'DM Sans', sans-serif; }

        /* ── Top bar ────────────────────────────────── */
        .ah-topbar {
          background: #1a1209;
          border-bottom: 2px solid #c9a84c;
          padding: 0 32px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 999;
        }
        .ah-logo {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 22px;
          font-weight: 700;
          color: #c9a84c;
          text-decoration: none;
        }
        .ah-logo span { color: #f5f0e8; }
        .ah-badge {
          background: #c9a84c;
          color: #1a1209;
          padding: 4px 12px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        /* ── Swagger wrapper ────────────────────────── */
        .swagger-wrapper {
          max-width: 1100px;
          margin: 0 auto;
          padding: 32px 24px 80px;
        }

        /* ── Swagger UI overrides ───────────────────── */
        .swagger-ui {
          font-family: 'DM Sans', sans-serif !important;
          color: #e8e3da !important;
        }

        /* Info block */
        .swagger-ui .info { margin: 0 0 36px; }
        .swagger-ui .info .title {
          font-family: 'Playfair Display', Georgia, serif !important;
          font-size: 32px !important;
          color: #c9a84c !important;
          font-weight: 700 !important;
        }
        .swagger-ui .info .description p,
        .swagger-ui .info .description {
          color: #a09880 !important;
          font-size: 14px !important;
          line-height: 1.7 !important;
        }
        .swagger-ui .info .version {
          background: #c9a84c !important;
          color: #1a1209 !important;
          font-weight: 700 !important;
          border-radius: 0 !important;
          padding: 3px 10px !important;
          font-size: 11px !important;
        }
        .swagger-ui .info hgroup { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }

        /* Scheme container */
        .swagger-ui .scheme-container {
          background: #1a1209 !important;
          border: 1px solid rgba(201,168,76,0.2) !important;
          padding: 16px 24px !important;
          box-shadow: none !important;
          margin-bottom: 28px !important;
        }
        .swagger-ui .schemes > label {
          color: #a09880 !important;
          font-size: 12px !important;
          text-transform: uppercase !important;
          letter-spacing: 1.5px !important;
        }

        /* Tags / operation groups */
        .swagger-ui .opblock-tag {
          background: #1a1209 !important;
          border: 1px solid rgba(201,168,76,0.25) !important;
          border-radius: 0 !important;
          color: #e8d49e !important;
          font-family: 'Playfair Display', Georgia, serif !important;
          font-size: 18px !important;
          padding: 14px 20px !important;
          margin-bottom: 6px !important;
        }
        .swagger-ui .opblock-tag:hover { background: #21180d !important; }
        .swagger-ui .opblock-tag small { color: #7a6f5f !important; font-size: 12px !important; font-family: 'DM Sans', sans-serif !important; }
        .swagger-ui .opblock-tag svg { fill: #c9a84c !important; }

        /* Operation blocks */
        .swagger-ui .opblock {
          border-radius: 0 !important;
          border: 1px solid rgba(201,168,76,0.1) !important;
          margin-bottom: 8px !important;
          box-shadow: none !important;
        }
        .swagger-ui .opblock .opblock-summary {
          border-bottom: none !important;
          padding: 10px 16px !important;
        }
        .swagger-ui .opblock .opblock-summary-description {
          color: #a09880 !important;
          font-size: 13px !important;
        }
        .swagger-ui .opblock .opblock-summary-path {
          font-family: 'Courier New', monospace !important;
          font-size: 14px !important;
          color: #e8e3da !important;
        }

        /* HTTP methods */
        .swagger-ui .opblock.opblock-get    { background: rgba(61,147,197,0.08) !important; }
        .swagger-ui .opblock.opblock-post   { background: rgba(73,167,71,0.08) !important; }
        .swagger-ui .opblock.opblock-patch  { background: rgba(201,168,76,0.07) !important; }
        .swagger-ui .opblock.opblock-delete { background: rgba(198,40,40,0.08) !important; }

        .swagger-ui .opblock-get    .opblock-summary-method { background: #1a6ea3 !important; border-radius: 0 !important; }
        .swagger-ui .opblock-post   .opblock-summary-method { background: #2e7d32 !important; border-radius: 0 !important; }
        .swagger-ui .opblock-patch  .opblock-summary-method { background: #a67c00 !important; border-radius: 0 !important; }
        .swagger-ui .opblock-delete .opblock-summary-method { background: #c62828 !important; border-radius: 0 !important; }

        /* Body / response area */
        .swagger-ui .opblock-body,
        .swagger-ui .opblock-description-wrapper,
        .swagger-ui .tab-header,
        .swagger-ui .responses-wrapper,
        .swagger-ui .response-col_status,
        .swagger-ui table.headers td,
        .swagger-ui .response-col_description,
        .swagger-ui .parameters-col_description p {
          color: #c0b9ae !important;
        }
        .swagger-ui .opblock-section-header {
          background: #211a0f !important;
          border-top: 1px solid rgba(201,168,76,0.12) !important;
        }
        .swagger-ui .opblock-section-header h4 {
          color: #a09880 !important;
          font-size: 11px !important;
          text-transform: uppercase !important;
          letter-spacing: 1.5px !important;
          font-family: 'DM Sans', sans-serif !important;
        }

        /* Code / model blocks */
        .swagger-ui .microlight,
        .swagger-ui .highlight-code,
        .swagger-ui code {
          background: #0f0d0a !important;
          color: #e8d49e !important;
          border-radius: 0 !important;
          font-family: 'Courier New', monospace !important;
          font-size: 13px !important;
        }

        /* Models section */
        .swagger-ui section.models {
          border: 1px solid rgba(201,168,76,0.2) !important;
          background: #1a1209 !important;
          border-radius: 0 !important;
          margin-top: 40px !important;
        }
        .swagger-ui section.models h4 {
          color: #e8d49e !important;
          font-family: 'Playfair Display', serif !important;
          font-size: 16px !important;
        }
        .swagger-ui section.models .model-container {
          background: #211a0f !important;
          border-top: 1px solid rgba(201,168,76,0.1) !important;
        }
        .swagger-ui .model-title { color: #c9a84c !important; font-size: 14px !important; }
        .swagger-ui .model { color: #c0b9ae !important; }
        .swagger-ui .prop-type { color: #6dbf8e !important; }
        .swagger-ui .prop-format { color: #7a9abf !important; }

        /* Buttons */
        .swagger-ui .btn {
          border-radius: 0 !important;
          font-family: 'DM Sans', sans-serif !important;
          font-weight: 600 !important;
          font-size: 13px !important;
        }
        .swagger-ui .btn.execute {
          background: #c9a84c !important;
          color: #1a1209 !important;
          border-color: #c9a84c !important;
        }
        .swagger-ui .btn.execute:hover { opacity: 0.9 !important; }
        .swagger-ui .btn.cancel { border-color: #7a6f5f !important; color: #7a6f5f !important; background: transparent !important; }
        .swagger-ui .btn.authorize { border-color: #c9a84c !important; color: #c9a84c !important; background: transparent !important; }
        .swagger-ui .btn.authorize svg { fill: #c9a84c !important; }

        /* Inputs */
        .swagger-ui input[type=text],
        .swagger-ui input[type=password],
        .swagger-ui input[type=email],
        .swagger-ui textarea,
        .swagger-ui select {
          background: #0f0d0a !important;
          border: 1px solid rgba(201,168,76,0.3) !important;
          color: #e8e3da !important;
          border-radius: 0 !important;
          font-family: 'DM Sans', sans-serif !important;
        }
        .swagger-ui input:focus, .swagger-ui textarea:focus {
          border-color: #c9a84c !important;
          outline: none !important;
        }

        /* Auth modal */
        .swagger-ui .dialog-ux .modal-ux {
          background: #1a1209 !important;
          border: 1px solid rgba(201,168,76,0.3) !important;
          border-radius: 0 !important;
        }
        .swagger-ui .dialog-ux .modal-ux-header {
          border-bottom: 1px solid rgba(201,168,76,0.2) !important;
          background: #211a0f !important;
        }
        .swagger-ui .dialog-ux .modal-ux-header h3 {
          color: #c9a84c !important;
          font-family: 'Playfair Display', serif !important;
        }
        .swagger-ui .dialog-ux .modal-ux-content h4,
        .swagger-ui .dialog-ux .modal-ux-content p,
        .swagger-ui .dialog-ux .modal-ux-content label {
          color: #c0b9ae !important;
        }
        .swagger-ui .dialog-ux .modal-ux-content { padding: 20px 24px !important; }

        /* Labels & params */
        .swagger-ui label { color: #a09880 !important; font-size: 12px !important; }
        .swagger-ui table thead tr th,
        .swagger-ui table thead tr td { color: #7a6f5f !important; font-size: 11px !important; letter-spacing: 1.5px !important; text-transform: uppercase !important; border-bottom: 1px solid rgba(201,168,76,0.15) !important; }
        .swagger-ui .parameter__name { color: #e8d49e !important; font-family: 'Courier New', monospace !important; }
        .swagger-ui .parameter__type { color: #6dbf8e !important; }

        /* Response codes */
        .swagger-ui .response-col_status { font-weight: 700 !important; }
        .swagger-ui tr.response:first-child .response-col_status { color: #4caf50 !important; }
        .swagger-ui .responses-table { background: transparent !important; }
        .swagger-ui .response { border-top: 1px solid rgba(201,168,76,0.08) !important; }

        /* Topbar hide default */
        .swagger-ui .topbar { display: none !important; }

        /* Scrollbar */
        .swagger-ui ::-webkit-scrollbar { width: 5px; height: 5px; }
        .swagger-ui ::-webkit-scrollbar-track { background: #0f0d0a; }
        .swagger-ui ::-webkit-scrollbar-thumb { background: #c9a84c; }

        /* Loading */
        .ah-loading {
          display: flex; align-items: center; justify-content: center;
          min-height: 60vh; flex-direction: column; gap: 16px;
          color: #7a6f5f;
        }
        .ah-spinner {
          width: 32px; height: 32px;
          border: 3px solid rgba(201,168,76,0.2);
          border-top-color: #c9a84c;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

      {/* Top bar */}
      <div className="ah-topbar">
        <a href="/" className="ah-logo">Article<span>Hub</span></a>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <a href="/" style={{ color: "#7a6f5f", textDecoration: "none", fontSize: 13 }}>← Retour au site</a>
          <span className="ah-badge">API Docs</span>
        </div>
      </div>

      {/* Swagger */}
      <div className="swagger-wrapper">
        {spec ? (
          <SwaggerUI
            spec={spec}
            docExpansion="list"
            defaultModelsExpandDepth={1}
            displayRequestDuration={true}
            tryItOutEnabled={true}
            persistAuthorization={true}
          />
        ) : (
          <div className="ah-loading">
            <div className="ah-spinner" />
            <span>Chargement de la documentation…</span>
          </div>
        )}
      </div>
    </>
  );
}
