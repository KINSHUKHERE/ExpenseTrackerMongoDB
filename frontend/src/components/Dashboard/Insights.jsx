import React from "react";

export default function Insights({ transactions, goals = [] }) {
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();
  const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
  const prevMonthYear = curMonth === 0 ? curYear - 1 : curYear;

  // Filter current month expenses
  const curExpenses = transactions.filter(
    (t) => t.amount < 0 && new Date(t.date).getMonth() === curMonth && new Date(t.date).getFullYear() === curYear
  );
  const curTotal = curExpenses.reduce((s, t) => s + Math.abs(t.amount), 0);

  // Filter previous month expenses
  const prevExpenses = transactions.filter(
    (t) => t.amount < 0 && new Date(t.date).getMonth() === prevMonth && new Date(t.date).getFullYear() === prevMonthYear
  );
  const prevTotal = prevExpenses.reduce((s, t) => s + Math.abs(t.amount), 0);

  // 1. Compare Current vs Previous
  let changePercentText = "";
  if (prevTotal > 0) {
    const pct = ((curTotal - prevTotal) / prevTotal) * 100;
    if (pct < 0) {
      changePercentText = `📈 You spent ${Math.abs(pct).toFixed(0)}% less than last month. Keep it up!`;
    } else {
      changePercentText = `📉 You spent ${pct.toFixed(0)}% more than last month. Try to review recent large card payments.`;
    }
  } else {
    changePercentText = `📈 Keep tracking transactions to unlock month-over-month comparisons!`;
  }

  // 2. Top Category percentage share
  let topCategoryText = "";
  if (curTotal > 0) {
    const catMap = {};
    curExpenses.forEach((t) => {
      const cat = t.category || "⚙️ Others";
      catMap[cat] = (catMap[cat] || 0) + Math.abs(t.amount);
    });
    const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    if (sorted.length > 0) {
      const topCat = sorted[0][0];
      const topCatSpent = sorted[0][1];
      const share = ((topCatSpent / curTotal) * 100).toFixed(0);
      topCategoryText = `🍔 ${topCat} accounts for ${share}% of your expenses this month.`;
    }
  } else {
    topCategoryText = `🍔 Category spending share insights will show here once you log expenses.`;
  }

  // 3. Actionable saving tip
  let tipText = "💡 Save money by subscribing to only active streaming services.";
  if (curTotal > 0) {
    const catMap = {};
    curExpenses.forEach((t) => {
      const cat = t.category || "⚙️ Others";
      catMap[cat] = (catMap[cat] || 0) + Math.abs(t.amount);
    });
    const sorted = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    if (sorted.length > 0) {
      const topCat = sorted[0][0];
      tipText = `💡 If you reduce your ${topCat.toLowerCase()} spending by ₹1,000, your net monthly savings will increase!`;
    }
  }

  // 4. Goal completion estimated timeline update
  let goalText = "";
  if (goals && goals.length > 0) {
    const activeGoal = goals[0];
    const remaining = Math.max(activeGoal.target - activeGoal.saved, 0);
    const monthsLeft = activeGoal.contribution > 0 ? Math.ceil(remaining / activeGoal.contribution) : 0;
    if (remaining === 0) {
      goalText = `🎯 You reached your savings goal for "${activeGoal.title}"! 🎉`;
    } else if (monthsLeft > 0) {
      goalText = `🎯 You're on track to reach your "${activeGoal.title}" goal in ${monthsLeft} month${monthsLeft > 1 ? "s" : ""}.`;
    } else {
      goalText = `🎯 Set a monthly contribution for "${activeGoal.title}" to track its completion timeline.`;
    }
  }

  return (
    <div className="card" style={{ marginBottom: "28px" }}>
      <div className="card-title">
        <span className="icon">💡</span> Smart Financial Insights
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "8px" }}>
        {/* Insight Item 1 */}
        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", alignItems: "flex-start", gap: "8px" }}>
          <span>{changePercentText}</span>
        </div>

        {/* Insight Item 2 */}
        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", alignItems: "flex-start", gap: "8px" }}>
          <span>{topCategoryText}</span>
        </div>

        {/* Insight Item 3 */}
        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", alignItems: "flex-start", gap: "8px" }}>
          <span>{tipText}</span>
        </div>

        {/* Insight Item 4 */}
        {goalText && (
          <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", display: "flex", alignItems: "flex-start", gap: "8px" }}>
            <span>{goalText}</span>
          </div>
        )}
      </div>
    </div>
  );
}
