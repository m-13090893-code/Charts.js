# Activity 07 — Chart.js Data Visualization

> **🛠️ Stack for this lesson** — Vanilla JS / Chart.js 4.x / CoinGecko (real public API, no key).
> 📥 Template: [/learn/w35/template/activity-07-charts](/learn/w35/template/activity-07-charts)

A three-chart dashboard wired to one keyless public API (CoinGecko). The Chart.js instances, axis configs, and updaters are all wired up. The data sources used to be `simulate*API()` mocks that returned `Math.random()` numbers — now they fetch live numeric arrays. Your job is to write the three `fetch + parse + update` flows.

**Time:** ~75 minutes · **Concept:** Concept 07 — Visualizing API data

---

## What You'll Build

Three TODOs across three Chart.js chart types:

| # | TODO | Chart type | API endpoint |
|---|------|------------|--------------|
| 1 | `loadPriceHistory()` — Bitcoin daily close, last 7 days | line | `/coins/bitcoin/market_chart?vs_currency=usd&days=7&interval=daily` |
| 2 | `loadTopMovers()` — top-5 coins, signed 24h % change | bar | `/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1` |
| 3 | `loadDominance()` — derive each coin's % of top-5 mcap | doughnut | (no new fetch — reuses TODO 2's cached array) |

Read `initializePriceHistoryChart()` and `updateTopMoversChart()` first to see the canonical Chart.js pattern. The bar-chart updater colours bars green/red by sign automatically — you just feed it `{ labels, data }`.

## Run It

```bash
python3 -m http.server 8002
```

Open `http://localhost:8002`. Opening `index.html` directly via `file://` will hit CORS — use the local server.

## Verify

Your activity is done when:

- [ ] Open DevTools → Network → click each "Load" button → confirm a real GET request fires for TODO 1 and TODO 2 (and **none** for TODO 3 — it reuses the cached response).
- [ ] **Load BTC Price History** populates the line chart with 7-8 daily points; the values match what's on coingecko.com for the same week.
- [ ] **Load Top Movers** populates the bar chart with 5 bars labelled BTC/ETH/... and signed 24h % change; bars are green when positive and red when negative.
- [ ] **Load Market Cap Share** populates the doughnut chart with 5 slices that sum to ~100%; this fires after TODO 2 (or auto-loads it if the cache is empty).
- [ ] The "Raw API response" panel below the charts shows the actual JSON returned by CoinGecko — no `Math.random()` numbers, no hardcoded `[15, 20, 25]` arrays.
- [ ] **Clear All Charts** resets all three charts and clears the cached response (so the next "Load Market Cap Share" click triggers a real fetch again).

## Stretch

Pick one and write a short note in your reflection about what you tried:
- Add a 4th chart (radar) that compares the top 5 coins on 5 axes — price change, market cap, volume, ATH change %, market cap rank.
- Add an export button that downloads each chart as a PNG (`chart.toBase64Image()`).
- Add a refresh-every-60-seconds toggle on the line chart, with a clean `clearInterval` on toggle off.

## 🪞 Reflect on Your Work

Answer in 2-3 sentences each, in this README under your TODO commits. Your tutor reads these as part of grading.

1. **What did you learn that you didn't know before?** Pick the most surprising thing — how Chart.js handles `update()` after data swap, the shape of `market_chart` (timestamp + price tuples), the way deriving from cache avoids burning rate limit.
2. **How did you collaborate with AI?** If you used Claude / ChatGPT / Cursor / Copilot, what part of the work did *you* contribute — the prompt, the verification, the design decision, the bug-fix? If you didn't use AI, what was the hardest thing to figure out alone?
3. **How do you know your code works?** Describe one specific thing you did to confirm — comparing a chart value to coingecko.com, watching DevTools → Network to confirm TODO 3 didn't fire a request, manually clearing and re-loading.

> AI is a great collaborator. Owning your thinking, verifying the output, and explaining your design choices is what *learning* looks like in this course.

## Submit

When the Verify checklist is green, head to **[/learn/w35/certification](/learn/w35/certification)** and submit your activity link with screenshots of all three charts populated and a Network tab proving the GET requests fired (and didn't fire for TODO 3).

<!-- claude-template-fix: readme-v3 -->
