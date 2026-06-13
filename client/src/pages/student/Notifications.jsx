import { useEffect, useState } from "react";
import { api } from "../../api.js";

export default function StudentNotifications() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState("");

  function load() {
    api("/api/notifications")
      .then((d) => setList(d.notifications || []))
      .catch((e) => setErr(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id) {
    await api(`/api/notifications/${id}/read`, { method: "PATCH" });
    load();
  }

  async function markAll() {
    await api("/api/notifications/read-all", { method: "POST" });
    load();
  }

  return (
    <div className="animate-in">
      <h1 className="page-title">Notifications</h1>
      <p className="page-desc">Updates when your complaint status changes.</p>
      {err && <div className="error-msg">{err}</div>}
      <div className="toolbar">
        <button type="button" className="btn btn-ghost btn-small" onClick={markAll}>
          Mark all read
        </button>
      </div>
      <div className="notif-list">
        {list.map((n) => (
          <div
            key={n.id}
            className={"notif-item" + (n.read ? "" : " unread")}
            style={{ cursor: "pointer" }}
            onClick={() => !n.read && markRead(n.id)}
          >
            {n.message}
            <div style={{ fontSize: "0.75rem", color: "var(--student-muted)", marginTop: "0.35rem" }}>
              {new Date(n.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
        {list.length === 0 && !err && (
          <p style={{ color: "var(--student-muted)" }}>No notifications.</p>
        )}
      </div>
    </div>
  );
}
