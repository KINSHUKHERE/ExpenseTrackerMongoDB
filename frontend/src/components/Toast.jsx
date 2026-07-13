import React, { useEffect } from "react";

export default function Toast({ message, type, onClose, onUndo }) {
  useEffect(() => {
    if (!message) return;

    // Toast expires after 4 seconds to give users enough time to click 'Undo'
    const duration = onUndo ? 4000 : 2500;
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [message, type, onClose, onUndo]);

  if (!message) return null;

  return (
    <div className={`toast show ${type}`}>
      <span style={{ flex: 1 }}>{message}</span>
      {onUndo && (
        <button
          onClick={() => {
            onUndo();
            onClose();
          }}
          style={{
            background: "var(--accent-green-glow)",
            border: "1px solid var(--accent-green)",
            color: "var(--accent-green)",
            padding: "4px 8px",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
            fontWeight: "700",
            fontSize: "0.75rem",
            marginLeft: "12px",
            textTransform: "uppercase",
            transition: "var(--transition-fast)"
          }}
          onMouseOver={(e) => {
            e.target.style.background = "var(--accent-green)";
            e.target.style.color = "white";
          }}
          onMouseOut={(e) => {
            e.target.style.background = "var(--accent-green-glow)";
            e.target.style.color = "var(--accent-green)";
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
}
