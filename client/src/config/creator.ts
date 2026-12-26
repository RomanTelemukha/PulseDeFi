export interface DonationLink {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  badge: string;
}

export interface CryptoWallet {
  id: string;
  network: string;
  symbol: string;
  tokenNote: string;
  address: string;
  accentClass: string;
}

export const PROJECT_INFO = {
  name: 'PulseDeFi',
  tagline: 'Real-Time Crypto & DeFi Analytics for Telegram',
  version: '1.0.0',
  description:
    'PulseDeFi aggregates live on-chain and market intelligence directly inside Telegram — combining real-time sentiment, top asset tracking with memecoin detection, newly launched tokens, high-yield DeFi pools, growing blockchains, DEX volume leaders, and tokenless airdrop candidates.',
  creatorName: 'Naivery',
  creatorHandle: '@naivery6569',
  githubUrl: 'https://github.com/your-username/defi-analytics-tma',
  dataSources: [
    { name: 'CoinGecko', role: 'Live prices, market cap, global metrics & meme categories', url: 'https://www.coingecko.com' },
    { name: 'DeFiLlama', role: 'DeFi TVL, yield pools, DEX volumes, chains & tokenless protocols', url: 'https://defillama.com' },
    { name: 'DexScreener', role: 'New token launches, boosts, pair liquidity & DEX activity', url: 'https://dexscreener.com' },
    { name: 'Alternative.me', role: 'Crypto Fear & Greed Index', url: 'https://alternative.me/crypto/fear-and-greed-index/' },
  ],
};

export const DONATION_LINKS: DonationLink[] = [
  {
    id: 'kofi',
    label: 'Support on Ko-fi',
    subtitle: 'Zero-fee creator tip jar',
    url: 'https://ko-fi.com/naivery',
    badge: '0% Fee',
  }
];

export const CRYPTO_WALLETS: CryptoWallet[] = [
  {
    id: 'eth-evm',
    network: 'Ethereum & EVM L2s',
    symbol: 'ETH / USDC / USDT',
    tokenNote: 'Ethereum, Arbitrum, Base, Optimism, Polygon',
    address: '0x8EB14308F84FC351EaeA630322aB7d3A1DB6c5d5',
    accentClass: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-300',
  },
  {
    id: 'solana',
    network: 'Solana',
    symbol: 'SOL / USDC',
    tokenNote: 'SPL tokens & native SOL',
    address: 'EKRrQ5Q5YrKt7Esv4E3fZydVq6r3m6E2yR7WZ2uumT9L',
    accentClass: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300',
  },
  {
    id: 'tron',
    network: 'TRON (TRC-20)',
    symbol: 'USDT / TRX',
    tokenNote: 'Fast TRC-20 stablecoin transfers',
    address: 'TNK6uFp4oAryRbuzucoBrqnemNcHdSsZG6',
    accentClass: 'from-rose-500/20 to-red-500/10 border-rose-500/30 text-rose-300',
  },
  {
    id: 'btc',
    network: 'Bitcoin',
    symbol: 'BTC',
    tokenNote: 'Native SegWit (bech32)',
    address: 'bc1qsseam97njg9t2f3p8t9cqlk22x0ss864e269jz',
    accentClass: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300',
  },
];
