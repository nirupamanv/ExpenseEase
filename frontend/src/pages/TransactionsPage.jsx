import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import api from "../api/client.js";
import Notice from "../components/Notice.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import { formatCurrency, formatDate } from "../utils/currency.js";

const categories = ["Salary", "Freelance", "Business", "Other Income", "Food", "Transportation", "Shopping", "Education", "Entertainment", "Healthcare", "Bills", "Rent", "Other Expenses"];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ search: "", type: "", category: "" });
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const loadTransactions = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get("/transactions", { params: {
        ...(query ? { search: query } : {}),
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.category ? { category: filters.category } : {})
      } });
      setTransactions(data.transactions);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load transactions.");
    } finally {
      setLoading(false);
    }
  }, [filters, query]);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setModal({ mode: "create" });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  async function saveTransaction(form) {
    setBusy(true);
    try {
      if (modal.mode === "edit") await api.put(`/transactions/${modal.transaction.id}`, form);
      else await api.post("/transactions", form);
      setModal(null);
      setNotice({ kind: "success", message: modal.mode === "edit" ? "Transaction updated." : "Transaction added." });
      await loadTransactions();
    } catch (requestError) {
      setNotice({ kind: "error", message: requestError.response?.data?.message || "Could not save this transaction." });
    } finally {
      setBusy(false);
    }
  }

  async function removeTransaction(transaction) {
    if (!window.confirm(`Delete "${transaction.description}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/transactions/${transaction.id}`);
      setTransactions((current) => current.filter((item) => item.id !== transaction.id));
      setNotice({ kind: "success", message: "Transaction deleted." });
    } catch (requestError) {
      setNotice({ kind: "error", message: requestError.response?.data?.message || "Could not delete transaction." });
    }
  }

  function runSearch(event) {
    event.preventDefault();
    setQuery(filters.search.trim());
  }

  return (
    <div className="page-stack">
      <div className="page-heading"><div><span className="eyebrow">YOUR ACTIVITY</span><h1>Transactions</h1><p>Keep track of every rupee coming in and going out.</p></div><button className="primary-button" onClick={() => setModal({ mode: "create" })}><Plus size={17} />Add transaction</button></div>
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <section className="panel transactions-panel">
        <form className="filter-toolbar" onSubmit={runSearch}>
          <label className="search-field"><Search size={17} /><input value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Search descriptions…" /></label>
          <select aria-label="Filter by transaction type" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select>
          <select aria-label="Filter by category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
          <button className="secondary-button search-submit" type="submit">Search</button>
          {(filters.search || filters.type || filters.category) && <button className="icon-button clear-filters" type="button" onClick={() => { setFilters({ search: "", type: "", category: "" }); setQuery(""); }} title="Clear filters"><X size={17} /></button>}
        </form>
        {error && <div className="inline-error" role="alert">{error}</div>}
        {loading ? <div className="loading-card">Loading transactions…</div> : transactions.length ? <div className="table-scroll"><table className="transactions-table"><thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Type</th><th className="align-right">Amount</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
          {transactions.map((transaction) => <tr key={transaction.id}><td><strong>{transaction.description}</strong></td><td><span className="category-chip">{transaction.category}</span></td><td>{formatDate(transaction.date)}</td><td><span className={`type-chip ${transaction.type}`}>{transaction.type}</span></td><td className={`align-right amount-cell ${transaction.type}`}>{transaction.type === "income" ? "+" : "−"}{formatCurrency(transaction.amount)}</td><td><div className="row-actions"><button className="icon-button" aria-label={`Edit ${transaction.description}`} onClick={() => setModal({ mode: "edit", transaction })}><Edit3 size={16} /></button><button className="icon-button danger-hover" aria-label={`Delete ${transaction.description}`} onClick={() => removeTransaction(transaction)}><Trash2 size={16} /></button></div></td></tr>)}
        </tbody></table></div> : <div className="empty-state transactions-empty"><div className="empty-icon"><Search size={21} /></div><h3>{query || filters.category || filters.type ? "No matching transactions" : "No transactions yet"}</h3><p>{query || filters.category || filters.type ? "Try changing the search or filters." : "Add your first income or expense to get started."}</p>{!(query || filters.category || filters.type) && <button className="primary-button" onClick={() => setModal({ mode: "create" })}><Plus size={16} />Add transaction</button>}</div>}
      </section>
      {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setModal(null); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title"><div className="modal-heading"><div><span className="eyebrow">{modal.mode === "edit" ? "UPDATE RECORD" : "NEW RECORD"}</span><h2 id="transaction-modal-title">{modal.mode === "edit" ? "Edit transaction" : "Add transaction"}</h2></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Close dialog"><X /></button></div><TransactionForm initial={modal.transaction} busy={busy} onSave={saveTransaction} onCancel={() => setModal(null)} /></section></div>}
    </div>
  );
}
