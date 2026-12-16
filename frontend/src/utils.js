// utils.js — shared helpers and constants
export const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Education", "Health", "Entertainment", "Other"];
export const INCOME_CATEGORIES = ["Pocket money", "Salary", "Freelance", "Scholarship", "Gift", "Other"];

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
export const money = (n) => inr.format(n || 0);
export const compact = (n) => (n >= 100000 ? `${n / 100000}L` : n >= 1000 ? `${n / 1000}k` : n);

export function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export const todayISO = () => toISODate(new Date());

// Dates are stored as UTC midnight, so show them in UTC to avoid off-by-one days
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function periodRange(period) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  if (period === "month") return { from: toISODate(new Date(y, m, 1)), to: toISODate(new Date(y, m + 1, 0)) };
  if (period === "3months") return { from: toISODate(new Date(y, m - 2, 1)), to: toISODate(new Date(y, m + 1, 0)) };
  if (period === "year") return { from: `${y}-01-01`, to: `${y}-12-31` };
  return {}; // all time
}
