import pandas as pd
import numpy as np
import os

# Create directories if they do not exist
os.makedirs("../Data/Raw Data", exist_ok=True)
os.makedirs("../Data/Processed Data", exist_ok=True)

def process_custom_dataset(filepath="c:/Users/hp/Desktop/new damm/stock_data.csv", ticker="CUSTOM_STOCK"):
    print(f"📥 Loading custom dataset from {filepath}...")
    
    # Load dataset
    df = pd.read_csv(filepath)
    
    # If no Date column exists, create a dummy Date index starting from 2000-01-01
    if "Date" not in df.columns:
        print("⚠️ No 'Date' column found. Generating sequential trading dates...")
        df['Date'] = pd.bdate_range(start='2000-01-01', periods=len(df))
        
    df.set_index('Date', inplace=True)
    
    # Fill any missing values just in case
    df.fillna(method="ffill", inplace=True)
    df.fillna(method="bfill", inplace=True)
    
    print("🧹 Engineering features: Daily Return, MA20, MA50, Volatility...")
    
    # 1. Daily Return
    df["Daily Return"] = df["Close"].pct_change()
    
    # 2. Moving Averages (20 & 50 Days)
    df["MA20"] = df["Close"].rolling(window=20).mean()
    df["MA50"] = df["Close"].rolling(window=50).mean()
    
    # 3. Volatility (30 Days Rolling Standard Deviation of Daily Returns)
    df["Volatility"] = df["Daily Return"].rolling(window=30).std()
    
    # Drop rows with NaN values created by rolling window
    df.dropna(inplace=True)
    
    # Reset index to have 'Date' as a column before saving to CSV for broader compatibility
    df.reset_index(inplace=True)
    
    # Save processed data
    processed_path = f"../Data/Processed Data/{ticker}_processed.csv"
    df.to_csv(processed_path, index=False)
    print(f"✅ Processed data saved to {processed_path}")
    
    return df

if __name__ == "__main__":
    filepath = r"c:\Users\hp\Desktop\new damm\stock_data.csv"
    df_processed = process_custom_dataset(filepath, ticker="CUSTOM_STOCK")
    print("🎯 Data Pipeline Complete!\n")
