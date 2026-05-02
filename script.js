// ==========================================
// W35 Activity 07: Chart.js + CoinGecko
// ==========================================
// Three charts, one keyless API. You write the three `fetch` calls that pull
// numeric data into Chart.js. The chart instances, axis configs, and the
// `update*Chart()` helpers are wired up — your TODOs feed them parsed data.

const COINGECKO = 'https://api.coingecko.com/api/v3';

class DataVisualizationManager {
    constructor() {
        this.charts = {};
        this.lastResponses = {};
        this.initializeEventListeners();
        this.initializeCharts();
    }

    initializeEventListeners() {
        document.getElementById('loadPriceHistory').addEventListener('click', () => this.loadPriceHistory());
        document.getElementById('loadTopMovers').addEventListener('click', () => this.loadTopMovers());
        document.getElementById('loadDominance').addEventListener('click', () => this.loadDominance());
        document.getElementById('clearCharts').addEventListener('click', () => this.clearAllCharts());
    }

    initializeCharts() {
        this.initializePriceHistoryChart();
        this.initializeTopMoversChart();
        this.initializeDominanceChart();
    }

    updateStatus(message, type = 'info') {
        const statusElement = document.getElementById('status');
        const indicator = statusElement.querySelector('.status-indicator');
        indicator.textContent = message;
        indicator.className = `status-indicator ${type}`;
        clearTimeout(this._statusTimer);
        this._statusTimer = setTimeout(() => {
            indicator.textContent = 'Ready';
            indicator.className = 'status-indicator';
        }, 3000);
    }

