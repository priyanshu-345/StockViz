# R script for deeper statistical and risk analysis
# Requires: install.packages(c("quantmod", "PerformanceAnalytics"))

library(quantmod)
library(PerformanceAnalytics)
library(ggplot2)

print("📈 Starting R Statistical Analysis...")

# Load processed data
data_path <- "../Data/Processed Data/CUSTOM_STOCK_processed.csv"
df <- read.csv(data_path)

# Convert to Zoo object
dates <- as.Date(df$Date)
returns <- zoo(df$Daily.Return, dates)

# 1. Risk vs Return Analysis
print("Calculating Risk Metrics:")
mean_return <- mean(df$Daily.Return, na.rm=TRUE) * 252 # Annualized
volatility <- sd(df$Daily.Return, na.rm=TRUE) * sqrt(252)
sharpe_ratio <- mean_return / volatility

cat(sprintf("Annualized Mean Return: %f\n", mean_return))
cat(sprintf("Annualized Volatility: %f\n", volatility))
cat(sprintf("Sharpe Ratio: %f\n", sharpe_ratio))

# 2. Plotting Returns Distribution
png("../Data/Processed Data/returns_distribution.png")
hist(df$Daily.Return, breaks=50, col="blue", main="Distribution of Daily Returns", xlab="Daily Return")
dev.off()

print("✅ R Statistical Analysis Complete!")
