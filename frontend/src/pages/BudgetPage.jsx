import { useEffect, useState } from "react";
import { AlertTriangle, Check, PiggyBank, Wallet } from "lucide-react";
import api from "../api/client.js";
import Notice from "../components/Notice.jsx";
import { formatCurrency } from "../utils/currency.js";

export default function BudgetPage() {
  const today = new Date();
  const [budget, setBudget] = useState(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(today);

  useEffect(() => {
    let active = true;
    api.get("/budgets", { params: { month, year } }).then(({ data }) => {
      if (!active) return;
      const current = data.budgets[0] || null;
      setBudget(current);
      setAmount(current ? String(current.amount) : "");
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || "Could not load this month’s budget.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month, year]);

  async function saveBudget(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = { month, year, amount };
      const { data } = budget
        ? await api.put(`/budgets/${budget.id}`, payload)
        : await api.post("/budgets", payload);
      setBudget(data.budget);
      setAmount(String(data.budget.amount));
      setNotice({ kind: "success", message: "Monthly budget saved." });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save your monthly budget.");
    } finally {
      setBusy(false);
    }
  }

  const progress = budget?.amount ? Math.min(100, budget.spent / budget.amount * 100) : 0;
  if (loading) return <div className="loading-card">Loading your monthly budget…</div>;

  return (
    <div className="page-stack">
      <div className="page-heading"><div><span className="eyebrow">SPENDING PLAN</span><h1>Monthly budget</h1><p>Give your spending a helpful guardrail for {monthLabel}.</p></div><div className="month-badge"><Wallet size={17} />{monthLabel}</div></div>
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {error && <div className="inline-error" role="alert">{error}</div>}
      <section className="budget-layout">
        <article className="panel budget-editor">
          <div className="budget-art"><div className="budget-art-icon"><PiggyBank size={26} /></div><span>PLAN WITH PURPOSE</span></div>
          <div className="budget-editor-content"><h2>{budget ? "Adjust your monthly limit" : "Set a monthly spending limit"}</h2><p>Choose an amount that feels right for your expenses. You can update it whenever your plans change.</p>
            <form onSubmit={saveBudget} className="budget-form"><label>Monthly budget amount<input type="number" min="0.01" step="0.01" max="90071992547409.91" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 25000" /><span>Enter an amount in Indian rupees (₹).</span></label><button className="primary-button" disabled={busy}>{busy ? "Saving…" : <>{budget ? "Update budget" : "Set budget"} <Check size={17} /></>}</button></form>
          </div>
        </article>
        <article className="panel budget-progress-panel">
          <div className="panel-heading"><div><h2>Your progress</h2><p>{monthLabel}</p></div><span className="metric-icon blue"><Wallet size={19} /></span></div>
          {budget ? <><div className="progress-summary"><span>Spent so far</span><strong>{formatCurrency(budget.spent)}</strong></div><div className={`large-progress-track ${budget.exceeded ? "over" : ""}`}><div style={{ width: `${progress}%` }} /></div><div className="budget-foot"><span>0%</span><strong>{progress.toFixed(0)}% used</strong><span>100%</span></div><div className={`budget-remaining ${budget.exceeded ? "over" : ""}`}><div className="remaining-icon">{budget.exceeded ? <AlertTriangle size={18} /> : <Check size={18} />}</div><div><span>{budget.exceeded ? "Budget exceeded" : "Still available"}</span><strong>{formatCurrency(Math.abs(budget.remaining))} {budget.exceeded ? "over budget" : "remaining"}</strong></div></div><div className="budget-stat-line"><span>Monthly limit</span><strong>{formatCurrency(budget.amount)}</strong></div></> : <div className="budget-empty progress-empty"><p>Your budget progress will appear here once you set a monthly limit.</p></div>}
        </article>
      </section>
      <div className="info-note"><span className="info-dot">i</span><p>Your budget tracks recorded <strong>expenses</strong> in this calendar month. Income is not counted against the spending limit.</p></div>
    </div>
  );
}
