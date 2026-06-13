import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api.js";

const CATEGORIES = [
  "Electricity",
  "Cleanliness",
  "Faculty",
  "Hostel",
  "Infrastructure",
  "Other",
];

export default function NewComplaint() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Cleanliness");
  const [priority, setPriority] = useState("MEDIUM");
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("description", description);
      fd.append("category", category);
      fd.append("priority", priority);
      if (file) fd.append("file", file);
      await api("/api/complaints", { method: "POST", body: fd });
      nav("/student/complaints");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-in" style={{ maxWidth: 640 }}>
      <h1 className="page-title">File a complaint</h1>
      <p className="page-desc">Describe the issue. You can attach a photo or PDF (max 5MB).</p>
      {err && <div className="error-msg">{err}</div>}
      <form onSubmit={onSubmit} className="complaint-card">
        <div className="field">
          <label>Title</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea required value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="field">
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
        <div className="field">
          <label>Attachment (optional)</label>
          <input
            type="file"
            accept="image/*,.pdf,.txt"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Submitting…" : "Submit complaint"}
        </button>
      </form>
    </div>
  );
}
