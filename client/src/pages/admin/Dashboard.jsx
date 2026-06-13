import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/admin/dashboard")
      .then((d) => setStats(d.stats))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Dashboard</h2>
      {err && <div className="error-msg">{err}</div>}
      {stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          <div style={{ background: "#fff", padding: "1rem", borderRadius: 12, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Total users</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700 }}>{stats.totalUsers}</div>
          </div>
          <div style={{ background: "#fff", padding: "1rem", borderRadius: 12, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Students</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700 }}>{stats.students}</div>
          </div>
          <div style={{ background: "#fff", padding: "1rem", borderRadius: 12, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Helpers</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700 }}>{stats.helpers}</div>
          </div>
          <div style={{ background: "#fff", padding: "1rem", borderRadius: 12, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Complaints</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 700 }}>{stats.totalComplaints}</div>
          </div>
        </div>
      )}
      <p>
        <Link to="/admin/complaints">Manage complaints</Link>
        {" · "}
        <Link to="/admin/users">Manage users</Link>
        {" · "}
        <Link to="/admin/analytics">Analytics</Link>
      </p>
    </div>
  );
}
