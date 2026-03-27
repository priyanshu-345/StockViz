import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import sqlite3

def load_data(ticker="CUSTOM_STOCK"):
    conn = sqlite3.connect('../Database/stock_market.db')
    try:
        df = pd.read_sql(f"SELECT * FROM {ticker}_historical", conn, parse_dates=['Date'], index_col='Date')
        return df
    except Exception as e:
        print("Falling back to CSV")
        df = pd.read_csv(f"../Data/Processed Data/{ticker}_processed.csv", parse_dates=['Date'], index_col='Date')
        return df

def perform_eda(ticker="CUSTOM_STOCK"):
    print("📊 Performing Exploratory Data Analysis...")
    
    # Overview
    print("\n--- Summary Statistics ---")
    print(df[['Close', 'Daily Return', 'Volatility']].describe())
    
    # Plotting Correlation
    corr = df[['Open', 'High', 'Low', 'Close', 'Volume', 'Daily Return', 'Volatility']].corr()
    plt.figure(figsize=(10, 6))
    sns.heatmap(corr, annot=True, cmap="coolwarm", fmt=".2f")
    plt.title("Correlation Matrix of Features")
    plt.savefig("../Data/Processed Data/correlation_matrix.png")
    print("✅ EDA visualization saved to Data/Processed Data/")

if __name__ == "__main__":
    df = load_data("CUSTOM_STOCK")
    perform_eda(df)
