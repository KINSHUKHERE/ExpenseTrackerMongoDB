# Premium MERN Fintech Expense Tracker

A world-class, premium, and fully responsive MERN stack Expense Tracker dashboard styled like modern SaaS products (resembling **Stripe, Mercury, and Ramp**). Built with Node.js, Express, MongoDB, Mongoose, and React.

---

## 🎨 Global Visual & Design System

The user interface has been designed from the ground up to mimic a premium finance dashboard:
- **Fintech Accent Palette**: Deep primary backgrounds (`#0B1120`), secondary navigation boundaries (`#111827`), elegant card surfaces (`#161F33`), and bright primary indicator accents (`#10B981`, `#EF4444`, `#3B82F6`, `#F97316`).
- **Typography Scale**: High-impact metrics headings (`46px bold`), distinct page titles (`42px bold`), and uppercase card headers (`13px`).
- **Floating Glassmorphic Navbar**: A fixed centered navigation capsule with an outline border, soft shadow depth, and backdrop saturation blur filters (`backdrop-filter`).
- **Responsive Hamburger Layout**: Adapts natively to mobile screens with a click-outside toggle menu dropdown capsule.
- **Spacious Layout Gaps**: Gaps set to `56px` section margins and `32px` card padding, collapsing cleanly to stacked `16px` containers on smaller screen viewports.

---

## 🚀 Key Features & Functionality

### 1. 🏠 Dynamic Greeting & KPI Dashboard
- **Greeting Hero**: Shows a time-based morning/afternoon greeting (`Good Morning, Kinsh 👋`), current month summary, and navigation shortcut actions.
- **Dynamic Financial Health Score**: Calculated dynamically based on your actual monthly savings rate:
  $$\text{Health Score} = \text{Capped}\left(0, 100, \frac{\text{Savings}}{\text{Income}} \times 100\right)$$
  Displays a progress gauge representing score status (Needs Attention, Good, Excellent).
- **Fintech KPI metrics**: Shows Net Worth, Monthly Income, Monthly Expenses, and Net Savings with calculated **Month-over-Month comparison trends** (e.g. `+12.4% vs last month`).
- **Subtle Circular Gradient Icons**: Metric titles feature circular gradient icons.
- **Highest Spending Category & Account Balances**: Live extraction of top category spent (with total volume, transaction counts, and MoM deviations) and account totals (Cash, Card, Bank, UPI).

### 2. 📋 Ledger Feed & Collapsible Filters
- **Bank-ledger Rows**: Refactored transaction list items showing credit/debit status badges, short local dates, bold categories, note descriptors, and account method pills.
- **Collapsible Search & Advanced Filters**: Click the **🔍 Filters** toggle next to the CSV exporter to slide down search bounds, type filters (Credit/Debit), categories, accounts, date ranges, and custom price filters.
- **Data Export & Bulk Deletions**: Select individual rows via checkboxes or select all to export a localized CSV sheet or delete multiple rows at once.

### 3. 📊 Interactive Analytics & BI charts
- **Cash Flow centerpiece**: Full-width monthly comparison chart with background dotted track grid lines, custom legend indicators, and rounded animated column pillars that grow and glow on hover.
- **Automatic Monthly Report**: Calculates monthly aggregates, daily averages, top categories, and largest single purchases for the current month.
- **Category Share progress**: Visualizes category percentage distributions using a custom SVG donut chart with hover-reactive vertical details and progress bars.
- **Savings growth trend**: Plots month-over-month savings trend lines using animated SVG paths.

### 4. 🎯 Budgets & Goal Planners
- **Category Budgets**: Set monthly limits per category. Progress bars reflect utilization percentages, showing warnings (orange at **80%**) and alerts (red when exceeded).
- **Savings Goals**: Set specific targets (e.g. MacBook Pro). Displays estimations for monthly timelines, saved values, and remaining balances alongside custom animated **SVG circular progress rings**.

### 5. ⚙️ Simplified Settings Panel
- **Appearance preferences**: Toggle between Light, Dark, and System theme configurations.
- **Data & Logs**: Quick triggers to export a CSV of all historical transactions or clear system activity audits.

---

## 🛠️ Technology Stack

- **Frontend**: React, Vite, Vanilla CSS.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB, Mongoose ORM.
- **Tools**: PostCSS, Vite Rolldown, MERN routing, LocalStorage.

---

## ⚙️ Getting Started

### 1. Prerequisite
Ensure you have **Node.js** and **MongoDB** installed and running on your local machine.

### 2. Backend Installation & Start
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   npm start
   ```
   *The backend will boot up at `http://localhost:5000`.*

### 3. Frontend Installation & Start
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
   *The frontend will boot up at `http://localhost:5173`.*
