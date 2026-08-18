// src/static/js/chart_engine.js

class CandlestickCanvasEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.candles = [];
        this.maxCandles = 40;

        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    resize() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
    }

    addCandle(candle) {
        if (this.candles.length === 0) {
            this.candles.push(candle);
        } else {
            // Replace current active candle
            this.candles[this.candles.length - 1] = candle;
        }

        if (this.candles.length > this.maxCandles) {
            this.candles.shift();
        }
        this.render();
    }

    sealCandle() {
        if(this.candles.length > 0) {
            const last = this.candles[this.candles.length - 1];
            this.candles.push({ open: last.close, high: last.close, low: last.close, close: last.close, volume: 0 });
        }
    }

    render() {
        if (this.candles.length < 2) return;
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Find min/max price bounds
        let minPrice = Infinity;
        let maxPrice = -Infinity;
        this.candles.forEach(c => {
            if (c.low < minPrice) minPrice = c.low;
            if (c.high > maxPrice) maxPrice = c.high;
        });

        // Add 5% padding
        const padding = (maxPrice - minPrice) * 0.1 || 1.0;
        minPrice -= padding;
        maxPrice += padding;

        const candleWidth = (w / this.maxCandles) * 0.7;
        const candleSpacing = w / this.maxCandles;

        // Draw horizontal grid lines
        ctx.strokeStyle = "rgba(0, 229, 255, 0.05)";
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
            const y = (h / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        // Draw Candles
        this.candles.forEach((c, idx) => {
            const x = idx * candleSpacing + (candleSpacing / 2);
            const isBullish = c.close >= c.open;
            const color = isBullish ? "#00ff88" : "#ff3366";

            const yOpen = h - ((c.open - minPrice) / (maxPrice - minPrice)) * h;
            const yClose = h - ((c.close - minPrice) / (maxPrice - minPrice)) * h;
            const yHigh = h - ((c.high - minPrice) / (maxPrice - minPrice)) * h;
            const yLow = h - ((c.low - minPrice) / (maxPrice - minPrice)) * h;

            // Wick
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, yHigh);
            ctx.lineTo(x, yLow);
            ctx.stroke();

            // Candle Body
            ctx.fillStyle = color;
            const bodyHeight = Math.max(Math.abs(yClose - yOpen), 2);
            const topY = Math.min(yOpen, yClose);
            ctx.fillRect(x - (candleWidth / 2), topY, candleWidth, bodyHeight);
        });
    }
}
