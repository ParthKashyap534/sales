import numpy as np
import random

class OrderBookSimulator:
    def __init__(self):
        self.price = 1500.00
        self.history = []
        self.portfolio = {"cash": 50000.0, "position": 0.0, "realized_pnl": 0.0}
        self.last_candle = {"open": 1500.0, "high": 1500.0, "low": 1500.0, "close": 1500.0, "volume": 0}
        self.tick_counter = 0

    def inject_event(self, event_type):
        if event_type == "whale_dump":
            self.price *= 0.85
        elif event_type == "short_squeeze":
            self.price *= 1.20
        elif event_type == "liquidity_shock":
            self.price += random.uniform(-100, 100)

    def execute_user_order(self, action, amount=1.0):
        if action == "BUY":
            cost = amount * self.price
            if self.portfolio["cash"] >= cost:
                self.portfolio["cash"] -= cost
                self.portfolio["position"] += amount
                return True, f"Bought {amount} @ ${self.price:.2f}"
            return False, "Insufficient Capital"
        elif action == "SELL":
            if self.portfolio["position"] >= amount:
                self.portfolio["cash"] += amount * self.price
                self.portfolio["position"] -= amount
                return True, f"Sold {amount} @ ${self.price:.2f}"
            return False, "Insufficient Position"
        return False, "Invalid Order"

    def step(self):
        self.tick_counter += 1
        
        # Micro price movement with Geometric Random Walk
        drift = 0.0001
        volatility = 0.004
        shock = np.random.normal(drift, volatility)
        self.price = max(10.0, self.price * (1 + shock))
        
        tick_vol = random.randint(10, 150)
        
        # Update Candle
        if self.tick_counter % 10 == 1:
            self.last_candle = {
                "open": self.price,
                "high": self.price,
                "low": self.price,
                "close": self.price,
                "volume": tick_vol
            }
        else:
            self.last_candle["high"] = max(self.last_candle["high"], self.price)
            self.last_candle["low"] = min(self.last_candle["low"], self.price)
            self.last_candle["close"] = self.price
            self.last_candle["volume"] += tick_vol

        self.history.append(self.price)
        if len(self.history) > 50:
            self.history.pop(0)

        # Generate realistic Bid/Ask queues
        spread = round(random.uniform(0.10, 0.90), 2)
        best_bid = round(self.price - (spread / 2), 2)
        best_ask = round(self.price + (spread / 2), 2)

        bids = [{"price": round(best_bid - (i * 0.4), 2), "size": random.randint(5, 50)} for i in range(5)]
        asks = [{"price": round(best_ask + (i * 0.4), 2), "size": random.randint(5, 50)} for i in range(5)]

        total_bid_vol = sum(b["size"] for b in bids)
        total_ask_vol = sum(a["size"] for a in asks)
        order_imbalance = (total_bid_vol - total_ask_vol) / (total_bid_vol + total_ask_vol + 1e-5)

        # 10-tick momentum
        momentum = (self.history[-1] - self.history[0]) / (self.history[0] + 1e-5) if len(self.history) > 1 else 0.0
        est_volatility = np.std(self.history) if len(self.history) > 5 else 0.5
        vol_ratio = total_bid_vol / (total_ask_vol + 1e-5)

        ml_features = [order_imbalance, spread, momentum * 10, est_volatility, vol_ratio]

        # Calculate unrealized portfolio PnL
        total_equity = self.portfolio["cash"] + (self.portfolio["position"] * self.price)
        pnl = total_equity - 50000.0

        return {
            "price": round(self.price, 2),
            "candle": self.last_candle,
            "bids": bids,
            "asks": asks,
            "spread": spread,
            "ml_features": ml_features,
            "portfolio": {
                "cash": round(self.portfolio["cash"], 2),
                "position": round(self.portfolio["position"], 2),
                "total_equity": round(total_equity, 2),
                "pnl": round(pnl, 2)
            }
        }
