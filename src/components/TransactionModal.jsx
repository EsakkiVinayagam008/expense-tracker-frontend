import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../api/client";
import { PAYMENT_METHODS, extractErrorMessage } from "../utils/formatters";

export default function TransactionModal({
  open,
  mode, // "income" | "expense"
  initialData,
  categories,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(initialData?.id);
  const filteredCategories = categories.filter(
    (c) => c.type === mode && (c.is_active || c.id === initialData?.category)
  );

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
    payment_method: mode === "income" ? "bank_transfer" : "upi",
    transaction_date: new Date().toISOString().slice(0, 10),
    description: "",
    notes: "",
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setReceiptFile(null);
    if (initialData) {
      setForm({
        title: initialData.title || "",
        amount: initialData.amount || "",
        category: initialData.category || filteredCategories[0]?.id || "",
        payment_method:
          initialData.payment_method || (mode === "income" ? "bank_transfer" : "upi"),
        transaction_date:
          initialData.transaction_date || new Date().toISOString().slice(0, 10),
        description: initialData.description || "",
        notes: initialData.notes || "",
      });
    } else {
      setForm({
        title: "",
        amount: "",
        category: filteredCategories[0]?.id || "",
        payment_method: mode === "income" ? "bank_transfer" : "upi",
        transaction_date: new Date().toISOString().slice(0, 10),
        description: "",
        notes: "",
      });
    }
  }, [open, initialData, mode, categories]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const endpoint = mode === "income" ? "/incomes/" : "/expenses/";
      if (mode === "expense" && receiptFile) {
        const fd = new FormData();
        fd.append("title", form.title);
        fd.append("amount", form.amount);
        fd.append("category", form.category);
        fd.append("payment_method", form.payment_method);
        fd.append("transaction_date", form.transaction_date);
        fd.append("description", form.description);
        fd.append("receipt", receiptFile);
        const cfg = { headers: { "Content-Type": "multipart/form-data" } };
        if (isEdit) await api.patch(`${endpoint}${initialData.id}/`, fd, cfg);
        else await api.post(endpoint, fd, cfg);
      } else {
        const payload = {
          title: form.title,
          amount: form.amount,
          category: Number(form.category),
          payment_method: form.payment_method,
          transaction_date: form.transaction_date,
          description: form.description,
          ...(mode === "income" ? { notes: form.notes } : {}),
        };
        if (isEdit) await api.patch(`${endpoint}${initialData.id}/`, payload);
        else await api.post(endpoint, payload);
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to save transaction."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: 18 }}>
          <div>
            <h2 className="card-title" style={{ fontSize: "1.12rem" }}>
              {isEdit ? "Edit" : "Add"} {mode === "income" ? "Income" : "Expense"}
            </h2>
            <p className="card-subtitle">
              Record {mode === "income" ? "incoming funds" : "a spending entry"}
            </p>
          </div>
          <button className="btn-icon" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="alert-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              className="form-control"
              required
              placeholder={mode === "income" ? "e.g. Monthly Salary" : "e.g. Groceries"}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                className="form-control mono"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                type="date"
                required
                className="form-control"
                value={form.transaction_date}
                onChange={(e) =>
                  setForm({ ...form, transaction_date: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-control"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Payment Method *</label>
              <select
                className="form-control"
                value={form.payment_method}
                onChange={(e) =>
                  setForm({ ...form, payment_method: e.target.value })
                }
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm.value} value={pm.value}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              className="form-control"
              placeholder="Optional details..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          {mode === "income" ? (
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input
                className="form-control"
                placeholder="Reference or client note"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Receipt Attachment (Optional, JPG/PNG/PDF)</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                className="form-control"
                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              />
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : isEdit ? "Update Entry" : "Save Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
