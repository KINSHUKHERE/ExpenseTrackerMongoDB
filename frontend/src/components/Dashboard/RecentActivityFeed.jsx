import React from "react";

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 5) return "Just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const getActivityColor = (message) => {
  const text = message.toLowerCase();
  if (text.includes("deleted") || text.includes("removed")) {
    return "var(--accent-red)"; // Red
  }
  if (text.includes("added")) {
    // If it's a negative amount in log text, it's an expense
    if (text.includes("-") || text.includes("expense")) {
      return "var(--accent-red)"; // Red
    }
    return "var(--accent-green)"; // Green (Income additions)
  }
  if (text.includes("budget")) {
    return "var(--accent-orange)"; // Orange/Yellow
  }
  if (text.includes("goal") || text.includes("savings")) {
    return "var(--accent-blue)"; // Blue
  }
  return "var(--text-muted)"; // Fallback
};

export default function RecentActivityFeed({ activities, onClearActivities }) {
  return (
    <div className="card" style={{ marginBottom: "28px" }}>
      <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span><span className="icon">🔔</span> Recent Activity</span>
        {activities.length > 0 && (
          <button
            onClick={onClearActivities}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              fontSize: "0.75rem",
              cursor: "pointer",
              textDecoration: "underline"
            }}
          >
            Clear
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "250px", overflowY: "auto", paddingRight: "4px" }}>
        {activities.length === 0 ? (
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>
            No recent activity. All quiet!
          </div>
        ) : (
          activities.map((act) => (
            <div
              key={act.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 12px",
                background: "var(--bg-input)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-color)",
                borderLeft: `4px solid ${getActivityColor(act.message)}`,
                fontSize: "0.8rem"
              }}
            >
              <span style={{ color: "var(--text-primary)", fontWeight: "500" }}>{act.message}</span>
              <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", flexShrink: 0, marginLeft: "8px" }}>
                {timeAgo(act.timestamp)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
