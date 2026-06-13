import { useEffect, useState } from "react";
import { api, downloadComplaintPdf } from "../../api.js";

function statusBadge(status) {
  if (status === "PENDING") return <span className="badge badge-pending">Pending</span>;
  if (status === "IN_PROGRESS") return <span className="badge badge-progress">In progress</span>;
  return <span className="badge badge-resolved">Resolved</span>;
}

function priorityBadge(p) {
  if (p === "HIGH") return <span className="badge badge-high">High</span>;
  if (p === "MEDIUM") return <span className="badge badge-med">Medium</span>;
  return <span className="badge badge-low">Low</span>;
}

export default function MyComplaints() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState("");
  const [feedback, setFeedback] = useState({});

  function load() {
    api("/api/complaints/mine")
      .then((d) => setList(d.complaints || []))
      .catch((e) => setErr(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function submitFeedback(complaintId) {
    const f = feedback[complaintId];
    if (!f?.rating) return;
    try {
      await api(`/api/complaints/${complaintId}/feedback`, {
        method: "POST",
        body: JSON.stringify({
          rating: Number(f.rating),
          comment: f.comment || "",
        }),
      });
      setFeedback((prev) => ({ ...prev, [complaintId]: {} }));
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="animate-in">
      <h1 className="page-title">Complaint history</h1>
      <p className="page-desc">Track status and download PDF reports.</p>
      {err && <div className="error-msg">{err}</div>}
      <div className="complaint-grid">
        {list.map((c) => (
          <div key={c.id} className="complaint-card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <div>
                <strong>{c.title}</strong>
                <div style={{ color: "var(--student-muted)", fontSize: "0.85rem", marginTop: "0.35rem" }}>
                  {c.category} · {new Date(c.createdAt).toLocaleString()}
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                {priorityBadge(c.priority)}
                {statusBadge(c.status)}
              </div>
            </div>
            <p style={{ margin: "0.75rem 0", lineHeight: 1.5 }}>{c.description}</p>
            {c.assignedHelper && (
              <p style={{ fontSize: "0.85rem", color: "var(--student-muted)" }}>
                Assigned to: {c.assignedHelper.name}
              </p>
            )}
            {c.attachments?.length > 0 && (
              <p style={{ fontSize: "0.85rem" }}>
                Files:{" "}
                {c.attachments.map((a) => (
                  <a
                    key={a.id}
                    href={`/uploads/${a.storedName}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--accent)", marginRight: "0.5rem" }}
                  >
                    {a.filename}
                  </a>
                ))}
              </p>
            )}
            <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-ghost btn-small" onClick={() => downloadComplaintPdf(c.id)}>
                Download PDF
              </button>
            </div>
            {c.status === "RESOLVED" && !c.feedback && (
              <div
                style={{
                  marginTop: "1rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid var(--student-border)",
                }}
              >
                <div style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}>Rate resolution</div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                  <select
                    value={feedback[c.id]?.rating || ""}
                    onChange={(e) =>
                      setFeedback((prev) => ({
                        ...prev,
                        [c.id]: { ...prev[c.id], rating: e.target.value },
                      }))
                    }
                  >
                    <option value="">Rating</option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} stars
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Comment (optional)"
                    value={feedback[c.id]?.comment || ""}
                    onChange={(e) =>
                      setFeedback((prev) => ({
                        ...prev,
                        [c.id]: { ...prev[c.id], comment: e.target.value, rating: prev[c.id]?.rating },
                      }))
                    }
                    style={{ flex: 1, minWidth: 160, padding: "0.35rem 0.5rem", borderRadius: 8 }}
                  />
                  <button type="button" className="btn btn-primary btn-small" onClick={() => submitFeedback(c.id)}>
                    Submit feedback
                  </button>
                </div>
              </div>
            )}
            {c.feedback && (
              <p style={{ marginTop: "0.75rem", fontSize: "0.85rem", color: "var(--accent2)" }}>
                Your feedback: {c.feedback.rating}/5
                {c.feedback.comment ? ` — ${c.feedback.comment}` : ""}
              </p>
            )}
          </div>
        ))}
        {list.length === 0 && !err && (
          <p style={{ color: "var(--student-muted)" }}>No complaints yet.</p>
        )}
      </div>
    </div>
  );
}
