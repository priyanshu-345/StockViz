import streamlit as st
import pandas as pd
import sqlite3
import plotly.express as px
import plotly.graph_objects as go
import os

st.set_page_config(page_title="Stock Market Dashboard", layout="wide", page_icon="📈")

def load_data(ticker="CUSTOM_STOCK"):
    db_path = '../Database/stock_market.db'
    if not os.path.exists(db_path):
        st.error("Database not found! Run the data pipelines first.")
        return None, None
        
    conn = sqlite3.connect(db_path)
    
    try:
        # Load historical processed data
        df_hist = pd.read_sql(f"SELECT * FROM {ticker}_historical", conn, parse_dates=['Date'])
        # Sort by date
        df_hist = df_hist.sort_values(by='Date')
    except Exception as e:
        st.error(f"Error loading historical data: {e}")
        df_hist = None
        
    try:
        # Load predictions
        df_pred = pd.read_sql(f"SELECT * FROM {ticker}_predictions", conn, parse_dates=['Date'])
        df_pred = df_pred.sort_values(by='Date')
    except Exception as e:
        df_pred = None
        
    conn.close()
    return df_hist, df_pred

st.title("📈 Stock Market Performance Dashboard")
st.markdown("Automated end-to-end stock tracking and Machine Learning prediction framework.")

# Load Data
df_hist, df_pred = load_data()

if df_hist is not None:
    # 1. Top Panel KPIs
    st.subheader("1. Overview Panel")
    col1, col2, col3, col4 = st.columns(4)
    
    last_close = df_hist['Close'].iloc[-1]
    first_close = df_hist['Close'].iloc[0]
    total_return = ((last_close - first_close) / first_close) * 100
    high_all = df_hist['High'].max()
    low_all = df_hist['Low'].min()
    
    col1.metric("Current Price (Last Close)", f"${last_close:.2f}")
    col2.metric("Total Return", f"{total_return:.2f}%")
    col3.metric("All-time High", f"${high_all:.2f}")
    col4.metric("All-time Low", f"${low_all:.2f}")

    st.divider()

    # 2. Trend Analysis
    st.subheader("2. Price Trend & Moving Averages")
    fig1 = go.Figure()
    fig1.add_trace(go.Scatter(x=df_hist['Date'], y=df_hist['Close'], name='Close Price', line=dict(color='#1f77b4')))
    fig1.add_trace(go.Scatter(x=df_hist['Date'], y=df_hist['MA20'], name='20-Day MA', line=dict(color='#ff7f0e', dash='dash')))
    fig1.add_trace(go.Scatter(x=df_hist['Date'], y=df_hist['MA50'], name='50-Day MA', line=dict(color='#2ca02c', dash='dot')))
    fig1.update_layout(height=500, xaxis_title="Date", yaxis_title="Price", hovermode="x unified")
    st.plotly_chart(fig1, use_container_width=True)

    st.divider()

    # 3. & 4. Volume & Volatility
    col_vol1, col_vol2 = st.columns(2)
    
    with col_vol1:
        st.subheader("3. Trading Volume Analysis")
        fig_vol = px.bar(df_hist, x='Date', y='Volume', color_discrete_sequence=['#9467bd'])
        fig_vol.update_layout(height=400)
        st.plotly_chart(fig_vol, use_container_width=True)
        
    with col_vol2:
        st.subheader("4. Risk & Volatility (30-day)")
        fig_risk = px.line(df_hist, x='Date', y='Volatility', color_discrete_sequence=['#d62728'])
        fig_risk.update_layout(height=400)
        st.plotly_chart(fig_risk, use_container_width=True)
        
    st.divider()

    # 5. Predictions
    st.subheader("5. LSTM Future Forecasting (30 Days)")
    if df_pred is not None and not df_pred.empty:
        fig_pred = go.Figure()
        
        # Mapping recent historical points + predicted
        recent_hist = df_hist.tail(100)
        fig_pred.add_trace(go.Scatter(x=recent_hist['Date'], y=recent_hist['Close'], name='Recent Historical Close', mode='lines', line=dict(color='#1f77b4')))
        fig_pred.add_trace(go.Scatter(x=df_pred['Date'], y=df_pred['Predicted_Close'], name='Predicted Future Close', mode='lines', line=dict(color='#d62728', width=3)))
        
        fig_pred.update_layout(height=500, xaxis_title="Date", yaxis_title="Price", hovermode="x unified")
        st.plotly_chart(fig_pred, use_container_width=True)
        
        st.markdown("**Note:** This Deep Learning LSTM Model trained on the dataset using a sliding 60-day historical window to project forward pricing.")
    else:
        st.info("Predictions are still generating or couldn't be loaded from the database directly.\nThe LSTM model could still be training via Python in the background!")
