import { cache, fetchJson } from '../cache.js';
import type {
  CoinItem,
  FearGreedData,
  GlobalMarketData,
  MarketOverviewResponse,
  MarketSentiment,
} from '../types.js';

// Fallback set of major memecoin CoinGecko IDs & symbols (augmented dynamically via CoinGecko meme-token category)
const KNOWN_MEME_IDS = new Set([
  'dogecoin',
  'shiba-inu',
  'pepe',
  'official-trump',
  'bonk',
  'dogwifcoin',
  'floki',
  'pudgy-penguins',
  'fartcoin',
  'spx6900',
  'brett',
  'based-brett',
  'popcat',
  'mog-coin',
  'turbo',
  'cat-in-a-dogs-world',
  'book-of-meme',
  'peanut-the-squirrel',
  'neiro-3',
  'first-neiro-on-ethereum',
  'goatseus-maximus',
  'act-i-the-ai-prophecy',
  'babydoge',
  'baby-doge-coin',
  'memecoin-2',
  'ai16z',
  'melania-meme',
  'toshi',
  'gigachad-2',
  'notcoin',
  'dogs-2',
  'hamster-kombat',
  'dog-go-to-the-moon-rune',
  'coq-inu',
  'myro',
  'ponke',
  'moodeng',
  'moo-deng',
  'chillguy',
  'just-a-chill-guy',
  'simon-s-cat',
]);

const KNOWN_MEME_SYMBOLS = new Set([
  'DOGE',
  'SHIB',
  'PEPE',
  'WIF',
  'BONK',
  'FLOKI',
  'BRETT',
  'POPCAT',
  'MOG',
  'TURBO',
  'MEW',
  'BOME',
  'PNUT',
  'NEIRO',
  'TRUMP',
  'PENGU',
  'FARTCOIN',
  'SPX',
  'GOAT',
  'NOT',
  'DOGS',
  'TOSHI',
  'PONKE',
  'MEME',
]);

function cgHeaders(): Record<string, string> {
  const key = process.env.COINGECKO_API_KEY;
  return key ? { 'x-cg-demo-api-key': key } : {};
}

interface CgGlobalRaw {
  data: {
    active_cryptocurrencies: number;
    total_market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    market_cap_percentage: Record<string, number>;
    market_cap_change_percentage_24h_usd: number;
  };
}

interface CgCoinRaw {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number | null;
  low_24h: number | null;
  ath: number | null;
  ath_change_percentage: number | null;
  circulating_supply: number | null;
  price_change_percentage_1h_in_currency?: number | null;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_24h?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  sparkline_in_7d?: { price: number[] };
}

interface FngRaw {
  data: Array<{
    value: string;
    value_classification: string;
    timestamp: string;
  }>;
}

interface LlamaTvlPoint {
  date: number;
  tvl: number;
}

function downsample(arr: number[], targetPoints = 24): number[] {
  if (!arr || arr.length <= targetPoints) return arr || [];
  const step = (arr.length - 1) / (targetPoints - 1);
  const out: number[] = [];
  for (let i = 0; i < targetPoints; i++) {
    out.push(arr[Math.round(i * step)]);
  }
  return out;
}

function formatCompactUsd(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return `$${value.toFixed(0)}`;
}

async function fetchMemeCoinIds(): Promise<Set<string>> {
  return cache.getOrFetch(
    'cg-meme-ids',
    15 * 60 * 1000, // 15 min TTL
    async () => {
      const ids = new Set<string>(KNOWN_MEME_IDS);
      try {
        const memes = await fetchJson<Array<{ id: string }>>(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=100&page=1',
          { headers: cgHeaders() }
        );
        for (const m of memes) {
          ids.add(m.id);
        }
      } catch (err) {
        console.warn('[market] Could not refresh CoinGecko meme category, using fallback set:', (err as Error).message);
      }
      return ids;
    }
  );
}

