import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi, setToken, setUser } from "../api.js";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const { token, user } = await authApi.login({ email, password });
      setToken(token);
      setUser(user);
      nav("/dashboard");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="brand big">
          <span className="brand-dot" />
          Scan2Review
        </div>
        <h1>Log in</h1>
        <p className="muted">Welcome back — manage your businesses & review growth.</p>

        <form onSubmit={submit} className="form">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            autoFocus
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />

          {err && <div className="error-box">{err}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="muted small center">
          No account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
