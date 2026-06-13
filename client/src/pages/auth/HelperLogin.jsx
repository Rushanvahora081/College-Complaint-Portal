import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function HelperLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      const data = await api("/api/auth/login/helper", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await login(data.token, data.user);
      nav("/helper", { replace: true });
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card animate-in">
        <h1>Helper login</h1>
        <p className="sub">Staff portal for assigned complaints.</p>
        {err && <div className="error-msg">{err}</div>}
        <form onSubmit={onSubmit}>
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
            Sign in
          </button>
        </form>
        <p className="link-row">
          New helper? <Link to="/auth/helper/register">Register</Link>
        </p>
        <p className="link-row">
          <Link to="/roles">← Roles</Link>
        </p>
      </div>
    </div>
  );
}
