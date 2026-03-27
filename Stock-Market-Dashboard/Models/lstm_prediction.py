import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
import os
import sqlite3

def create_dataset(dataset, time_step=60):
    X, Y = [], []
    for i in range(len(dataset)-time_step-1):
        a = dataset[i:(i+time_step), 0]
        X.append(a)
        Y.append(dataset[i + time_step, 0])
    return np.array(X), np.array(Y)

def train_lstm_model(ticker="CUSTOM_STOCK"):
    print(f"🤖 Starting LSTM Prediction Model for {ticker}...")
    
    # 1. Load Data
    try:
        conn = sqlite3.connect('../Database/stock_market.db')
        df = pd.read_sql(f"SELECT Date, Close FROM {ticker}_historical", conn)
    except:
        df = pd.read_csv(f"../Data/Processed Data/{ticker}_processed.csv")
        
    df1 = df[['Close']].values
    
    # 2. Scale Data
    scaler = MinMaxScaler(feature_range=(0, 1))
    df1_scaled = scaler.fit_transform(df1)
    
    # 3. Train Test Split
    training_size = int(len(df1_scaled) * 0.8)
    train_data, test_data = df1_scaled[0:training_size, :], df1_scaled[training_size:len(df1_scaled), :]
    
    # 4. Create sequences
    time_step = 60
    X_train, y_train = create_dataset(train_data, time_step)
    X_test, y_test = create_dataset(test_data, time_step)
    
    # Reshape input to [samples, time steps, features]
    X_train =X_train.reshape(X_train.shape[0], X_train.shape[1], 1)
    X_test = X_test.reshape(X_test.shape[0], X_test.shape[1], 1)
    
    # 5. Build Model
    model = Sequential()
    model.add(LSTM(50, return_sequences=True, input_shape=(100, 1)))
    model.add(LSTM(50, return_sequences=True))
    model.add(LSTM(50))
    model.add(Dense(1))
    
    model.compile(loss='mean_squared_error', optimizer='adam')
    
    # Train
    print("⏳ Training model... this might take a minute.")
    model.fit(X_train, y_train, validation_data=(X_test, y_test), epochs=10, batch_size=64, verbose=1)
    
    # 6. Predict Next 30 Days
    x_input=test_data[len(test_data)-60:].reshape(1,-1)
    temp_input=list(x_input)
    temp_input=temp_input[0].tolist()
    
    lst_output=[]
    n_steps=60
    i=0
    while(i<30):
        if(len(temp_input)>60):
            x_input=np.array(temp_input[1:])
            x_input=x_input.reshape(1,-1)
            x_input = x_input.reshape((1, n_steps, 1))
            yhat = model.predict(x_input, verbose=0)
            temp_input.extend(yhat[0].tolist())
            temp_input=temp_input[1:]
            lst_output.extend(yhat.tolist())
            i=i+1
        else:
            x_input = x_input.reshape((1, n_steps,1))
            yhat = model.predict(x_input, verbose=0)
            temp_input.extend(yhat[0].tolist())
            lst_output.extend(yhat.tolist())
            i=i+1
            
    predictions = scaler.inverse_transform(lst_output)
    
    # Save predictions
    future_dates = pd.date_range(start=df['Date'].iloc[-1], periods=30)
    pred_df = pd.DataFrame({'Date': future_dates, 'Predicted_Close': predictions.flatten()})
    pred_df.to_csv(f"../Data/Processed Data/{ticker}_predictions.csv", index=False)
    
    # Store to SQLite
    conn = sqlite3.connect('../Database/stock_market.db')
    pred_df.to_sql(f"{ticker}_predictions", conn, if_exists="replace", index=False)
    
    print("✅ Model Training & Prediction Complete. Data saved to Database.")

if __name__ == "__main__":
    train_lstm_model("CUSTOM_STOCK")
