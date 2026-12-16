import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import { money, compact } from "../utils.js";

const PIE_COLORS = ["#0f766e", "#e0583f", "#e7a83e", "#4f6bd8", "#8a5cc2", "#2f9e6b", "#c7497a", "#7b8794"];

export default function Charts({ summary }) {
  const { byCategory = [], monthly = [], expense = 0 } = summary || {};

  return (
    <section className="charts">
      <div className="panel chart-panel">
        <h2>Spending by category</h2>
        {byCategory.length === 0 ? (
          <p className="empty-small">No expenses in this period yet.</p>
        ) : (
          <div className="pie-wrap">
            <div className="pie-chart">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={byCategory} dataKey="total" nameKey="category" innerRadius={58} outerRadius={92} paddingAngle={2} stroke="none">
                    {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => money(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="legend-list">
              {byCategory.map((c, i) => (
                <li key={c.category}>
                  <i style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="legend-name">{c.category}</span>
                  <span className="legend-pct">{expense ? Math.round((c.total / expense) * 100) : 0}%</span>
                  <span className="legend-amt">{money(c.total)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="panel chart-panel">
        <h2>Last 6 months</h2>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={monthly} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <YAxis tickFormatter={compact} tickLine={false} axisLine={false} />
            <Tooltip formatter={(v) => money(v)} cursor={{ fillOpacity: 0.08 }} />
            <Legend iconType="circle" />
            <Bar dataKey="income" name="Income" fill="#1f9d6b" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Expense" fill="#e0583f" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
