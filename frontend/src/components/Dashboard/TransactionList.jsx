import React from "react";
import { formatCurrency } from "../../utils/format";

export default function TransactionList({ transactions, onDeleteTransaction, isLoading }) {
  if (isLoading) {
    return (
      <div className="card transaction-list-card">
        <div className="card-title">
          <span className="icon">📋</span> Recent Transactions
        </div>
        <div className="transaction-list" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "150px" }}>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  // Sort newest first
  const sortedTransactions = [...transactions].reverse();

  return (
    <div className="card transaction-list-card">
      <div className="card-title">
        <span className="icon">📋</span> Recent Transactions
      </div>
      <div className="transaction-list" id="transactionList">
        {sortedTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>
              No transactions yet.
              <br />
              Add one to get started!
            </p>
          </div>
        ) : (
          sortedTransactions.map((t, index) => {
            const isIncome = t.amount > 0;
            return (
              <div
                key={t._id}
                className="transaction-item"
                style={{ animationDelay: `${index * 0.04}s` }}
              >
                <div className={`txn-icon ${isIncome ? "income-icon" : "expense-icon"}`}>
                  {isIncome ? "📈" : "📉"}
                </div>
                <div className="txn-details">
                  <div className="txn-category">{t.category || "Uncategorized"}</div>
                  <div className="txn-meta">
                    <span>📝 {t.note || "—"}</span>
                    {t.payment && <span>💳 {t.payment}</span>}
                    {t.date && <span>📅 {t.date}</span>}
                  </div>
                </div>
                <div className={`txn-amount ${isIncome ? "positive" : "negative"}`}>
                  {isIncome ? "+" : "-"}
                  {formatCurrency(t.amount)}
                </div>
                <button
                  className="btn-delete"
                  onClick={() => onDeleteTransaction(t._id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
