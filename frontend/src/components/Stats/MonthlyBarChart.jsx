import React, { useState } from "react";
import { formatCurrency } from "../../utils/format";

export default function MonthlyBarChart({ transactions }) {
  const [hoveredIndex, setHoveredIndex] = useState(null); // { index, type: 'income'|'expense' }

  if (transactions.length === 0) {
    return (
      <div className="chart-card" style={{ padding: "32px" }}>
        <div className="chart-title" style={{ fontSize: "1.05rem", fontWeight: "700" }}>📊 Cash Flow Comparison</div>
        <div className="chart-container" style={{ minHeight: "220px" }}>
          <div className="empty-state" style={{ padding: "48px 0" }}>
            <div className="empty-icon">📊</div>
            <p style={{ fontWeight: "600", color: "var(--text-primary)" }}>No transaction data available yet.</p>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Add income and expenses to view your monthly cash flow analysis.</p>
          </div>
        </div>
      </div>
    );
  }

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthMap = {};

  transactions.forEach((t) => {
    if (!t.date) return;
    const d = new Date(t.date);
    const monthKey = monthNames[d.getMonth()] + " " + d.getFullYear().toString().slice(2);

    if (!monthMap[monthKey]) {
      monthMap[monthKey] = { income: 0, expense: 0 };
    }

    if (t.amount > 0) {
      monthMap[monthKey].income += t.amount;
    } else {
      monthMap[monthKey].expense += Math.abs(t.amount);
    }
  });

  const months = Object.entries(monthMap);
  
  // Find max value to scale the bars
  let maxVal = 0;
  months.forEach(([_, val]) => {
    if (val.income > maxVal) maxVal = val.income;
    if (val.expense > maxVal) maxVal = val.expense;
  });

  return (
    <div className="chart-card" style={{ padding: "32px", position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px", flexWrap: "wrap", gap: "12px" }}>
        <div className="chart-title" style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0 }}>
          📊 Monthly Cash Flow (Income vs Expenses)
        </div>
        
        {/* Custom Legend */}
        <div style={{ display: "flex", gap: "16px", fontSize: "0.75rem", fontWeight: "600" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--accent-green)" }} />
            <span style={{ color: "var(--text-secondary)" }}>Income</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--accent-red)" }} />
            <span style={{ color: "var(--text-secondary)" }}>Expenses</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--accent-teal)" }} />
            <span style={{ color: "var(--text-secondary)" }}>Savings</span>
          </div>
        </div>
      </div>

      <div className="chart-container" style={{ position: "relative", minHeight: "220px", paddingBottom: "30px" }}>
        
        {/* Background dotted grid guides */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: "30px", display: "flex", flexDirection: "column", justifyContent: "space-between", pointerEvents: "none", zIndex: 1 }}>
          <div style={{ borderBottom: "1px dashed rgba(255,255,255,0.03)", width: "100%" }} />
          <div style={{ borderBottom: "1px dashed rgba(255,255,255,0.03)", width: "100%" }} />
          <div style={{ borderBottom: "1px dashed rgba(255,255,255,0.03)", width: "100%" }} />
          <div style={{ borderBottom: "1px dashed rgba(255,255,255,0.03)", width: "100%" }} />
        </div>

        {/* Bars Container */}
        <div className="bar-chart" style={{ width: "100%", height: "200px", gap: "24px", position: "relative", zIndex: 2, display: "flex", alignItems: "flex-end" }}>
          {months.map(([month, val], i) => {
            const incHeight = maxVal > 0 ? (val.income / maxVal) * 100 : 0;
            const expHeight = maxVal > 0 ? (val.expense / maxVal) * 100 : 0;
            const savingsAmt = val.income - val.expense;

            const isIncHovered = hoveredIndex?.index === i && hoveredIndex?.type === "income";
            const isExpHovered = hoveredIndex?.index === i && hoveredIndex?.type === "expense";

            return (
              <div className="bar-group" key={month} style={{ flex: 1, minWidth: "50px", height: "100%" }}>
                
                {/* Side-by-side Comparative Pillars */}
                <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "flex-end", gap: "4px" }}>
                  
                  {/* Income Pillar (Green) */}
                  <div
                    className="bar"
                    style={{
                      flex: 1,
                      height: `${Math.max(incHeight, 4)}%`,
                      background: "linear-gradient(to top, var(--accent-green), #059669)",
                      borderRadius: "6px 6px 2px 2px",
                      position: "relative",
                      transition: "var(--transition-normal)",
                      boxShadow: isIncHovered ? "0 0 20px rgba(16, 185, 129, 0.3)" : "none",
                      transform: isIncHovered ? "scaleY(1.05)" : "none",
                      transformOrigin: "bottom"
                    }}
                    onMouseEnter={() => setHoveredIndex({ index: i, type: "income" })}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    <div className="bar-tooltip" style={{ bottom: "100%", left: "50%", opacity: isIncHovered ? 1 : 0, transition: "var(--transition-fast)" }}>
                      Inc: {formatCurrency(val.income)}
                    </div>
                  </div>

                  {/* Expense Pillar (Red) */}
                  <div
                    className="bar"
                    style={{
                      flex: 1,
                      height: `${Math.max(expHeight, 4)}%`,
                      background: "linear-gradient(to top, var(--accent-red), #dc2626)",
                      borderRadius: "6px 6px 2px 2px",
                      position: "relative",
                      transition: "var(--transition-normal)",
                      boxShadow: isExpHovered ? "0 0 20px rgba(239, 68, 68, 0.3)" : "none",
                      transform: isExpHovered ? "scaleY(1.05)" : "none",
                      transformOrigin: "bottom"
                    }}
                    onMouseEnter={() => setHoveredIndex({ index: i, type: "expense" })}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    <div className="bar-tooltip" style={{ bottom: "100%", left: "50%", opacity: isExpHovered ? 1 : 0, transition: "var(--transition-fast)" }}>
                      Exp: {formatCurrency(val.expense)}
                    </div>
                  </div>
                </div>

                {/* Subtitle labels & net savings indicators */}
                <div style={{ marginTop: "10px", textAlign: "center", display: "flex", flexDirection: "column", gap: "2px" }}>
                  <div style={{ fontSize: "0.65rem", fontWeight: "700", color: savingsAmt >= 0 ? "var(--accent-teal)" : "var(--accent-red)" }}>
                    {savingsAmt >= 0 ? "+" : ""}{formatCurrency(savingsAmt)}
                  </div>
                  <div className="bar-label" style={{ fontSize: "0.7rem", fontWeight: "600", color: "var(--text-muted)" }}>{month}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
