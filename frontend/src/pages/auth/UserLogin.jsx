// src/pages/auth/UserLogin.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios"; // adjust if you use plain axios
export default function UserLogin() {
  const navigate = useNavigate();

  // form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function validate() {
    if (!email.trim()) return "Email is required";
    if (!/\S+@\S+\.\S+/.test(email)) return "Please enter a valid email";
    if (!password) return "Password is required";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const clientErr = validate();
    if (clientErr) {
      setError(clientErr);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(
        "http://localhost:3000/api/auth/user/login",
        { email: email.trim(), password },
        { withCredentials: true }
      );

      // success — navigate to root or home
      // change "/" to "/home" if that's your route
      navigate("/home");
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="card-wrap app-center" style={{ width: "100%", maxWidth: 420 }}>
        <div className="card" role="region" aria-label="User login">
          <h2 className="h-title">Welcome back</h2>
          <div className="h-sub">Sign in to continue to your account.</div>

          {error && (
            <div style={{ marginBottom: 12, color: "#ffb4b4", fontWeight: 700 }}>
              {error}
            </div>
          )}

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="label">Password</label>
              <input
                className="input"
                type="password"
                name="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, gap: 8 }}>
              <Link className="link" to="/user/forgot">Forgot password?</Link>
              <Link className="link" to="/user/magic">Use magic link</Link>
            </div>

            <div className="actions" style={{ marginTop: 12 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                aria-disabled={loading}
                style={{ minWidth: 160 }}
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>

              <Link to="/user/register" style={{ textDecoration: "none" }}>
                <button type="button" className="btn btn-ghost" style={{ minWidth: 120 }}>
                  Create account
                </button>
              </Link>
            </div>

            <div className="card-foot" style={{ marginTop: 12, fontSize: 13 }}>
              By signing in you agree to our{" "}
              <Link className="link" to="/terms">Terms</Link>.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
