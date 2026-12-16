import { useState } from "react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, todayISO } from "../utils.js";

export default function TransactionForm({ initial, onSave, onCancel }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState(
    initial
      ? { type: initial.type, title: initial.title, amount: String(initial.amount), category: initial.category, date: initial.date.slice(0, 10), note: initial.note || "" }
      : { type: "expense", title: "", amount: "", category: "", date: todayISO(), note: "" }
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const categories = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function setType(type) {
    setForm({ ...form, type, category: "" }); // categories differ for income and expense
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      if (!isEdit) setForm({ type: form.type, title: "", amount: "", category: "", date: todayISO(), note: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="txn-form">
      <h2>{isEdit ? "Edit transaction" : "Add transaction"}</h2>

      <div className="segmented" role="group" aria-label="Transaction type">
        <button type="button" className={form.type === "expense" ? "seg-btn active expense" : "seg-btn"} onClick={() => setType("expense")}>
          Expense
        </button>
        <button type="button" className={form.type === "income" ? "seg-btn active income" : "seg-btn"} onClick={() => setType("income")}>
          Income
        </button>
      </div>

      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} required maxLength={80}
          placeholder={form.type === "income" ? "e.g. Pocket money" : "e.g. Canteen lunch"} />
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input type="number" name="amount" value={form.amount} onChange={handleChange}
            required min="0.01" step="0.01" inputMode="decimal" />
        </label>
        <label>
          Date
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </label>
      </div>

      <label>
        Category
        <select name="category" value={form.category} onChange={handleChange} required>
          <option value="">Select</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>

      <label>
        Note (optional)
        <input name="note" value={form.note} onChange={handleChange} maxLength={200} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="actions">
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? "Saving…" : isEdit ? "Save changes" : "Add transaction"}
        </button>
        {isEdit && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
