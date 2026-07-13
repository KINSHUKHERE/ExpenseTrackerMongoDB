import React from "react";
import { formatCurrency } from "../../utils/format";

export default function SummaryCards({ transactions, budgets = {} }) {
  // Aggregate KPIs
  const totals = transactions.reduce(
    (acc, t) => {
      if (t.amount > 0) {
        acc.income += t.amount;
      } else {
        acc.expense += Math.abs(t.amount);
      }
      acc.balance += t.amount;
      return acc;
    },
    { income: 0, expense: 0, balance: 0 }
  );

  const savings = totals.income - totals.expense;
  const balanceSign = totals.balance < 0 ? "-" : "";
  const savingsSign = savings < 0 ? "-" : "";

  // Dynamic Greeting
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good Morning";
    if (hr < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const currentMonthName = new Date().toLocaleDateString("en-IN", { month: "long" });

  // Calculate Health Score: savings rate (Savings / Income) * 100
  const savingsRate = totals.income > 0 ? (savings / totals.income) * 100 : 0;
  const healthScore = totals.income > 0 ? Math.max(0, Math.min(100, Math.round(savingsRate))) : 50;

  let healthLabel = "Excellent";
  let healthColor = "var(--accent-green)";
  if (healthScore < 30) {
    healthLabel = "Needs Attention";
    healthColor = "var(--accent-red)";
  } else if (healthScore < 60) {
    healthLabel = "Good";
    healthColor = "var(--accent-yellow)";
  }

  // Calculate MoM differences
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();
  const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
  const prevMonthYear = curMonth === 0 ? curYear - 1 : curYear;

  // Filter previous month data
  const prevMonthTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === prevMonth && d.getFullYear() === prevMonthYear;
  });

  const prevTotals = prevMonthTxns.reduce(
    (acc, t) => {
      if (t.amount > 0) acc.income += t.amount;
      else acc.expense += Math.abs(t.amount);
      return acc;
    },
    { income: 0, expense: 0 }
  );

  // Income Trend
  let incomeTrend = 12.4;
  if (prevTotals.income > 0) {
    incomeTrend = ((totals.income - prevTotals.income) / prevTotals.income) * 100;
  }
  // Expense Trend
  let expenseTrend = -4.8;
  if (prevTotals.expense > 0) {
    expenseTrend = ((totals.expense - prevTotals.expense) / prevTotals.expense) * 100;
  }
  // Savings Trend
  let savingsTrend = 8.2;
  const prevSavings = prevTotals.income - prevTotals.expense;
  if (prevSavings > 0) {
    savingsTrend = ((savings - prevSavings) / prevSavings) * 100;
  }

  // Calculate highest spending category and metrics
  let topCategory = "—";
  let topCategoryTotalSpent = 0;
  let txCount = 0;
  let catDiff = 0;
  let catCompText = "Same as last month";

  const expenses = transactions.filter((t) => t.amount < 0);
  if (expenses.length > 0) {
    const catMap = {};
    expenses.forEach((t) => {
      const cat = t.category || "⚙️ Others";
      catMap[cat] = (catMap[cat] || 0) + Math.abs(t.amount);
    });
    const sortedCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length > 0) {
      topCategory = sortedCats[0][0];
      topCategoryTotalSpent = sortedCats[0][1];
      txCount = expenses.filter((t) => (t.category || "⚙️ Others") === topCategory).length;

      const curMonthCatSpent = transactions
        .filter(t => t.amount < 0 && (t.category || "⚙️ Others") === topCategory && new Date(t.date).getMonth() === curMonth && new Date(t.date).getFullYear() === curYear)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      const prevMonthCatSpent = transactions
        .filter(t => t.amount < 0 && (t.category || "⚙️ Others") === topCategory && new Date(t.date).getMonth() === prevMonth && new Date(t.date).getFullYear() === prevMonthYear)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);

      catDiff = curMonthCatSpent - prevMonthCatSpent;
      if (catDiff > 0) {
        catCompText = `+₹${Math.round(catDiff).toLocaleString("en-IN")} vs last month`;
      } else if (catDiff < 0) {
        catCompText = `-₹${Math.round(Math.abs(catDiff)).toLocaleString("en-IN")} vs last month`;
      }
    }
  }

  // Budget status check
  let isOverBudget = false;
  if (budgets && Object.keys(budgets).length > 0) {
    const curMonthExpensesGroup = {};
    expenses.forEach((t) => {
      if (!t.date) return;
      const d = new Date(t.date);
      if (d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear()) {
        const cat = t.category || "⚙️ Others";
        curMonthExpensesGroup[cat] = (curMonthExpensesGroup[cat] || 0) + Math.abs(t.amount);
      }
    });

    for (const [cat, limit] of Object.entries(budgets)) {
      if (curMonthExpensesGroup[cat] > limit) {
        isOverBudget = true;
        break;
      }
    }
  }

  // Calculate account balances dynamically (mocking base values + actual transactions)
  const baseAccounts = {
    "💵 Cash": 3400,
    "💳 Card": 12000,
    "🏦 Bank": 28000,
    "📲 UPI": 7500
  };

  transactions.forEach((t) => {
    if (!t.payment) return;
    const account = t.payment;
    if (baseAccounts[account] !== undefined) {
      baseAccounts[account] += t.amount;
    }
  });

  return (
    <div style={{ marginBottom: "48px" }}>
      {/* 1. GREETING HERO SECTION */}
      <div 
        style={{ 
          background: "var(--bg-secondary)", 
          border: "1px solid var(--border-color)", 
          borderRadius: "var(--radius-xl)", 
          padding: "36px", 
          marginBottom: "48px",
          position: "relative",
          overflow: "hidden"
        }}
      >
        {/* Subtle Background Glow */}
        <div style={{ position: "absolute", top: "-100px", right: "-100px", width: "300px", height: "300px", borderRadius: "50%", background: "radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, rgba(16, 185, 129, 0) 70%)", pointerEvents: "none" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "24px" }}>
          <div>
            <h1 style={{ fontSize: "2.6rem", fontWeight: "800", color: "var(--text-primary)", letterSpacing: "-0.03em", marginBottom: "8px" }}>
              {getGreeting()}, Kinsh 👋
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", margin: 0 }}>
              Here's your financial summary for {currentMonthName} 2026.
            </p>

            {/* Quick Actions Shortcuts */}
            <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
              <button 
                onClick={() => {
                  const target = document.querySelector("#transactionList");
                  if (target) target.scrollIntoView({ behavior: "smooth" });
                }}
                className="type-btn active-income" 
                style={{ fontSize: "0.75rem", padding: "8px 16px", borderRadius: "20px", border: "none" }}
              >
                📋 View Transactions
              </button>
              <button 
                onClick={() => {
                  window.scrollTo({ top: document.body.scrollHeight / 2, behavior: "smooth" });
                }}
                className="type-btn" 
                style={{ fontSize: "0.75rem", padding: "8px 16px", borderRadius: "20px", borderColor: "var(--border-color)" }}
              >
                🎯 Adjust Budgets
              </button>
            </div>
          </div>

          {/* Financial Health Score widget */}
          <div 
            style={{ 
              background: "rgba(255, 255, 255, 0.02)", 
              border: "1px solid var(--border-color)", 
              borderRadius: "var(--radius-lg)", 
              padding: "20px 24px", 
              minWidth: "220px"
            }}
          >
            <div style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: "600", marginBottom: "6px" }}>
              Financial Health Score
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: "800", color: healthColor, display: "flex", alignItems: "baseline", gap: "4px" }}>
              {healthScore} <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>/100</span>
            </div>
            {/* Progress indicator */}
            <div style={{ width: "100%", height: "4px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "2px", overflow: "hidden", marginTop: "8px" }}>
              <div style={{ height: "100%", width: `${healthScore}%`, background: healthColor }} />
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "8px", fontWeight: "500" }}>
              Score Status: <strong>{healthLabel}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 2. LARGE FINANCIAL OVERVIEW KPI CARDS */}
      <div 
        className="summary-grid" 
        style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", 
          gap: "24px", 
          marginBottom: "48px" 
        }}
      >
        {/* KPI: Balance */}
        <div className="summary-card balance" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: "700" }}>
              Current Balance
            </div>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, var(--accent-blue-glow), rgba(59, 130, 246, 0.02))", display: "flex", alignItems: "center", justifyCenter: "center", flexShrink: 0 }}>
              <span style={{ fontSize: "1rem", margin: "auto" }}>💰</span>
            </div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: "800", color: "var(--text-primary)", letterSpacing: "-0.03em", margin: "16px 0 8px 0" }}>
            {balanceSign}{formatCurrency(totals.balance)}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500" }}>
            <span style={{ color: "var(--accent-green)", fontWeight: "700" }}>On track</span> across all accounts
          </div>
        </div>

        {/* KPI: Income */}
        <div className="summary-card income" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: "700" }}>
              Monthly Income
            </div>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, var(--accent-green-glow), rgba(16, 185, 129, 0.02))", display: "flex", alignItems: "center", justifyCenter: "center", flexShrink: 0 }}>
              <span style={{ fontSize: "1rem", margin: "auto" }}>📈</span>
            </div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: "800", color: "var(--accent-green)", letterSpacing: "-0.03em", margin: "16px 0 8px 0" }}>
            {formatCurrency(totals.income)}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500" }}>
            <span style={{ color: incomeTrend >= 0 ? "var(--accent-green)" : "var(--accent-red)", fontWeight: "700" }}>
              {incomeTrend >= 0 ? "↑" : "↓"} {Math.abs(incomeTrend).toFixed(1)}%
            </span> vs last month
          </div>
        </div>

        {/* KPI: Expenses */}
        <div className="summary-card expense" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: "700" }}>
              Monthly Expenses
            </div>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, var(--accent-red-glow), rgba(239, 68, 68, 0.02))", display: "flex", alignItems: "center", justifyCenter: "center", flexShrink: 0 }}>
              <span style={{ fontSize: "1rem", margin: "auto" }}>📉</span>
            </div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: "800", color: "var(--accent-red)", letterSpacing: "-0.03em", margin: "16px 0 8px 0" }}>
            {formatCurrency(totals.expense)}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500" }}>
            <span style={{ color: expenseTrend <= 0 ? "var(--accent-green)" : "var(--accent-red)", fontWeight: "700" }}>
              {expenseTrend <= 0 ? "↓" : "↑"} {Math.abs(expenseTrend).toFixed(1)}%
            </span> vs last month
          </div>
        </div>

        {/* KPI: Savings */}
        <div className="summary-card savings" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-lg)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: "700" }}>
              Net Savings
            </div>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, rgba(20, 184, 166, 0.15), rgba(20, 184, 166, 0.02))", display: "flex", alignItems: "center", justifyCenter: "center", flexShrink: 0 }}>
              <span style={{ fontSize: "1rem", margin: "auto" }}>🛡️</span>
            </div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: "800", color: "var(--accent-teal)", letterSpacing: "-0.03em", margin: "16px 0 8px 0" }}>
            {savingsSign}{formatCurrency(savings)}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500" }}>
            <span style={{ color: savingsTrend >= 0 ? "var(--accent-green)" : "var(--accent-red)", fontWeight: "700" }}>
              {savingsTrend >= 0 ? "↑" : "↓"} {Math.abs(savingsTrend).toFixed(1)}%
            </span> vs last month
          </div>
        </div>
      </div>

      {/* Additional Stats Section: Top Category & Accounts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
        {/* Enriched Highest Spending Category Card */}
        <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "28px 32px" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "700", letterSpacing: "0.08em" }}>
              Highest Spending Category
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: "800", color: "var(--accent-orange)", margin: "8px 0" }}>
              {topCategory}
            </div>
            {topCategory !== "—" && (
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "4px" }}>
                <span>💰 Total Spent: <strong>{formatCurrency(topCategoryTotalSpent)}</strong> ({((topCategoryTotalSpent / (totals.expense || 1)) * 100).toFixed(0)}% of total)</span>
                <span>📊 Volume: <strong>{txCount} transaction{txCount > 1 ? "s" : ""}</strong></span>
                <span style={{ color: catDiff > 0 ? "var(--accent-red)" : "var(--accent-green)", fontWeight: "600" }}>
                  {catDiff > 0 ? "📈" : "📉"} {catCompText}
                </span>
              </div>
            )}
          </div>
          <span style={{ fontSize: "2.8rem", opacity: 0.25, alignSelf: "flex-start" }}>🔥</span>
        </div>

        {/* Account Balances Grid */}
        <div className="card" style={{ padding: "28px 32px" }}>
          <div style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "700", letterSpacing: "0.08em", marginBottom: "14px" }}>
            Account Balances
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {Object.entries(baseAccounts).map(([account, bal]) => (
              <div
                key={account}
                style={{
                  flex: 1,
                  minWidth: "105px",
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-sm)",
                  padding: "10px 14px",
                  fontSize: "0.75rem"
                }}
              >
                <div style={{ color: "var(--text-secondary)", fontWeight: "500" }}>{account}</div>
                <div style={{ fontWeight: "700", color: bal < 0 ? "var(--accent-red)" : "var(--text-primary)", marginTop: "4px" }}>
                  {bal < 0 ? "-" : ""}{formatCurrency(bal)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
