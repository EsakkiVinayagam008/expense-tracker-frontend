import { useCallback, useEffect, useState } from "react";
import { Edit2, Paperclip, Plus, Search, Trash2 } from "lucide-react";
import api from "../api/client";
import TransactionModal from "../components/TransactionModal";
import { useAuth } from "../context/AuthContext";
import { PAYMENT_METHODS, formatMoney } from "../utils/formatters";

export default function TransactionsPage({ mode }) {
  const { user } = useAuth();
  const sym = user?.currency_symbol || "₹";
  const isIncome = mode === "income";
  const endpoint = isIncome ? "/incomes/" : "/expenses/";

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: "",
    category: "",
    payment_method: "",
    date_from: "",
    date_to: "",
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      const [listRes, catRes] = await Promise.all([
        api.get(`${endpoint}?${params.toString()}`),
        api.get("/categories/"),
      ]);
      setItems(listRes.data.results || []);
      setCount(listRes.data.count || 0);
      setCategories(catRes.data || []);
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete this ${mode} record?`)) return;
    await api.delete(`${endpoint}${id}/`);
    fetchData();
  };

  const modeCategories = categories.filter((c) => c.type === mode);
  const totalPages = Math.max(1, Math.ceil(count / 20));

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* Filter & Action Bar */}
      <div className="card" style={{ display: "grid", gap: 14 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="card-title">
              {isIncome ? "Income Management" : "Expense Management"}
            </h2>
            <p className="card-subtitle">
              {count} total {isIncome ? "income" : "expense"} entries
            </p>
          </div>
          <button
            className={`btn ${isIncome ? "btn-emerald" : "btn-rose"}`}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={16} />
            <span>Add {isIncome ? "Income" : "Expense"}</span>
          </button>
        </div>

        <div className="grid-4" style={{ gap: 10 }}>
          <div style={{ position: "relative" }}>
            <Search
              size={15}
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
            />
            <input
              className="form-control"
              style={{ paddingLeft: 34 }}
              placeholder="Search title, description..."
              value={filters.search}
              onChange={(e) => {
                setPage(1);
                setFilters({ ...filters, search: e.target.value });
              }}
            />
          </div>

          <select
            className="form-control"
            value={filters.category}
            onChange={(e) => {
              setPage(1);
              setFilters({ ...filters, category: e.target.value });
            }}
          >
            <option value="">All Categories</option>
            {modeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={filters.payment_method}
            onChange={(e) => {
              setPage(1);
              setFilters({ ...filters, payment_method: e.target.value });
            }}
          >
            <option value="">All Payment Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm.value} value={pm.value}>
                {pm.label}
              </option>
            ))}
          </select>

          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="date"
              className="form-control"
              title="From date"
              value={filters.date_from}
              onChange={(e) => {
                setPage(1);
                setFilters({ ...filters, date_from: e.target.value });
              }}
            />
            <input
              type="date"
              className="form-control"
              title="To date"
              value={filters.date_to}
              onChange={(e) => {
                setPage(1);
                setFilters({ ...filters, date_to: e.target.value });
              }}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Payment Method</th>
                <th>Details</th>
                <th style={{ textAlign: "right" }}>Amount</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No {mode} records match your filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="mono">{item.transaction_date}</td>
                    <td style={{ fontWeight: 600 }}>{item.title}</td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: `${item.category_color}22`,
                          color: item.category_color || "#a5b4fc",
                        }}
                      >
                        {item.category_name}
                      </span>
                    </td>
                    <td>{item.payment_method_label}</td>
                    <td style={{ color: "var(--text-secondary)", maxWidth: 240 }}>
                      {item.description || item.notes || "—"}
                      {!isIncome && item.receipt && (
                        <a
                          href={item.receipt}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            marginLeft: 8,
                            color: "#818cf8",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <Paperclip size={13} /> Receipt
                        </a>
                      )}
                    </td>
                    <td
                      className="mono"
                      style={{
                        textAlign: "right",
                        fontWeight: 700,
                        color: isIncome ? "#34d399" : "#fb7185",
                      }}
                    >
                      {formatMoney(item.amount, sym)}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        <button
                          className="btn-icon"
                          onClick={() => {
                            setEditing(item);
                            setModalOpen(true);
                          }}
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn-icon"
                          onClick={() => handleDelete(item.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} color="#fb7185" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 10,
              marginTop: 14,
            }}
          >
            <button
              className="btn btn-ghost"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              Page {page} of {totalPages}
            </span>
            <button
              className="btn btn-ghost"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        mode={mode}
        initialData={editing}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={fetchData}
      />
    </div>
  );
}
