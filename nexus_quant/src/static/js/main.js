// src/static/js/main.js

document.addEventListener("DOMContentLoaded", () => {
    const chart = new CandlestickCanvasEngine("candleChart");
    const orderbook = new OrderBookRenderer();
    
    // UI References
    const statEquity = document.getElementById("stat-equity");
    const statPos = document.getElementById("stat-pos");
    const statPnl = document.getElementById("stat-pnl");
    const statPrice = document.getElementById("stat-price");
    const aiPill = document.getElementById("ai-pill");
    const aiSummary = document.getElementById("ai-summary-text");
    const probSell = document.getElementById("prob-sell");
    const probHold = document.getElementById("prob-hold");
    const probBuy = document.getElementById("prob-buy");
    const logBox = document.getElementById("console-logs");

    function logTerminal(msg, type = "normal") {
        const line = document.createElement("div");
        line.className = `log-line ${type}`;
        const time = new Date().toISOString().split('T')[1].slice(0, 8);
        line.innerHTML = `<span style="color:#64748b">[${time}]</span> ${msg}`;
        logBox.appendChild(line);
        logBox.scrollTop = logBox.scrollHeight;
        if(logBox.childElementCount > 40) logBox.removeChild(logBox.firstChild);
    }

    logTerminal("Booting Neural Trading Terminal... Connecting to FastAPI WebSocket.");

    // WebSocket Stream
    const ws = new WebSocket("ws://127.0.0.1:8888/ws/market");

    ws.onopen = () => logTerminal("Real-time double-auction order book & PyTorch AI stream online.", "success");
    ws.onerror = (e) => logTerminal("WebSocket failed to establish stream.", "alert");

    let tickCount = 0;
    ws.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        const { market, ai } = payload;
        tickCount++;

        // 1. Update Chart & Orderbook
        chart.addCandle(market.candle);
        if (tickCount % 10 === 0) chart.sealCandle();
        orderbook.render(market);

        // 2. Update Top HUD
        statPrice.textContent = `$${market.price.toFixed(2)}`;
        statEquity.textContent = `$${market.portfolio.total_equity.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
        statPos.textContent = `${market.portfolio.position.toFixed(2)} UNITS`;
        
        const pnl = market.portfolio.pnl;
        statPnl.textContent = `${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)}`;
        statPnl.className = `val ${pnl >= 0 ? 'green' : 'red'}`;

        // 3. Update PyTorch AI Signals
        aiPill.textContent = `${ai.signal} (${ai.confidence}%)`;
        aiPill.className = `indicator-pill ${ai.signal.includes('BUY') ? 'buy' : ai.signal.includes('SELL') ? 'sell' : ''}`;
        
        probSell.style.width = `${ai.probabilities.sell}%`;
        probSell.textContent = `SELL ${ai.probabilities.sell}%`;
        probHold.style.width = `${ai.probabilities.hold}%`;
        probHold.textContent = `HOLD ${ai.probabilities.hold}%`;
        probBuy.style.width = `${ai.probabilities.buy}%`;
        probBuy.textContent = `BUY ${ai.probabilities.buy}%`;

        aiSummary.innerHTML = `NEURAL ESTIMATE: <span style="color:#fff">${ai.signal}</span> | SPREAD MOMENTUM: <span style="color:var(--cyan)">${market.ml_features[2].toFixed(4)}</span>`;
    };

    // User Interactive Actions
    window.sendOrder = function(action, amount) {
        logTerminal(`[ORDER EXEC] Submitting Market ${action} for ${amount} unit(s)...`);
        fetch("http://127.0.0.1:8888/api/action/trade", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action, amount })
        })
        .then(r => r.json())
        .then(res => {
            if(res.success) logTerminal(`[ORDER FILLED] ${res.message}`, "success");
            else logTerminal(`[ORDER REJECTED] ${res.message}`, "alert");
        })
        .catch(err => logTerminal(`Order routing failure: ${err}`, "alert"));
    };

    window.triggerMarketEvent = function(eventType) {
        logTerminal(`[EVENT INJECTION] Triggering market shock: ${eventType.toUpperCase()}!`, "alert");
        fetch(`http://127.0.0.1:8888/api/action/event/${eventType}`, { method: "POST" })
            .catch(err => logTerminal(`Failed to trigger shock event: ${err}`, "alert"));
    };
});