export async function getMarketOverview(forceRefresh = false): Promise<MarketOverviewResponse> {
  return cache.getOrFetch(
    'market-overview',
    90 * 1000, // 90 seconds TTL
    async () => {
      const [globalRes, coinsRes, fngRes, tvlRes, memeIds] = await Promise.allSettled([
        fetchJson<CgGlobalRaw>('https://api.coingecko.com/api/v3/global', { headers: cgHeaders() }),
        fetchJson<CgCoinRaw[]>(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=60&page=1&sparkline=true&price_change_percentage=1h,24h,7d',
          { headers: cgHeaders() }
        ),
        fetchJson<FngRaw>('https://api.alternative.me/fng/?limit=2'),
        fetchJson<LlamaTvlPoint[]>('https://api.llama.fi/v2/historicalChainTvl'),
        fetchMemeCoinIds(),
      ]);

      if (coinsRes.status === 'rejected') {
        throw new Error(`Failed to fetch live coin prices: ${coinsRes.reason?.message || coinsRes.reason}`);
      }

      const memeSet = memeIds.status === 'fulfilled' ? memeIds.value : KNOWN_MEME_IDS;

      const coins: CoinItem[] = coinsRes.value.map((c) => {
        const sym = c.symbol.toUpperCase();
        const isMemecoin = memeSet.has(c.id) || KNOWN_MEME_SYMBOLS.has(sym);
        return {
          id: c.id,
          rank: c.market_cap_rank ?? 999,
          symbol: sym,
          name: c.name,
          image: c.image,
          price: c.current_price ?? 0,
          marketCap: c.market_cap ?? 0,
          volume24h: c.total_volume ?? 0,
          high24h: c.high_24h ?? null,
          low24h: c.low_24h ?? null,
          ath: c.ath ?? null,
          athChangePercentage: c.ath_change_percentage ?? null,
          circulatingSupply: c.circulating_supply ?? null,
          change1h: c.price_change_percentage_1h_in_currency ?? null,
          change24h: c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h ?? null,
          change7d: c.price_change_percentage_7d_in_currency ?? null,
          sparkline7d: downsample(c.sparkline_in_7d?.price ?? [], 24),
          isMemecoin,
        };
      });

      // Global metrics
      let totalMarketCapUsd = coins.reduce((sum, c) => sum + c.marketCap, 0);
      let marketCapChange24h = 0;
      let totalVolume24hUsd = coins.reduce((sum, c) => sum + c.volume24h, 0);
      let btcDominance = 0;
      let ethDominance = 0;
      let activeCryptocurrencies = 0;

      if (globalRes.status === 'fulfilled' && globalRes.value?.data) {
        const g = globalRes.value.data;
        totalMarketCapUsd = g.total_market_cap?.usd ?? totalMarketCapUsd;
        marketCapChange24h = g.market_cap_change_percentage_24h_usd ?? 0;
        totalVolume24hUsd = g.total_volume?.usd ?? totalVolume24hUsd;
        btcDominance = g.market_cap_percentage?.btc ?? 0;
        ethDominance = g.market_cap_percentage?.eth ?? 0;
        activeCryptocurrencies = g.active_cryptocurrencies ?? 0;
      } else {
        const btc = coins.find((c) => c.symbol === 'BTC');
        const eth = coins.find((c) => c.symbol === 'ETH');
        marketCapChange24h = btc?.change24h ?? 0;
        if (totalMarketCapUsd > 0) {
          btcDominance = btc ? (btc.marketCap / totalMarketCapUsd) * 100 : 0;
          ethDominance = eth ? (eth.marketCap / totalMarketCapUsd) * 100 : 0;
        }
      }

      // DeFi TVL from DeFiLlama
      let defiTvlUsd: number | null = null;
      let defiTvlChange24h: number | null = null;
      if (tvlRes.status === 'fulfilled' && tvlRes.value.length >= 2) {
        const latest = tvlRes.value[tvlRes.value.length - 1];
        const prev = tvlRes.value[tvlRes.value.length - 2];
        defiTvlUsd = latest.tvl;
        if (prev.tvl > 0) {
          defiTvlChange24h = ((latest.tvl - prev.tvl) / prev.tvl) * 100;
        }
      }

      // Fear & Greed Index
      let fearGreed: FearGreedData | null = null;
      if (fngRes.status === 'fulfilled' && fngRes.value?.data?.length > 0) {
        const current = fngRes.value.data[0];
        const previous = fngRes.value.data[1];
        fearGreed = {
          value: Number(current.value),
          classification: current.value_classification,
          previousValue: previous ? Number(previous.value) : null,
          timestamp: new Date(Number(current.timestamp) * 1000).toISOString(),
        };
      }

      // Compute Market Sentiment (Bullish / Bearish / Neutral) from real indicators
      const fngVal = fearGreed?.value ?? 50;
      let score = 0;
      if (marketCapChange24h >= 1.2) score += 2;
      else if (marketCapChange24h > 0.2) score += 1;
      else if (marketCapChange24h <= -1.2) score -= 2;
      else if (marketCapChange24h < -0.2) score -= 1;

      if (fngVal >= 58) score += 1;
      else if (fngVal <= 42) score -= 1;

      const greenCount = coins.slice(0, 30).filter((c) => (c.change24h ?? 0) > 0).length;
      if (greenCount >= 20) score += 1;
      else if (greenCount <= 10) score -= 1;

      let sentiment: MarketSentiment = 'neutral';
      let sentimentLabel = 'Neutral Market';
      if (score >= 1) {
        sentiment = 'bullish';
        sentimentLabel = 'Bullish Market';
      } else if (score <= -1) {
        sentiment = 'bearish';
        sentimentLabel = 'Bearish Market';
      }

      const sign = marketCapChange24h >= 0 ? '+' : '';
      const sentimentReason = `Total market cap ${sign}${marketCapChange24h.toFixed(2)}% (24h) • ${greenCount}/30 top coins green${
        fearGreed ? ` • Fear & Greed ${fearGreed.value} (${fearGreed.classification})` : ''
      }`;

      // Highlights
      const withChange = coins.filter((c) => typeof c.change24h === 'number');
      const sortedByGain = [...withChange].sort((a, b) => (b.change24h ?? 0) - (a.change24h ?? 0));
      const topGainerCoin = sortedByGain[0] ?? null;
      const topLoserCoin = sortedByGain[sortedByGain.length - 1] ?? null;
      const topMemeCoin =
        [...withChange]
          .filter((c) => c.isMemecoin)
          .sort((a, b) => (b.change24h ?? 0) - (a.change24h ?? 0))[0] ?? null;

      // Live synthesized market summary (100% derived from real data)
      const btc = coins.find((c) => c.symbol === 'BTC');
      const eth = coins.find((c) => c.symbol === 'ETH');
      const directionWord =
        sentiment === 'bullish'
          ? 'pushing higher with bullish momentum'
          : sentiment === 'bearish'
          ? 'under bearish pressure'
          : 'trading sideways in a mixed session';

      const btcSnippet = btc
        ? `Bitcoin is at $${btc.price.toLocaleString('en-US', { maximumFractionDigits: 0 })} (${
            (btc.change24h ?? 0) >= 0 ? '+' : ''
          }${(btc.change24h ?? 0).toFixed(2)}%)`
        : '';
      const ethSnippet = eth
        ? `and Ethereum at $${eth.price.toLocaleString('en-US', { maximumFractionDigits: 0 })} (${
            (eth.change24h ?? 0) >= 0 ? '+' : ''
          }${(eth.change24h ?? 0).toFixed(2)}%)`
        : '';
      const defiSnippet = defiTvlUsd
        ? ` Total DeFi TVL sits at ${formatCompactUsd(defiTvlUsd)}${
            defiTvlChange24h !== null
              ? ` (${defiTvlChange24h >= 0 ? '+' : ''}${defiTvlChange24h.toFixed(2)}% 24h)`
              : ''
          }.`
        : '';
      const leaderSnippet = topGainerCoin
        ? ` Leading the board is ${topGainerCoin.symbol} (${(topGainerCoin.change24h ?? 0) >= 0 ? '+' : ''}${(
            topGainerCoin.change24h ?? 0
          ).toFixed(1)}%).`
        : '';

      const marketSummary = `Crypto markets are ${directionWord}, with total market cap at ${formatCompactUsd(
        totalMarketCapUsd
      )} (${sign}${marketCapChange24h.toFixed(2)}% 24h). ${btcSnippet} ${ethSnippet}.${defiSnippet}${leaderSnippet}`.replace(
        /\s+/g,
        ' '
      );

      const global: GlobalMarketData = {
        totalMarketCapUsd,
        marketCapChange24h,
        totalVolume24hUsd,
        btcDominance,
        ethDominance,
        activeCryptocurrencies,
        defiTvlUsd,
        defiTvlChange24h,
      };

      return {
        sentiment,
        sentimentLabel,
        sentimentReason,
        fearGreed,
        global,
        marketSummary,
        highlights: {
          topGainer: topGainerCoin
            ? {
                symbol: topGainerCoin.symbol,
                name: topGainerCoin.name,
                change24h: topGainerCoin.change24h ?? 0,
              }
            : null,
          topLoser: topLoserCoin
            ? {
                symbol: topLoserCoin.symbol,
                name: topLoserCoin.name,
                change24h: topLoserCoin.change24h ?? 0,
              }
            : null,
          topMeme: topMemeCoin
            ? {
                symbol: topMemeCoin.symbol,
                name: topMemeCoin.name,
                change24h: topMemeCoin.change24h ?? 0,
              }
            : null,
        },
        coins,
        updatedAt: new Date().toISOString(),
      };
    },
    forceRefresh
  );
}
