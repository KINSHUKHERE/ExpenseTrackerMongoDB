import React, { useState } from "react";
import { formatCurrency } from "../../utils/format";

export default function TransactionList({
  transactions,
  onDeleteTransaction,
  onDeleteBulkTransactions,
  isLoading,
  showFilters = false,
  onToggleFilters = null
}) {
  const [selectedIds, setSelectedIds] = useState([]);

  // Render transactions as-is (parent manages sorting and filtering)
  const sortedTransactions = transactions;

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(sortedTransactions.map((t) => t._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} transactions?`)) {
      const success = await onDeleteBulkTransactions(selectedIds);
      if (success) setSelectedIds([]);
    }
  };

  const exportToCSV = (transactionsToExport) => {
    if (transactionsToExport.length === 0) return;

    const headers = ["Date", "Category", "Type", "Note", "Account", "Amount (INR)"];
    const rows = transactionsToExport.map((t) => [
      t.date || "",
      t.category || "",
      t.amount > 0 ? "Income" : "Expense",
      t.note || "",
      t.payment || "",
      Math.abs(t.amount)
    ]);

    const csvContent = [headers, ...rows]
      .map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `expense_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkExport = () => {
    const selectedTxns = transactions.filter((t) => selectedIds.includes(t._id));
    exportToCSV(selectedTxns);
  };

  if (isLoading) {
    return (
      <div className="card" style={{ padding: "32px" }}>
        <div className="card-title">
          <span className="icon">📋</span> Transactions History
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: "32px", position: "relative" }}>
      <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <span style={{ fontSize: "1.1rem", fontWeight: "700" }}><span className="icon">📋</span> Ledger Feed</span>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {onToggleFilters && (
            <button
              onClick={onToggleFilters}
              className="type-btn"
              style={{
                fontSize: "0.75rem",
                padding: "8px 16px",
                borderRadius: "20px",
                borderColor: showFilters ? "var(--accent-blue)" : "var(--border-color)",
                color: showFilters ? "var(--accent-blue)" : "var(--text-secondary)",
                fontWeight: "600"
              }}
            >
              🔍 {showFilters ? "Hide Filters" : "Filters"}
            </button>
          )}
          {transactions.length > 0 && (
            <button
              onClick={() => exportToCSV(transactions)}
              className="type-btn active-income"
              style={{ fontSize: "0.75rem", padding: "8px 16px", border: "none", borderRadius: "20px", fontWeight: "600" }}
            >
              📥 Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Bulk Action Controls */}
      {selectedIds.length > 0 && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "rgba(255, 255, 255, 0.02)",
            border: "1px solid var(--border-hover)",
            padding: "12px 18px",
            borderRadius: "var(--radius-md)",
            marginBottom: "24px",
            animation: "pageIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)"
          }}
        >
          <span style={{ fontSize: "0.8rem", fontWeight: "700", color: "var(--text-primary)" }}>
            {selectedIds.length} Transactions Selected
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={handleBulkExport}
              className="type-btn"
              style={{ fontSize: "0.75rem", padding: "6px 12px", borderRadius: "6px", textTransform: "none", color: "var(--accent-blue)", borderColor: "rgba(59, 130, 246, 0.2)" }}
            >
              📥 Export CSV
            </button>
            <button
              onClick={handleBulkDelete}
              className="type-btn"
              style={{ fontSize: "0.75rem", padding: "6px 12px", borderRadius: "6px", textTransform: "none", color: "var(--accent-red)", borderColor: "rgba(239, 68, 68, 0.2)" }}
            >
              🗑️ Delete
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="type-btn"
              style={{ fontSize: "0.75rem", padding: "6px 12px", borderRadius: "6px", textTransform: "none" }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* List Header Checkbox */}
      {sortedTransactions.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 20px", background: "var(--bg-input)", borderBottom: "1px solid var(--border-color)", borderTopLeftRadius: "var(--radius-md)", borderTopRightRadius: "var(--radius-md)" }}>
          <input
            type="checkbox"
            checked={selectedIds.length === sortedTransactions.length && sortedTransactions.length > 0}
            onChange={handleSelectAll}
            style={{ cursor: "pointer", width: "16px", height: "16px" }}
          />
          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Select All Transactions
          </span>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
        {sortedTransactions.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>📭</div>
            <p style={{ fontWeight: "600", color: "var(--text-primary)", margin: 0 }}>No transactions logged.</p>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Start adding expenses to populate your ledger feed.</p>
          </div>
        ) : (
          sortedTransactions.map((t, index) => {
            const isIncome = t.amount > 0;
            const isChecked = selectedIds.includes(t._id);
            
            // Format short date (e.g. "13 Jul")
            const dateObj = t.createdAt ? new Date(t.createdAt) : (t.date ? new Date(t.date) : new Date());
            const shortDateStr = dateObj.toLocaleDateString("en-IN", { month: "short", day: "numeric" });

            return (
              <div
                key={t._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "14px 20px",
                  background: isChecked ? "var(--bg-card-hover)" : "rgba(255, 255, 255, 0.01)",
                  border: "1px solid var(--border-color)",
                  borderColor: isChecked ? "var(--border-hover)" : "var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  transition: "var(--transition-normal)",
                  animation: `pageIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.02}s backwards`
                }}
                className="txn-feed-row"
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleSelectOne(t._id)}
                  style={{ cursor: "pointer", marginRight: "12px", width: "16px", height: "16px", flexShrink: 0 }}
                />

                {/* Bank icon indicator */}
                <div 
                  style={{ 
                    width: "40px", 
                    height: "40px", 
                    borderRadius: "50%", 
                    background: isIncome ? "rgba(34, 197, 94, 0.08)" : "rgba(239, 68, 68, 0.08)", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    fontSize: "1.1rem", 
                    marginRight: "16px", 
                    flexShrink: 0 
                  }}
                >
                  {isIncome ? "📥" : "📤"}
                </div>

                {/* Ledger Details */}
                <div style={{ flex: 1, minWidth: 0, paddingRight: "16px" }}>
                  <div style={{ fontSize: "0.925rem", fontWeight: "600", color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {t.category || "General"}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "6px" }}>
                    <span>📝 {t.note || "—"}</span>
                    <span>•</span>
                    <span style={{ color: "var(--text-secondary)" }}>💳 {t.payment || "Cash"}</span>
                  </div>
                </div>

                {/* Bank status & Date */}
                <div className="txn-meta-right">
                  <span className="txn-date-label" style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "500" }}>
                    {shortDateStr}
                  </span>
                  
                  <span 
                    className="txn-badge-pill"
                    style={{ 
                      fontSize: "0.65rem", 
                      padding: "3px 8px", 
                      borderRadius: "6px", 
                      background: isIncome ? "rgba(34, 197, 94, 0.08)" : "rgba(239, 68, 68, 0.08)", 
                      color: isIncome ? "var(--accent-green)" : "var(--accent-red)", 
                      fontWeight: "700", 
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      display: "inline-block"
                    }}
                  >
                    {isIncome ? "Credit" : "Debit"}
                  </span>

                  {/* Ledger Value */}
                  <span 
                    className="txn-amount-val"
                    style={{ 
                      fontSize: "1.05rem", 
                      fontWeight: "700", 
                      color: isIncome ? "var(--accent-green)" : "var(--text-primary)", 
                      minWidth: "90px", 
                      textAlign: "right" 
                    }}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </span>

                  {/* Delete Trigger */}
                  <button
                    onClick={() => onDeleteTransaction(t._id)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.95rem",
                      color: "var(--text-muted)",
                      padding: "4px",
                      marginLeft: "4px",
                      opacity: 0.7,
                      transition: "opacity 0.2s"
                    }}
                    title="Delete record"
                    onMouseOver={(e) => e.target.style.opacity = 1}
                    onMouseOut={(e) => e.target.style.opacity = 0.7}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
