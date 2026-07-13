import React, { useState, useEffect } from "react";

export default function Navbar({ activeTab, setActiveTab }) {
  const [isOpen, setIsOpen] = useState(false);

  // Close hamburger dropdown menu on outside click/tap
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e) => {
      const navElement = document.querySelector(".navbar");
      if (navElement && !navElement.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleOutsideClick);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [isOpen]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setIsOpen(false); // Close mobile drawer when link selected
  };

  return (
    <nav className={`navbar ${isOpen ? "menu-open" : ""}`}>
      <div className="navbar-inner">
        <button
          className="navbar-brand"
          style={{ 
            background: "none", 
            border: "none", 
            cursor: "pointer", 
            display: "flex", 
            alignItems: "center", 
            fontFamily: "inherit" 
          }}
          onClick={() => handleTabClick("home")}
        >
          <span className="brand-icon">💰</span> ExpenseTracker
        </button>

        {/* Mobile Hamburger toggle trigger */}
        <button
          className="hamburger-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? "✕" : "☰"}
        </button>

        {/* Menu Links */}
        <div className={`navbar-links ${isOpen ? "open" : ""}`}>
          <button
            className={`nav-link ${activeTab === "home" ? "active" : ""}`}
            onClick={() => handleTabClick("home")}
          >
            🏠 Home
          </button>
          <button
            className={`nav-link ${activeTab === "transactions" ? "active" : ""}`}
            onClick={() => handleTabClick("transactions")}
          >
            📋 Transactions
          </button>
          <button
            className={`nav-link ${activeTab === "budgets" ? "active" : ""}`}
            onClick={() => handleTabClick("budgets")}
          >
            🎯 Budgets & Goals
          </button>
          <button
            className={`nav-link ${activeTab === "stats" ? "active" : ""}`}
            onClick={() => handleTabClick("stats")}
          >
            📊 Analytics
          </button>
          <button
            className={`nav-link ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => handleTabClick("settings")}
          >
            ⚙️ Settings
          </button>
        </div>
      </div>
    </nav>
  );
}
