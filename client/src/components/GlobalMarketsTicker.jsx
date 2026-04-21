import { useEffect, useState } from "react";

export default function GlobalMarketsTicker() {
  const [markets, setMarkets] = useState([
    { symbol: "FED", label: "Fed Rate", value: "5.25%", change: "+0.25", changePercent: null, direction: "up" },
    { symbol: "SPX", label: "S&P 500", value: "5,245.34", change: "+84.56", changePercent: "+1.64%", direction: "up" },
    { symbol: "EURUSD", label: "EUR/USD", value: "1.0842", change: "+0.0012", changePercent: "+0.11%", direction: "up" },
    { symbol: "GBPUSD", label: "GBP/USD", value: "1.2674", change: "-0.0034", changePercent: "-0.27%", direction: "down" },
    { symbol: "USDJPY", label: "USD/JPY", value: "149.25", change: "+1.45", changePercent: "+0.98%", direction: "up" },
    { symbol: "GOLD", label: "Gold (per oz)", value: "$2,087", change: "+$23", changePercent: "+1.11%", direction: "up" },
  ]);

  useEffect(() => {
    // Simulate real-time market updates
    const interval = setInterval(() => {
      setMarkets((prev) =>
        prev.map((market) => {
          const volatility = (Math.random() - 0.5) * 2; // Random change between -1 and +1
          const numValue = parseFloat(market.value.replace(/[$,%]/g, ""));
          const isPercent = market.value.includes("%");
          const isCurrency = market.value.includes("$");

          const newValue = numValue + volatility;
          const newChange = volatility > 0 ? "+" : "";
          const newDirection = volatility > 0 ? "up" : "down";

          return {
            ...market,
            value: isCurrency
              ? `$${newValue.toFixed(0)}`
              : isPercent
              ? newValue.toFixed(2) + "%"
              : newValue.toFixed(2),
            change: newChange + volatility.toFixed(4),
            direction: newDirection,
          };
        })
      );
    }, 4000); // Update every 4 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="global-markets-ticker">
      <div className="ticker-header">
        <h3 className="ticker-title">Global Markets</h3>
        <span className="ticker-timestamp">
          Last updated: <time>{new Date().toLocaleTimeString()}</time>
        </span>
      </div>
      <div className="ticker-grid">
        {markets.map((market) => (
          <div key={market.symbol} className="ticker-item">
            <div className="ticker-label">
              <span className="ticker-symbol">{market.symbol}</span>
              <span className="ticker-name">{market.label}</span>
            </div>
            <div className="ticker-value">
              <span className="ticker-number">{market.value}</span>
              <span className={`ticker-change ticker-${market.direction}`}>
                {market.change}
                {market.changePercent && ` (${market.changePercent})`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
