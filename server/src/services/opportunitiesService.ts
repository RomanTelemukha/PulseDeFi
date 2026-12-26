import { cache, fetchJson } from '../cache.js';
import type {
  AirdropOpportunity,
  ChainOpportunity,
  DexOpportunity,
  NewTokenOpportunity,
  OpportunitiesResponse,
  TrendingCoin,
  YieldOpportunity,
} from '../types.js';

interface DexBoostItem {
  url: string;
  chainId: string;
  tokenAddress: string;
  icon?: string;
  description?: string;
  totalAmount?: number;
  amount?: number;
}

interface DexPairRaw {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: { address: string; name: string; symbol: string };
  priceUsd?: string;
  priceChange?: { h1?: number; h24?: number };
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  fdv?: number;
  pairCreatedAt?: number;
  info?: { imageUrl?: string };
}

interface LlamaYieldRaw {
  status: string;
  data: Array<{
    pool: string;
    chain: string;
    project: string;
    symbol: string;
    tvlUsd: number;
    apy: number | null;
    apyBase: number | null;
    apyReward: number | null;
    stablecoin: boolean;
    ilRisk: string;
    exposure: string;
    outlier?: boolean;
  }>;
}

interface LlamaDexOverviewRaw {
  protocols: Array<{
    name: string;
    displayName?: string;
    logo?: string;
    total24h?: number | null;
    total7d?: number | null;
    change_1d?: number | null;
    change_7d?: number | null;
    chains?: string[];
    slug?: string;
  }>;
}

interface LlamaChainRaw {
  name: string;
  tokenSymbol: string | null;
  tvl: number;
  gecko_id?: string | null;
}

interface LlamaProtocolRaw {
  name: string;
  slug: string;
  symbol?: string | null;
  logo?: string;
  category?: string;
  chains?: string[];
  tvl: number | null;
  change_1d?: number | null;
  change_7d?: number | null;
  description?: string;
  url?: string;
}

interface CgTrendingRaw {
  coins: Array<{
    item: {
      id: string;
      name: string;
      symbol: string;
      thumb: string;
      market_cap_rank?: number;
      data?: {
        price?: number;
        price_change_percentage_24h?: { usd?: number };
      };
    };
  }>;
}

const MEME_KEYWORDS = [
  'pepe',
  'doge',
  'shib',
  'inu',
  'cat',
  'dog',
  'frog',
  'meme',
  'wif',
  'bonk',
  'trump',
  'elon',
  'moon',
  'wojak',
  'chad',
  'floki',
  'pup',
  'kitty',
  'ape',
  'monkey',
  'penguin',
  'fart',
  'lol',
  'kek',
  'pump',
  'grok',
  'baby',
  'toshi',
  'brett',
  'mog',
];

function looksLikeMemecoin(name: string, symbol: string, dexId?: string): boolean {
  const hay = `${name} ${symbol}`.toLowerCase();
  if (dexId && ['pumpfun', 'pumpswap', 'moonshot', 'fourmeme'].includes(dexId.toLowerCase())) {
    return true;
  }
  return MEME_KEYWORDS.some((kw) => hay.includes(kw));
}

