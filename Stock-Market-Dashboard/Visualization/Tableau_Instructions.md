# 📊 Tableau Dashboard Creation Guide

## Objective
To build an interactive and responsive Stock Market Performance Dashboard summarizing all cleaned data, EDA insights, and LSTM model predictions.

---

## Step 1: Connecting Data to Tableau
1. Open Tableau and click **Connect to Data**.
2. If using raw/processed CSVs, choose **Text File**.
3. If using the SQLite database directly:
   - Make sure you install the **SQLite ODBC Driver**.
   - Select **Other Databases (ODBC)** and point to `../Database/stock_market.db`.
4. Connect the historical (`AAPL_processed.csv`) and prediction (`AAPL_predictions.csv`) tables. Using a left join or union logic, match the "Date" field.

---

## Step 2: Dashboard Structure

### 🔹 1. Overview Panel (KPI Cards)
Drag these calculated fields or attributes to the *Marks (Text)* to build summary cards:
* **Current Price:** The most recent Closing Price.
* **Return:** Total Percentage Return from Day 1.
* **Max & Min Prices:** `MAX(Close)` and `MIN(Close)`.

### 🔹 2. Trend Analysis
* **Axis:** Date (Columns) vs. Close, MA20, MA50 (Rows).
* **Chart Type:** Dual-Axis Line Chart.
* **Insight:** Displays momentum. Cross-overs of MA20 and MA50 highlight "buy" or "sell" signals.

### 🔹 3. Volume Analysis
* **Axis:** Date (Columns) vs. Volume (Rows).
* **Chart Type:** Bar Chart.
* **Insight:** Align this below the Trend chart to understand liquidity vs price direction.

### 🔹 4. Prediction Section
* **Axis:** Date (Columns) vs. Close / Predicted_Close (Rows).
* **Color Marking:** Use distinct colors for `Historical` and `Predicted` (next 30 days).
* **Chart Type:** Line Graph + Forecasting confidence envelope (if using Tableau built-in forecasting, alternatively just plot our LSTM outputs).

### 🔹 5. Comparison Panel
* If multiple tickers are present, create a **Parameter Control** allowing users to switch tickers (AAPL, TSLA, NVDA).

---

## Step 3: Interactive Features
1. **Filters:** Create a Global Date filter.
2. **Tooltips:** Enhance tooltips on the Line Chart to show Price, Daily Return, Volatility, and Volume on Hover.

*(For detailed visual examples, check related resources on Tableau Public).*
