import React from "react";
import { formatCurrency } from "../../utils/format";

export default function MiniStats({ transactions }) {
  const expenses = transactions.filter((t) => t.amount < 0);
  const categories = new Set(expenses.map((t) => t.category));

  const totalCount = transactions.length;
  const categoryCount = categories.size;

  let avgExpense = "₹0";
  let topCategory = "—";

  if (expenses.length > 0) {
    const avgVal = expenses.reduce((s, t) => s + Math.abs(t.amount), 0) / expenses.length;
    avgExpense = formatCurrency(avgVal);

    const catMap = {};
    expenses.forEach((t) => {
      const cat = t.category || "Other";
      catMap[cat] = (catMap[cat] || 0) + Math.abs(t.amount);
    });
    const sortedCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length > 0) {
      // Remove emojis to match the original style (e.g. "🍔 Food" -> "Food")
      topCategory = sortedCats[0][0].replace(/[^\w\s]/g, "").trim();
    }
  }

  return (
    <div className="stat-summary-grid">
      <div className="stat-mini-card">
        <div className="stat-icon">📊</div>
        <div className="stat-num">{totalCount}</div>
        <div className="stat-label">Transactions</div>
      </div>
      <div className="stat-mini-card">
        <div className="stat-icon">📂</div>
        <div className="stat-num">{categoryCount}</div>
        <div className="stat-label">Categories</div>
      </div>
      <div className="stat-mini-card">
        <div className="stat-icon">💸</div>
        <div className="stat-num">{avgExpense}</div>
        <div className="stat-label">Avg Expense</div>
      </div>
      <div className="stat-mini-card">
        <div className="stat-icon">🔥</div>
        <div className="stat-num">{topCategory}</div>
        <div className="stat-label">Top Spending</div>
      </div>
    </div>
  );
}
