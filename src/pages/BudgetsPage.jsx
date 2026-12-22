import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Edit2, Plus, Trash2 } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { MONTHS, extractErrorMessage, formatMoney } from "../utils/formatters";

export default function BudgetsPage() {
  const { user } = useAuth();
  const sym = user?.currency_symbol || "₹";
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ category: "", amount: "" });
  const [editingBudget, setEditingBudget] = useState(null);
  const [error, setError] = useState("");

  const fetchBudgets = useCallback(async () => {
    const [bRes, cRes] = await Promise.all([
      api.get(`/budgets/?month=${month}&year=${year}`),
      api.get("/categories/?type=expense&is_active=true"),
    ]);
    setBudgets(bRes.data || []);
    setCategories(cRes.data || []);
  }, [month, year]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingBudget) {
        await api.patch(`/budgets/${editingBudget.id}/`, {
          amount: form.amount,
        });
        setEditingBudget(null);
      } else {
        await api.post("/budgets/", {
          category: form.category ? Number(form.category) : null,
          month,
          year,
          amount: form.amount,
        });
      }
      setForm({ category: "", amount: "" });
      fetchBudgets();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to save budget."));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this budget?")) return;
    await api.delete(`/budgets/${id}/`);
    fetchBudgets();
  };

  const years = [];
  for (let y = now.getFullYear() + 1; y >= now.getFullYear() - 4; y--) {
    years.push(y);
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 className="card-title">Monthly Budget Management</h2>
          <p className="card-subtitle">
            Set overall & category spending limits. Warnings trigger at 80% usage.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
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
        </div>
      </div>

      {/* Add Budget Form */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 12 }}>
          {editingBudget
            ? `Edit Budget: ${editingBudget.category_name}`
            : `Set Budget for ${MONTHS.find((m) => m.value === month)?.label} ${year}`}
        </div>
        {error && <div className="alert-error" style={{ marginBottom: 12 }}>{error}</div>}
        <form
          onSubmit={handleCreate}
          style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}
        >
          <div className="form-group" style={{ flex: "1 1 220px" }}>
            <label className="form-label">Scope / Category</label>
            <select
              className="form-control"
              disabled={Boolean(editingBudget)}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="">Overall Monthly Budget (All Expenses)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: "1 1 180px" }}>
            <label className="form-label">Monthly Limit *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              className="form-control mono"
              placeholder="5000.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
            <span>{editingBudget ? "Update Budget" : "Save Budget"}</span>
          </button>
          {editingBudget && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditingBudget(null);
                setForm({ category: "", amount: "" });
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* Budget Cards */}
      {budgets.length === 0 ? (
        <div className="card" style={{ color: "var(--text-muted)", textAlign: "center", padding: 36 }}>
          No budgets set for this month yet.
        </div>
      ) : (
        <div className="grid-2">
          {budgets.map((b) => {
            const barColor =
              b.status === "exceeded"
                ? "#f43f5e"
                : b.status === "warning"
                ? "#f59e0b"
                : "#10b981";
            return (
              <div className="card" key={b.id} style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "1.02rem" }}>{b.category_name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                      {MONTHS.find((m) => m.value === b.month)?.label} {b.year}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {b.status === "exceeded" && (
                      <span className="badge badge-rose">
                        <AlertTriangle size={12} /> Exceeded
                      </span>
                    )}
                    {b.status === "warning" && (
                      <span className="badge badge-amber">
                        <AlertTriangle size={12} /> 80%+ Used
                      </span>
                    )}
                    {b.status === "normal" && (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={12} /> On Track
                      </span>
                    )}
                    <button
                      className="btn-icon"
                      onClick={() => {
                        setEditingBudget(b);
                        setForm({
                          category: b.category ? String(b.category) : "",
                          amount: String(b.amount),
                        });
                      }}
                      title="Edit limit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button className="btn-icon" onClick={() => handleDelete(b.id)} title="Delete">
                      <Trash2 size={14} color="#fb7185" />
                    </button>
                  </div>
                </div>

                <div className="progress-track" style={{ height: 10 }}>
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(b.percentage, 100)}%`, background: barColor }}
                  />
                </div>

                <div className="grid-3" style={{ gap: 8, fontSize: "0.84rem" }}>
                  <div>
                    <div style={{ color: "var(--text-muted)" }}>Budget</div>
                    <div className="mono" style={{ fontWeight: 700 }}>{formatMoney(b.amount, sym)}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--text-muted)" }}>Spent ({b.percentage}%)</div>
                    <div className="mono" style={{ fontWeight: 700, color: "#fb7185" }}>
                      {formatMoney(b.spent, sym)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "var(--text-muted)" }}>Remaining</div>
                    <div
                      className="mono"
                      style={{ fontWeight: 700, color: b.remaining < 0 ? "#fb7185" : "#34d399" }}
                    >
                      {formatMoney(b.remaining, sym)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
