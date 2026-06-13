import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { api } from "../../api.js";

export default function StudentProfile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function save(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      const d = await api("/api/student/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, phone }),
      });
      setUser(d.user);
      setMsg("Profile updated.");
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="animate-in" style={{ maxWidth: 480 }}>
      <h1 className="page-title">Profile</h1>
      <p className="page-desc">Update your contact details.</p>
      {err && <div className="error-msg">{err}</div>}
      {msg && (
        <div className="error-msg" style={{ background: "rgba(52,211,153,0.15)", color: "#6ee7b7" }}>
          {msg}
        </div>
      )}
      <form onSubmit={save} className="complaint-card">
        <div className="field">
          <label>Email</label>
          <input value={user?.email || ""} disabled />
        </div>
        <div className="field">
          <label>Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">
          Save
        </button>
      </form>
    </div>
  );
}
