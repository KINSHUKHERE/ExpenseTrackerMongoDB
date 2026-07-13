import React from "react";
import { formatCurrency } from "../../utils/format";

export default function Heatmap({ transactions, selectedDate, onSelectDate }) {
  // Aggregate daily expenses (amounts < 0)
  const dailySpend = {};
  transactions.forEach((t) => {
    if (t.amount >= 0) return; // Ignore income
    const dStr = t.date; // YYYY-MM-DD
    if (dStr) {
      dailySpend[dStr] = (dailySpend[dStr] || 0) + Math.abs(t.amount);
    }
  });

  // Generate the last 112 days (16 weeks) to form a perfect 16x7 grid
  const daysToShow = 112;
  const cells = [];
  const now = new Date();

  // Find the closest past Sunday to start a clean grid columns
  const startDayOffset = now.getDay(); // 0 is Sunday, 1 is Monday...
  const totalDaysToGen = daysToShow + startDayOffset;

  for (let i = totalDaysToGen - 1; i >= startDayOffset; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const spent = dailySpend[dateStr] || 0;

    // Determine color scale level (0 to 4)
    let level = 0;
    if (spent > 0) {
      if (spent < 500) level = 1;
      else if (spent < 1500) level = 2;
      else if (spent < 4000) level = 3;
      else level = 4;
    }

    cells.push({
      dateStr,
      dateLabel: d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "2-digit" }),
      dayOfWeek: d.getDay(),
      spent,
      level
    });
  }

  // Group cells into columns of 7 days (Sunday - Saturday)
  const columns = [];
  let currentColumn = [];
  cells.forEach((cell) => {
    currentColumn.push(cell);
    if (currentColumn.length === 7) {
      columns.push(currentColumn);
      currentColumn = [];
    }
  });
  if (currentColumn.length > 0) {
    columns.push(currentColumn);
  }

  const getLevelColor = (level) => {
    switch (level) {
      case 1: return "rgba(16, 185, 129, 0.25)"; // light green
      case 2: return "rgba(16, 185, 129, 0.5)";  // med green
      case 3: return "rgba(16, 185, 129, 0.75)"; // dark green
      case 4: return "rgba(16, 185, 129, 1)";    // bright green
      default: return "var(--border-color)";     // empty
    }
  };

  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span><span className="icon">📅</span> Spending Calendar Heatmap</span>
        {selectedDate && (
          <button
            onClick={() => onSelectDate(null)}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent-blue)",
              fontSize: "0.75rem",
              cursor: "pointer",
              textDecoration: "underline"
            }}
          >
            Clear Date Filter
          </button>
        )}
      </div>

      <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "16px" }}>
        Interactive activity map showing daily spending density over the last 16 weeks. Click a cell to view that day's transactions.
      </p>

      {/* Heatmap Grid Wrapper */}
      <div style={{ display: "flex", overflowX: "auto", paddingBottom: "10px", gap: "3px" }}>
        {/* Row labels */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", fontSize: "0.6rem", color: "var(--text-muted)", paddingRight: "6px", height: "82px", marginTop: "3px" }}>
          <span>Sun</span>
          <span>Tue</span>
          <span>Thu</span>
          <span>Sat</span>
        </div>

        {/* Heatmap Columns */}
        <div style={{ display: "flex", gap: "3.5px" }}>
          {columns.map((col, colIdx) => (
            <div key={colIdx} style={{ display: "flex", flexDirection: "column", gap: "3.5px" }}>
              {col.map((cell) => {
                const isSelected = selectedDate === cell.dateStr;
                return (
                  <div
                    key={cell.dateStr}
                    onClick={() => onSelectDate(isSelected ? null : cell.dateStr)}
                    style={{
                      width: "9.5px",
                      height: "9.5px",
                      background: getLevelColor(cell.level),
                      borderRadius: "2px",
                      cursor: "pointer",
                      border: isSelected ? "1.5px solid var(--text-primary)" : "none",
                      transition: "transform 0.1s ease"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = "scale(1.3)";
                      e.target.style.zIndex = "10";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = "scale(1)";
                      e.target.style.zIndex = "1";
                    }}
                    title={`${cell.dateLabel}: ${cell.spent > 0 ? formatCurrency(cell.spent) : "No spending"}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "10px" }}>
        {selectedDate ? (
          <span style={{ color: "var(--text-primary)", fontWeight: "600" }}>
            🔍 Filtered to: {new Date(selectedDate).toLocaleDateString("en-IN", { dateStyle: "medium" })}
          </span>
        ) : (
          <span />
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span>Less</span>
          <div style={{ width: "9px", height: "9px", background: "var(--border-color)", borderRadius: "2px" }} />
          <div style={{ width: "9px", height: "9px", background: "rgba(16, 185, 129, 0.25)", borderRadius: "2px" }} />
          <div style={{ width: "9px", height: "9px", background: "rgba(16, 185, 129, 0.5)", borderRadius: "2px" }} />
          <div style={{ width: "9px", height: "9px", background: "rgba(16, 185, 129, 0.75)", borderRadius: "2px" }} />
          <div style={{ width: "9px", height: "9px", background: "rgba(16, 185, 129, 1)", borderRadius: "2px" }} />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
