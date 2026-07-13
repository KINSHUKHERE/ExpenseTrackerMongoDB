import React from "react";

export default function ThemeSelector({ theme, onChangeTheme }) {
  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <div className="card-title">
        <span className="icon">⚙️</span> Theme Settings
      </div>
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginTop: "10px",
        }}
      >
        <button
          type="button"
          className={`type-btn ${theme === "light" ? "active-income" : ""}`}
          style={{ flex: 1, textTransform: "none" }}
          onClick={() => onChangeTheme("light")}
        >
          ☀️ Light
        </button>
        <button
          type="button"
          className={`type-btn ${theme === "dark" ? "active-expense" : ""}`}
          style={{ flex: 1, textTransform: "none" }}
          onClick={() => onChangeTheme("dark")}
        >
          🌙 Dark
        </button>
        <button
          type="button"
          className={`type-btn ${theme === "system" ? "active-income" : ""}`}
          style={{ flex: 1, textTransform: "none", borderColor: theme === "system" ? "var(--accent-blue)" : "", color: theme === "system" ? "var(--accent-blue)" : "" }}
          onClick={() => onChangeTheme("system")}
        >
          💻 System
        </button>
      </div>
    </div>
  );
}
