import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);
  const { state } = useLocation();

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(form);
    } catch (err) {
      setUnverified(err.response?.status === 403);
      const { status, data } = err.response || {};
      setError(
        status === 429
          ? "Too many attempts. Try again in 15 minutes."
          : data?.message || data?.errors?.[0]?.message || "Could not sign in.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form
      className="auth-card"
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1>Sign in</h1>
      {state?.message && <p role="status">{state.message}</p>}

      <input
        name="email"
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        required
      />
      {error && <p role="alert">{error}</p>}
      {unverified && (
        <Link to="/verify" state={{ email: form.email }}>
          Verify your email
        </Link>
      )}
      <button disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      <Link to="/forgot-password">Forgot password?</Link>
      <Link to="/register">Create account</Link>
    </motion.form>
  );
}
