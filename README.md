# PulseDeFi

A real-time **Crypto & DeFi Analytics Telegram Mini App** with a companion Telegram Bot. All market metrics, token prices, yield pools, and opportunity signals are pulled live from public APIs.

## Overview

PulseDeFi brings live crypto market intelligence and DeFi opportunity tracking directly inside Telegram through a fast, mobile-first interface divided into three core tabs: **Market**, **Opportunities**, and **About & Support**.

## Functionality

### Market
- **Real-Time Sentiment Indicator**: A persistent header badge displaying whether the market is currently **Bullish**, **Bearish**, or **Neutral**, calculated from 24h market cap movement, top-30 breadth, and the Crypto Fear & Greed Index.
- **Market Pulse Summary**: A live narrative snapshot summarizing total market cap, BTC/ETH prices, DeFi TVL, and top movers.
- **Global KPIs**: Total Market Cap, Crypto Fear & Greed Index, Total DeFi TVL, BTC/ETH Dominance, and 24h trading volume.
- **Popular Coins**: Top 60 cryptocurrencies with switchable `1H`, `24H`, and `7D` performance timeframes, 7-day sparkline charts, instant search, and filters (`All`, `Memecoins`, `Top Gainers`, `Top Losers`).
- **Memecoin Tagging**: Automatic **MEME** badges highlighting memecoins across the market list and coin details.
- **Coin Detail Drawer**: Tap any coin to inspect its 24h price range, all-time high, distance from ATH, market cap, 24h volume, circulating supply, and period changes.

### Opportunities
- **New Launches & Memecoins**: Newly created and boosted trading pairs with chain, DEX, liquidity, 24h volume, pair age, and memecoin tags.
- **High-Yield DeFi Pools**: Liquid yield pools displaying APY (with base and reward breakdown), TVL, chain, and stablecoin indicators.
- **Surging Blockchains**: Chains ranked by 7-day TVL momentum alongside protocol counts.
- **Top Active DEXs**: Decentralized exchanges ranked by 24h trading volume and daily change.
- **Airdrop Radar**: High-TVL DeFi protocols currently operating without a launched native token.
- **Trending Coins**: Assets currently trending across the crypto market.

### About & Support
- Project overview and live data source attribution.
- Creator support links and multi-chain crypto wallet addresses with one-tap copy (with Telegram haptic feedback) and expandable QR codes.

### Telegram Bot Commands
- `/start` — Displays an overview of PulseDeFi and opens the Mini App launcher.
- `/market` — Returns a live market sentiment snapshot, summary, and top 5 coins.
- `/opportunities` — Lists top current yield pools and tokenless airdrop candidates.

## Data Sources

| Provider | Data Provided |
| --- | --- |
| [CoinGecko](https://www.coingecko.com) | Global market stats, top 60 coins, 7d sparklines, meme-token category, trending coins |
| [DeFiLlama](https://defillama.com) | Total DeFi TVL, yield pools, DEX volumes, chain TVL momentum, tokenless protocols |
| [DexScreener](https://dexscreener.com) | Boosted and newly launched token pairs, liquidity, volume, pair age |
| [Alternative.me](https://alternative.me/crypto/fear-and-greed-index/) | Crypto Fear & Greed Index |

## Architecture

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Telegram WebApp SDK
- **Backend**: Node.js, Express, TypeScript, grammY, in-memory stale-while-revalidate caching

## Disclaimer

All data is fetched live from public third-party APIs for informational purposes only. Nothing in PulseDeFi constitutes financial advice. Always do your own research (DYOR) before making investment decisions or interacting with smart contracts.
