import torch
import torch.nn as nn
import numpy as np

class MarketSignalNN(nn.Module):
    def __init__(self):
        super(MarketSignalNN, self).__init__()
        # Input features: [Order Imbalance, Spread, 10-Tick Momentum, Volatility, Volume Ratio]
        self.net = nn.Sequential(
            nn.Linear(5, 32),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(32, 16),
            nn.ReLU(),
            nn.Linear(16, 3), # 0: SELL, 1: HOLD, 2: BUY
            nn.Softmax(dim=-1)
        )

    def forward(self, x):
        return self.net(x)

class MarketIntelligenceEngine:
    def __init__(self):
        self.model = MarketSignalNN()
        self.optimizer = torch.optim.Adam(self.model.parameters(), lr=0.005)
        self.criterion = nn.CrossEntropyLoss()
        self.labels_map = {0: "STRONG SELL", 1: "NEUTRAL", 2: "STRONG BUY"}

    def train_baseline(self):
        print("[ML ENGINE] Initializing PyTorch Neural Market Classifier...")
        # Synthetic baseline training for immediate convergence
        np.random.seed(42)
        X = np.random.normal(0, 1, (1500, 5)).astype(np.float32)
        
        # Synthetic target logic based on order imbalance + momentum
        y = np.ones(1500, dtype=np.int64)
        for i in range(1500):
            imbalance, _, mom, _, _ = X[i]
            if imbalance > 0.8 and mom > 0.5:
                y[i] = 2 # BUY
            elif imbalance < -0.8 and mom < -0.5:
                y[i] = 0 # SELL

        inputs = torch.from_numpy(X)
        targets = torch.from_numpy(y)

        self.model.train()
        for epoch in range(35):
            self.optimizer.zero_grad()
            out = self.model(inputs)
            loss = self.criterion(out, targets)
            loss.backward()
            self.optimizer.step()

        print("[ML ENGINE] Neural Market Intelligence Engine online and calibrated.")

    def evaluate_market(self, features):
        self.model.eval()
        with torch.no_grad():
            tensor_in = torch.FloatTensor(features).unsqueeze(0)
            probs = self.model(tensor_in)[0].numpy()
            predicted_class = int(np.argmax(probs))
            confidence = float(probs[predicted_class])
            
            return {
                "signal": self.labels_map[predicted_class],
                "confidence": round(confidence * 100, 1),
                "probabilities": {
                    "sell": round(float(probs[0]) * 100, 1),
                    "hold": round(float(probs[1]) * 100, 1),
                    "buy": round(float(probs[2]) * 100, 1)
                }
            }
