// src/static/js/orderbook.js

class OrderBookRenderer {
    constructor() {
        this.asksContainer = document.getElementById('asks-container');
        this.bidsContainer = document.getElementById('bids-container');
        this.midPriceBar = document.getElementById('mid-price-bar');
        this.spreadDisp = document.getElementById('spread-disp');
    }

    render(data) {
        const { bids, asks, spread, price } = data;

        this.midPriceBar.textContent = `$${price.toFixed(2)}`;
        this.spreadDisp.textContent = `SPREAD $${spread.toFixed(2)}`;

        // Render Asks (Reversed so lowest ask is at bottom)
        let asksHtml = "";
        const maxAskSize = Math.max(...asks.map(a => a.size), 1);
        [...asks].reverse().forEach(a => {
            const widthPct = (a.size / maxAskSize) * 100;
            asksHtml += `
                <div class="ladder-row ask">
                    <div class="fill-bar" style="width:${widthPct}%"></div>
                    <span>$${a.price.toFixed(2)}</span>
                    <span>${a.size}</span>
                    <span>$${(a.price * a.size).toFixed(0)}</span>
                </div>
            `;
        });
        this.asksContainer.innerHTML = asksHtml;

        // Render Bids
        let bidsHtml = "";
        const maxBidSize = Math.max(...bids.map(b => b.size), 1);
        bids.forEach(b => {
            const widthPct = (b.size / maxBidSize) * 100;
            bidsHtml += `
                <div class="ladder-row bid">
                    <div class="fill-bar" style="width:${widthPct}%"></div>
                    <span>$${b.price.toFixed(2)}</span>
                    <span>${b.size}</span>
                    <span>$${(b.price * b.size).toFixed(0)}</span>
                </div>
            `;
        });
        this.bidsContainer.innerHTML = bidsHtml;
    }
}
