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

/**
 * Customize your project metadata, donation links, and crypto wallet addresses here.
 * Replace the placeholder URLs and wallet addresses with your real ones before deploying.
 */
export const PROJECT_INFO = {
  name: 'PulseDeFi',
  tagline: 'Real-Time Crypto & DeFi Analytics for Telegram',
  version: '1.0.0',
  description:
    'PulseDeFi aggregates live on-chain and market intelligence directly inside Telegram — combining real-time sentiment, top asset tracking with memecoin detection, newly launched tokens, high-yield DeFi pools, growing blockchains, DEX volume leaders, and tokenless airdrop candidates.',
  creatorName: 'Creator',
  creatorHandle: '@your_telegram_handle',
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
    id: 'buymeacoffee',
    label: 'Buy Me a Coffee',
    subtitle: 'One-time support via card or Apple/Google Pay',
    url: 'https://buymeacoffee.com/yourhandle',
    badge: 'Card',
  },
  {
    id: 'kofi',
    label: 'Support on Ko-fi',
    subtitle: 'Zero-fee creator tip jar',
    url: 'https://ko-fi.com/yourhandle',
    badge: '0% Fee',
  },
  {
    id: 'github-sponsors',
    label: 'GitHub Sponsors',
    subtitle: 'Monthly or one-time open-source sponsorship',
    url: 'https://github.com/sponsors/yourhandle',
    badge: 'OSS',
  },
  {
    id: 'patreon',
    label: 'Patreon',
    subtitle: 'Back ongoing features & dedicated API tiers',
    url: 'https://patreon.com/yourhandle',
    badge: 'Monthly',
  },
];

export const CRYPTO_WALLETS: CryptoWallet[] = [
  {
    id: 'ton',
    network: 'TON Network',
    symbol: 'TON / USDT',
    tokenNote: 'Native Telegram network — ultra-low fees',
    address: 'UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKZ',
    accentClass: 'from-sky-500/20 to-cyan-500/10 border-sky-500/30 text-sky-300',
  },
  {
    id: 'eth-evm',
    network: 'Ethereum & EVM L2s',
    symbol: 'ETH / USDC / USDT',
    tokenNote: 'Ethereum, Arbitrum, Base, Optimism, Polygon',
    address: '0x000000000000000000000000000000000000dEaD',
    accentClass: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-300',
  },
  {
    id: 'solana',
    network: 'Solana',
    symbol: 'SOL / USDC',
    tokenNote: 'SPL tokens & native SOL',
    address: '11111111111111111111111111111111',
    accentClass: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300',
  },
  {
    id: 'tron',
    network: 'TRON (TRC-20)',
    symbol: 'USDT / TRX',
    tokenNote: 'Fast TRC-20 stablecoin transfers',
    address: 'T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb',
    accentClass: 'from-rose-500/20 to-red-500/10 border-rose-500/30 text-rose-300',
  },
  {
    id: 'btc',
    network: 'Bitcoin',
    symbol: 'BTC',
    tokenNote: 'Native SegWit (bech32)',
    address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    accentClass: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300',
  },
];
