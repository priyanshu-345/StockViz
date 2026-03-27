# 📝 Stock Market Performance Dashboard - Project Report

## 1. Executive Summary
This project presents an automated, end-to-end data pipeline explicitly designed for analyzing and forecasting stock market behaviors. It encompasses a 5-layer architecture moving from data extraction via Yahoo Finance to advanced Long Short-Term Memory (LSTM) forecasting and dynamic visualization through Tableau.

## 2. System Architecture

The workflow runs hierarchically:
```
User interactions → Tableau Dashboard (Visualization)
                            ↑
Database Layer (SQLite)   ← LSTM Predictions (Machine Learning)
     ↑                      ↑
Data Pipeline / EDA       ← Python / R Analytical Layer
     ↑
Yahoo Finance Data APIs (Extraction)
```

## 3. The 5-Layer Workflow

### Layer 1: Data Collection
* **Tool used:** Python (`yfinance`, `pandas`).
* **Input:** Ticker symbols.
* **Output:** Historical stock data including Open, High, Low, Close, and Volume representing real trading activity.

### Layer 2: Data Preprocessing
* **Action:** Handled nulls via forward/backward fill strategy out of chronological necessity.
* **Derived Elements:**
   - **Daily Returns:** Day-over-day price growth.
   - **Moving Averages (MA20/MA50):** Smoothening elements for tracking intermediate price trends.
   - **Volatility:** A 30-day rolling standard deviation of returns simulating financial risk.

### Layer 3: Data Analysis
* **Tools utilized:** Python & R.
* Computed statistical markers including the Sharpe Ratio and underlying behavioral correlations using correlation matrices to track multivariate co-dependencies (e.g., volume & volatility).

### Layer 4: Prediction Using LSTM
* **Reason for LSTM:** Financial market data is sequential. An LSTM (Long Short Term Memory) model avoids standard neural network limitations by possessing memory blocks; thus keeping historical price dependency intact.
* **Process:** Data normalized with MinMaxScaler, split 80-20, sequenced into rolling 60-day windows, and fed forward to predict future Close Prices over 30 days.

### Layer 5: Visualization & Delivery
* Designed within **Tableau**. Central dashboard containing KPIs, moving trendlines, volume oscillators, and the 30-day forecast.

---

## 🚀 Key Viva Preparation Concepts

**Q: What is Time-Series Data?**
* Data measured at successive, evenly spaced chronological intervals. Order matters heavily.

**Q: Why was LSTM used instead of Linear Regression?**
* Market data is non-linear and suffers from long-term dependencies. LSTM, a recurrent neural net, effectively identifies hidden chronological patterns that regression misses.

**Q: What do Moving Averages tell us?**
* They smooth out daily noise dynamically demonstrating whether the momentum is fundamentally rising or falling. A short term MA (20 days) crossing above a long-term MA (50 days) is a "Golden Cross."

**Q: What is the exact difference between Analysis and Prediction here?**
* Analysis describes interpreting *past* data to understand behavioral trends (Risk, Volatility). Prediction applies historical models to forecast *future* unobserved events.
