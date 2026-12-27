# PulseDeFi

A real-time **Crypto & DeFi Analytics Telegram Mini App** (with a companion Telegram Bot) built with React, TypeScript, Tailwind CSS, Express, and grammY. Every metric, price, yield pool, and market signal is fetched live from public APIs — no mock data.

## Features

### Market
- **Live Sentiment Indicator** pinned in the header (**Bullish** / **Bearish** / **Neutral**), computed from 24h total market cap change, top-30 breadth, and the Crypto Fear & Greed Index.
- **Market Pulse Summary** synthesized directly from live global metrics, BTC/ETH prices, DeFi TVL, and top movers.
- **Global KPIs**: Total Market Cap, Fear & Greed Index, Total DeFi TVL, BTC/ETH Dominance, and 24h Volume.
- **Popular Coins**: Top 60 assets with `1H`, `24H`, and `7D` timeframe switching, 7-day sparklines, instant search, quick filters (`All`, `Memecoins`, `Top Gainers`, `Top Losers`), automatic **MEME** badges, and a slide-up Coin Detail drawer with 24h range, ATH, and supply data.

### Opportunities
- **New Launches & Memecoins**: Live boosted and newly created trading pairs from DexScreener with chain, DEX, liquidity, 24h volume, pair age, and memecoin tags.
- **High-Yield DeFi Pools**: Liquid yield pools from DeFiLlama Yields with APY base/reward breakdown and stablecoin tags.
- **Surging Blockchains & Top Active DEXs**: Chains ranked by 7-day TVL momentum and DEXs ranked by 24h volume via DeFiLlama.
- **Airdrop Radar**: High-TVL DeFi protocols from DeFiLlama operating without a launched native token.
- **Trending Coins**: Live trending searches from CoinGecko.

### About & Support
- Project overview and attribution for all live data providers.
- Creator support links and multi-chain crypto donation addresses with one-tap copy (including Telegram haptic feedback) and scannable QR codes.

### Telegram Bot Commands
- `/start` — Welcome message and Mini App launch button.
- `/market` — Instant live market sentiment, summary, and top 5 coins.
- `/opportunities` — Snapshot of top yield pools and tokenless airdrop candidates.

---

## Live Data Sources

| Provider | Data Used |
| --- | --- |
| [CoinGecko](https://www.coingecko.com) | Global market stats, top 60 coins, 7d sparklines, meme-token category, trending coins |
| [DeFiLlama](https://defillama.com) | Historical DeFi TVL, yield pools, DEX volumes, chain TVL momentum, tokenless protocols |
| [DexScreener](https://dexscreener.com) | Boosted & newly launched token pairs, liquidity, volume, pair age |
| [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) | Crypto Fear & Greed Index |

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`, `qrcode.react`, Telegram WebApp SDK
- **Backend**: Node.js, Express, TypeScript, `grammy` (Telegram Bot API), in-memory stale-while-revalidate caching
- **Deployment**: Single-service production build (`render.yaml` included for Render)

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### 1. Install dependencies
```bash
npm install
npm run install:all
```

### 2. Configure environment variables
Create a `.env` file in the project root:

```env
PORT=3001
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
WEBAPP_URL=https://your-https-domain.example.com
COINGECKO_API_KEY=optional_coingecko_demo_key
```

- `TELEGRAM_BOT_TOKEN` — Optional for local web preview. If omitted, the API and Mini App run without starting the bot.
- `WEBAPP_URL` — Public HTTPS URL required by Telegram to launch the Mini App button.
- `COINGECKO_API_KEY` — Optional free CoinGecko Demo key for higher rate limits (`x-cg-demo-api-key`).

### 3. Run in development
```bash
npm run dev
```

- Web app (Vite): `http://localhost:5173`
- API server: `http://localhost:3001`

### 4. Build and run in production
```bash
npm run build
npm start
```

In production, Express serves both `/api/*` and the compiled frontend from `client/dist` on a single port.

---

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/market` | Global stats, sentiment, Fear & Greed, DeFi TVL, top 60 coins (`?refresh=1` bypasses cache) |
| `GET` | `/api/opportunities` | New tokens, yield pools, DEXs, chains, tokenless protocols, trending coins (`?refresh=1` bypasses cache) |

---

## Deployment

### Render (Blueprint)
This repository includes a `render.yaml` configuration for zero-friction deployment on Render:

1. Push the repository to GitHub.
2. In Render, select **New +** → **Blueprint** and connect the repository.
3. Provide `TELEGRAM_BOT_TOKEN`, `WEBAPP_URL`, and optionally `COINGECKO_API_KEY`.
4. Deploy. Once live, ensure `WEBAPP_URL` matches your exact `https://*.onrender.com` URL.

### Telegram Setup (`@BotFather`)
1. Create a bot with `/newbot` and copy the token into `TELEGRAM_BOT_TOKEN`.
2. Point your menu button to the deployed HTTPS URL using `/setmenubutton` (optional).
3. Send `/start` to your bot and launch **PulseDeFi**.

---

## Project Structure

```text
.
├── client/                 # React + Vite + Tailwind Telegram Mini App
│   └── src/
│       ├── components/     # Market, Opportunities, About tabs, CoinDetailSheet, Sparkline
│       ├── config/         # Project info and creator support config
│       ├── hooks/          # Telegram WebApp SDK integration
│       └── utils/          # Price, percent, and date formatters
├── server/                 # Express API aggregator & Telegram bot
│   └── src/
│       ├── services/       # CoinGecko, DeFiLlama, DexScreener, Alternative.me aggregators
│       ├── bot.ts          # grammY bot commands & WebApp launcher
│       ├── cache.ts        # Stale-while-revalidate memory cache
│       └── index.ts        # Server entry point & static asset serving
└── render.yaml             # Render Blueprint deployment config
```

---

## Disclaimer

All data is sourced live from public third-party APIs for informational purposes only. Nothing in PulseDeFi constitutes financial advice. Always do your own research (DYOR) before making investment decisions or interacting with smart contracts.
