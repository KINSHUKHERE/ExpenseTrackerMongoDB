import React from "react";
import { formatCurrency } from "../../utils/format";

export default function Reports({ transactions }) {
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Filter current month transactions
  const currentMonthData = transactions.filter((t) => {
    if (!t.date) return false;
    const d = new Date(t.date);
    return d.getMonth() === curMonth && d.getFullYear() === curYear;
  });

  const totals = currentMonthData.reduce(
    (acc, t) => {
      if (t.amount > 0) acc.income += t.amount;
      else acc.expense += Math.abs(t.amount);
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const savings = totals.income - totals.expense;
  const savingsSign = savings < 0 ? "-" : "";

  // Highest Spending Category
  let topCategory = "—";
  const expensesOnly = currentMonthData.filter((t) => t.amount < 0);
  if (expensesOnly.length > 0) {
    const catMap = {};
    expensesOnly.forEach((t) => {
      const cat = t.category || "Others";
      catMap[cat] = (catMap[cat] || 0) + Math.abs(t.amount);
    });
    const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    topCategory = sorted[0][0];
  }

  // Highest Single Expense
  let highestExpenseLabel = "—";
  let highestExpenseAmount = 0;
  if (expensesOnly.length > 0) {
    const sortedExpenses = [...expensesOnly].sort((a, b) => a.amount - b.amount); // most negative first
    highestExpenseLabel = sortedExpenses[0].category + ` (${sortedExpenses[0].note || "Expense"})`;
    highestExpenseAmount = Math.abs(sortedExpenses[0].amount);
  }

  // Average Daily Spending
  const elapsedDays = now.getDate();
  const avgDailySpending = totals.expense / elapsedDays;

  return (
    <div className="card" style={{ gridColumn: "span 2", marginBottom: "24px" }}>
      <div className="card-title">
        <span className="icon">📋</span> Automatic Monthly Report — {monthNames[curMonth]} {curYear}
      </div>

      <div className="stat-summary-grid">
        {/* KPI: Income */}
        <div style={{ background: "var(--bg-input)", padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Monthly Income</div>
          <div style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--accent-green)", marginTop: "4px" }}>
            {formatCurrency(totals.income)}
          </div>
        </div>

        {/* KPI: Expenses */}
        <div style={{ background: "var(--bg-input)", padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Monthly Expenses</div>
          <div style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--accent-red)", marginTop: "4px" }}>
            {formatCurrency(totals.expense)}
          </div>
        </div>

        {/* KPI: Savings */}
        <div style={{ background: "var(--bg-input)", padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Net Savings</div>
          <div style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--accent-teal)", marginTop: "4px" }}>
            {savingsSign}{formatCurrency(savings)}
          </div>
        </div>

        {/* KPI: Avg Daily Spend */}
        <div style={{ background: "var(--bg-input)", padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Avg Daily Spending</div>
          <div style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--accent-blue)", marginTop: "4px" }}>
            {formatCurrency(avgDailySpending)}
          </div>
        </div>

        {/* KPI: Top Category */}
        <div style={{ background: "var(--bg-input)", padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Top Spending Category</div>
          <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "var(--accent-orange)", marginTop: "4px" }}>
            {topCategory}
          </div>
        </div>

        {/* KPI: Highest Single Purchase */}
        <div style={{ background: "var(--bg-input)", padding: "14px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.7rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Largest Single Purchase</div>
          <div style={{ fontSize: "1.1rem", fontWeight: "800", color: "var(--accent-purple)", marginTop: "4px" }}>
            {highestExpenseAmount > 0 ? `${highestExpenseLabel} for ${formatCurrency(highestExpenseAmount)}` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
