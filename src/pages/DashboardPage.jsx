import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  PiggyBank,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/client";
import TransactionModal from "../components/TransactionModal";
import { useAuth } from "../context/AuthContext";
import { MONTHS, formatMoney } from "../utils/formatters";

export default function DashboardPage() {
  const { user } = useAuth();
  const sym = user?.currency_symbol || "₹";
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState(null); // "income" | "expense" | null

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, catRes] = await Promise.all([
        api.get(`/dashboard/?month=${month}&year=${year}`),
        api.get("/categories/"),
      ]);
      setData(dashRes.data);
      setCategories(catRes.data);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const years = [];
  for (let y = now.getFullYear() + 1; y >= now.getFullYear() - 4; y--) {
    years.push(y);
  }

  const summary = data?.summary || {};
  const charts = data?.charts || {};

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Top Filter + Quick Actions */}
      <div
        className="card"
        style={{
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <select
            className="form-control"
            style={{ width: 145 }}
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            className="form-control"
            style={{ width: 105 }}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <span className="badge badge-indigo">
            Available after savings:{" "}
            <strong className="mono">
              {formatMoney(summary.available_balance_after_savings, sym)}
            </strong>
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <button
            className="btn btn-emerald"
            onClick={() => setModalMode("income")}
          >
            <Plus size={16} />
            <span>Quick Add Income</span>
          </button>
          <button
            className="btn btn-rose"
            onClick={() => setModalMode("expense")}
          >
            <Plus size={16} />
            <span>Quick Add Expense</span>
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="card">Loading financial overview...</div>
      ) : (
        <>
          {/* 4 Summary Cards */}
          <div className="grid-4">
            <div className="card stat-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="stat-label">Total Income</span>
                <div
                  className="stat-icon"
                  style={{
                    background: "var(--emerald-soft)",
                    color: "var(--emerald)",
                  }}
                >
                  <ArrowDownLeft size={18} />
                </div>
              </div>
              <div className="stat-value" style={{ color: "#34d399" }}>
                {formatMoney(summary.total_income, sym)}
              </div>
              <div className="stat-foot">{data?.period?.label}</div>
            </div>

            <div className="card stat-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="stat-label">Total Expenses</span>
                <div
                  className="stat-icon"
                  style={{
                    background: "var(--rose-soft)",
                    color: "var(--rose)",
                  }}
                >
                  <ArrowUpRight size={18} />
                </div>
              </div>
              <div className="stat-value" style={{ color: "#fb7185" }}>
                {formatMoney(summary.total_expenses, sym)}
              </div>
              <div className="stat-foot">{data?.period?.label}</div>
            </div>

            <div className="card stat-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="stat-label">Net Balance</span>
                <div
                  className="stat-icon"
                  style={{ background: "var(--sky-soft)", color: "var(--sky)" }}
                >
                  <Wallet size={18} />
                </div>
              </div>
              <div
                className="stat-value"
                style={{
                  color:
                    (summary.net_balance || 0) >= 0 ? "#f1f5f9" : "#fb7185",
                }}
              >
                {formatMoney(summary.net_balance, sym)}
              </div>
              <div className="stat-foot">Income − Expenses</div>
            </div>

            <div className="card stat-card">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="stat-label">Total Savings</span>
                <div
                  className="stat-icon"
                  style={{
                    background: "rgba(99, 102, 241, 0.16)",
                    color: "#818cf8",
                  }}
                >
                  <PiggyBank size={18} />
                </div>
              </div>
              <div className="stat-value" style={{ color: "#a5b4fc" }}>
                {formatMoney(summary.total_savings, sym)}
              </div>
              <div className="stat-foot">Across all savings goals</div>
            </div>
          </div>

          {/* Charts Row 1: Income vs Expense Bar + Expense by Category Pie */}
          <div className="grid-12">
            <div className="card col-span-7">
              <div className="card-header">
                <div>
                  <div className="card-title">Income vs Expense</div>
                  <div className="card-subtitle">
                    6-month cash flow comparison
                  </div>
                </div>
              </div>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={charts.income_vs_expense || []}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.12)"
                    />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        background: "#0d1322",
                        border: "1px solid rgba(148,163,184,0.2)",
                        borderRadius: 10,
                        color: "#f1f5f9",
                      }}
                      formatter={(v) => formatMoney(v, sym)}
                    />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10b981"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="expense"
                      name="Expense"
                      fill="#f43f5e"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card col-span-5">
              <div className="card-header">
                <div>
                  <div className="card-title">Expense by Category</div>
                  <div className="card-subtitle">
                    Where your money went in {data?.period?.label}
                  </div>
                </div>
              </div>
              {(charts.expense_by_category || []).length === 0 ? (
                <div
                  style={{
                    color: "var(--text-muted)",
                    padding: "60px 0",
                    textAlign: "center",
                  }}
                >
                  No expenses recorded for this month.
                </div>
              ) : (
                <div style={{ width: "100%", height: 280 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={charts.expense_by_category}
                        dataKey="amount"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={96}
                        paddingAngle={3}
                      >
                        {charts.expense_by_category.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color || "#6366f1"}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "#0d1322",
                          border: "1px solid rgba(148,163,184,0.2)",
                          borderRadius: 10,
                          color: "#f1f5f9",
                        }}
                        formatter={(v) => formatMoney(v, sym)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Charts Row 2: 12-Month Spending Trend + Top 5 Expense Categories */}
          <div className="grid-12">
            <div className="card col-span-7">
              <div className="card-header">
                <div>
                  <div className="card-title">Monthly Spending Trend</div>
                  <div className="card-subtitle">
                    12-month spending trajectory
                  </div>
                </div>
                <TrendingUp size={18} color="#818cf8" />
              </div>
              <div style={{ width: "100%", height: 250 }}>
                <ResponsiveContainer>
                  <AreaChart data={charts.monthly_spending_trend || []}>
                    <defs>
                      <linearGradient
                        id="spendGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#6366f1"
                          stopOpacity={0.45}
                        />
                        <stop
                          offset="95%"
                          stopColor="#6366f1"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.12)"
                    />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        background: "#0d1322",
                        border: "1px solid rgba(148,163,184,0.2)",
                        borderRadius: 10,
                        color: "#f1f5f9",
                      }}
                      formatter={(v) => formatMoney(v, sym)}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      name="Spent"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      fill="url(#spendGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card col-span-5">
              <div className="card-header">
                <div>
                  <div className="card-title">Top 5 Expense Categories</div>
                  <div className="card-subtitle">{data?.period?.label}</div>
                </div>
              </div>
              {(data?.top_expense_categories || []).length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>
                  No category spending yet.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 14 }}>
                  {data.top_expense_categories.map((cat) => (
                    <div key={cat.name}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "0.86rem",
                          marginBottom: 6,
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{cat.name}</span>
                        <span className="mono">
                          {formatMoney(cat.amount, sym)} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(cat.percentage, 100)}%`,
                            background: cat.color || "#6366f1",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Budget Utilization & Savings Progress */}
          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Monthly Budget Status</div>
                  <div className="card-subtitle">
                    80% warning & exceeded alerts
                  </div>
                </div>
              </div>
              {(data?.budget_utilization || []).length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
                  No budgets configured for {data?.period?.label}.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 14 }}>
                  {data.budget_utilization.map((b) => {
                    const color =
                      b.status === "exceeded"
                        ? "#f43f5e"
                        : b.status === "warning"
                          ? "#f59e0b"
                          : "#10b981";
                    return (
                      <div key={b.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 6,
                            fontSize: "0.86rem",
                          }}
                        >
                          <span style={{ fontWeight: 600 }}>
                            {b.category_name}
                          </span>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <span
                              className="mono"
                              style={{ fontSize: "0.8rem" }}
                            >
                              {formatMoney(b.spent, sym)} /{" "}
                              {formatMoney(b.budget_amount, sym)}
                            </span>
                            {b.status === "exceeded" && (
                              <span className="badge badge-rose">
                                <AlertTriangle size={12} /> Exceeded
                              </span>
                            )}
                            {b.status === "warning" && (
                              <span className="badge badge-amber">
                                <AlertTriangle size={12} /> {b.percentage}%
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min(b.percentage, 100)}%`,
                              background: color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Savings Goals Overview</div>
                  <div className="card-subtitle">
                    Tracked separately from expenses
                  </div>
                </div>
              </div>
              {(data?.savings_progress || []).length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
                  No savings goals created yet.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 14 }}>
                  {data.savings_progress.map((g) => (
                    <div key={g.id}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 6,
                          fontSize: "0.86rem",
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{g.name}</span>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <span className="mono" style={{ fontSize: "0.8rem" }}>
                            {formatMoney(g.current_amount, sym)} /{" "}
                            {formatMoney(g.target_amount, sym)}
                          </span>
                          {g.is_completed && (
                            <span className="badge badge-emerald">
                              <CheckCircle2 size={12} /> Done
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(g.progress_percentage, 100)}%`,
                            background: g.color || "#10b981",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent 10 Transactions */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Recent 10 Transactions</div>
                <div className="card-subtitle">
                  Latest income and expense activity
                </div>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Method</th>
                    <th>Type</th>
                    <th style={{ textAlign: "right" }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recent_transactions || []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        style={{
                          textAlign: "center",
                          color: "var(--text-muted)",
                        }}
                      >
                        No transactions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    data.recent_transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="mono">{tx.transaction_date}</td>
                        <td style={{ fontWeight: 600 }}>{tx.title}</td>
                        <td>{tx.category_name}</td>
                        <td>{tx.payment_method}</td>
                        <td>
                          <span
                            className={`badge ${
                              tx.type === "income"
                                ? "badge-emerald"
                                : "badge-rose"
                            }`}
                          >
                            {tx.type === "income" ? "Income" : "Expense"}
                          </span>
                        </td>
                        <td
                          className="mono"
                          style={{
                            textAlign: "right",
                            fontWeight: 600,
                            color: tx.type === "income" ? "#34d399" : "#fb7185",
                          }}
                        >
                          {tx.type === "income" ? "+" : "-"}
                          {formatMoney(tx.amount, sym)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <TransactionModal
        open={Boolean(modalMode)}
        mode={modalMode || "expense"}
        categories={categories}
        onClose={() => setModalMode(null)}
        onSaved={fetchDashboard}
      />
    </div>
  );
}
