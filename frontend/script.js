/* ========================================
   EXPENSE TRACKER - Main JavaScript
   Connects to Express backend at port 3000
   ======================================== */

// --- Configuration ---
const API_URL = "http://localhost:3000";

// --- Global State ---
let transactionType = "expense"; // "income" or "expense"
let allTransactions = [];        // Cached data from server

// --- Category Colors (for charts) ---
const CATEGORY_COLORS = {
  "🍔 Food": "#f97316",
  "✈️ Travel": "#3b82f6",
  "💡 Bills": "#f59e0b",
  "🎮 Entertainment": "#8b5cf6",
  "🏥 Health": "#ef4444",
  "📚 Education": "#06b6d4",
  "🛍️ Shopping": "#ec4899",
  "🏠 Rent": "#6366f1",
  "📱 Recharge": "#14b8a6",
  "🚗 Transport": "#84cc16",
  "💼 Salary": "#10b981",
  "💰 Freelance": "#22d3ee",
  "📊 Investment": "#a78bfa",
  "🎁 Gift": "#fb923c",
};

// Fallback colors for unknown categories
const FALLBACK_COLORS = [
  "#f43f5e", "#0ea5e9", "#d946ef", "#facc15", "#34d399",
  "#f472b6", "#38bdf8", "#a3e635", "#fbbf24", "#c084fc"
];

// ========================================
// UTILITY FUNCTIONS
// ========================================

/** Format number as currency (₹) */
function formatCurrency(amount) {
  const absAmount = Math.abs(amount);
  if (absAmount >= 10000000) return "₹" + (absAmount / 10000000).toFixed(1) + "Cr";
  if (absAmount >= 100000)   return "₹" + (absAmount / 100000).toFixed(1) + "L";
  if (absAmount >= 1000)     return "₹" + absAmount.toLocaleString("en-IN");
  return "₹" + absAmount;
}

