import React, { useMemo, useState } from 'react';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Activity,
  Flame,
  Layers,
  Gauge,
  BarChart3,
} from 'lucide-react';
import type { CoinItem, MarketOverviewResponse, Timeframe } from '../types';
import { formatCompactUsd, formatPercent, formatPrice } from '../utils/format';
import { Sparkline } from './Sparkline';

interface MarketTabProps {
  data: MarketOverviewResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectCoin: (coin: CoinItem) => void;
}

type CoinFilter = 'all' | 'memes' | 'gainers' | 'losers';

export const MarketTab: React.FC<MarketTabProps> = ({
  data,
  loading,
  error,
  onRetry,
  onSelectCoin,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('24h');
  const [filter, setFilter] = useState<CoinFilter>('all');
  const [search, setSearch] = useState('');

  const getChange = (coin: CoinItem, tf: Timeframe): number | null => {
    if (tf === '1h') return coin.change1h;
    if (tf === '7d') return coin.change7d;
    return coin.change24h;
  };

  const filteredCoins = useMemo(() => {
    if (!data?.coins) return [];
    const q = search.trim().toLowerCase();
    let list = data.coins.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q) && !c.symbol.toLowerCase().includes(q)) {
        return false;
      }
      if (filter === 'memes') return c.isMemecoin;
      return true;
    });

    if (filter === 'gainers') {
      list = [...list].sort((a, b) => (getChange(b, timeframe) ?? -999) - (getChange(a, timeframe) ?? -999));
    } else if (filter === 'losers') {
      list = [...list].sort((a, b) => (getChange(a, timeframe) ?? 999) - (getChange(b, timeframe) ?? 999));
    }
    return list;
  }, [data?.coins, search, filter, timeframe]);

  if (loading && !data) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-36 rounded-2xl bg-slate-800/60" />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-20 rounded-2xl bg-slate-800/60" />
          <div className="h-20 rounded-2xl bg-slate-800/60" />
          <div className="h-20 rounded-2xl bg-slate-800/60" />
          <div className="h-20 rounded-2xl bg-slate-800/60" />
        </div>
        <div className="h-64 rounded-2xl bg-slate-800/60" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center">
        <p className="text-sm text-rose-300 font-medium">{error}</p>
        <button
          onClick={onRetry}
          className="mt-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 text-xs font-semibold text-emerald-300"
        >
          Retry Live Fetch
        </button>
      </div>
    );
  }

  if (!data) return null;

  const fng = data.fearGreed;
  const fngColor =
    !fng
      ? 'text-slate-300'
      : fng.value >= 60
      ? 'text-emerald-400'
      : fng.value <= 40
      ? 'text-rose-400'
      : 'text-amber-300';

  const sentimentStyle =
    data.sentiment === 'bullish'
      ? 'from-emerald-500/18 via-emerald-500/5 to-transparent border-emerald-500/30'
      : data.sentiment === 'bearish'
      ? 'from-rose-500/18 via-rose-500/5 to-transparent border-rose-500/30'
      : 'from-amber-500/15 via-amber-500/5 to-transparent border-amber-500/25';

  const memeCount = data.coins.filter((c) => c.isMemecoin).length;

  return (
    <div className="space-y-4">
      {/* Live Market Pulse Summary */}
      <section className={`rounded-2xl border bg-gradient-to-br p-4 ${sentimentStyle}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {data.sentiment === 'bullish' ? (
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-lg">
                🐂
              </span>
            ) : data.sentiment === 'bearish' ? (
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/20 text-lg">
                🐻
              </span>
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-lg">
                ⚖️
              </span>
            )}
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                Market Pulse
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </h2>
              <p className="text-[11px] text-slate-400">{data.sentimentReason}</p>
            </div>
          </div>
        </div>

        <p className="mt-3 text-[13px] leading-relaxed text-slate-200">{data.marketSummary}</p>

        {/* Quick Highlights */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {data.highlights.topGainer && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/25 px-2 py-1 text-[11px] font-medium text-emerald-300">
              <TrendingUp className="h-3 w-3" />
              Top: {data.highlights.topGainer.symbol} {formatPercent(data.highlights.topGainer.change24h)}
            </span>
          )}
          {data.highlights.topMeme && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/25 px-2 py-1 text-[11px] font-medium text-amber-300">
              🐸 Hot Meme: {data.highlights.topMeme.symbol} {formatPercent(data.highlights.topMeme.change24h)}
            </span>
          )}
          {data.highlights.topLoser && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 border border-rose-500/25 px-2 py-1 text-[11px] font-medium text-rose-300">
              <TrendingDown className="h-3 w-3" />
              Lag: {data.highlights.topLoser.symbol} {formatPercent(data.highlights.topLoser.change24h)}
            </span>
          )}
        </div>
      </section>

      {/* Global KPI Cards */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="glass-card rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Market Cap</span>
            <BarChart3 className="h-3.5 w-3.5 text-sky-400" />
          </div>
          <div className="mt-1 text-base font-bold text-white tabular-nums">
            {formatCompactUsd(data.global.totalMarketCapUsd)}
          </div>
          <div
            className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
              data.global.marketCapChange24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatPercent(data.global.marketCapChange24h)} (24h)
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Fear & Greed</span>
            <Gauge className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className={`mt-1 text-base font-bold tabular-nums ${fngColor}`}>
            {fng ? `${fng.value} / 100` : '—'}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300">
            {fng ? fng.classification : 'Unavailable'}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Total DeFi TVL</span>
            <Layers className="h-3.5 w-3.5 text-violet-400" />
          </div>
          <div className="mt-1 text-base font-bold text-white tabular-nums">
            {formatCompactUsd(data.global.defiTvlUsd)}
          </div>
          <div
            className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
              (data.global.defiTvlChange24h ?? 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {data.global.defiTvlChange24h !== null
              ? `${formatPercent(data.global.defiTvlChange24h)} (24h)`
              : 'Live via DeFiLlama'}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Dominance</span>
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="mt-1 text-base font-bold text-white tabular-nums">
            BTC {data.global.btcDominance.toFixed(1)}%
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
            ETH {data.global.ethDominance.toFixed(1)}% • Vol {formatCompactUsd(data.global.totalVolume24hUsd)}
          </div>
        </div>
      </section>

      {/* Popular Coins Controls */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-amber-400" />
            Popular Coins
            <span className="text-xs font-normal text-slate-400">({filteredCoins.length})</span>
          </h3>

          {/* Timeframe Selector */}
          <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-0.5 text-[11px] font-semibold">
            {(['1h', '24h', '7d'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`rounded-lg px-2.5 py-1 uppercase transition ${
                  timeframe === tf
                    ? 'bg-emerald-500/20 text-emerald-300 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Filter Pills */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search coin or ticker (BTC, PEPE, SOL...)"
            className="w-full rounded-xl bg-slate-900/90 border border-slate-800 py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { id: 'all' as CoinFilter, label: 'All Coins' },
            { id: 'memes' as CoinFilter, label: `🐸 Memecoins (${memeCount})` },
            { id: 'gainers' as CoinFilter, label: 'Top Gainers' },
            { id: 'losers' as CoinFilter, label: 'Top Losers' },
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => setFilter(pill.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                filter === pill.id
                  ? 'bg-slate-100 text-slate-950 border-white'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Coins List */}
        <div className="space-y-2">
          {filteredCoins.map((coin) => {
            const change = getChange(coin, timeframe);
            const isPos = (change ?? 0) >= 0;

            return (
              <button
                key={coin.id}
                onClick={() => onSelectCoin(coin)}
                className="glass-card w-full rounded-2xl p-3 flex items-center justify-between gap-2 text-left hover:border-slate-600/60 active:scale-[0.99] transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 text-center text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
                    {coin.rank}
                  </span>
                  <img
                    src={coin.image}
                    alt={coin.symbol}
                    loading="lazy"
                    className="h-8 w-8 rounded-full bg-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-white truncate">{coin.symbol}</span>
                      {coin.isMemecoin && (
                        <span
                          title="Memecoin"
                          className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/20 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-300 shrink-0"
                        >
                          🐸 MEME
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {coin.name} • {formatCompactUsd(coin.marketCap)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="hidden xs:block sm:block">
                    <Sparkline data={coin.sparkline7d} positive={(coin.change7d ?? 0) >= 0} width={54} height={24} />
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-white tabular-nums">
                      {formatPrice(coin.price)}
                    </div>
                    <div
                      className={`mt-0.5 inline-block rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                        change === null
                          ? 'bg-slate-800 text-slate-400'
                          : isPos
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {formatPercent(change)}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {filteredCoins.length === 0 && (
            <div className="glass-card rounded-2xl p-6 text-center text-xs text-slate-400">
              No coins matched your filter.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
