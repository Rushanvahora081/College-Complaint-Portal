import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function StudentRegister() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [devOtp, setDevOtp] = useState(null);
  const { login } = useAuth();
  const nav = useNavigate();

  async function requestOtp(e) {
    e.preventDefault();
    setErr("");
    try {
      const data = await api("/api/auth/otp/request", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      if (data.devOtp) setDevOtp(data.devOtp);
      setStep(2);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function verifyOtp(e) {
    e.preventDefault();
    setErr("");
    try {
      await api("/api/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ email, code: otpCode }),
      });
      setStep(3);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function register(e) {
    e.preventDefault();
    setErr("");
    try {
      const data = await api("/api/auth/register/student", {
        method: "POST",
        body: JSON.stringify({ email, password, name, phone }),
      });
      await login(data.token, data.user);
      nav("/student", { replace: true });
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card animate-in">
        <h1>Student registration</h1>
        <p className="sub">
          {step === 1 && "Enter your email — we’ll send a one-time code."}
          {step === 2 && "Enter the OTP sent to your email."}
          {step === 3 && "Create your account."}
        </p>
        {devOtp && (
          <div className="error-msg" style={{ background: "rgba(52,211,153,0.15)", color: "#6ee7b7" }}>
            Dev mode OTP: <strong>{devOtp}</strong>
          </div>
        )}
        {err && <div className="error-msg">{err}</div>}

        {step === 1 && (
          <form onSubmit={requestOtp}>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Send OTP
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={verifyOtp}>
            <div className="field">
              <label>6-digit OTP</label>
              <input
                type="text"
                required
                pattern="\d{6}"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Verify
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ width: "100%", marginTop: "0.5rem" }}
              onClick={() => setStep(1)}
            >
              Change email
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={register}>
            <div className="field">
              <label>Full name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>Phone (optional)</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="field">
              <label>Password (min 6 characters)</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Create account
            </button>
          </form>
        )}

        <p className="link-row">
          Have an account? <Link to="/auth/student/login">Login</Link>
        </p>
        <p className="link-row">
          <Link to="/roles">← Roles</Link>
        </p>
      </div>
    </div>
  );
}
