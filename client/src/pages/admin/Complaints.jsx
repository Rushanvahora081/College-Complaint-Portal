import { useEffect, useState } from "react";
import { api } from "../../api.js";

const CATEGORIES = [
  "Electricity",
  "Cleanliness",
  "Faculty",
  "Hostel",
  "Infrastructure",
  "Other",
];

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [helpers, setHelpers] = useState([]);
  const [filters, setFilters] = useState({
    status: "",
    category: "",
    priority: "",
    search: "",
  });
  const [err, setErr] = useState("");

  function load() {
    const q = new URLSearchParams();
    if (filters.status) q.set("status", filters.status);
    if (filters.category) q.set("category", filters.category);
    if (filters.priority) q.set("priority", filters.priority);
    if (filters.search) q.set("search", filters.search);
    api(`/api/admin/complaints?${q}`)
      .then((d) => setComplaints(d.complaints || []))
      .catch((e) => setErr(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    api("/api/admin/users?role=HELPER")
      .then((d) => setHelpers(d.users?.filter((u) => u.isActive) || []))
      .catch(() => {});
  }, []);

  async function updateComplaint(id, body) {
    try {
      await api(`/api/admin/complaints/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>All complaints</h2>
      {err && <div className="error-msg">{err}</div>}
      <div className="admin-filters toolbar">
        <input
          placeholder="Search title or description"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          onKeyDown={(e) => e.key === "Enter" && load()}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
        >
          <option value="">All priorities</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <button type="button" className="btn btn-small" style={{ background: "#3730a3", color: "#fff" }} onClick={load}>
          Apply
        </button>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Student</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Helper</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.title}</strong>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{c.category}</div>
                </td>
                <td>{c.student?.email}</td>
                <td>
                  <select
                    value={c.status}
                    onChange={(e) => updateComplaint(c.id, { status: e.target.value })}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </td>
                <td>{c.priority}</td>
                <td>
                  <select
                    value={c.assignedHelperId || ""}
                    onChange={(e) =>
                      updateComplaint(c.id, {
                        assignedHelperId: e.target.value || null,
                      })
                    }
                  >
                    <option value="">—</option>
                    {helpers.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={{ fontSize: "0.8rem", maxWidth: 200 }}>{c.description.slice(0, 80)}…</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
