import React from "react";

export default function AdvancedFilters({ filters, onChangeFilters, onResetFilters }) {
  const handleChange = (key, value) => {
    onChangeFilters({ ...filters, [key]: value });
  };

  return (
    <div 
      className="card" 
      style={{ 
        marginBottom: "28px"
      }}
    >
      <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
        <span style={{ fontSize: "1.05rem", fontWeight: "700" }}><span className="icon">🔍</span> Search & Filters</span>
        <button
          onClick={onResetFilters}
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            fontSize: "0.75rem",
            cursor: "pointer",
            textDecoration: "underline",
            fontWeight: "600"
          }}
        >
          Reset Filters
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px" }}>
        {/* Search Query */}
        <div style={{ gridColumn: "span 2" }}>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Search</label>
          <input
            type="text"
            className="form-control"
            placeholder="Search notes or categories..."
            value={filters.searchQuery}
            onChange={(e) => handleChange("searchQuery", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          />
        </div>

        {/* Transaction Type */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Type</label>
          <select 
            className="form-control" 
            value={filters.type} 
            onChange={(e) => handleChange("type", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          >
            <option value="all">All Types</option>
            <option value="income">📈 Income</option>
            <option value="expense">📉 Expense</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Category</label>
          <select 
            className="form-control" 
            value={filters.category} 
            onChange={(e) => handleChange("category", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          >
            <option value="all">All Categories</option>
            <optgroup label="Expense">
              <option value="🍔 Food">🍔 Food</option>
              <option value="🛍️ Shopping">🛍️ Shopping</option>
              <option value="⛽ Fuel">⛽ Fuel</option>
              <option value="🔌 Bills">🔌 Bills</option>
              <option value="🎮 Entertainment">🎮 Entertainment</option>
              <option value="📚 Education">📚 Education</option>
              <option value="🏥 Healthcare">🏥 Healthcare</option>
              <option value="✈️ Travel">✈️ Travel</option>
              <option value="🏠 Rent">🏠 Rent</option>
              <option value="💳 EMI">💳 EMI</option>
              <option value="🔄 Subscription">🔄 Subscription</option>
              <option value="⚙️ Others">⚙️ Others</option>
            </optgroup>
            <optgroup label="Income">
              <option value="💼 Salary">💼 Salary</option>
              <option value="💰 Freelance">💰 Freelance</option>
              <option value="🏢 Business">🏢 Business</option>
              <option value="📈 Interest">📈 Interest</option>
              <option value="🎁 Gift">🎁 Gift</option>
            </optgroup>
          </select>
        </div>

        {/* Payment Account */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Payment Account</label>
          <select 
            className="form-control" 
            value={filters.payment} 
            onChange={(e) => handleChange("payment", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          >
            <option value="all">All Accounts</option>
            <option value="💵 Cash">💵 Cash</option>
            <option value="💳 Card">💳 Card</option>
            <option value="🏦 Bank">🏦 Bank Transfer</option>
            <option value="📲 UPI">📲 UPI</option>
          </select>
        </div>

        {/* Date Range Selector */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Date Range</label>
          <select 
            className="form-control" 
            value={filters.dateRange} 
            onChange={(e) => handleChange("dateRange", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        {/* Min Amount */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Min Amount (₹)</label>
          <input
            type="number"
            className="form-control"
            placeholder="0"
            value={filters.minAmount}
            onChange={(e) => handleChange("minAmount", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          />
        </div>

        {/* Max Amount */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Max Amount (₹)</label>
          <input
            type="number"
            className="form-control"
            placeholder="No Max"
            value={filters.maxAmount}
            onChange={(e) => handleChange("maxAmount", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          />
        </div>

        {/* Sorting Selection */}
        <div>
          <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Sort By</label>
          <select 
            className="form-control" 
            value={filters.sortBy} 
            onChange={(e) => handleChange("sortBy", e.target.value)}
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
          </select>
        </div>

        {/* Custom Date Bounds */}
        {filters.dateRange === "custom" && (
          <div style={{ gridColumn: "span 2", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "4px" }}>
            <div>
              <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>Start Date</label>
              <input
                type="date"
                className="form-control"
                value={filters.customStartDate}
                onChange={(e) => handleChange("customStartDate", e.target.value)}
                style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
              />
            </div>
            <div>
              <label className="form-label" style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: "700" }}>End Date</label>
              <input
                type="date"
                className="form-control"
                value={filters.customEndDate}
                onChange={(e) => handleChange("customEndDate", e.target.value)}
                style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
