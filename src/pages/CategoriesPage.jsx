import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Power, Tags } from "lucide-react";
import api from "../api/client";
import { extractErrorMessage } from "../utils/formatters";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState("expense");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", type: "expense", color: "#6366f1" });
  const [error, setError] = useState("");

  const fetchCategories = useCallback(async () => {
    const res = await api.get("/categories/");
    setCategories(res.data || []);
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await api.patch(`/categories/${editing.id}/`, {
          name: form.name,
          color: form.color,
        });
      } else {
        await api.post("/categories/", {
          name: form.name,
          type: activeTab,
          color: form.color,
        });
      }
      setEditing(null);
      setForm({ name: "", type: activeTab, color: "#6366f1" });
      fetchCategories();
    } catch (err) {
      setError(extractErrorMessage(err, "Could not save category."));
    }
  };

  const handleToggle = async (cat) => {
    await api.post(`/categories/${cat.id}/toggle-active/`);
    fetchCategories();
  };

  const filtered = categories.filter((c) => c.type === activeTab);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className={`btn ${activeTab === "expense" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setActiveTab("expense");
              setEditing(null);
              setForm({ name: "", type: "expense", color: "#6366f1" });
            }}
          >
            Expense Categories
          </button>
          <button
            className={`btn ${activeTab === "income" ? "btn-primary" : "btn-ghost"}`}
            onClick={() => {
              setActiveTab("income");
              setEditing(null);
              setForm({ name: "", type: "income", color: "#10b981" });
            }}
          >
            Income Categories
          </button>
        </div>
        <span className="card-subtitle">
          Deactivate unused categories without losing past transaction history
        </span>
      </div>

      <div className="grid-12">
        <div className="card col-span-5">
          <div className="card-header">
            <div className="card-title">
              {editing ? `Edit "${editing.name}"` : `New ${activeTab} Category`}
            </div>
            <Tags size={18} color="#818cf8" />
          </div>
          {error && <div className="alert-error" style={{ marginBottom: 12 }}>{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Category Name *</label>
              <input
                className="form-control"
                required
                placeholder="e.g. Subscriptions"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Accent Color</label>
              <input
                type="color"
                className="form-control"
                style={{ height: 42, padding: 4 }}
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="btn btn-primary">
                <Plus size={16} />
                <span>{editing ? "Update Category" : "Create Category"}</span>
              </button>
              {editing && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setEditing(null);
                    setForm({ name: "", type: activeTab, color: "#6366f1" });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card col-span-7">
          <div className="card-header">
            <div className="card-title">
              {activeTab === "expense" ? "Expense" : "Income"} Categories ({filtered.length})
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Origin</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cat) => (
                  <tr key={cat.id} style={{ opacity: cat.is_active ? 1 : 0.55 }}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: 999,
                            background: cat.color,
                            display: "inline-block",
                          }}
                        />
                        <span style={{ fontWeight: 600 }}>{cat.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-indigo">
                        {cat.is_default ? "Default" : "Custom"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${cat.is_active ? "badge-emerald" : "badge-rose"}`}>
                        {cat.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        <button
                          className="btn-icon"
                          title="Edit"
                          onClick={() => {
                            setEditing(cat);
                            setForm({ name: cat.name, type: cat.type, color: cat.color });
                          }}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn-icon"
                          title={cat.is_active ? "Deactivate" : "Activate"}
                          onClick={() => handleToggle(cat)}
                        >
                          <Power size={14} color={cat.is_active ? "#fbbf24" : "#34d399"} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
