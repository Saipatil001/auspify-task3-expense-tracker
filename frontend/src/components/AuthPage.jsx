import { useState } from "react";
import { login, register } from "../api.js";

export default function AuthPage({ onAuth, theme, onToggleTheme }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function switchMode(next) {
    setMode(next);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = isLogin
        ? await login({ email: form.email, password: form.password })
        : await register(form);
      onAuth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <div className="brand-mark">₹</div>
        <h1>Paisa Tracker</h1>
        <p className="auth-tagline">Know exactly where your money goes.</p>
        <ul className="auth-points">
          <li>Log income and expenses in seconds</li>
          <li>See category and monthly charts instantly</li>
          <li>Your data stays private to your account</li>
        </ul>
      </aside>

      <main className="auth-card">
        <button className="theme-btn corner" onClick={onToggleTheme} aria-label="Switch colour theme">
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>

        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={isLogin} className={isLogin ? "tab active" : "tab"} onClick={() => switchMode("login")}>
            Log in
          </button>
          <button role="tab" aria-selected={!isLogin} className={!isLogin ? "tab active" : "tab"} onClick={() => switchMode("register")}>
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <h2>{isLogin ? "Welcome back" : "Start tracking today"}</h2>

          {!isLogin && (
            <label>
              Full name
              <input name="name" value={form.name} onChange={handleChange} required autoComplete="name" />
            </label>
          )}
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" />
          </label>
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={handleChange}
              required minLength={isLogin ? undefined : 6}
              autoComplete={isLogin ? "current-password" : "new-password"} />
            {!isLogin && <span className="hint">At least 6 characters</span>}
          </label>

          {error && <p className="error" role="alert">{error}</p>}

          <button type="submit" className="btn primary wide" disabled={busy}>
            {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
          </button>
        </form>
      </main>
    </div>
  );
}
