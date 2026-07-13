import React from "react";

export default function EmptyState({ icon, title, description, actionButton }) {
  return (
    <div className="empty-state" style={{ padding: "40px 20px", textAlign: "center" }}>
      <div className="empty-icon" style={{ fontSize: "3rem", marginBottom: "12px", opacity: 0.6 }}>
        {icon || "📭"}
      </div>
      <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "var(--text-primary)", marginBottom: "6px" }}>
        {title || "No data available"}
      </h3>
      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", maxWidth: "300px", margin: "0 auto 16px" }}>
        {description || "Add items to see them listed here."}
      </p>
      {actionButton}
    </div>
  );
}