/** Show toast notification */
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = (type === "success" ? "✅ " : "❌ ") + message;
  toast.className = "toast " + type + " show";
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/** Get color for a category */
function getCategoryColor(category, index) {
  return CATEGORY_COLORS[category] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

// ========================================
// TYPE TOGGLE (Income / Expense)
// ========================================

function setType(type) {
  transactionType = type;
  const btnE = document.getElementById("btnExpense");
  const btnI = document.getElementById("btnIncome");
  if (!btnE || !btnI) return;

  btnE.className = "type-btn" + (type === "expense" ? " active-expense" : "");
  btnI.className = "type-btn" + (type === "income"  ? " active-income"  : "");
}

// Make setType global for onclick
window.setType = setType;

// ========================================
// API CALLS (Fetch)
// ========================================

/** Fetch all transactions from the server */
async function fetchTransactions() {
  try {
    const response = await fetch(API_URL + "/all");
    if (!response.ok) throw new Error("Server error");
    allTransactions = await response.json();
    return allTransactions;
  } catch (err) {
    console.error("Fetch error:", err);
    showToast("Failed to load data. Is the server running?", "error");
    return [];
  }
}

/** Add a new transaction */
async function addTransaction(data) {
  try {
    const response = await fetch(API_URL + "/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to add");
    showToast("Transaction added!");
    return true;
  } catch (err) {
    console.error("Add error:", err);
    showToast("Failed to add transaction", "error");
    return false;
  }
}

/** Delete a transaction by ID */
async function deleteTransaction(id) {
  try {
    const response = await fetch(API_URL + "/delete/" + id, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete");
    showToast("Transaction deleted!");
    return true;
  } catch (err) {
    console.error("Delete error:", err);
    showToast("Failed to delete", "error");
    return false;
  }
}

// ========================================
// DASHBOARD (index.html)
// ========================================

/** Update the three summary cards */
function updateSummary(transactions) {
  const totals = transactions.reduce(
    (acc, t) => {
      if (t.amount > 0) acc.income += t.amount;
      else acc.expense += Math.abs(t.amount);
      acc.balance += t.amount;
      return acc;
    },
    { income: 0, expense: 0, balance: 0 }
  );

  const balEl = document.getElementById("totalBalance");
  const incEl = document.getElementById("totalIncome");
  const expEl = document.getElementById("totalExpense");

  if (balEl) balEl.textContent = formatCurrency(totals.balance);
  if (incEl) incEl.textContent = formatCurrency(totals.income);
  if (expEl) expEl.textContent = formatCurrency(totals.expense);
}

/** Render the transaction list */
function renderTransactions(transactions) {
  const list = document.getElementById("transactionList");
  if (!list) return;

  if (transactions.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>No transactions yet.<br/>Add one to get started!</p>
      </div>`;
    return;
  }

  // Sort newest first (by _id which is roughly chronological in MongoDB)
  const sorted = [...transactions].reverse();

  list.innerHTML = sorted
    .map((t, i) => {
      const isIncome = t.amount > 0;
      return `
      <div class="transaction-item" style="animation-delay: ${i * 0.04}s">
        <div class="txn-icon ${isIncome ? "income-icon" : "expense-icon"}">
          ${isIncome ? "📈" : "📉"}
        </div>
        <div class="txn-details">
          <div class="txn-category">${t.category || "Uncategorized"}</div>
          <div class="txn-meta">
            <span>${t.note || "—"}</span>
          </div>
        </div>
        <div class="txn-amount ${isIncome ? "positive" : "negative"}">
          ${isIncome ? "+" : "-"}${formatCurrency(t.amount)}
        </div>
        <button class="btn-delete" onclick="handleDelete('${t._id}')" title="Delete">
          🗑️
        </button>
      </div>`;
    })
    .join("");
}

/** Handle delete button click */
async function handleDelete(id) {
  const success = await deleteTransaction(id);
  if (success) await loadDashboard();
}
window.handleDelete = handleDelete;

/** Load dashboard data */
async function loadDashboard() {
  const transactions = await fetchTransactions();
  updateSummary(transactions);
  renderTransactions(transactions);
}

/** Handle form submission */
function initForm() {
  const form = document.getElementById("transactionForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const amount = parseFloat(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const payment = document.getElementById("payment").value;
    const note = document.getElementById("note").value;

    if (!amount || !category || !payment) {
      showToast("Please fill all required fields", "error");
      return;
    }

    // Negative for expense, positive for income
    const finalAmount = transactionType === "expense" ? -Math.abs(amount) : Math.abs(amount);

    const data = {
      title: category,
      amount: finalAmount,
      category: category,
      date: new Date().toISOString().split("T")[0],
      note: note || (transactionType === "expense" ? "Expense" : "Income"),
    };

    const btn = document.getElementById("submitBtn");
    btn.textContent = "Adding...";
    btn.disabled = true;

    const success = await addTransaction(data);
    if (success) {
      form.reset();
      setType("expense");
      await loadDashboard();
    }

    btn.textContent = "Add Transaction";
    btn.disabled = false;
  });
}

// ========================================
// STATS PAGE (stats.html)
// ========================================

/** Build category-wise pie chart using SVG */
function renderPieChart(transactions) {
  const container = document.getElementById("pieChartContainer");
  if (!container) return;

  // Get only expenses (negative amounts)
  const expenses = transactions.filter((t) => t.amount < 0);

  if (expenses.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">🥧</div><p>No expenses to visualize</p></div>`;
    return;
  }

  // Aggregate by category
  const categoryMap = {};
  expenses.forEach((t) => {
    const cat = t.category || "Other";
    categoryMap[cat] = (categoryMap[cat] || 0) + Math.abs(t.amount);
  });

  const categories = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1]);
  const total = categories.reduce((s, c) => s + c[1], 0);

  // Build SVG donut chart
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const circles = categories.map(([cat, val], i) => {
    const pct = val / total;
    const dash = pct * circumference;
    const gap = circumference - dash;
    const color = getCategoryColor(cat, i);
    const circle = `<circle cx="100" cy="100" r="${radius}" fill="none" stroke="${color}" stroke-width="28" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${-offset}" style="animation-delay: ${i * 0.1}s"/>`;
    offset += dash;
    return circle;
  });

  const legendItems = categories.map(([cat, val], i) => {
    const pct = ((val / total) * 100).toFixed(1);
    const color = getCategoryColor(cat, i);
    return `<div class="legend-item">
      <span class="legend-dot" style="background:${color}"></span>
      <span>${cat}</span>
      <span class="legend-value">${pct}%</span>
    </div>`;
  }).join("");

  container.innerHTML = `
    <div class="pie-wrapper">
      <svg class="pie-svg" viewBox="0 0 200 200">
        ${circles.join("")}
        <text x="100" y="95" text-anchor="middle" fill="#f1f5f9" font-size="14" font-weight="800" font-family="Inter, sans-serif">${formatCurrency(total)}</text>
        <text x="100" y="115" text-anchor="middle" fill="#64748b" font-size="8" font-family="Inter, sans-serif">TOTAL SPENT</text>
      </svg>
      <div class="pie-legend">${legendItems}</div>
    </div>`;
}

