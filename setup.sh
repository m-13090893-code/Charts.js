#!/bin/bash
# W35 Activity 07 — Chart.js + CoinGecko
# Real public API: CoinGecko (no key required).

if [ ! -f "index.html" ]; then
    echo "Run this script from the activity-07-charts directory."
    exit 1
fi

if command -v python3 &> /dev/null; then
    echo "Starting server at http://localhost:8002"
    python3 -m http.server 8002
else
    echo "Python 3 not found. Use VS Code Live Server, npx serve, or any other static server."
fi
