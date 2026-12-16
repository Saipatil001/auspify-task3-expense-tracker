// api.js — every call to the backend lives here
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  // Token expired or invalid while logged in -> send the user back to login
  if (res.status === 401 && token) onUnauthorized();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function toQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const register = (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) });
export const login = (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) });

export const getTransactions = (params) => request(`/transactions${toQuery(params)}`);
export const getSummary = (params) => request(`/transactions/summary${toQuery(params)}`);
export const createTransaction = (t) => request("/transactions", { method: "POST", body: JSON.stringify(t) });
export const updateTransaction = (id, t) => request(`/transactions/${id}`, { method: "PUT", body: JSON.stringify(t) });
export const deleteTransaction = (id) => request(`/transactions/${id}`, { method: "DELETE" });
