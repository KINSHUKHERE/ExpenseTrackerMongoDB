import React, { useState } from "react";
import { formatCurrency } from "../../utils/format";

const CATEGORY_COLORS = {
  "🍔 Food": "#f97316",
  "🛍️ Shopping": "#ec4899",
  "⛽ Fuel": "#f59e0b",
  "🔌 Bills": "#ef4444",
  "🎮 Entertainment": "#8b5cf6",
  "📚 Education": "#06b6d4",
  "🏥 Healthcare": "#f43f5e",
  "✈️ Travel": "#3b82f6",
  "🏠 Rent": "#6366f1",
  "💳 EMI": "#84cc16",
  "🔄 Subscription": "#14b8a6",
  "⚙️ Others": "#64748b",
  "💼 Salary": "#10b981",
  "💰 Freelance": "#22d3ee",
  "🏢 Business": "#fb923c",
  "📈 Interest": "#a78bfa",
  "🎁 Gift": "#34d399",
};

const FALLBACK_COLORS = [
  "#f43f5e", "#0ea5e9", "#d946ef", "#facc15", "#34d399",
  "#f472b6", "#38bdf8", "#a3e635", "#fbbf24", "#c084fc"
];

export function getCategoryColor(category, index) {
  return CATEGORY_COLORS[category] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export default function CategoryPieChart({ transactions }) {
  const [hovered, setHovered] = useState(null); // { name, val, pct }
  const expenses = transactions.filter((t) => t.amount < 0);

  if (expenses.length === 0) {
    return (
      <div className="chart-card">
        <div className="chart-title">🥧 Category Spending Share</div>
        <div className="chart-container">
          <div className="empty-state">
            <div className="empty-icon">🥧</div>
            <p>No expenses to visualize</p>
          </div>
        </div>
      </div>
    );
  }

  // Aggregate by category
  const categoryMap = {};
  expenses.forEach((t) => {
    const cat = t.category || "⚙️ Others";
    categoryMap[cat] = (categoryMap[cat] || 0) + Math.abs(t.amount);
  });

  const categories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
  const totalSpent = categories.reduce((s, c) => s + c[1], 0);

  const radius = 75;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="chart-card">
      <div className="chart-title">🥧 Category Spending Share</div>
      <div className="chart-container">
        {/* Stack vertically (flexDirection: column) */}
        <div className="pie-wrapper" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px", width: "100%" }}>
          
          {/* Donut SVG Chart */}
          <svg className="pie-svg" viewBox="0 0 200 200" style={{ flexShrink: 0, width: "180px", height: "180px" }}>
            {/* Background Track Guide */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="16"
            />
            {categories.map(([cat, val], i) => {
              const pct = val / totalSpent;
              const dash = pct * circumference;
              const gap = circumference - dash;
              const color = getCategoryColor(cat, i);
              const strokeDashoffset = -offset;
              offset += dash;

              const percentString = ((pct) * 100).toFixed(1);

              return (
                <circle
                  key={cat}
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${gap}`}
                  strokeDashoffset={strokeDashoffset}
                  style={{ 
                    animationDelay: `${i * 0.08}s`,
                    cursor: "pointer",
                    transition: "stroke-width 0.2s ease"
                  }}
                  onMouseEnter={() => setHovered({ name: cat, val, pct: percentString })}
                  onMouseLeave={() => setHovered(null)}
                  strokeWidth={hovered?.name === cat ? "20" : "16"}
                />
              );
            })}
            
            {/* Center Dynamic Vertical Text */}
            <text
              x="100"
              y="96"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize={hovered ? "15" : "16"}
              fontWeight="800"
              fontFamily="Inter, sans-serif"
            >
              {hovered ? formatCurrency(hovered.val) : formatCurrency(totalSpent)}
            </text>
            <text
              x="100"
              y="118"
              textAnchor="middle"
              fill={hovered ? getCategoryColor(hovered.name, categories.findIndex(c => c[0] === hovered.name)) : "var(--text-muted)"}
              fontSize="8"
              fontFamily="Inter, sans-serif"
              fontWeight="700"
              letterSpacing="0.05em"
            >
              {hovered ? `${hovered.name} (${hovered.pct}%)` : "TOTAL SPENT"}
            </text>
          </svg>

          {/* Tabular Progress List (Vertical) */}
          <div className="pie-legend" style={{ width: "100%", display: "flex", flexDirection: "column", gap: "10px" }}>
            {categories.map(([cat, val], i) => {
              const pct = ((val / totalSpent) * 100).toFixed(1);
              const color = getCategoryColor(cat, i);
              const isHovered = hovered?.name === cat;

              return (
                <div 
                  key={cat} 
                  style={{ 
                    display: "flex", 
                    flexDirection: "column",
                    transform: isHovered ? "translateX(4px)" : "none",
                    transition: "transform 0.15s ease",
                    cursor: "pointer"
                  }}
                  onMouseEnter={() => setHovered({ name: cat, val, pct })}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span className="legend-dot" style={{ background: color, margin: 0 }}></span>
                      <span style={{ fontWeight: isHovered ? "700" : "500", color: isHovered ? "var(--text-primary)" : "var(--text-secondary)" }}>
                        {cat}
                      </span>
                    </div>
                    <span style={{ fontWeight: "700", color: isHovered ? color : "var(--text-primary)" }}>
                      {formatCurrency(val)} ({pct}%)
                    </span>
                  </div>
                  <div style={{ width: "100%", height: "6px", background: "var(--bg-input)", borderRadius: "3px", overflow: "hidden" }}>
                    <div 
                      style={{ 
                        height: "100%", 
                        width: `${pct}%`, 
                        background: color, 
                        borderRadius: "3px",
                        transform: isHovered ? "scaleY(1.3)" : "none",
                        transition: "transform 0.15s ease"
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
