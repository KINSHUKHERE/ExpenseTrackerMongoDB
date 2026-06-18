# 💰 ExpenseTracker

A premium, dark-themed, full-stack Expense and Income Tracker built with Node.js, Express, MongoDB (Mongoose), and Vanilla Frontend technologies. It features dashboard summary statistics, a robust transaction management system, and beautiful interactive SVG visualizations for categories and trends.

---

## 🌟 Features

- **Dashboard Summary**: Real-time tracking and display of your **Total Balance**, **Total Income**, and **Total Expense** (with automatic currency formatting in ₹).
- **Transaction Management**: 
  - Add transactions (Income or Expense) specifying the amount, category, payment method, and custom notes.
  - Interactive categorization system with distinct icons and custom colors.
  - Quick transaction deletion with automatic state sync.
- **Spending Visualizations**:
  - **Category-wise Expenses**: A dynamic SVG donut chart that breaks down your expenses as percentages, complete with an interactive legend.
  - **Monthly Expense Trend**: A gradient-styled bar chart showing monthly spending trends with interactive tooltips.
- **Polished UX/UI**:
  - CSS animations (fade-in, slide-up list items).
  - Modern typography and a clean dark theme.
  - Loading spinners for API requests and toast notifications for user actions (success/error).

---

## 📁 Project Structure

```text
ExpenseTrackerMongoDB/
├── backend/
│   ├── package.json         # Node.js dependencies
│   └── server.js            # Express server & Mongoose setup
├── frontend/
│   ├── index.html           # Main dashboard
│   ├── stats.html           # Statistics & charts page
│   ├── style.css            # Custom responsive styles
│   └── script.js            # Frontend logic & API calls
└── .gitignore               # Ignored files
```

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Grid, Flexbox, Custom Properties, Animations), Vanilla JavaScript (ES6, Fetch API, SVG charts)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Mongoose ODM)

---

## 🚀 Getting Started

Follow these steps to run the application locally:

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/) installed and running locally on standard port `27017`

### 1. Backend Setup
1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   node server.js
   ```
   *The server will start running on [http://localhost:3000](http://localhost:3000).*

### 2. Frontend Setup
1. Locate the `frontend/` directory.
2. Open the `index.html` file in any modern web browser.
   *Alternatively, you can run a local server (e.g., using Live Server in VS Code) to serve the frontend files.*

---

## 📡 API Reference

The backend runs an Express server exposing the following REST API endpoints:

| Endpoint | Method | Description | Request Body / Params |
| :--- | :--- | :--- | :--- |
| `/all` | `GET` | Retrieve all transactions | None |
| `/add` | `POST` | Add a new transaction | `{ "title": String, "amount": Number, "category": String, "date": String, "note": String }` |
| `/delete/:id` | `DELETE` | Delete a transaction by ID | `id` (as URL parameter) |
| `/clear` | `DELETE` | Clear all data (testing/development) | None |

*Note: In the database, expense amounts are saved as negative values, while income amounts are saved as positive values.*
