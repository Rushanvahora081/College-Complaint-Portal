import { useEffect, useState } from "react";
import { api } from "../../api.js";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("STUDENT");
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "" });
  const [err, setErr] = useState("");

  function load() {
    api(`/api/admin/users?role=${role}`)
      .then((d) => setUsers(d.users || []))
      .catch((e) => setErr(e.message));
  }

  useEffect(() => {
    load();
  }, [role]);

  async function addUser(e) {
    e.preventDefault();
    setErr("");
    try {
      await api("/api/admin/users", {
        method: "POST",
        body: JSON.stringify({ ...form, role }),
      });
      setForm({ email: "", password: "", name: "", phone: "" });
      load();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function removeUser(id) {
    if (!confirm("Deactivate this user?")) return;
    try {
      await api(`/api/admin/users/${id}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Users</h2>
      {err && <div className="error-msg">{err}</div>}
      <div style={{ marginBottom: "1rem" }}>
        <label>
          Role filter:{" "}
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="STUDENT">Students</option>
            <option value="HELPER">Helpers</option>
          </select>
        </label>
      </div>
      <form
        onSubmit={addUser}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "0.5rem",
          alignItems: "end",
          marginBottom: "1.5rem",
          background: "#fff",
          padding: "1rem",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
        }}
      >
        <div className="field" style={{ margin: 0 }}>
          <label>Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Password</label>
          <input
            required
            type="password"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-small" style={{ background: "#3730a3", color: "#fff" }}>
          Add {role === "STUDENT" ? "student" : "helper"}
        </button>
      </form>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.isActive ? "Yes" : "No"}</td>
                <td>
                  {u.isActive && (
                    <button type="button" onClick={() => removeUser(u.id)}>
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
