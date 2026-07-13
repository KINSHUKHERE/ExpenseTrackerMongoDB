import React, { useState } from "react";

export default function TransactionForm({ onAddTransaction }) {
  const [type, setType] = useState("expense"); // "expense" or "income"
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [payment, setPayment] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Heuristic-based smart category suggestion
  const handleNoteChange = (val) => {
    setNote(val);
    const text = val.toLowerCase();

    if (type === "expense") {
      if (text.includes("netflix") || text.includes("spotify") || text.includes("prime") || text.includes("youtube") || text.includes("renew") || text.includes("subscription")) {
        setCategory("🔄 Subscription");
      } else if (text.includes("swiggy") || text.includes("zomato") || text.includes("mcdonald") || text.includes("starbucks") || text.includes("pizza") || text.includes("burger") || text.includes("dinner") || text.includes("lunch") || text.includes("food") || text.includes("cafe")) {
        setCategory("🍔 Food");
      } else if (text.includes("uber") || text.includes("ola") || text.includes("cab") || text.includes("train") || text.includes("bus") || text.includes("flight") || text.includes("travel")) {
        setCategory("✈️ Travel");
      } else if (text.includes("fuel") || text.includes("petrol") || text.includes("diesel") || text.includes("gas") || text.includes("pump")) {
        setCategory("⛽ Fuel");
      } else if (text.includes("rent") || text.includes("flat") || text.includes("room") || text.includes("deposit")) {
        setCategory("🏠 Rent");
      } else if (text.includes("electricity") || text.includes("water") || text.includes("bill") || text.includes("wifi") || text.includes("broadband")) {
        setCategory("🔌 Bills");
      } else if (text.includes("game") || text.includes("movie") || text.includes("show") || text.includes("concert") || text.includes("theater") || text.includes("fun")) {
        setCategory("🎮 Entertainment");
      } else if (text.includes("book") || text.includes("class") || text.includes("course") || text.includes("college") || text.includes("school") || text.includes("fees")) {
        setCategory("📚 Education");
      } else if (text.includes("doctor") || text.includes("medicine") || text.includes("hospital") || text.includes("clinic") || text.includes("pharmacy") || text.includes("health")) {
        setCategory("🏥 Healthcare");
      } else if (text.includes("emi") || text.includes("loan") || text.includes("mortgage") || text.includes("instalment")) {
        setCategory("💳 EMI");
      } else if (text.includes("amazon") || text.includes("myntra") || text.includes("clothes") || text.includes("shoes") || text.includes("buy") || text.includes("shopping")) {
        setCategory("🛍️ Shopping");
      }
    } else {
      if (text.includes("salary") || text.includes("paycheck") || text.includes("wages") || text.includes("payout")) {
        setCategory("💼 Salary");
      } else if (text.includes("freelance") || text.includes("upwork") || text.includes("fiverr") || text.includes("client") || text.includes("gig")) {
        setCategory("💰 Freelance");
      } else if (text.includes("business") || text.includes("store") || text.includes("sale") || text.includes("revenue")) {
        setCategory("🏢 Business");
      } else if (text.includes("interest") || text.includes("dividend") || text.includes("fd") || text.includes("stocks")) {
        setCategory("📈 Interest");
      } else if (text.includes("gift") || text.includes("bonus") || text.includes("reward") || text.includes("prize")) {
        setCategory("🎁 Gift");
      }
    }
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(""); // Reset category since categories change between types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !category || !payment) return;

    setIsSubmitting(true);
    const parsedAmount = parseFloat(amount);
    const finalAmount = type === "expense" ? -Math.abs(parsedAmount) : Math.abs(parsedAmount);

    const data = {
      title: category,
      amount: finalAmount,
      category: category,
      date: new Date().toISOString().split("T")[0],
      note: note.trim() || (type === "expense" ? "Expense" : "Income"),
      payment: payment,
    };

    const success = await onAddTransaction(data);
    if (success) {
      setAmount("");
      setCategory("");
      setPayment("");
      setNote("");
      setType("expense");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="card">
      <div className="card-title">
        <span className="icon">➕</span> Add Transaction
      </div>
      <form onSubmit={handleSubmit}>
        {/* Type Toggle */}
        <div className="type-toggle">
          <button
            type="button"
            className={`type-btn ${type === "expense" ? "active-expense" : ""}`}
            onClick={() => handleTypeChange("expense")}
          >
            📉 Expense
          </button>
          <button
            type="button"
            className={`type-btn ${type === "income" ? "active-income" : ""}`}
            onClick={() => handleTypeChange("income")}
          >
            📈 Income
          </button>
        </div>

        {/* Amount */}
        <div className="form-group">
          <label className="form-label" htmlFor="amount">
            Amount (₹)
          </label>
          <input
            type="number"
            className="form-control"
            id="amount"
            placeholder="Enter amount"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        {/* Note - Moved up so category gets predicted as they type! */}
        <div className="form-group">
          <label className="form-label" htmlFor="note">
            Note (optional)
          </label>
          <input
            type="text"
            className="form-control"
            id="note"
            placeholder="e.g. Netflix, McDonald's, Salary..."
            value={note}
            onChange={(e) => handleNoteChange(e.target.value)}
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label" htmlFor="category">
            Category
          </label>
          <select
            className="form-control"
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select category</option>
            {type === "expense" ? (
              <optgroup label="Expense Categories">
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
            ) : (
              <optgroup label="Income Categories">
                <option value="💼 Salary">💼 Salary</option>
                <option value="💰 Freelance">💰 Freelance</option>
                <option value="🏢 Business">🏢 Business</option>
                <option value="📈 Interest">📈 Interest</option>
                <option value="🎁 Gift">🎁 Gift</option>
              </optgroup>
            )}
          </select>
        </div>

        {/* Payment Account Method */}
        <div className="form-group">
          <label className="form-label" htmlFor="payment">
            Payment Account
          </label>
          <select
            className="form-control"
            id="payment"
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            required
          >
            <option value="">Select account</option>
            <option value="💵 Cash">💵 Cash</option>
            <option value="💳 Card">💳 Card</option>
            <option value="🏦 Bank">🏦 Bank Transfer</option>
            <option value="📲 UPI">📲 UPI</option>
          </select>
        </div>

        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Add Transaction"}
        </button>
      </form>
    </div>
  );
}
