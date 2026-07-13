import React, { useState } from "react";
import { formatCurrency } from "../../utils/format";

export default function GoalsList({ goals, onSaveGoal, onDeleteGoal, onAddSavingsToGoal }) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [contribution, setContribution] = useState("");

  const [savingsInput, setSavingsInput] = useState({}); // { goalId: amount }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !target || parseFloat(target) <= 0) return;

    const data = {
      id: Date.now().toString(),
      title,
      target: parseFloat(target),
      saved: parseFloat(saved) || 0,
      contribution: parseFloat(contribution) || 0,
      createdAt: new Date().toISOString()
    };

    onSaveGoal(data);
    setTitle("");
    setTarget("");
    setSaved("");
    setContribution("");
  };

  const handleAddSavings = (goalId) => {
    const amount = parseFloat(savingsInput[goalId]);
    if (!amount || amount <= 0) return;
    onAddSavingsToGoal(goalId, amount);
    setSavingsInput((prev) => ({ ...prev, [goalId]: "" }));
  };

  return (
    <div className="card" style={{ marginBottom: "28px", padding: "32px" }}>
      <div className="card-title" style={{ fontSize: "1.1rem", fontWeight: "700", marginBottom: "20px" }}>
        <span className="icon">🏆</span> Savings Goals Tracker
      </div>

      {/* Add Goal Form */}
      <form onSubmit={handleSubmit} className="goals-form" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "28px" }}>
        <input
          type="text"
          className="form-control"
          placeholder="Goal Title (e.g. MacBook Pro)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ gridColumn: "span 2", background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
        />
        <input
          type="number"
          className="form-control"
          placeholder="Target Amount (₹)"
          min="1"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          required
          style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
        />
        <input
          type="number"
          className="form-control"
          placeholder="Initial Savings (₹)"
          min="0"
          value={saved}
          onChange={(e) => setSaved(e.target.value)}
          style={{ background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
        />
        <input
          type="number"
          className="form-control"
          placeholder="Monthly Contribution (₹)"
          min="0"
          value={contribution}
          onChange={(e) => setContribution(e.target.value)}
          style={{ gridColumn: "span 2", background: "var(--bg-primary)", borderColor: "var(--border-color)", height: "40px" }}
        />
        <button 
          type="submit" 
          className="btn-submit" 
          style={{ gridColumn: "span 2", margin: 0, height: "40px", borderRadius: "8px", fontWeight: "600" }}
        >
          Create Goal
        </button>
      </form>

      {/* Goals Grid */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {goals.length === 0 ? (
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", textAlign: "center", padding: "16px 0" }}>
            No savings goals set yet. Build a goal to lock your dreams!
          </div>
        ) : (
          goals.map((g) => {
            const remaining = Math.max(g.target - g.saved, 0);
            const pct = Math.min((g.saved / g.target) * 100, 100);
            const monthsLeft = g.contribution > 0 && remaining > 0 ? Math.ceil(remaining / g.contribution) : 0;
            
            // Circular progress variables
            const radius = 18;
            const circ = 2 * Math.PI * radius; // ~113.1
            const strokeOffset = circ - (pct / 100) * circ;

            return (
              <div 
                key={g.id} 
                style={{ 
                  background: "var(--bg-primary)", 
                  border: "1px solid var(--border-color)", 
                  borderRadius: "var(--radius-md)", 
                  padding: "20px 24px",
                  boxShadow: "var(--shadow-sm)",
                  transition: "var(--transition-normal)"
                }}
                className="goal-card-row"
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div>
                    <div style={{ fontSize: "0.925rem", fontWeight: "700", color: "var(--text-primary)" }}>{g.title}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                      Target: <strong>{formatCurrency(g.target)}</strong>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    {/* SVG Circular Progress Indicator */}
                    <div style={{ position: "relative", width: "42px", height: "42px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="42" height="42" style={{ transform: "rotate(-90deg)", position: "absolute" }}>
                        <circle cx="21" cy="21" r={radius} fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="3" />
                        <circle 
                          cx="21" 
                          cy="21" 
                          r={radius} 
                          fill="none" 
                          stroke="var(--accent-teal)" 
                          strokeWidth="3.5" 
                          strokeDasharray={circ} 
                          strokeDashoffset={strokeOffset}
                          style={{ transition: "stroke-dashoffset 0.4s ease-out" }}
                        />
                      </svg>
                      <span style={{ fontSize: "0.65rem", fontWeight: "800", color: "var(--text-primary)" }}>
                        {pct.toFixed(0)}%
                      </span>
                    </div>

                    <button
                      onClick={() => onDeleteGoal(g.id)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: "0.85rem", padding: "2px" }}
                      title="Remove goal"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Progress Details Table */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", background: "rgba(255, 255, 255, 0.01)", border: "1px solid var(--border-color)", borderRadius: "6px", padding: "10px 14px", marginBottom: "14px", fontSize: "0.75rem" }}>
                  <div>
                    <span style={{ color: "var(--text-muted)" }}>Current Saved:</span>{" "}
                    <strong style={{ color: "var(--text-secondary)" }}>{formatCurrency(g.saved)}</strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-muted)" }}>Remaining:</span>{" "}
                    <strong style={{ color: "var(--accent-teal)" }}>{formatCurrency(remaining)}</strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-muted)" }}>Contribution:</span>{" "}
                    <strong style={{ color: "var(--text-secondary)" }}>{formatCurrency(g.contribution)}/mo</strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-muted)" }}>Est. Timeline:</span>{" "}
                    <strong style={{ color: "var(--text-primary)" }}>
                      {remaining === 0 ? "🎉 Completed!" : monthsLeft > 0 ? `⏳ ${monthsLeft} months` : "No contribution"}
                    </strong>
                  </div>
                </div>

                {/* Add savings action input */}
                {remaining > 0 && (
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Add savings (₹)"
                      min="1"
                      value={savingsInput[g.id] || ""}
                      onChange={(e) => setSavingsInput((prev) => ({ ...prev, [g.id]: e.target.value }))}
                      style={{ height: "34px", padding: "6px 10px", fontSize: "0.75rem", background: "var(--bg-primary)", borderColor: "var(--border-color)" }}
                    />
                    <button
                      onClick={() => handleAddSavings(g.id)}
                      className="btn-submit"
                      style={{ width: "auto", margin: 0, padding: "0 16px", height: "34px", fontSize: "0.75rem", textTransform: "none", background: "var(--accent-blue)", borderRadius: "6px" }}
                    >
                      Add Savings
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
