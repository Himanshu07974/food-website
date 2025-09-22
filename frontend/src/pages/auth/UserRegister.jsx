// src/pages/auth/UserRegister.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function UserRegister() {
  const navigate = useNavigate();
  const nameRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    // focus first input when component mounts
    nameRef.current?.focus();
  }, []);

  function validateForm(fullName, email, password) {
    if (!fullName) return "Full name is required.";
    if (!email) return "Email is required.";
    // basic email pattern
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) return "Enter a valid email address.";
    if (!password || password.length < 6) return "Password must be at least 6 characters.";
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const form = e.currentTarget;
    const fullName = form.fullName.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    const clientErr = validateForm(fullName, email, password);
    if (clientErr) {
      setError(clientErr);
      return;
    }

    try {
      setSubmitting(true);
      const res = await axios.post(
        "http://localhost:3000/api/auth/user/register",
        { fullName, email, password },
        { withCredentials: true }
      );

      setSuccessMsg(res.data?.message || "Account created successfully.");
      // small delay so user sees success message
      setTimeout(() => {
        navigate("/home");
      }, 900);
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.response?.data?.message || err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-wrap app-center" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="card" role="region" aria-label="Create account" style={{ maxWidth: 420, width: "100%" }}>
        <h2 className="h-title" style={{ marginBottom: 6 }}>Create your account</h2>
        <div className="h-sub" style={{ marginBottom: 12 }}>Sign up to order delicious meals — quick and free.</div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>Switch:</span>
          <Link to="/user/register" className="link" style={{ fontSize: 13 }}>User</Link>
          <span style={{ color: "rgba(255,255,255,0.45)" }}> | </span>
          <Link to="/food-partner/register" className="link" style={{ fontSize: 13 }}>Food partner</Link>
        </div>

        {error && (
          <div role="alert" style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: "rgba(255,72,72,0.06)", color: "#ff8a8a", fontWeight: 700 }}>
            {error}
          </div>
        )}

        {successMsg && (
          <div role="status" style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: "rgba(56,189,248,0.06)", color: "rgb(56,189,248)", fontWeight: 700 }}>
            {successMsg}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="label">Full name</label>
            <input
              ref={nameRef}
              name="fullName"
              className="input"
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </div>

          <div className="field">
            <label className="label">Email</label>
            <input
              name="email"
              className="input"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="field">
            <label className="label">Password</label>
            <input
              name="password"
              className="input"
              type="password"
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </div>

          <div className="actions" style={{ marginTop: 8 }}>
            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ minWidth: 0 }}>
              {submitting ? "Creating…" : "Create account"}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => navigate("/user/login")}
            >
              Sign in instead
            </button>
          </div>

          <div className="card-foot" style={{ marginTop: 12, fontSize: 13 }}>
            By signing up you agree to our{" "}
            <Link className="link" to="#" style={{ color: "rgba(255,255,255,0.85)" }}>
              Terms
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