async function fetchNewTokensFromDexScreener(): Promise<NewTokenOpportunity[]> {
  const boosts = await fetchJson<DexBoostItem[]>('https://api.dexscreener.com/token-boosts/latest/v1');

  // Deduplicate by chainId + tokenAddress
  const seen = new Map<string, DexBoostItem>();
  for (const item of boosts) {
    if (!item.chainId || !item.tokenAddress) continue;
    const key = `${item.chainId}:${item.tokenAddress.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.set(key, item);
    }
    if (seen.size >= 28) break;
  }

  // Group by chainId (DexScreener tokens/v1 supports up to 30 addresses per chain)
  const byChain = new Map<string, DexBoostItem[]>();
  for (const item of seen.values()) {
    const list = byChain.get(item.chainId) || [];
    list.push(item);
    byChain.set(item.chainId, list);
  }

  const pairResults = await Promise.allSettled(
    Array.from(byChain.entries())
      .slice(0, 6)
      .map(async ([chainId, items]) => {
        const addrs = items.map((i) => i.tokenAddress).join(',');
        const pairs = await fetchJson<DexPairRaw[]>(
          `https://api.dexscreener.com/tokens/v1/${encodeURIComponent(chainId)}/${encodeURIComponent(addrs)}`
        );
        return { chainId, items, pairs };
      })
  );

  const opportunities: NewTokenOpportunity[] = [];
  const addedAddresses = new Set<string>();

  for (const res of pairResults) {
    if (res.status !== 'fulfilled') continue;
    const { items, pairs } = res.value;
    const boostByAddr = new Map(items.map((i) => [i.tokenAddress.toLowerCase(), i]));

    // Pick highest-liquidity pair per baseToken address
    const bestPairByAddr = new Map<string, DexPairRaw>();
    for (const pair of pairs || []) {
      const addr = pair.baseToken?.address?.toLowerCase();
      if (!addr) continue;
      const prev = bestPairByAddr.get(addr);
      if (!prev || (pair.liquidity?.usd ?? 0) > (prev.liquidity?.usd ?? 0)) {
        bestPairByAddr.set(addr, pair);
      }
    }

    for (const [addr, pair] of bestPairByAddr.entries()) {
      const liq = pair.liquidity?.usd ?? 0;
      const vol = pair.volume?.h24 ?? 0;
      if (liq < 5000 && vol < 5000) continue; // filter dead/empty pools
      const key = `${pair.chainId}:${addr}`;
      if (addedAddresses.has(key)) continue;
      addedAddresses.add(key);

      const boost = boostByAddr.get(addr);
      opportunities.push({
        id: key,
        address: pair.baseToken.address,
        chainId: pair.chainId,
        dexId: pair.dexId,
        name: pair.baseToken.name,
        symbol: pair.baseToken.symbol,
        icon: pair.info?.imageUrl || boost?.icon || null,
        priceUsd: Number(pair.priceUsd || 0),
        priceChange1h: pair.priceChange?.h1 ?? null,
        priceChange24h: pair.priceChange?.h24 ?? null,
        liquidityUsd: liq,
        volume24h: vol,
        fdv: pair.fdv ?? null,
        pairCreatedAt: pair.pairCreatedAt ?? null,
        isMemecoin: looksLikeMemecoin(pair.baseToken.name, pair.baseToken.symbol, pair.dexId),
        boostAmount: boost?.totalAmount ?? boost?.amount ?? 0,
        url: pair.url,
      });
    }
  }

  // Sort by 24h volume & liquidity
  return opportunities
    .sort((a, b) => b.volume24h - a.volume24h)
    .slice(0, 18);
}

async function fetchYieldOpportunities(): Promise<YieldOpportunity[]> {
  const raw = await fetchJson<LlamaYieldRaw>('https://yields.llama.fi/pools', undefined, 16000);
  const pools = (raw.data || [])
    .filter(
      (p) =>
        !p.outlier &&
        typeof p.apy === 'number' &&
        p.apy >= 6 &&
        p.apy <= 180 &&
        typeof p.tvlUsd === 'number' &&
        p.tvlUsd >= 2_000_000
    )
    .sort((a, b) => {
      // Score balances APY and log(TVL) so we surface real, liquid opportunities
      const scoreA = (a.apy ?? 0) * Math.log10(Math.max(a.tvlUsd, 10));
      const scoreB = (b.apy ?? 0) * Math.log10(Math.max(b.tvlUsd, 10));
      return scoreB - scoreA;
    });

  // Ensure project diversity (max 2 pools per project)
  const counts = new Map<string, number>();
  const diverse: YieldOpportunity[] = [];
  for (const p of pools) {
    const c = counts.get(p.project) ?? 0;
    if (c >= 2) continue;
    counts.set(p.project, c + 1);
    diverse.push({
      poolId: p.pool,
      project: p.project,
      chain: p.chain,
      symbol: p.symbol,
      tvlUsd: p.tvlUsd,
      apy: p.apy ?? 0,
      apyBase: p.apyBase ?? null,
      apyReward: p.apyReward ?? null,
      stablecoin: Boolean(p.stablecoin),
      ilRisk: p.ilRisk || 'no',
      exposure: p.exposure || 'single',
      url: `https://defillama.com/yields/pool/${p.pool}`,
    });
    if (diverse.length >= 16) break;
  }

  return diverse;
}

