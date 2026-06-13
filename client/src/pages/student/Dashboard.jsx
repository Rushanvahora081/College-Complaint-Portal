import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";

export default function StudentDashboard() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/api/student/dashboard")
      .then((d) => setStats(d.stats))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div className="animate-in">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-desc">Overview of your complaints at a glance.</p>
      {err && <div className="error-msg">{err}</div>}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="label">Total</div>
            <div className="value">{stats.total}</div>
          </div>
          <div className="stat-card">
            <div className="label">Pending / In progress</div>
            <div className="value">{stats.pending}</div>
          </div>
          <div className="stat-card">
            <div className="label">Resolved</div>
            <div className="value" style={{ color: "var(--accent2)" }}>
              {stats.resolved}
            </div>
          </div>
        </div>
      )}
      <Link className="btn btn-primary" to="/student/complaints/new">
        + File a new complaint
      </Link>
    </div>
  );
}
