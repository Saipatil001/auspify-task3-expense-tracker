import { useCallback, useEffect, useState } from "react";
import TransactionForm from "./TransactionForm.jsx";
import TransactionList from "./TransactionList.jsx";
import Charts from "./Charts.jsx";
import {
  getTransactions, getSummary, createTransaction, updateTransaction, deleteTransaction,
} from "../api.js";
import { money, periodRange } from "../utils.js";

const PERIODS = [
  ["month", "This month"],
  ["3months", "Last 3 months"],
  ["year", "This year"],
  ["all", "All time"],
];

export default function Dashboard({ user, onLogout, theme, onToggleTheme }) {
  const [period, setPeriod] = useState("month");
  const [typeTab, setTypeTab] = useState("all");
  const [search, setSearch] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await getSummary(periodRange(period)));
    } catch (err) {
      setError(err.message);
    }
  }, [period]);

  const loadList = useCallback(async () => {
    try {
      setError("");
      const params = { ...periodRange(period), type: typeTab === "all" ? "" : typeTab, search: search.trim() };
      setTransactions(await getTransactions(params));
    } catch (err) {
      setError(`Couldn't load transactions: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [period, typeTab, search]);

  useEffect(() => { loadSummary(); }, [loadSummary]);

  // Wait 300 ms after typing stops before searching
  useEffect(() => {
    const timer = setTimeout(loadList, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadList]);

  const refresh = () => { loadSummary(); loadList(); };

  function flash(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  }

  async function handleSave(data) {
    if (editing) {
      await updateTransaction(editing._id, data);
      flash("Transaction updated");
      setEditing(null);
    } else {
      await createTransaction(data);
      flash("Transaction added");
    }
    refresh();
  }

  async function handleDelete(t) {
    if (!window.confirm(`Delete "${t.title}"? This can't be undone.`)) return;
    try {
      await deleteTransaction(t._id);
      flash("Transaction deleted");
      if (editing?._id === t._id) setEditing(null);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  function exportCsv() {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = ["Date", "Type", "Title", "Category", "Amount", "Note"];
    const rows = transactions.map((t) =>
      [t.date.slice(0, 10), t.type, t.title, t.category, t.amount, t.note].map(esc).join(",")
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const income = summary?.income ?? 0;
  const expense = summary?.expense ?? 0;
  const balance = summary?.balance ?? 0;
  const savedPct = income > 0 ? Math.round((balance / income) * 100) : null;
  const filtered = typeTab !== "all" || Boolean(search);

  return (
    <div className="page">
      <header className="topbar">
        <div className="logo"><span className="brand-mark sm">₹</span> Paisa Tracker</div>
        <div className="topbar-right">
          <span className="hello">Hi, {user.name.split(" ")[0]}</span>
          <button className="theme-btn" onClick={onToggleTheme}>{theme === "dark" ? "Light mode" : "Dark mode"}</button>
          <button className="btn ghost sm" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <div className="page-head">
        <h1>Dashboard</h1>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Report period">
          {PERIODS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {notice && <div className="toast" role="status">{notice}</div>}

      <section className="cards" aria-label="Summary">
        <div className="card balance">
          <span className="card-label">Balance</span>
          <span className="card-value">{money(balance)}</span>
          <span className="card-sub">
            {savedPct === null ? "Add income to see your savings rate" : `${savedPct}% of income saved`}
          </span>
        </div>
        <div className="card">
          <span className="card-label">Income</span>
          <span className="card-value income">{money(income)}</span>
          <span className="card-sub">{summary?.incomeCount ?? 0} entries</span>
        </div>
        <div className="card">
          <span className="card-label">Expenses</span>
          <span className="card-value expense">{money(expense)}</span>
          <span className="card-sub">{summary?.expenseCount ?? 0} entries</span>
        </div>
      </section>

      <Charts summary={summary} />

      <main className="layout">
        <section className="panel form-panel">
          <TransactionForm
            key={editing?._id || "new"}
            initial={editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        </section>

        <section className="panel list-panel">
          <div className="list-head">
            <h2>Transactions</h2>
            <button className="btn ghost sm" onClick={exportCsv} disabled={transactions.length === 0}>Export CSV</button>
          </div>

          <div className="toolbar">
            <div className="tabs-small" role="group" aria-label="Filter by type">
              {["all", "income", "expense"].map((tab) => (
                <button key={tab} className={typeTab === tab ? "chip active" : "chip"} onClick={() => setTypeTab(tab)}>
                  {tab === "all" ? "All" : tab === "income" ? "Income" : "Expenses"}
                </button>
              ))}
            </div>
            <input type="search" placeholder="Search by title" value={search}
              onChange={(e) => setSearch(e.target.value)} aria-label="Search transactions" />
          </div>

          {error && <p className="error">{error}</p>}

          {loading ? (
            <p className="muted">Loading…</p>
          ) : (
            <TransactionList transactions={transactions} onEdit={setEditing} onDelete={handleDelete} filtered={filtered} />
          )}
        </section>
      </main>
    </div>
  );
}
