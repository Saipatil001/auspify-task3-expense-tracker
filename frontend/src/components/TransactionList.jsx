import { formatDate, money } from "../utils.js";

export default function TransactionList({ transactions, onEdit, onDelete, filtered }) {
  if (transactions.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">{filtered ? "Nothing matches these filters" : "No transactions yet"}</p>
        <p>{filtered ? "Try another period, tab or search." : "Add your first income or expense using the form."}</p>
      </div>
    );
  }

  return (
    <ul className="txn-list">
      {transactions.map((t) => (
        <li key={t._id} className="txn">
          <span className={`txn-icon ${t.type}`} aria-hidden="true">{t.type === "income" ? "↓" : "↑"}</span>
          <div className="txn-main">
            <div className="txn-title">{t.title}</div>
            <div className="txn-meta">
              <span className="badge">{t.category}</span>
              <span>{formatDate(t.date)}</span>
              {t.note && <span className="txn-note">{t.note}</span>}
            </div>
          </div>
          <div className="txn-side">
            <div className={`txn-amount ${t.type}`}>
              {t.type === "income" ? "+" : "−"}{money(t.amount)}
            </div>
            <div className="txn-actions">
              <button className="link" onClick={() => onEdit(t)}>Edit</button>
              <button className="link danger" onClick={() => onDelete(t)}>Delete</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
