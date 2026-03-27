# 📈 Stock Market Performance Dashboard — StockViz PRO

> Advanced multi-company stock market analytics dashboard with 3D visualizations, ML predictions, company comparison, and comprehensive market intelligence.

![Dashboard](https://img.shields.io/badge/Dashboard-Live-brightgreen) ![HTML](https://img.shields.io/badge/HTML-5-orange) ![CSS](https://img.shields.io/badge/CSS-3-blue) ![JavaScript](https://img.shields.io/badge/JS-ES6+-yellow) ![Chart.js](https://img.shields.io/badge/Chart.js-4.4-ff6384) ![Plotly](https://img.shields.io/badge/Plotly-2.27-3f4f75) ![Three.js](https://img.shields.io/badge/Three.js-r128-000)

---

## 🚀 Quick Start — How to Run Locally

### Option 1: Python HTTP Server (Recommended)
This is the easiest way to view the beautiful HTML/CSS/JS dashboard.
```bash
# Step 1: Navigate to the Visualization folder
cd Stock-Market-Dashboard/Visualization

# Step 2: Start local server
python -m http.server 8765

# Step 3: Open in your browser (Chrome/Edge recommended for 3D graphics)
# Visit: http://localhost:8765/index.html
```

### Option 2: VS Code Live Server
1. Install the **Live Server** extension in VS Code.
2. Open `Stock-Market-Dashboard/Visualization/index.html`.
3. Right-click anywhere in the HTML file and select **"Open with Live Server"**.

### Option 3: Run Full Data Pipeline (Python + SQLite + Streamlit)
If you want to re-process data or view the Python-based Streamlit dashboard:
```bash
# Step 1: Install Python dependencies
pip install pandas numpy matplotlib seaborn scikit-learn tensorflow streamlit plotly sqlite3

# Step 2: Process the dataset
cd Stock-Market-Dashboard/Processing
python data_pipeline.py

# Step 3: Store in database
cd ../Database
python db_manager.py

# Step 4: Run EDA analysis
cd ../Analysis
python eda_analysis.py

# Step 5: Launch Streamlit dashboard (Python version)
cd ../Visualization
streamlit run app.py
```

---

## 🌍 How to Deploy to Vercel

Yes! You can easily deploy this frontend dashboard to **Vercel** for free. Since the dashboard is built with pure HTML, CSS, and JS (and loads the static JSON data file), Vercel is the perfect hosting platform.

### Step-by-Step Vercel Deployment:
1. **Prepare your GitHub Repository**:
   Make sure your project is pushed to GitHub. The most important folder for Vercel is the `Visualization` folder.
   
2. **Login to Vercel**:
   Go to [vercel.com](https://vercel.com) and log in with your GitHub account.

3. **Import Project**:
   - Click **"Add New..."** → **"Project"**.
   - Import your GitHub repository containing this project.

4. **Configure the Deployment**:
   - **Project Name**: stockviz-pro (or whatever you prefer)
   - **Framework Preset**: Other
   - **Root Directory**: Select the `Visualization` folder (click Edit and select it, because `index.html` must be in the Root Directory for Vercel to serve it).
   - **Build Command**: Leave empty (override and leave blank).
   - **Output Directory**: Leave empty (override and leave blank).

5. **Deploy**:
   Click **Deploy**. Vercel will instantly build and serve your static web app. Within seconds, you'll receive a live, shareable URL!

---

## 🏗️ Project Structure

```
Stock-Market-Dashboard/
├── Analysis/
│   ├── eda_analysis.py          # Python EDA & correlation analysis
│   └── stat_analysis.R          # R statistical & risk analysis
├── Database/
│   └── db_manager.py            # SQLite database manager
├── Processing/
│   └── data_pipeline.py         # Data cleaning & feature engineering
├── Visualization/
│   ├── index.html               # Main HTML Dashboard (StockViz PRO)
│   ├── styles.css               # Premium dark theme CSS
│   ├── dashboard.js             # All charts, 3D visuals, logic
│   ├── dashboard_data.json      # Processed JSON data for web
│   ├── app.py                   # Streamlit Python dashboard
│   └── Tableau_Instructions.md  # Tableau setup guide
├── Models/                      # ML model files
├── Documentation/               # Project docs
└── README.md                    # This file
```

---

## 📊 Dataset

| Feature | Description |
|---------|-------------|
| Open, Close, High, Low | OHLC Price Data (Normalized 0-1) |
| Volume | Trading Volume |
| RSI | Relative Strength Index |
| MACD | Moving Average Convergence Divergence |
| Bollinger_Upper/Lower | Bollinger Bands |
| Sentiment_Score | Market Sentiment |
| GDP_Growth | GDP Growth Rate |
| Inflation_Rate | Inflation Rate |
| Target | Buy Signal (1) / Sell Signal (0) |
| Company | TechCorp, FinanceX, GreenEnergy, HealthPlus, AutoDrive |
| Year | 2018–2025 |

**Total Data Points:** 10,000+ rows × 15 features

---

## 🎨 Dashboard Features

### 📊 Market Overview (KPIs)
- Current Close Price with change %
- Average Trading Volume
- RSI Gauge (Overbought/Oversold)
- MACD Bullish/Bearish Signal
- Market Sentiment Score
- Buy Signal Rate

### 🏢 Company Data & Analysis
- Interactive company filter buttons (5 companies)
- Year selector (2018–2025)
- Company performance summary table
- Per-company close price line charts
- Volume comparison by company
- RSI & MACD by year per company

### 🔍 Company Comparison
- Rate comparison (Avg Close / High) 
- Yearly average close — all companies
- Yearly volume — all companies
- Buy signal rate per company
- Radar chart comparison (7 metrics)
- 3D scatter comparison (Close × Volume × RSI)
- Sentiment box plot per company
- Year-over-year growth rate

### 💹 Price Analysis
- OHLC Candlestick chart with Bollinger Bands
- Price distribution histogram
- Open vs Close scatter (Buy/Sell colored)
- Volume profile bars
- High-Low range area chart

### ⚡ Technical Indicators
- RSI oscillator with overbought/oversold zones
- MACD histogram with signal line
- Bollinger bandwidth chart
- RSI frequency distribution

### 🌐 3D Visualizations
- 3D Price-Volume-RSI scatter (Plotly)
- 3D Surface price landscape (Plotly)
- Three.js interactive terrain with particles
- 3D Company comparison scatter

### 🔗 Correlation & Features
- Full 12×12 correlation heatmap
- GDP Growth vs Inflation scatter
- Feature importance radar chart

### 🧠 Sentiment & Macro
- Sentiment score timeline
- Buy/Sell donut chart
- Macro economic indicators panel

---

## 🛠️ Technologies Used

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Page structure & semantics |
| **CSS3** | Premium dark theme, animations, responsive |
| **JavaScript (ES6+)** | All logic, data processing, interactivity |
| **Chart.js 4.4** | Bar, line, scatter, radar, doughnut charts |
| **Plotly.js 2.27** | Candlestick, heatmap, 3D scatter, surface, box plots |
| **Three.js r128** | Interactive 3D terrain & particle system |
| **GSAP 3.12** | Scroll-triggered animations |
| **Google Fonts** | Inter & JetBrains Mono typography |
| **Python** | Data pipeline, EDA, ML models |
| **R** | Statistical risk analysis |
| **SQLite** | Database storage |
| **Streamlit** | Alternative Python dashboard |

---

## 📝 License

This project is for educational and portfolio purposes.

© 2026 StockViz PRO. All rights reserved.