async function fetchDexOpportunities(): Promise<DexOpportunity[]> {
  const raw = await fetchJson<LlamaDexOverviewRaw>(
    'https://api.llama.fi/overview/dexs?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true',
    undefined,
    15000
  );

  return (raw.protocols || [])
    .filter((d) => typeof d.total24h === 'number' && (d.total24h ?? 0) >= 5_000_000)
    .sort((a, b) => (b.total24h ?? 0) - (a.total24h ?? 0))
    .slice(0, 14)
    .map((d) => ({
      name: d.name,
      displayName: d.displayName || d.name,
      logo: d.logo || null,
      volume24h: d.total24h ?? 0,
      volume7d: d.total7d ?? null,
      change1d: d.change_1d ?? null,
      change7d: d.change_7d ?? null,
      chains: (d.chains || []).slice(0, 4),
      url: `https://defillama.com/protocol/${d.slug || d.name.toLowerCase().replace(/\s+/g, '-')}`,
    }));
}

async function fetchChainsAndAirdrops(): Promise<{
  growingChains: ChainOpportunity[];
  airdrops: AirdropOpportunity[];
}> {
  const [chainsRaw, protocolsRaw] = await Promise.all([
    fetchJson<LlamaChainRaw[]>('https://api.llama.fi/v2/chains', undefined, 15000),
    fetchJson<LlamaProtocolRaw[]>('https://api.llama.fi/protocols', undefined, 18000),
  ]);

  // Compute protocol counts & TVL-weighted 7d growth per chain from protocols
  const chainStats = new Map<string, { count: number; weighted7d: number; weighted1d: number; weight: number }>();
  for (const p of protocolsRaw) {
    if (!p.tvl || p.tvl <= 0) continue;
    for (const ch of p.chains || []) {
      const s = chainStats.get(ch) || { count: 0, weighted7d: 0, weighted1d: 0, weight: 0 };
      s.count += 1;
      if (typeof p.change_7d === 'number' && Math.abs(p.change_7d) < 500) {
        s.weighted7d += p.change_7d * p.tvl;
        s.weight += p.tvl;
      }
      if (typeof p.change_1d === 'number' && Math.abs(p.change_1d) < 200) {
        s.weighted1d += p.change_1d * p.tvl;
      }
      chainStats.set(ch, s);
    }
  }

  const growingChains: ChainOpportunity[] = chainsRaw
    .filter((c) => typeof c.tvl === 'number' && c.tvl >= 80_000_000)
    .map((c) => {
      const st = chainStats.get(c.name);
      const change7d = st && st.weight > 0 ? st.weighted7d / st.weight : null;
      const change1d = st && st.weight > 0 ? st.weighted1d / st.weight : null;
      return {
        name: c.name,
        tokenSymbol: c.tokenSymbol || null,
        tvl: c.tvl,
        change1d,
        change7d,
        protocolsCount: st?.count ?? 0,
        url: `https://defillama.com/chain/${encodeURIComponent(c.name)}`,
      };
    })
    .sort((a, b) => (b.change7d ?? -999) - (a.change7d ?? -999))
    .slice(0, 12);

  // Real Airdrop Candidates: high-TVL DeFi protocols that have NO native token yet (symbol === '-' or empty)
  const excludedCategories = new Set(['CEX', 'Chain', 'Bridge', 'RWA']);
  const airdrops: AirdropOpportunity[] = protocolsRaw
    .filter(
      (p) =>
        (!p.symbol || p.symbol === '-' || p.symbol.trim() === '') &&
        typeof p.tvl === 'number' &&
        p.tvl >= 15_000_000 &&
        p.category &&
        !excludedCategories.has(p.category)
    )
    .sort((a, b) => {
      // Favor protocols with strong TVL + positive 7d growth
      const growthA = Math.max(a.change_7d ?? 0, -20);
      const growthB = Math.max(b.change_7d ?? 0, -20);
      const scoreA = Math.log10(Math.max(a.tvl ?? 1, 10)) * 10 + growthA * 0.5;
      const scoreB = Math.log10(Math.max(b.tvl ?? 1, 10)) * 10 + growthB * 0.5;
      return scoreB - scoreA;
    })
    .slice(0, 15)
    .map((p) => ({
      name: p.name,
      slug: p.slug,
      logo: p.logo || null,
      category: p.category || 'DeFi',
      chains: (p.chains || []).slice(0, 3),
      tvl: p.tvl ?? 0,
      change1d: p.change_1d ?? null,
      change7d: p.change_7d ?? null,
      description: p.description || `${p.category || 'DeFi'} protocol currently operating without a launched token.`,
      url: p.url || `https://defillama.com/protocol/${p.slug}`,
      signal:
        (p.change_7d ?? 0) > 10
          ? 'Tokenless + Rapid TVL Inflow'
          : 'Tokenless High-TVL Protocol',
    }));

  return { growingChains, airdrops };
}

