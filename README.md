# PulseDeFi — DeFi & Crypto Analytics Telegram Mini App

A full-stack **Telegram Mini App (TMA)** + optional **Telegram Bot** delivering 100% real-time crypto & DeFi analytics — with zero mock or fake data.

## Features

1. **Market Tab (Live Pulse & Popular Coins)**
   - **Bullish / Bearish / Neutral icon** pinned in the top header, computed live from 24h market cap change, top-30 breadth, and the Crypto Fear & Greed Index.
   - **Live Market Summary** generated from real numbers (Total Market Cap, BTC/ETH prices, DeFi TVL, top mover).
   - **Global KPIs**: Market Cap, Fear & Greed Index, Total DeFi TVL, BTC/ETH Dominance & 24h Volume.
   - **Popular Coins List** with selectable timeframes (`1H`, `24H`, `7D`), 7d sparklines, search, filters (`All`, `Memecoins`, `Top Gainers`, `Top Losers`), a distinct **🐸 MEME** badge for memecoins, and a slide-up Coin Detail drawer.

2. **Opportunities Tab (Live Alpha Radar)**
   - **New Launches & Memecoins**: Live boosted & newly created pairs from **DexScreener** with liquidity, 24h volume, age, chain, DEX, and memecoin tags.
   - **High-Yield DeFi Pools**: Real high-APY liquid pools from **DeFiLlama Yields** with Base/Reward breakdown and stablecoin indicator.
   - **Surging Blockchains & Top Active DEXs**: Live TVL momentum and 24h DEX volumes from **DeFiLlama**.
   - **Airdrop Radar (Tokenless Protocols)**: Real high-TVL DeFi protocols from **DeFiLlama** that do not have a launched token yet.
   - **Trending Coins**: Live trending assets from **CoinGecko**.

3. **About & Support Tab (Project Info & Creator Donations)**
   - Accessible from the bottom navigation bar (`About & Support`).
   - Displays project overview, credits all real-time data providers, lists **creator donation links**, and provides **multi-network crypto wallet addresses** (TON, Ethereum/EVM L2s, Solana, TRON TRC-20, Bitcoin) with one-tap **Copy** (with Telegram haptic feedback) and an expandable **QR code** scanner view.

---

## Customize Your Donation Links & Wallet Addresses

Edit a single file:

- `client/src/config/creator.ts`

Update `PROJECT_INFO`, `DONATION_LINKS`, and `CRYPTO_WALLETS` with your real links and wallet addresses, then rebuild.

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
npm run install:all
```

### 2. Configure Environment (Optional for local preview)
```bash
cp .env.example .env
```
- `PORT` — API & production web server port (default `3001`).
- `TELEGRAM_BOT_TOKEN` — Optional bot token from `@BotFather`. If omitted, the Mini App web server runs without starting the bot.
- `WEBAPP_URL` — Public HTTPS URL of your deployed Mini App (e.g. from Railway, Render, Fly.io, or `cloudflared`/`ngrok` for local Telegram testing).
- `COINGECKO_API_KEY` — Optional free CoinGecko Demo API key for higher rate limits.

### 3. Run in Development
```bash
npm run dev
```
- Frontend (Vite): `http://localhost:5173`
- Backend API: `http://localhost:3001`

### 4. Build & Run in Production
```bash
npm run build
npm start
```
In production, Express serves both the `/api/*` endpoints and the built React Mini App from `client/dist` on a single port (`http://localhost:3001`).

---

## Connecting to Telegram (`@BotFather`)

1. Message `@BotFather` in Telegram and run `/newbot` to get your `TELEGRAM_BOT_TOKEN`.
2. Deploy this app to any HTTPS host (or expose `localhost:3001` via `ngrok` / `cloudflared tunnel`).
3. Set `TELEGRAM_BOT_TOKEN` and `WEBAPP_URL` in `.env` and start the server (`npm start`).
4. (Optional) In `@BotFather`, run `/setmenubutton` or `/newapp` and point it to your `WEBAPP_URL` so users can launch PulseDeFi directly from the chat menu button.
5. Send `/start`, `/market`, or `/opportunities` to your bot!
