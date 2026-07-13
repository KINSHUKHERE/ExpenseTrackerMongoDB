import React, { useState } from "react";
import { formatCurrency } from "../../utils/format";

export default function BudgetProgress({ transactions, budgets, onSaveBudget, onDeleteBudget }) {
  const [category, setCategory] = useState("Global");
  const [limit, setLimit] = useState("");

  // Get expenses of the current month
  const currentMonthExpenses = transactions.filter((t) => {
    if (t.amount >= 0) return false;
    if (!t.date) return false;
    const date = new Date(t.date);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const getSpentForCategory = (cat) => {
    const expenses = currentMonthExpenses.filter((t) => cat === "Global" || t.category === cat);
    return expenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!limit || parseFloat(limit) <= 0) return;
    onSaveBudget(category, parseFloat(limit));
    setLimit("");
  };

  const budgetList = Object.entries(budgets);

  return (
    <div className="card" style={{ marginBottom: "28px", padding: "32px" }}>
      <div className="card-title" style={{ fontSize: "1.1rem", fontWeight: "700", marginBottom: "20px" }}>
        <span className="icon">🎯</span> Monthly Budgets Planner
      </div>

      {/* Set Budget Form */}
      <form onSubmit={handleSubmit} className="budget-form" style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "28px" }}>
        <div style={{ flex: 1, minWidth: "160px" }}>
          <select 
            className="form-control" 
            value={category} 
            onChange={(e) => setCategory(e.target.value)} 
            required
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          >
            <option value="Global">Total Monthly Budget</option>
            <optgroup label="Categories">
              <option value="🍔 Food">🍔 Food</option>
              <option value="🛍️ Shopping">🛍️ Shopping</option>
              <option value="⛽ Fuel">⛽ Fuel</option>
              <option value="🔌 Bills">🔌 Bills</option>
              <option value="🎮 Entertainment">🎮 Entertainment</option>
              <option value="📚 Education">📚 Education</option>
              <option value="🏥 Healthcare">🏥 Healthcare</option>
              <option value="✈️ Travel">✈️ Travel</option>
              <option value="🏠 Rent">🏠 Rent</option>
              <option value="💳 EMI">💳 EMI</option>
              <option value="🔄 Subscription">🔄 Subscription</option>
              <option value="⚙️ Others">⚙️ Others</option>
            </optgroup>
          </select>
        </div>
        <div style={{ flex: 1, minWidth: "120px" }}>
          <input
            type="number"
            className="form-control"
            placeholder="Limit (₹)"
            min="1"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            required
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          />
        </div>
        <button 
          type="submit" 
          className="btn-submit" 
          style={{ width: "auto", margin: 0, padding: "0 24px", height: "40px", borderRadius: "8px", fontWeight: "600" }}
        >
          Set Limit
        </button>
      </form>

      {/* Budget Progress Bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {budgetList.length === 0 ? (
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", textAlign: "center", padding: "16px 0" }}>
            No category limits set yet. Add a limit to curb your spending!
          </div>
        ) : (
          budgetList.map(([cat, budgetLimit]) => {
            const spent = getSpentForCategory(cat);
            const pct = budgetLimit > 0 ? (spent / budgetLimit) * 100 : 0;
            const remains = budgetLimit - spent;

            let barColor = "var(--accent-blue)";
            let badgeText = "";
            let badgeStyle = {};

            if (pct >= 100) {
              barColor = "var(--accent-red)";
              badgeText = "Exceeded";
              badgeStyle = { background: "rgba(239, 68, 68, 0.15)", color: "var(--accent-red)" };
            } else if (pct >= 80) { // Orange trigger at 80%
              barColor = "var(--accent-orange)";
              badgeText = "Warning";
              badgeStyle = { background: "rgba(245, 158, 11, 0.15)", color: "var(--accent-orange)" };
            }

            return (
              <div 
                key={cat} 
                style={{ 
                  background: "var(--bg-primary)", 
                  border: "1px solid var(--border-color)", 
                  borderRadius: "var(--radius-md)", 
                  padding: "18px 20px",
                  boxShadow: "var(--shadow-sm)",
                  transition: "var(--transition-normal)"
                }}
                className="budget-card-row"
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", fontWeight: "700", marginBottom: "8px", alignItems: "center" }}>
                  <span>{cat === "Global" ? "🌐 Global Limit" : cat}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {badgeText && (
                      <span
                        style={{
                          fontSize: "0.6rem",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontWeight: "800",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          ...badgeStyle
                        }}
                      >
                        {badgeText}
                      </span>
                    )}
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem", fontWeight: "600" }}>
                      {formatCurrency(spent)} <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: "500" }}>/ {formatCurrency(budgetLimit)}</span>
                    </span>
                    <button
                      onClick={() => onDeleteBudget(cat)}
                      style={{ 
                        background: "none", 
                        border: "none", 
                        cursor: "pointer", 
                        color: "var(--text-muted)", 
                        fontSize: "0.85rem",
                        padding: "2px",
                        marginLeft: "4px"
                      }}
                      title="Remove Budget"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ width: "100%", height: "6px", background: "rgba(255, 255, 255, 0.04)", borderRadius: "3px", overflow: "hidden", position: "relative", marginBottom: "8px" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.min(pct, 100)}%`,
                      background: barColor,
                      borderRadius: "3px",
                      transition: "width 0.4s ease-out"
                    }}
                  />
                </div>

                {/* Info Text */}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500" }}>
                  <span>{pct.toFixed(0)}% Utilized</span>
                  <span style={{ fontWeight: "600", color: remains >= 0 ? "var(--text-secondary)" : "var(--accent-red)" }}>
                    {remains >= 0 ? `${formatCurrency(remains)} remaining` : `${formatCurrency(Math.abs(remains))} over limit`}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
