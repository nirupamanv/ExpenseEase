import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ArrowRight, BarChart3, ShieldCheck } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext.jsx";

export default function LoginPage() {
  const { user, loading, login, register } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(location.state?.authMessage || "");
  const [busy, setBusy] = useState(false);
  if (!loading && user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "register") await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to connect. Check that the API is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <div className="brand auth-brand"><span className="brand-mark"><BarChart3 size={21} /></span><span>ExpenseEase</span></div>
        <div className="story-copy">
          <span className="eyebrow-light">CLARITY FOR EVERY RUPEE</span>
          <h1>Make room for<br /><em>what matters.</em></h1>
          <p>Keep your spending in focus and make confident decisions with a clear picture of your money.</p>
          <div className="story-foot"><ShieldCheck size={18} /> Your financial records are private to your account</div>
        </div>
        <div className="story-decoration">₹</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="mobile-auth-brand brand"><span className="brand-mark"><BarChart3 size={21} /></span><span>ExpenseEase</span></div>
          <span className="eyebrow">WELCOME TO EXPENSEEASE</span>
          <h2>{mode === "login" ? "Sign in to your account" : "Create your account"}</h2>
          <p className="form-subtitle">A little clarity goes a long way.</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            {mode === "register" && <label>Full name<input required minLength="2" maxLength="80" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}
            <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
            <label>Password<input required type="password" minLength={mode === "register" ? 8 : undefined} maxLength="128" autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} /></label>
            <button className="primary-button auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={17} /></button>
          </form>
          <p className="switch-mode">{mode === "login" ? "New to ExpenseEase?" : "Already have an account?"} <button onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}> {mode === "login" ? "Create an account" : "Sign in"}</button></p>
        </div>
      </section>
    </main>
  );
}
