import sqlite3
import pandas as pd
import os

os.makedirs("../Database", exist_ok=True)

class DatabaseManager:
    def __init__(self, db_name="../Database/stock_market.db"):
        self.conn = sqlite3.connect(db_name)
        self.cursor = self.conn.cursor()
        print(f"📦 Connected to SQLite Database: {db_name}")

    def store_historical_data(self, df, table_name="AAPL_historical"):
        df.to_sql(table_name, self.conn, if_exists="replace", index=True)
        print(f"✅ Historical Data safely stored in table '{table_name}'.")

    def store_predictions(self, df, table_name="AAPL_predictions"):
        df.to_sql(table_name, self.conn, if_exists="replace", index=True)
        print(f"✅ Predicted Data safely stored in table '{table_name}'.")

    def close(self):
        self.conn.close()

if __name__ == "__main__":
    ticker = "CUSTOM_STOCK"
    
    # Connect
    db = DatabaseManager()
    
    # Store Processed Data
    processed_path = f"../Data/Processed Data/{ticker}_processed.csv"
    if os.path.exists(processed_path):
        df_processed = pd.read_csv(processed_path)
        db.store_historical_data(df_processed, f"{ticker}_historical")
    
    db.close()