async function fetchTrendingCoins(): Promise<TrendingCoin[]> {
  const key = process.env.COINGECKO_API_KEY;
  const raw = await fetchJson<CgTrendingRaw>('https://api.coingecko.com/api/v3/search/trending', {
    headers: key ? { 'x-cg-demo-api-key': key } : {},
  });

  return (raw.coins || []).slice(0, 10).map(({ item }) => ({
    id: item.id,
    name: item.name,
    symbol: item.symbol.toUpperCase(),
    thumb: item.thumb,
    marketCapRank: item.market_cap_rank ?? null,
    priceUsd: item.data?.price ?? null,
    change24h: item.data?.price_change_percentage_24h?.usd ?? null,
    isMemecoin: looksLikeMemecoin(item.name, item.symbol),
  }));
}

export async function getOpportunities(forceRefresh = false): Promise<OpportunitiesResponse> {
  return cache.getOrFetch(
    'opportunities',
    180 * 1000, // 3 min TTL
    async () => {
      const [newTokensRes, yieldsRes, dexsRes, chainsAirdropsRes, trendingRes] =
        await Promise.allSettled([
          fetchNewTokensFromDexScreener(),
          fetchYieldOpportunities(),
          fetchDexOpportunities(),
          fetchChainsAndAirdrops(),
          fetchTrendingCoins(),
        ]);

      return {
        newTokens: newTokensRes.status === 'fulfilled' ? newTokensRes.value : [],
        yieldPools: yieldsRes.status === 'fulfilled' ? yieldsRes.value : [],
        trendingDexs: dexsRes.status === 'fulfilled' ? dexsRes.value : [],
        growingChains:
          chainsAirdropsRes.status === 'fulfilled' ? chainsAirdropsRes.value.growingChains : [],
        airdrops:
          chainsAirdropsRes.status === 'fulfilled' ? chainsAirdropsRes.value.airdrops : [],
        trendingCoins: trendingRes.status === 'fulfilled' ? trendingRes.value : [],
        updatedAt: new Date().toISOString(),
      };
    },
    forceRefresh
  );
}