    // ============================================================
    // TODO 1: loadPriceHistory
    // API: GET `${COINGECKO}/coins/bitcoin/market_chart?vs_currency=usd&days=7&interval=daily`
    // Response shape:
    //   { prices: [[timestampMs, priceUsd], ...],   // 7-8 entries
    //     market_caps: [...], total_volumes: [...] }
    // Convert response.prices into:
    //   labels = each timestampMs formatted as a short date (e.g. new Date(ms).toLocaleDateString())
    //   data   = each priceUsd rounded to 0 decimals
    // Then call `this.updatePriceHistoryChart({ labels, data })` and
    // `this.updateDataPreview('BTC market_chart', response)`.
    // Verify: line chart shows 7-8 daily points; DevTools → Network shows a real
    // 200 response from api.coingecko.com; values match the CoinGecko web page.
    // ============================================================
    async loadPriceHistory() {
        this.updateStatus('Loading BTC price history...', 'loading');
        try {
            const response = await fetch(`${COINGECKO}/coins/bitcoin/market_chart?vs_currency=usd&days=7&interval=daily`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            const labels = data.prices.map(([timestamp]) => new Date(timestamp).toLocaleDateString());
            const priceData = data.prices.map(([, price]) => Math.round(price));
            
            this.updatePriceHistoryChart({ labels, data: priceData });
            this.updateDataPreview('BTC market_chart', data);
        } catch (error) {
            console.error('Price history failed:', error);
            this.updateStatus(`Failed: ${error.message}`, 'error');
        }
    }

    // ============================================================
    // TODO 2: loadTopMovers
    // API: GET `${COINGECKO}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1`
    // Response is an array of 5 coin objects, each with:
    //   { id, symbol, name, current_price, market_cap, market_cap_rank,
    //     price_change_percentage_24h, ... }
    // Convert it into:
    //   labels = coin.symbol.toUpperCase() for each
    //   data   = coin.price_change_percentage_24h for each (number, may be negative)
    // Then call `this.updateTopMoversChart({ labels, data })` and
    // `this.updateDataPreview('Top 5 markets', response)`.
    // ALSO cache the raw array on `this.lastResponses.markets` — TODO 3 reuses it.
    // Verify: bar chart shows 5 bars labelled BTC/ETH/...; positive bars green,
    // negative red (the renderer handles colour by sign).
    // ============================================================
    async loadTopMovers() {
        this.updateStatus('Loading top 5 markets...', 'loading');
        try {
            const response = await fetch(`${COINGECKO}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            const labels = data.map(coin => coin.symbol.toUpperCase());
            const priceChanges = data.map(coin => coin.price_change_percentage_24h);
            
            this.lastResponses.markets = data;
            this.updateTopMoversChart({ labels, data: priceChanges });
            this.updateDataPreview('Top 5 markets', data);
        } catch (error) {
            console.error('Top movers failed:', error);
            this.updateStatus(`Failed: ${error.message}`, 'error');
        }
    }

    // ============================================================
    // TODO 3: loadDominance
    // No new fetch! Reuse the markets array stored in this.lastResponses.markets
    // by TODO 2. If it's missing, call this.loadTopMovers() first to populate it.
    // From the cached array, derive:
    //   total = sum of every coin.market_cap
    //   labels = coin.symbol.toUpperCase()
    //   data   = (coin.market_cap / total * 100).toFixed(2)  — % of top-5 total
    // Then call `this.updateDominanceChart({ labels, data })` and
    // `this.updateDataPreview('Market cap share', { labels, data })`.
    // Verify: doughnut chart slices add up to ~100%; reusing cached data means
    // no duplicate request fires in DevTools → Network.
    // ============================================================
    async loadDominance() {
        this.updateStatus('Computing market cap share...', 'loading');
        try {
            if (!this.lastResponses.markets) {
                await this.loadTopMovers();
            }
            
            const markets = this.lastResponses.markets;
            const total = markets.reduce((sum, coin) => sum + coin.market_cap, 0);
            
            const labels = markets.map(coin => coin.symbol.toUpperCase());
            const percentages = markets.map(coin => ((coin.market_cap / total) * 100).toFixed(2));
            
            this.updateDominanceChart({ labels, data: percentages });
            this.updateDataPreview('Market cap share', { labels, data: percentages });
        } catch (error) {
            console.error('Dominance failed:', error);
            this.updateStatus(`Failed: ${error.message}`, 'error');
        }
    }

    // ==========================================
    // Chart initialization — already implemented
    // ==========================================
    initializePriceHistoryChart() {
        const ctx = document.getElementById('priceHistoryChart').getContext('2d');
        this.charts.priceHistory = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'BTC price (USD)',
                    data: [],
                    borderColor: '#f7931a',
                    backgroundColor: 'rgba(247, 147, 26, 0.15)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title:  { display: true, text: 'Bitcoin — daily close, last 7 days' },
                    legend: { position: 'top' }
                },
                scales: { y: { beginAtZero: false } }
            }
        });
    }

    initializeTopMoversChart() {
        const ctx = document.getElementById('topMoversChart').getContext('2d');
        this.charts.topMovers = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: '24h % change',
                    data: [],
                    backgroundColor: [],
                    borderColor: [],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title:  { display: true, text: 'Top 5 by market cap — 24h % change' },
                    legend: { display: false }
                },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    initializeDominanceChart() {
        const ctx = document.getElementById('dominanceChart').getContext('2d');
        this.charts.dominance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: ['#f7931a', '#627eea', '#26a17b', '#f0b90b', '#9945ff'],
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title:  { display: true, text: 'Top 5 — % of combined market cap' },
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    // ==========================================
    // Chart updaters — call these from your TODOs
    // ==========================================
    updatePriceHistoryChart({ labels, data }) {
        const c = this.charts.priceHistory;
        c.data.labels = labels;
        c.data.datasets[0].data = data;
        c.update();
        this.updateStatus('Price history loaded.', 'success');
    }

    updateTopMoversChart({ labels, data }) {
        const c = this.charts.topMovers;
        c.data.labels = labels;
        c.data.datasets[0].data = data;
        c.data.datasets[0].backgroundColor = data.map(v => v >= 0 ? 'rgba(76,175,80,0.7)' : 'rgba(244,67,54,0.7)');
        c.data.datasets[0].borderColor     = data.map(v => v >= 0 ? '#4CAF50'             : '#F44336');
        c.update();
        this.updateStatus('Top movers loaded.', 'success');
    }

    updateDominanceChart({ labels, data }) {
        const c = this.charts.dominance;
        c.data.labels = labels;
        c.data.datasets[0].data = data;
        c.update();
        this.updateStatus('Market cap share computed.', 'success');
    }

    updateDataPreview(label, payload) {
        const preview = document.getElementById('dataPreview');
        preview.textContent = `${label}\n\n${JSON.stringify(payload, null, 2)}`;
    }

    clearAllCharts() {
        Object.values(this.charts).forEach(chart => {
            chart.data.labels = [];
            chart.data.datasets.forEach(d => { d.data = []; });
            chart.update();
        });
        this.lastResponses = {};
        document.getElementById('dataPreview').textContent = 'All charts cleared. Click a button above to load live data...';
        this.updateStatus('All charts cleared.', 'info');
    }
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
    new DataVisualizationManager();
});

// Chart.js global config
Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#333';

// claude-template-fix: real-apis-v1
