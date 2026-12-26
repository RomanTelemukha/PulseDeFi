export type MarketSentiment = 'bullish' | 'bearish' | 'neutral';

export interface FearGreedData {
  value: number;
  classification: string;
  previousValue: number | null;
  timestamp: string;
}

export interface GlobalMarketData {
  totalMarketCapUsd: number;
  marketCapChange24h: number;
  totalVolume24hUsd: number;
  btcDominance: number;
  ethDominance: number;
  activeCryptocurrencies: number;
  defiTvlUsd: number | null;
  defiTvlChange24h: number | null;
}

export interface CoinItem {
  id: string;
  rank: number;
  symbol: string;
  name: string;
  image: string;
  price: number;
  marketCap: number;
  volume24h: number;
  high24h: number | null;
  low24h: number | null;
  ath: number | null;
  athChangePercentage: number | null;
  circulatingSupply: number | null;
  change1h: number | null;
  change24h: number | null;
  change7d: number | null;
  sparkline7d: number[];
  isMemecoin: boolean;
}

export interface MarketOverviewResponse {
  sentiment: MarketSentiment;
  sentimentLabel: string;
  sentimentReason: string;
  fearGreed: FearGreedData | null;
  global: GlobalMarketData;
  marketSummary: string;
  highlights: {
    topGainer: { symbol: string; name: string; change24h: number } | null;
    topLoser: { symbol: string; name: string; change24h: number } | null;
    topMeme: { symbol: string; name: string; change24h: number } | null;
  };
  coins: CoinItem[];
  updatedAt: string;
}

export interface NewTokenOpportunity {
  id: string;
  address: string;
  chainId: string;
  dexId: string;
  name: string;
  symbol: string;
  icon: string | null;
  priceUsd: number;
  priceChange1h: number | null;
  priceChange24h: number | null;
  liquidityUsd: number;
  volume24h: number;
  fdv: number | null;
  pairCreatedAt: number | null;
  isMemecoin: boolean;
  boostAmount: number;
  url: string;
}

export interface YieldOpportunity {
  poolId: string;
  project: string;
  chain: string;
  symbol: string;
  tvlUsd: number;
  apy: number;
  apyBase: number | null;
  apyReward: number | null;
  stablecoin: boolean;
  ilRisk: string;
  exposure: string;
  url: string;
}

export interface DexOpportunity {
  name: string;
  displayName: string;
  logo: string | null;
  volume24h: number;
  volume7d: number | null;
  change1d: number | null;
  change7d: number | null;
  chains: string[];
  url: string;
}

export interface ChainOpportunity {
  name: string;
  tokenSymbol: string | null;
  tvl: number;
  change1d: number | null;
  change7d: number | null;
  protocolsCount: number;
  url: string;
}

export interface AirdropOpportunity {
  name: string;
  slug: string;
  logo: string | null;
  category: string;
  chains: string[];
  tvl: number;
  change1d: number | null;
  change7d: number | null;
  description: string;
  url: string;
  signal: string;
}

export interface TrendingCoin {
  id: string;
  name: string;
  symbol: string;
  thumb: string;
  marketCapRank: number | null;
  priceUsd: number | null;
  change24h: number | null;
  isMemecoin: boolean;
}

export interface OpportunitiesResponse {
  newTokens: NewTokenOpportunity[];
  yieldPools: YieldOpportunity[];
  trendingDexs: DexOpportunity[];
  growingChains: ChainOpportunity[];
  airdrops: AirdropOpportunity[];
  trendingCoins: TrendingCoin[];
  updatedAt: string;
}

export type AppTab = 'market' | 'opportunities' | 'about';
export type Timeframe = '1h' | '24h' | '7d';
