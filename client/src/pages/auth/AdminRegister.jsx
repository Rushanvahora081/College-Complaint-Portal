import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function AdminRegister() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [adminRegisterSecret, setSecret] = useState("");
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      const data = await api("/api/auth/register/admin", {
        method: "POST",
        body: JSON.stringify({ email, password, name, adminRegisterSecret }),
      });
      await login(data.token, data.user);
      nav("/admin", { replace: true });
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card animate-in">
        <h1>Admin registration</h1>
        <p className="sub">
          Enter the same value as <code>ADMIN_REGISTER_SECRET</code> in <code>server/.env</code>{" "}
          (default local dev: <strong>admin-setup-secret-2024</strong>).
        </p>
        {err && <div className="error-msg">{err}</div>}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label>Admin secret</label>
            <input
              type="text"
              autoComplete="off"
              required
              value={adminRegisterSecret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="admin-setup-secret-2024"
            />
          </div>
          <div className="field">
            <label>Full name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Create admin account
          </button>
        </form>
        <p className="link-row">
          <Link to="/auth/admin/login">← Login</Link>
        </p>
      </div>
    </div>
  );
}