/** Build monthly bar chart */
function renderBarChart(transactions) {
  const container = document.getElementById("barChartContainer");
  if (!container) return;

  const expenses = transactions.filter((t) => t.amount < 0);

  if (expenses.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📊</div><p>No data for chart</p></div>`;
    return;
  }

  // Aggregate by month
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthMap = {};

  expenses.forEach((t) => {
    let month;
    if (t.date) {
      const d = new Date(t.date);
      month = monthNames[d.getMonth()] + " " + d.getFullYear().toString().slice(2);
    } else {
      month = "Unknown";
    }
    monthMap[month] = (monthMap[month] || 0) + Math.abs(t.amount);
  });

  const months = Object.entries(monthMap);
  const maxVal = Math.max(...months.map((m) => m[1]));

  // Color gradient for bars
  const barColors = ["#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#f97316", "#f59e0b", "#ef4444", "#14b8a6", "#6366f1", "#84cc16", "#f43f5e"];

  const bars = months
    .map(([month, val], i) => {
      const heightPct = maxVal > 0 ? (val / maxVal) * 100 : 0;
      const color = barColors[i % barColors.length];
      return `
      <div class="bar-group">
        <div class="bar" style="height: ${Math.max(heightPct, 3)}%; background: linear-gradient(to top, ${color}, ${color}dd); animation-delay: ${i * 0.1}s">
          <div class="bar-tooltip">${formatCurrency(val)}</div>
        </div>
        <div class="bar-label">${month}</div>
      </div>`;
    })
    .join("");

  container.innerHTML = `<div class="bar-chart" style="width:100%">${bars}</div>`;
}

/** Update stat summary cards */
function updateStatSummary(transactions) {
  const expenses = transactions.filter((t) => t.amount < 0);
  const categories = new Set(expenses.map((t) => t.category));

  const totalEl = document.getElementById("statTotal");
  const catEl = document.getElementById("statCategories");
  const avgEl = document.getElementById("statAvgExpense");
  const topEl = document.getElementById("statTopCategory");

  if (totalEl) totalEl.textContent = transactions.length;
  if (catEl) catEl.textContent = categories.size;

  if (expenses.length > 0) {
    const avgExpense = expenses.reduce((s, t) => s + Math.abs(t.amount), 0) / expenses.length;
    if (avgEl) avgEl.textContent = formatCurrency(avgExpense);

    // Find top spending category
    const catMap = {};
    expenses.forEach((t) => {
      catMap[t.category] = (catMap[t.category] || 0) + Math.abs(t.amount);
    });
    const topCat = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];
    if (topEl && topCat) topEl.textContent = topCat[0].replace(/[^\w\s]/g, "").trim();
  }
}

/** Load stats page data */
async function loadStats() {
  const transactions = await fetchTransactions();
  updateStatSummary(transactions);
  renderPieChart(transactions);
  renderBarChart(transactions);
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {
  // Detect which page we're on
  const isStatsPage = window.location.pathname.includes("stats");

  if (isStatsPage) {
    loadStats();
  } else {
    initForm();
    loadDashboard();
  }
});
