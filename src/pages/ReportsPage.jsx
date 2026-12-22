import { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import api from "../api/client";
import { MONTHS } from "../utils/formatters";

const REPORT_TYPES = [
  { value: "monthly", label: "Monthly Financial Statement" },
  { value: "daily", label: "Daily Income & Expenses" },
  { value: "weekly", label: "Weekly Expense Summary" },
  { value: "yearly", label: "Yearly Financial Summary" },
  { value: "category", label: "Category-wise Expenses" },
  { value: "income_vs_expense", label: "Income vs Expense Report" },
  { value: "budget_utilization", label: "Budget Utilization Report" },
  { value: "savings_progress", label: "Savings Progress Report" },
];

export default function ReportsPage() {
  const now = new Date();
  const [reportType, setReportType] = useState("monthly");
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const buildParams = useCallback(() => {
    const p = new URLSearchParams({
      type: reportType,
      month: String(month),
      year: String(year),
    });
    if (dateFrom) p.set("date_from", dateFrom);
    if (dateTo) p.set("date_to", dateTo);
    return p;
  }, [reportType, month, year, dateFrom, dateTo]);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/?${buildParams().toString()}`);
      setReport(res.data);
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleExport = async (fmt) => {
    const params = buildParams();
    params.set("export_format", fmt);
    const res = await api.get(`/reports/export/?${params.toString()}`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `expense_tracker_${reportType}_${year}_${month}.${fmt}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const years = [];
  for (let y = now.getFullYear() + 1; y >= now.getFullYear() - 4; y--) {
    years.push(y);
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="card" style={{ display: "grid", gap: 14 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="card-title">Financial Reports & Export</h2>
            <p className="card-subtitle">Generate statements and export to Excel, PDF, or CSV</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-emerald" onClick={() => handleExport("xlsx")}>
              <FileSpreadsheet size={16} /> Excel (.xlsx)
            </button>
            <button className="btn btn-rose" onClick={() => handleExport("pdf")}>
              <FileText size={16} /> PDF (.pdf)
            </button>
            <button className="btn btn-ghost" onClick={() => handleExport("csv")}>
              <Download size={16} /> CSV (.csv)
            </button>
          </div>
        </div>

        <div className="grid-4">
          <div className="form-group">
            <label className="form-label">Report Type</label>
            <select
              className="form-control"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              {REPORT_TYPES.map((rt) => (
                <option key={rt.value} value={rt.value}>
                  {rt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Month</label>
            <select
              className="form-control"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Year</label>
            <select
              className="form-control"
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

          <div className="form-group">
            <label className="form-label">Custom Range (Optional)</label>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="date"
                className="form-control"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
              <input
                type="date"
                className="form-control"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">{report?.title || "Report Preview"}</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {(report?.columns || []).map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    Generating report...
                  </td>
                </tr>
              ) : (report?.rows || []).length === 0 ? (
                <tr>
                  <td
                    colSpan={(report?.columns || []).length || 1}
                    style={{ textAlign: "center", color: "var(--text-muted)" }}
                  >
                    No records found for this period.
                  </td>
                </tr>
              ) : (
                report.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={typeof cell === "number" ? "mono" : ""}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
