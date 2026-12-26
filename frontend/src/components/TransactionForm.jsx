import { useEffect, useState } from "react";

const categories = {
  income: ["Salary", "Freelance", "Business", "Other Income"],
  expense: ["Food", "Transportation", "Shopping", "Education", "Entertainment", "Healthcare", "Bills", "Rent", "Other Expenses"]
};

function localDate(date = new Date()) {
  const parsed = new Date(date);
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
}

export default function TransactionForm({ initial, onSave, onCancel, busy }) {
  const [form, setForm] = useState({
    type: initial?.type || "expense",
    amount: initial?.amount ?? "",
    category: initial?.category || "Food",
    description: initial?.description || "",
    date: localDate(initial?.date || new Date())
  });

  useEffect(() => {
    if (!initial) return;
    setForm({
      type: initial.type,
      amount: initial.amount,
      category: initial.category,
      description: initial.description,
      date: localDate(initial.date)
    });
  }, [initial]);

  function changeType(type) {
    setForm({ ...form, type, category: categories[type][0] });
  }

  return (
    <form className="transaction-form" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
      <div className="type-toggle">
        {["expense", "income"].map((type) => <button key={type} type="button" className={form.type === type ? `selected ${type}` : ""} onClick={() => changeType(type)}>{type === "expense" ? "Expense" : "Income"}</button>)}
      </div>
      <div className="form-grid">
        <label>Amount (₹)<input type="number" min="0.01" step="0.01" max="90071992547409.91" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" /></label>
        <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories[form.type].map((category) => <option key={category}>{category}</option>)}</select></label>
        <label className="form-full">Description<input required minLength="1" maxLength="160" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What was this for?" /></label>
        <label className="form-full">Date<input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
      </div>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={onCancel}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Add transaction"}</button></div>
    </form>
  );
}
