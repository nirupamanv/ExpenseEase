import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Plus, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Bar, BarChart, Legend } from "recharts";
import api from "../api/client.js";
import { formatCurrency, formatDate } from "../utils/currency.js";

const chartColors = ["#3265d7", "#35a879", "#e7a63b", "#9d71d8", "#eb7180", "#4ca7b8", "#78879c"];
const monthName = (month, year) => new Intl.DateTimeFormat("en-IN", { month: "short" }).format(new Date(year, month - 1, 1));

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [budget, setBudget] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const now = new Date();
    Promise.all([
      api.get("/dashboard/summary"),
      api.get("/dashboard/analytics"),
      api.get("/budgets", { params: { month: now.getMonth() + 1, year: now.getFullYear() } })
    ]).then(([summaryResponse, analyticsResponse, budgetResponse]) => {
      if (!active) return;
      setSummary(summaryResponse.data);
      setAnalytics(analyticsResponse.data);
      setBudget(budgetResponse.data.budgets[0] || null);
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || "Could not load your financial overview.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <div className="loading-card">Loading your financial overview…</div>;
  if (error) return <div className="error-card" role="alert">{error} <button className="text-button" onClick={() => window.location.reload()}>Try again</button></div>;

  const totals = summary?.totals || {};
  const metrics = [
    { title: "Available balance", value: totals.balance, icon: WalletCards, tone: "blue", helper: "Income minus expenses" },
    { title: "Total income", value: totals.income, icon: ArrowDownLeft, tone: "green", helper: "All recorded income" },
    { title: "Total expenses", value: totals.expenses, icon: ArrowUpRight, tone: "orange", helper: "All recorded expenses" },
    { title: "This month", value: totals.currentMonthSpending, icon: WalletCards, tone: "purple", helper: "Spent so far this month" }
  ];

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><span className="eyebrow">YOUR OVERVIEW</span><h1>Financial snapshot</h1><p>A clear view of where your money is going.</p></div>
        <Link className="primary-button" to="/transactions?new=1"><Plus size={17} />Add transaction</Link>
      </div>
      <section className="metric-grid">
        {metrics.map(({ title, value, icon: Icon, tone, helper }) => <article className="metric-card" key={title}>
          <div className={`metric-icon ${tone}`}><Icon size={20} /></div><span className="metric-label">{title}</span>
          <strong className="metric-value">{formatCurrency(value)}</strong><span className="metric-helper">{helper}</span>
        </article>)}
      </section>
      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-heading"><div><h2>Income vs expenses</h2><p>Last six months</p></div><span className="chart-key"><i className="key-income" />Income <i className="key-expenses" />Expenses</span></div>
          {analytics?.monthly?.some((item) => item.income || item.expenses) ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.monthly.map((item) => ({ ...item, label: monthName(item.month, item.year) }))} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#8793a6", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8793a6", fontSize: 11 }} tickFormatter={(value) => value >= 1000 ? `₹${(value / 1000).toFixed(0)}k` : `₹${value}`} /><Tooltip formatter={(value) => formatCurrency(value)} /><Legend /><Bar dataKey="income" name="Income" fill="#35a879" radius={[5, 5, 0, 0]} maxBarSize={28} /><Bar dataKey="expenses" name="Expenses" fill="#3265d7" radius={[5, 5, 0, 0]} maxBarSize={28} />
          </BarChart></ResponsiveContainer></div> : <div className="chart-empty">Add transactions to see your monthly trends.</div>}
        </article>
        <article className="panel chart-panel">
          <div className="panel-heading"><div><h2>Spending by category</h2><p>This month</p></div></div>
          {analytics?.categories?.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={analytics.categories} dataKey="amount" nameKey="category" innerRadius="60%" outerRadius="84%" paddingAngle={3} stroke="none">{analytics.categories.map((row, index) => <Cell key={row.category} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value) => formatCurrency(value)} /></PieChart></ResponsiveContainer></div><div className="category-legend">{analytics.categories.slice(0, 5).map((row, index) => <div key={row.category}><span><i style={{ backgroundColor: chartColors[index % chartColors.length] }} />{row.category}</span><strong>{formatCurrency(row.amount)}</strong></div>)}</div></> : <div className="chart-empty">No expenses recorded this month.</div>}
        </article>
      </section>
      <section className="dashboard-grid lower-grid">
        <article className="panel recent-panel"><div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest money activity</p></div><Link className="subtle-link" to="/transactions">View all <ArrowUpRight size={15} /></Link></div>
          {summary?.recentTransactions?.length ? <div className="recent-list">{summary.recentTransactions.map((transaction) => <div className="recent-row" key={transaction.id}><span className={`transaction-symbol ${transaction.type}`}>{transaction.type === "income" ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span><div className="recent-description"><strong>{transaction.description}</strong><span>{transaction.category} · {formatDate(transaction.date)}</span></div><strong className={`recent-amount ${transaction.type}`}>{transaction.type === "income" ? "+" : "−"}{formatCurrency(transaction.amount)}</strong></div>)}</div> : <div className="empty-state"><p>No transactions yet. Add one to start seeing your finances.</p><Link className="text-button" to="/transactions?new=1">Add your first transaction →</Link></div>}
        </article>
        <article className="panel budget-card">
          <div className="panel-heading"><div><h2>Monthly budget</h2><p>Spending guardrail</p></div><WalletCards className="panel-symbol" size={20} /></div>
          {budget ? <><div className="budget-main"><span>Spent this month</span><strong>{formatCurrency(budget.spent)}</strong></div><div className="progress-track"><div className={`progress-value ${budget.exceeded ? "over" : ""}`} style={{ width: `${Math.min(100, budget.amount ? budget.spent / budget.amount * 100 : 0)}%` }} /></div><div className="budget-foot"><span>Budget {formatCurrency(budget.amount)}</span><strong className={budget.exceeded ? "danger-text" : ""}>{budget.exceeded ? `${formatCurrency(Math.abs(budget.remaining))} over` : `${formatCurrency(budget.remaining)} left`}</strong></div>{budget.exceeded && <p className="budget-warning">You’ve passed this month’s spending limit.</p>}<Link className="subtle-link budget-link" to="/budget">Manage budget <ArrowUpRight size={15} /></Link></> : <div className="budget-empty"><p>Set a monthly budget to keep spending on track.</p><Link className="primary-button" to="/budget">Set a budget</Link></div>}
        </article>
      </section>
    </div>
  );
}
