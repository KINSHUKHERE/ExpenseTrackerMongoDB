import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import SummaryCards from "./components/Dashboard/SummaryCards";
import TransactionForm from "./components/Dashboard/TransactionForm";
import TransactionList from "./components/Transactions/TransactionList";
import AdvancedFilters from "./components/Transactions/AdvancedFilters";
import BudgetProgress from "./components/Dashboard/BudgetProgress";
import MonthlyComparison from "./components/Dashboard/MonthlyComparison";
import RecentActivityFeed from "./components/Dashboard/RecentActivityFeed";
import GoalsList from "./components/Dashboard/GoalsList";
import CategoryPieChart from "./components/Stats/CategoryPieChart";
import MonthlyBarChart from "./components/Stats/MonthlyBarChart";
import SavingsTrendLine from "./components/Stats/SavingsTrendLine";
import Reports from "./components/Stats/Reports";
import Heatmap from "./components/Calendar/Heatmap";
import ThemeSelector from "./components/Settings/ThemeSelector";
import Insights from "./components/Dashboard/Insights";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const STORAGE_VERSION = "1.0.0";

export default function App() {
  const [activeTab, setActiveTab] = useState("home"); // "home" or "stats"
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "success", onUndo: null });
  const [lastDeletedTransaction, setLastDeletedTransaction] = useState(null);

  // local storage managed states
  const [budgets, setBudgets] = useState({});
  const [goals, setGoals] = useState([]);
  const [theme, setTheme] = useState("dark");
  const [activities, setActivities] = useState([]);

  // Filters state
  const [selectedDate, setSelectedDate] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    searchQuery: "",
    type: "all",
    category: "all",
    payment: "all",
    dateRange: "all",
    minAmount: "",
    maxAmount: "",
    sortBy: "date-desc",
    customStartDate: "",
    customEndDate: ""
  });

  // Local Storage Migration & Loading
  useEffect(() => {
    const version = localStorage.getItem("et_version");
    if (version !== STORAGE_VERSION) {
      localStorage.setItem("et_version", STORAGE_VERSION);
      // Initialize defaults if empty
      if (!localStorage.getItem("et_budgets")) localStorage.setItem("et_budgets", JSON.stringify({}));
      if (!localStorage.getItem("et_goals")) localStorage.setItem("et_goals", JSON.stringify([]));
      if (!localStorage.getItem("et_theme")) localStorage.setItem("et_theme", "dark");
      if (!localStorage.getItem("et_activities")) localStorage.setItem("et_activities", JSON.stringify([]));
    }

    try {
      setBudgets(JSON.parse(localStorage.getItem("et_budgets")) || {});
      setGoals(JSON.parse(localStorage.getItem("et_goals")) || []);
      setTheme(localStorage.getItem("et_theme") || "dark");
      setActivities(JSON.parse(localStorage.getItem("et_activities")) || []);
    } catch (e) {
      console.error("Local Storage loading error:", e);
    }
  }, []);

  // Syncing States to Local Storage
  const saveToStorage = (key, value) => {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  };

  // Theme apply
  useEffect(() => {
    const applyTheme = () => {
      if (theme === "light") {
        document.body.classList.add("light");
      } else if (theme === "dark") {
        document.body.classList.remove("light");
      } else if (theme === "system") {
        const isLight = window.matchMedia("(prefers-color-scheme: light)").matches;
        if (isLight) {
          document.body.classList.add("light");
        } else {
          document.body.classList.remove("light");
        }
      }
    };
    applyTheme();

    if (theme === "system") {
      const media = window.matchMedia("(prefers-color-scheme: light)");
      const handler = () => applyTheme();
      media.addEventListener("change", handler);
      return () => media.removeEventListener("change", handler);
    }
  }, [theme]);

  // Update Dynamic Document Title
  useEffect(() => {
    if (activeTab === "home") {
      document.title = "Expense Tracker — Dashboard";
    } else if (activeTab === "transactions") {
      document.title = "Expense Tracker — Transactions";
    } else if (activeTab === "budgets") {
      document.title = "Expense Tracker — Budgets & Goals";
    } else if (activeTab === "stats") {
      document.title = "Expense Tracker — Analytics";
    } else if (activeTab === "settings") {
      document.title = "Expense Tracker — Settings";
    }
  }, [activeTab]);

  const logActivity = (message) => {
    const newAct = {
      id: Date.now().toString(),
      message,
      timestamp: new Date().toISOString()
    };
    const updated = [newAct, ...activities].slice(0, 15);
    setActivities(updated);
    saveToStorage("et_activities", updated);
  };

  const clearActivities = () => {
    setActivities([]);
    saveToStorage("et_activities", []);
  };

  const showToast = (message, type = "success", onUndo = null) => {
    setToast({ message, type, onUndo });
  };

  const clearToast = () => {
    setToast({ message: "", type: "success", onUndo: null });
  };

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_URL}/all`);
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error("Fetch error:", err);
      showToast("Failed to load data. Is the server running?", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleAddTransaction = async (data) => {
    try {
      const res = await fetch(`${API_URL}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add");
      showToast("Transaction added!");
      logActivity(`Added ${data.category} of ${formatCurrencyLocal(data.amount)}`);
      await fetchTransactions();
      return true;
    } catch (err) {
      console.error("Add error:", err);
      showToast("Failed to add transaction", "error");
      return false;
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      // Cache transaction for undo
      const cached = transactions.find((t) => t._id === id);
      setLastDeletedTransaction(cached);

      const res = await fetch(`${API_URL}/delete/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      
      showToast("Transaction deleted.", "success", handleUndoDelete);
      logActivity(`Deleted ${cached?.category || "transaction"}`);
      await fetchTransactions();
    } catch (err) {
      console.error("Delete error:", err);
      showToast("Failed to delete", "error");
    }
  };

  const handleUndoDelete = async () => {
    if (!lastDeletedTransaction) return;
    try {
      const { _id, __v, createdAt, updatedAt, ...cleanData } = lastDeletedTransaction;
      const res = await fetch(`${API_URL}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanData),
      });
      if (!res.ok) throw new Error("Failed to restore");
      showToast("Transaction restored!");
      logActivity(`Restored deleted transaction`);
      setLastDeletedTransaction(null);
      await fetchTransactions();
    } catch (err) {
      console.error("Undo error:", err);
      showToast("Failed to restore transaction", "error");
    }
  };

  const handleDeleteBulkTransactions = async (ids) => {
    try {
      const res = await fetch(`${API_URL}/delete-bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids })
      });
      if (!res.ok) throw new Error("Bulk deletion failed");
      showToast(`Deleted ${ids.length} transactions.`);
      logActivity(`Bulk deleted ${ids.length} transactions`);
      await fetchTransactions();
      return true;
    } catch (err) {
      console.error("Bulk delete error:", err);
      showToast("Bulk deletion failed", "error");
      return false;
    }
  };

  // Helper formatting for local logs
  const formatCurrencyLocal = (amt) => {
    const abs = Math.abs(amt);
    return `₹${abs.toLocaleString("en-IN")}`;
  };

  // Budgets managers
  const handleSaveBudget = (cat, limit) => {
    const updated = { ...budgets, [cat]: limit };
    setBudgets(updated);
    saveToStorage("et_budgets", updated);
    logActivity(`Set budget limit for ${cat} to ₹${limit.toLocaleString("en-IN")}`);
    showToast("Budget limit saved!");
  };

  const handleDeleteBudget = (cat) => {
    const updated = { ...budgets };
    delete updated[cat];
    setBudgets(updated);
    saveToStorage("et_budgets", updated);
    logActivity(`Removed budget limit for ${cat}`);
    showToast("Budget limit removed!");
  };

  // Goals managers
  const handleSaveGoal = (goalData) => {
    const updated = [...goals, goalData];
    setGoals(updated);
    saveToStorage("et_goals", updated);
    logActivity(`Created savings goal: "${goalData.title}"`);
    showToast("Goal created successfully!");
  };

  const handleDeleteGoal = (goalId) => {
    const targetGoal = goals.find((g) => g.id === goalId);
    const updated = goals.filter((g) => g.id !== goalId);
    setGoals(updated);
    saveToStorage("et_goals", updated);
    logActivity(`Deleted goal: "${targetGoal?.title || "goal"}"`);
    showToast("Goal deleted.");
  };

  const handleAddSavingsToGoal = (goalId, amount) => {
    const updated = goals.map((g) => {
      if (g.id === goalId) {
        const newSaved = g.saved + amount;
        logActivity(`Added ₹${amount.toLocaleString("en-IN")} savings to goal "${g.title}"`);
        return { ...g, saved: Math.min(newSaved, g.target) };
      }
      return g;
    });
    setGoals(updated);
    saveToStorage("et_goals", updated);
    showToast("Savings added to goal!");
  };

  const handleChangeTheme = (newTheme) => {
    setTheme(newTheme);
    saveToStorage("et_theme", newTheme);
    logActivity(`Changed system theme preference to ${newTheme}`);
    showToast(`Theme switched to ${newTheme}!`);
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: "",
      type: "all",
      category: "all",
      payment: "all",
      dateRange: "all",
      minAmount: "",
      maxAmount: "",
      sortBy: "date-desc",
      customStartDate: "",
      customEndDate: ""
    });
    setSelectedDate(null);
  };

  // Filtered & Sorted transactions list to display
  const getFilteredTransactions = () => {
    let result = [...transactions];

    if (selectedDate) {
      result = result.filter((t) => t.date === selectedDate);
    }

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          (t.note && t.note.toLowerCase().includes(q)) ||
          (t.category && t.category.toLowerCase().includes(q))
      );
    }

    if (filters.type !== "all") {
      result = result.filter((t) =>
        filters.type === "income" ? t.amount > 0 : t.amount < 0
      );
    }

    if (filters.category !== "all") {
      result = result.filter((t) => t.category === filters.category);
    }

    if (filters.payment !== "all") {
      result = result.filter((t) => t.payment === filters.payment);
    }

    if (filters.minAmount !== "") {
      result = result.filter((t) => Math.abs(t.amount) >= parseFloat(filters.minAmount));
    }
    if (filters.maxAmount !== "") {
      result = result.filter((t) => Math.abs(t.amount) <= parseFloat(filters.maxAmount));
    }

    if (filters.dateRange !== "all") {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

      result = result.filter((t) => {
        if (!t.date) return false;
        const d = new Date(t.date).getTime();

        switch (filters.dateRange) {
          case "today":
            return d >= todayStart;
          case "week":
            return d >= todayStart - 7 * 24 * 60 * 60 * 1000;
          case "month":
            return d >= new Date(now.getFullYear(), now.getMonth(), 1).getTime();
          case "year":
            return d >= new Date(now.getFullYear(), 0, 1).getTime();
          case "custom":
            const start = filters.customStartDate ? new Date(filters.customStartDate).getTime() : 0;
            const end = filters.customEndDate ? new Date(filters.customEndDate).getTime() + 24 * 60 * 60 * 1000 : Infinity;
            return d >= start && d <= end;
          default:
            return true;
        }
      });
    }

    result.sort((a, b) => {
      const dateA = new Date(a.date || 0);
      const dateB = new Date(b.date || 0);

      switch (filters.sortBy) {
        case "date-asc":
          return dateA - dateB;
        case "date-desc":
          return dateB - dateA;
        case "amount-asc":
          return Math.abs(a.amount) - Math.abs(b.amount);
        case "amount-desc":
          return Math.abs(b.amount) - Math.abs(a.amount);
        default:
          return 0;
      }
    });

    return result;
  };

  const exportToCSV = (transactionsToExport) => {
    if (transactionsToExport.length === 0) return;
    const headers = ["Date", "Category", "Type", "Note", "Account", "Amount (INR)"];
    const rows = transactionsToExport.map((t) => [
      t.date || "",
      t.category || "",
      t.amount > 0 ? "Income" : "Expense",
      t.note || "",
      t.payment || "",
      Math.abs(t.amount)
    ]);
    const csvContent = [headers, ...rows]
      .map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `all_expenses_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredTxns = getFilteredTransactions();

  return (
    <div>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="main-content">
        {activeTab === "home" ? (
          <>
            {/* 1. Greeting Hero & 2. Large Financial Overview */}
            <SummaryCards transactions={transactions} budgets={budgets} />

            {/* 3. Monthly Cash Flow Chart Centerpiece */}
            <div style={{ marginBottom: "56px" }}>
              <MonthlyBarChart transactions={transactions} />
            </div>

            {/* 4. Quick Insights Highlights */}
            <div style={{ marginBottom: "56px" }}>
              <Insights transactions={transactions} goals={goals} />
            </div>

            {/* 5. Budgets Tracker */}
            <div style={{ marginBottom: "56px" }}>
              <BudgetProgress
                transactions={transactions}
                budgets={budgets}
                onSaveBudget={handleSaveBudget}
                onDeleteBudget={handleDeleteBudget}
              />
            </div>

            {/* 7. Recent Transactions Feed (Top 5) */}
            <div style={{ marginBottom: "56px" }}>
              <TransactionList
                transactions={filteredTxns.slice(0, 5)}
                onDeleteTransaction={handleDeleteTransaction}
                onDeleteBulkTransactions={handleDeleteBulkTransactions}
                isLoading={isLoading}
              />
            </div>

            {/* 8. Goals Tracker */}
            <div style={{ marginBottom: "56px" }}>
              <GoalsList
                goals={goals}
                onSaveGoal={handleSaveGoal}
                onDeleteGoal={handleDeleteGoal}
                onAddSavingsToGoal={handleAddSavingsToGoal}
              />
            </div>

            {/* 9. Calendar Heatmap */}
            <div style={{ marginBottom: "56px" }}>
              <Heatmap
                transactions={transactions}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />
            </div>
          </>
        ) : activeTab === "transactions" ? (
          <div className="content-grid">
            <TransactionForm onAddTransaction={handleAddTransaction} />
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {showFilters && (
                <AdvancedFilters
                  filters={filters}
                  onChangeFilters={setFilters}
                  onResetFilters={handleResetFilters}
                />
              )}
              <TransactionList
                transactions={filteredTxns}
                onDeleteTransaction={handleDeleteTransaction}
                onDeleteBulkTransactions={handleDeleteBulkTransactions}
                isLoading={isLoading}
                showFilters={showFilters}
                onToggleFilters={() => setShowFilters(!showFilters)}
              />
            </div>
          </div>
        ) : activeTab === "budgets" ? (
          <div className="content-grid">
            <BudgetProgress
              transactions={transactions}
              budgets={budgets}
              onSaveBudget={handleSaveBudget}
              onDeleteBudget={handleDeleteBudget}
            />
            <GoalsList
              goals={goals}
              onSaveGoal={handleSaveGoal}
              onDeleteGoal={handleDeleteGoal}
              onAddSavingsToGoal={handleAddSavingsToGoal}
            />
          </div>
        ) : activeTab === "stats" ? (
          <div className="stats-grid">
            {/* Automatic Monthly Report summary */}
            <Reports transactions={transactions} />

            {/* Spending Pie chart and Share table list */}
            <CategoryPieChart transactions={transactions} />

            {/* side-by-side Comparative Monthly bars */}
            <MonthlyBarChart transactions={transactions} />

            {/* Savings SVG trend line graphs */}
            <SavingsTrendLine transactions={transactions} />
          </div>
        ) : (
          // Redesigned Settings Page
          <div style={{ display: "flex", flexDirection: "column", gap: "28px", maxWidth: "600px", margin: "0 auto" }}>
            {/* Appearance Setting */}
            <ThemeSelector theme={theme} onChangeTheme={handleChangeTheme} />

            {/* Data & Export Card */}
            <div className="card" style={{ padding: "32px" }}>
              <div className="card-title" style={{ fontSize: "1.05rem", fontWeight: "700" }}>📁 Data & Export</div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "20px" }}>Export report ledgers or clear system activity audits.</p>
              <div style={{ display: "flex", gap: "12px" }}>
                <button 
                  onClick={() => exportToCSV(transactions)} 
                  className="type-btn active-income" 
                  style={{ fontSize: "0.75rem", padding: "8px 16px", borderRadius: "8px", border: "none", fontWeight: "600" }}
                >
                  📥 Export All CSV
                </button>
                <button 
                  onClick={clearActivities} 
                  className="type-btn" 
                  style={{ fontSize: "0.75rem", padding: "8px 16px", borderRadius: "8px", color: "var(--accent-red)", borderColor: "rgba(239, 68, 68, 0.2)", fontWeight: "600" }}
                >
                  🗑️ Clear System Audits
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Toast message={toast.message} type={toast.type} onClose={clearToast} onUndo={toast.onUndo} />
    </div>
  );
}
