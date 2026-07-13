import React from "react";
import { formatCurrency } from "../../utils/format";

export default function MonthlyComparison({ transactions }) {
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
  const prevYear = curMonth === 0 ? curYear - 1 : curYear;

  const curData = transactions.filter((t) => {
    if (!t.date) return false;
    const d = new Date(t.date);
    return d.getMonth() === curMonth && d.getFullYear() === curYear;
  });

  const prevData = transactions.filter((t) => {
    if (!t.date) return false;
    const d = new Date(t.date);
    return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
  });

  const calculateTotals = (data) => {
    return data.reduce(
      (acc, t) => {
        if (t.amount > 0) acc.income += t.amount;
        else acc.expense += Math.abs(t.amount);
        return acc;
      },
      { income: 0, expense: 0 }
    );
  };

  const curTotals = calculateTotals(curData);
  const prevTotals = calculateTotals(prevData);

  const getMetrics = (cur, prev) => {
    const diff = cur - prev;
    const pct = prev > 0 ? (diff / prev) * 100 : cur > 0 ? 100 : 0;
    return { diff, pct };
  };

  const incMetrics = getMetrics(curTotals.income, prevTotals.income);
  const expMetrics = getMetrics(curTotals.expense, prevTotals.expense);

  // Generate spending insights
  let insightText = "Great! Your cash flows are stable.";
  let insightType = "success";

  if (expMetrics.pct > 15 && curTotals.expense > prevTotals.expense) {
    insightText = `⚠️ Warning: Your expenses increased by ${expMetrics.pct.toFixed(0)}% compared to last month. Watch your spending!`;
    insightType = "warning";
  } else if (expMetrics.pct < -5) {
    insightText = `🎉 Awesome! You spent ${Math.abs(expMetrics.pct).toFixed(0)}% less than last month. Keep it up!`;
    insightType = "success";
  } else if (curTotals.income > prevTotals.income && expMetrics.pct <= 0) {
    insightText = `🚀 Outstanding! Higher income and lower expenses this month. You're building wealth rapidly!`;
    insightType = "success";
  }

  const renderTrend = (diff, pct, isExpense) => {
    const isIncrease = diff > 0;
    if (diff === 0) return <span style={{ color: "var(--text-muted)" }}>0%</span>;

    // For expenses, an increase is bad (red) and decrease is good (green)
    // For income, an increase is good (green) and decrease is bad (red)
    let color = "var(--accent-green)";
    if ((isExpense && isIncrease) || (!isExpense && !isIncrease)) {
      color = "var(--accent-red)";
    }

    return (
      <span style={{ color, fontWeight: "700" }}>
        {isIncrease ? "▲" : "▼"} {Math.abs(pct).toFixed(0)}%
      </span>
    );
  };

  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <div className="card-title">
        <span className="icon">📊</span> Month-over-Month Comparison
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        {/* Income Comparison */}
        <div style={{ background: "var(--bg-input)", padding: "12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Income</div>
          <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "var(--accent-green)", margin: "4px 0" }}>
            {formatCurrency(curTotals.income)}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            Prev: {formatCurrency(prevTotals.income)} ({renderTrend(incMetrics.diff, incMetrics.pct, false)})
          </div>
        </div>

        {/* Expense Comparison */}
        <div style={{ background: "var(--bg-input)", padding: "12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
          <div style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>Expenses</div>
          <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "var(--accent-red)", margin: "4px 0" }}>
            {formatCurrency(curTotals.expense)}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            Prev: {formatCurrency(prevTotals.expense)} ({renderTrend(expMetrics.diff, expMetrics.pct, true)})
          </div>
        </div>
      </div>

      {/* Spending Insights Banner */}
      <div
        style={{
          background: insightType === "warning" ? "rgba(245, 158, 11, 0.08)" : "rgba(16, 185, 129, 0.08)",
          border: `1px solid ${insightType === "warning" ? "var(--accent-yellow)" : "var(--accent-green)"}`,
          padding: "10px 14px",
          borderRadius: "var(--radius-sm)",
          fontSize: "0.8rem",
          color: "var(--text-primary)",
          fontWeight: "500"
        }}
      >
        {insightText}
      </div>
    </div>
  );
}
