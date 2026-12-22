import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, PiggyBank, Plus, Trash2 } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { extractErrorMessage, formatMoney } from "../utils/formatters";

export default function SavingsPage() {
  const { user } = useAuth();
  const sym = user?.currency_symbol || "₹";

  const [goals, setGoals] = useState([]);
  const [goalForm, setGoalForm] = useState({
    name: "",
    target_amount: "",
    current_amount: "0",
    target_date: "",
    color: "#10b981",
  });
  const [txModal, setTxModal] = useState(null); // { goal, type }
  const [txForm, setTxForm] = useState({
    amount: "",
    transaction_date: new Date().toISOString().slice(0, 10),
    note: "",
  });
  const [error, setError] = useState("");

  const fetchGoals = useCallback(async () => {
    const res = await api.get("/savings-goals/");
    setGoals(res.data || []);
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/savings-goals/", {
        ...goalForm,
        target_date: goalForm.target_date || null,
      });
      setGoalForm({
        name: "",
        target_amount: "",
        current_amount: "0",
        target_date: "",
        color: "#10b981",
      });
      fetchGoals();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to create savings goal."));
    }
  };

  const handleTransact = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/savings-goals/${txModal.goal.id}/transact/`, {
        transaction_type: txModal.type,
        amount: txForm.amount,
        transaction_date: txForm.transaction_date,
        note: txForm.note,
      });
      setTxModal(null);
      setTxForm({ amount: "", transaction_date: new Date().toISOString().slice(0, 10), note: "" });
      fetchGoals();
    } catch (err) {
      setError(extractErrorMessage(err, "Transaction failed."));
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm("Delete this savings goal?")) return;
    await api.delete(`/savings-goals/${id}/`);
    fetchGoals();
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Create Savings Goal</h2>
            <p className="card-subtitle">
              Savings contributions are tracked separately from expenses to prevent double counting
            </p>
          </div>
          <PiggyBank size={20} color="#34d399" />
        </div>
        {error && <div className="alert-error" style={{ marginBottom: 12 }}>{error}</div>}
        <form onSubmit={handleCreateGoal} className="grid-4" style={{ alignItems: "flex-end" }}>
          <div className="form-group">
            <label className="form-label">Goal Name *</label>
            <input
              className="form-control"
              required
              placeholder="e.g. Emergency Fund"
              value={goalForm.name}
              onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Target Amount *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              className="form-control mono"
              placeholder="50000"
              value={goalForm.target_amount}
              onChange={(e) => setGoalForm({ ...goalForm, target_amount: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Target Date</label>
            <input
              type="date"
              className="form-control"
              value={goalForm.target_date}
              onChange={(e) => setGoalForm({ ...goalForm, target_date: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} />
            <span>Create Goal</span>
          </button>
        </form>
      </div>

      {goals.length === 0 ? (
        <div className="card" style={{ textAlign: "center", color: "var(--text-muted)", padding: 36 }}>
          No savings goals yet. Create your first goal above!
        </div>
      ) : (
        <div className="grid-2">
          {goals.map((g) => (
            <div className="card" key={g.id} style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: "1.06rem", fontWeight: 700 }}>{g.name}</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                    {g.target_date ? `Target Date: ${g.target_date}` : "No target date"}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {g.is_completed ? (
                    <span className="badge badge-emerald">
                      <CheckCircle2 size={12} /> Completed
                    </span>
                  ) : (
                    <span className="badge badge-indigo">{g.progress_percentage}%</span>
                  )}
                  <button className="btn-icon" onClick={() => handleDeleteGoal(g.id)}>
                    <Trash2 size={14} color="#fb7185" />
                  </button>
                </div>
              </div>

              <div className="progress-track" style={{ height: 10 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(g.progress_percentage, 100)}%`,
                    background: g.color || "#10b981",
                  }}
                />
              </div>

              <div className="grid-3" style={{ fontSize: "0.84rem" }}>
                <div>
                  <div style={{ color: "var(--text-muted)" }}>Saved</div>
                  <div className="mono" style={{ fontWeight: 700, color: "#34d399" }}>
                    {formatMoney(g.current_amount, sym)}
                  </div>
                </div>
                <div>
                  <div style={{ color: "var(--text-muted)" }}>Target</div>
                  <div className="mono" style={{ fontWeight: 700 }}>
                    {formatMoney(g.target_amount, sym)}
                  </div>
                </div>
                <div>
                  <div style={{ color: "var(--text-muted)" }}>Remaining</div>
                  <div className="mono" style={{ fontWeight: 700 }}>
                    {formatMoney(g.remaining_amount, sym)}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  className="btn btn-emerald"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setError("");
                    setTxModal({ goal: g, type: "contribution" });
                  }}
                >
                  <ArrowDownLeft size={15} /> Contribute
                </button>
                <button
                  className="btn btn-rose"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setError("");
                    setTxModal({ goal: g, type: "withdrawal" });
                  }}
                >
                  <ArrowUpRight size={15} /> Withdraw
                </button>
              </div>

              {(g.recent_transactions || []).length > 0 && (
                <div
                  style={{
                    borderTop: "1px solid var(--border-subtle)",
                    paddingTop: 10,
                    display: "grid",
                    gap: 6,
                  }}
                >
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    Recent Activity
                  </div>
                  {g.recent_transactions.slice(0, 3).map((tx) => (
                    <div
                      key={tx.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span>
                        {tx.transaction_date} ·{" "}
                        {tx.note || (tx.transaction_type === "contribution" ? "Contribution" : "Withdrawal")}
                      </span>
                      <span
                        className="mono"
                        style={{
                          color: tx.transaction_type === "contribution" ? "#34d399" : "#fb7185",
                          fontWeight: 600,
                        }}
                      >
                        {tx.transaction_type === "contribution" ? "+" : "-"}
                        {formatMoney(tx.amount, sym)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {txModal && (
        <div className="modal-overlay" onClick={() => setTxModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="card-title" style={{ marginBottom: 14 }}>
              {txModal.type === "contribution" ? "Add Contribution to" : "Withdraw from"}{" "}
              {txModal.goal.name}
            </h3>
            {error && <div className="alert-error" style={{ marginBottom: 12 }}>{error}</div>}
            <form onSubmit={handleTransact} style={{ display: "grid", gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Amount *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className="form-control mono"
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input
                  type="date"
                  required
                  className="form-control"
                  value={txForm.transaction_date}
                  onChange={(e) => setTxForm({ ...txForm, transaction_date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Note</label>
                <input
                  className="form-control"
                  placeholder="Optional note"
                  value={txForm.note}
                  onChange={(e) => setTxForm({ ...txForm, note: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setTxModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
