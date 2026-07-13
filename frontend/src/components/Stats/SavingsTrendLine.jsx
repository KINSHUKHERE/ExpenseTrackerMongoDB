import React from "react";
import { formatCurrency } from "../../utils/format";

export default function SavingsTrendLine({ transactions }) {
  if (transactions.length === 0) {
    return (
      <div className="chart-card" style={{ gridColumn: "span 2", marginTop: "24px" }}>
        <div className="chart-title">📈 Savings Growth Trend</div>
        <div className="chart-container">
          <div className="empty-state">
            <div className="empty-icon">📈</div>
            <p style={{ fontWeight: "600", color: "var(--text-primary)" }}>No trend available yet.</p>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Keep tracking expenses for another month to unlock insights.</p>
          </div>
        </div>
      </div>
    );
  }

  // Aggregate savings chronologically by month
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlySavings = {};

  // Sort transactions chronologically by date
  const sortedTxns = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));

  sortedTxns.forEach((t) => {
    if (!t.date) return;
    const d = new Date(t.date);
    const monthKey = monthNames[d.getMonth()] + " " + d.getFullYear().toString().slice(2);

    if (!monthlySavings[monthKey]) {
      monthlySavings[monthKey] = 0;
    }
    monthlySavings[monthKey] += t.amount; // Adds positive income and negative expense
  });

  const months = Object.entries(monthlySavings);
  if (months.length < 2) {
    return (
      <div className="chart-card" style={{ gridColumn: "span 2", marginTop: "24px" }}>
        <div className="chart-title">📈 Savings Growth Trend</div>
        <div className="chart-container">
          <div className="empty-state">
            <div className="empty-icon">📈</div>
            <p style={{ fontWeight: "600", color: "var(--text-primary)" }}>No trend available yet.</p>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Keep tracking expenses for another month to unlock insights.</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate cumulative savings
  let runningTotal = 0;
  const cumulativeData = months.map(([month, netSavings]) => {
    runningTotal += netSavings;
    return { month, total: runningTotal };
  });

  const totals = cumulativeData.map((d) => d.total);
  const maxTotal = Math.max(...totals, 0);
  const minTotal = Math.min(...totals, 0);
  const range = maxTotal - minTotal || 1;

  // Chart SVG details
  const svgWidth = 500;
  const svgHeight = 200;
  const paddingX = 40;
  const paddingY = 30;

  const getCoordinates = (index, val) => {
    const x = paddingX + (index * (svgWidth - 2 * paddingX)) / (cumulativeData.length - 1);
    // Invert Y coordinate because SVG origin is top-left
    const y = svgHeight - paddingY - ((val - minTotal) * (svgHeight - 2 * paddingY)) / range;
    return { x, y };
  };

  // Generate line path coordinates
  const points = cumulativeData.map((d, i) => getCoordinates(i, d.total));
  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  
  // Generate gradient area coordinates
  const areaD = `
    ${pathD} 
    L ${points[points.length - 1].x} ${svgHeight - paddingY} 
    L ${points[0].x} ${svgHeight - paddingY} 
    Z
  `;

  return (
    <div className="chart-card" style={{ gridColumn: "span 2", marginTop: "24px" }}>
      <div className="chart-title">📈 Cumulative Savings Trend</div>
      <div className="chart-container" style={{ padding: "10px 0" }}>
        <div style={{ width: "100%", position: "relative" }}>
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ overflow: "visible" }}>
            {/* Gradients */}
            <defs>
              <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-teal)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--accent-teal)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid Line (Zero line if there are negative savings) */}
            {minTotal < 0 && (
              <line
                x1={paddingX}
                y1={getCoordinates(0, 0).y}
                x2={svgWidth - paddingX}
                y2={getCoordinates(0, 0).y}
                stroke="var(--border-color)"
                strokeDasharray="4 4"
              />
            )}

            {/* Shaded Area */}
            <path d={areaD} fill="url(#savingsGrad)" />

            {/* Savings Line */}
            <path
              d={pathD}
              fill="none"
              stroke="var(--accent-teal)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: "1000",
                strokeDashoffset: "1000",
                animation: "drawPath 2s ease-out forwards"
              }}
            />

            {/* Data Points */}
            {points.map((p, i) => {
              const item = cumulativeData[i];
              return (
                <g key={i} className="savings-point" style={{ cursor: "pointer" }}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="var(--bg-card)"
                    stroke="var(--accent-teal)"
                    strokeWidth="2.5"
                    style={{ transition: "r 0.15s ease" }}
                  />
                  {/* Label Tooltip */}
                  <title>{`${item.month}: ${formatCurrency(item.total)}`}</title>
                </g>
              );
            })}

            {/* Axis labels */}
            {cumulativeData.map((d, i) => {
              const p = points[i];
              return (
                <text
                  key={i}
                  x={p.x}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="8"
                  fontFamily="Inter, sans-serif"
                  fontWeight="500"
                >
                  {d.month}
                </text>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
