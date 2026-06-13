import { useEffect, useState } from "react";
import { api } from "../../api.js";

export default function HelperDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [err, setErr] = useState("");
  const [notes, setNotes] = useState({});

  function load() {
    api("/api/helper/complaints")
      .then((d) => setComplaints(d.complaints || []))
      .catch((e) => setErr(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id, status) {
    try {
      await api(`/api/helper/complaints/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  async function sendComment(id) {
    const body = notes[id]?.trim();
    if (!body) return;
    try {
      await api(`/api/helper/complaints/${id}/comments`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      setNotes((prev) => ({ ...prev, [id]: "" }));
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Assigned complaints</h2>
      {err && <div className="error-msg">{err}</div>}
      <table className="helper-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Student</th>
            <th>Status</th>
            <th>Notes / comments</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((c) => (
            <tr key={c.id}>
              <td>
                <strong>{c.title}</strong>
                <div style={{ fontSize: "0.8rem", color: "#525252", marginTop: 4 }}>{c.description}</div>
              </td>
              <td>{c.student?.email}</td>
              <td>{c.status.replace("_", " ")}</td>
              <td style={{ minWidth: 220 }}>
                {c.comments?.map((co) => (
                  <div key={co.id} style={{ fontSize: "0.8rem", marginBottom: 6 }}>
                    <strong>{co.user?.name}:</strong> {co.body}
                  </div>
                ))}
                <textarea
                  rows={2}
                  style={{ width: "100%", fontSize: "0.85rem" }}
                  placeholder="Add note"
                  value={notes[c.id] || ""}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [c.id]: e.target.value }))}
                />
                <button type="button" onClick={() => sendComment(c.id)}>
                  Save note
                </button>
              </td>
              <td>
                {c.status === "PENDING" && (
                  <button type="button" onClick={() => setStatus(c.id, "IN_PROGRESS")}>
                    In progress
                  </button>
                )}
                {c.status === "IN_PROGRESS" && (
                  <button type="button" onClick={() => setStatus(c.id, "RESOLVED")}>
                    Resolved
                  </button>
                )}
                {c.status === "RESOLVED" && <span>Done</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {complaints.length === 0 && !err && <p>No assignments yet.</p>}
    </div>
  );
}
