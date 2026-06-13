import { useEffect, useState } from "react";
import { api } from "../../api.js";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/admin/analytics")
      .then(setData)
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="error-msg">{err}</div>;
  if (!data) return <p>Loading…</p>;

  const maxTrend = Math.max(...data.trends.map((t) => t.count), 1);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Analytics</h2>
      <p style={{ color: "#64748b" }}>Complaint trends and category breakdown.</p>

      <h3 style={{ fontSize: "1rem" }}>Status</h3>
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {Object.entries(data.byStatus).map(([k, v]) => (
          <div key={k} style={{ background: "#fff", padding: "0.75rem 1rem", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{k.replace("_", " ")}</div>
            <div style={{ fontWeight: 700 }}>{v}</div>
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: "1rem" }}>By category</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: "0.75rem",
          marginBottom: "1.5rem",
        }}
      >
        {Object.entries(data.byCategory).map(([k, v]) => (
          <div key={k} style={{ background: "#fff", padding: "0.75rem", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{k}</div>
            <div style={{ fontWeight: 700 }}>{v}</div>
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: "1rem" }}>Trend (by day)</h3>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: 140, marginTop: "0.5rem" }}>
        {data.trends.map((t) => (
          <div key={t.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div
              style={{
                width: "100%",
                background: "#818cf8",
                borderRadius: 4,
                height: `${(t.count / maxTrend) * 100}%`,
                minHeight: t.count ? 8 : 0,
              }}
              title={`${t.date}: ${t.count}`}
            />
            <span style={{ fontSize: "0.65rem", color: "#64748b", writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
              {t.date.slice(5)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
