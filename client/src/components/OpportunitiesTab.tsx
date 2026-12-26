import React, { useState } from 'react';
import {
  Sparkles,
  Rocket,
  Coins,
  ArrowLeftRight,
  Gift,
  ExternalLink,
  Layers,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import type { OpportunitiesResponse } from '../types';
import { formatCompactUsd, formatPercent, formatPrice, formatRelativeAge } from '../utils/format';

interface OpportunitiesTabProps {
  data: OpportunitiesResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenLink: (url: string) => void;
}

type OppCategory = 'all' | 'tokens' | 'yields' | 'dex_chains' | 'airdrops';

export const OpportunitiesTab: React.FC<OpportunitiesTabProps> = ({
  data,
  loading,
  error,
  onRetry,
  onOpenLink,
}) => {
  const [category, setCategory] = useState<OppCategory>('all');

  if (loading && !data) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-24 rounded-2xl bg-slate-800/60" />
        <div className="h-44 rounded-2xl bg-slate-800/60" />
        <div className="h-44 rounded-2xl bg-slate-800/60" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="glass-card rounded-2xl p-6 text-center">
        <p className="text-sm text-rose-300 font-medium">{error}</p>
        <button
          onClick={onRetry}
          className="mt-3 rounded-xl bg-violet-500/20 border border-violet-500/40 px-4 py-2 text-xs font-semibold text-violet-300"
        >
          Retry Opportunities Fetch
        </button>
      </div>
    );
  }

  if (!data) return null;

  const showSection = (sec: Exclude<OppCategory, 'all'>) => category === 'all' || category === sec;

  return (
    <div className="space-y-4">
      {/* Banner */}
      <section className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/18 via-fuchsia-500/5 to-transparent p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-white">Live Opportunity Radar</h2>
            <p className="text-[11px] text-slate-300">
              Real-time launches, memecoins, DeFi yields, surging chains, DEXs & tokenless airdrop candidates
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {[
          { id: 'all' as OppCategory, label: 'All Alpha' },
          { id: 'tokens' as OppCategory, label: '🚀 New & Memes' },
          { id: 'yields' as OppCategory, label: '💰 DeFi Yields' },
          { id: 'dex_chains' as OppCategory, label: '⚡ DEX & Chains' },
          { id: 'airdrops' as OppCategory, label: '🪂 Airdrops' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategory(tab.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
              category === tab.id
                ? 'bg-violet-500 text-white border-violet-400'
                : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Trending Strip (CoinGecko live trending) */}
      {category === 'all' && data.trendingCoins.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            Trending Now
          </h3>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {data.trendingCoins.map((tc) => {
              const pos = (tc.change24h ?? 0) >= 0;
              return (
                <button
                  key={tc.id}
                  onClick={() => onOpenLink(`https://www.coingecko.com/en/coins/${tc.id}`)}
                  className="glass-card shrink-0 rounded-xl px-3 py-2 flex items-center gap-2 hover:border-slate-600/60 active:scale-95 transition"
                >
                  <img src={tc.thumb} alt={tc.symbol} className="h-6 w-6 rounded-full" />
                  <div className="text-left">
                    <div className="flex items-center gap-1 text-xs font-bold text-white">
                      {tc.symbol}
                      {tc.isMemecoin && <span className="text-[10px]">🐸</span>}
                    </div>
                    <div className={`text-[10px] font-semibold tabular-nums ${pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tc.change24h !== null ? formatPercent(tc.change24h) : tc.marketCapRank ? `#${tc.marketCapRank}` : 'Hot'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 1. Newly Created / Boosted Tokens & Memecoins */}
      {showSection('tokens') && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Rocket className="h-4 w-4 text-amber-400" />
              New Launches & Memecoins
            </h3>
            <span className="text-[11px] text-slate-400">DexScreener Live</span>
          </div>

          <div className="space-y-2">
            {(category === 'all' ? data.newTokens.slice(0, 5) : data.newTokens).map((tok) => {
              const ch = tok.priceChange24h ?? tok.priceChange1h;
              const isPos = (ch ?? 0) >= 0;
              return (
                <button
                  key={tok.id}
                  onClick={() => onOpenLink(tok.url)}
                  className="glass-card w-full rounded-2xl p-3 text-left hover:border-amber-500/40 active:scale-[0.99] transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {tok.icon ? (
                        <img
                          src={tok.icon}
                          alt={tok.symbol}
                          className="h-9 w-9 rounded-xl bg-slate-800 object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-xs font-bold text-amber-300 shrink-0">
                          {tok.symbol.slice(0, 3)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-white truncate">{tok.symbol}</span>
                          {tok.isMemecoin && (
                            <span className="rounded-md bg-amber-500/20 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-amber-300">
                              🐸 MEME
                            </span>
                          )}
                          <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-300">
                            {tok.chainId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {tok.name} • {tok.dexId} • {formatRelativeAge(tok.pairCreatedAt)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-white tabular-nums">
                        {formatPrice(tok.priceUsd)}
                      </div>
                      <div
                        className={`text-[11px] font-bold tabular-nums ${
                          ch === null ? 'text-slate-400' : isPos ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatPercent(ch)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-slate-400 tabular-nums">
                    <span>Vol 24h: <strong className="text-slate-200">{formatCompactUsd(tok.volume24h)}</strong></span>
                    <span>Liq: <strong className="text-slate-200">{formatCompactUsd(tok.liquidityUsd)}</strong></span>
                    <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                      Trade <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. High-Yield DeFi Pools */}
      {showSection('yields') && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Coins className="h-4 w-4 text-emerald-400" />
              High-Yield DeFi Pools
            </h3>
            <span className="text-[11px] text-slate-400">DeFiLlama Yields</span>
          </div>

          <div className="space-y-2">
            {(category === 'all' ? data.yieldPools.slice(0, 5) : data.yieldPools).map((pool) => (
              <button
                key={pool.poolId}
                onClick={() => onOpenLink(pool.url)}
                className="glass-card w-full rounded-2xl p-3 text-left hover:border-emerald-500/40 active:scale-[0.99] transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-sm text-white">{pool.symbol}</span>
                      <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                        {pool.chain}
                      </span>
                      {pool.stablecoin && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                          <ShieldCheck className="h-2.5 w-2.5" /> STABLE
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400 capitalize">
                      {pool.project.replace(/-/g, ' ')} • TVL {formatCompactUsd(pool.tvlUsd)}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-extrabold text-emerald-400 tabular-nums">
                      {pool.apy.toFixed(1)}%
                    </div>
                    <div className="text-[10px] text-slate-400">APY</div>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                  <span>
                    Base: {pool.apyBase !== null ? `${pool.apyBase.toFixed(1)}%` : '—'} • Rewards:{' '}
                    {pool.apyReward !== null ? `${pool.apyReward.toFixed(1)}%` : '0%'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                    Pool <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3. Trending DEXs & Growing Blockchains */}
      {showSection('dex_chains') && (
        <section className="space-y-4">
          {/* Growing Blockchains */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-sky-400" />
                Surging Blockchains
              </h3>
              <span className="text-[11px] text-slate-400">7d TVL Momentum</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(category === 'all' ? data.growingChains.slice(0, 4) : data.growingChains).map((ch) => {
                const pos = (ch.change7d ?? 0) >= 0;
                return (
                  <button
                    key={ch.name}
                    onClick={() => onOpenLink(ch.url)}
                    className="glass-card rounded-2xl p-3 text-left hover:border-sky-500/40 active:scale-[0.98] transition"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs text-white truncate">{ch.name}</span>
                      {ch.tokenSymbol && (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                          {ch.tokenSymbol}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-white tabular-nums">
                      {formatCompactUsd(ch.tvl)}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[10px]">
                      <span className={`font-bold tabular-nums ${pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formatPercent(ch.change7d)} (7d)
                      </span>
                      <span className="text-slate-400">{ch.protocolsCount} dApps</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active DEXs */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <ArrowLeftRight className="h-4 w-4 text-cyan-400" />
                Top Active DEXs
              </h3>
              <span className="text-[11px] text-slate-400">24h Volume</span>
            </div>

            <div className="space-y-2">
              {(category === 'all' ? data.trendingDexs.slice(0, 4) : data.trendingDexs).map((dex) => {
                const pos = (dex.change1d ?? 0) >= 0;
                return (
                  <button
                    key={dex.name}
                    onClick={() => onOpenLink(dex.url)}
                    className="glass-card w-full rounded-2xl p-3 flex items-center justify-between gap-2 text-left hover:border-cyan-500/40 active:scale-[0.99] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {dex.logo ? (
                        <img src={dex.logo} alt={dex.displayName} className="h-8 w-8 rounded-full bg-slate-800 shrink-0" />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/15 text-xs font-bold text-cyan-300 shrink-0">
                          {dex.displayName.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-white truncate">{dex.displayName}</div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {dex.chains.join(' • ') || 'Multi-chain'}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-white tabular-nums">
                        {formatCompactUsd(dex.volume24h)}
                      </div>
                      <div className={`text-[11px] font-semibold tabular-nums ${pos ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formatPercent(dex.change1d)} (24h)
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Airdrop Radar (Real Tokenless Protocols) */}
      {showSection('airdrops') && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Gift className="h-4 w-4 text-fuchsia-400" />
              Airdrop Radar (Tokenless)
            </h3>
            <span className="text-[11px] text-slate-400">No Token Launched</span>
          </div>

          <div className="space-y-2">
            {(category === 'all' ? data.airdrops.slice(0, 5) : data.airdrops).map((air) => {
              const pos7d = (air.change7d ?? 0) >= 0;
              return (
                <button
                  key={air.slug}
                  onClick={() => onOpenLink(air.url)}
                  className="glass-card w-full rounded-2xl p-3 text-left hover:border-fuchsia-500/40 active:scale-[0.99] transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {air.logo ? (
                        <img src={air.logo} alt={air.name} className="h-9 w-9 rounded-xl bg-slate-800 shrink-0" />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/15 text-xs font-bold text-fuchsia-300 shrink-0">
                          {air.name.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-white truncate">{air.name}</span>
                          <span className="rounded-md bg-fuchsia-500/20 border border-fuchsia-400/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-fuchsia-300">
                            NO TOKEN
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {air.category} • {air.chains.join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-white tabular-nums">
                        {formatCompactUsd(air.tvl)}
                      </div>
                      <div className={`text-[10px] font-semibold tabular-nums ${pos7d ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {air.change7d !== null ? `${formatPercent(air.change7d)} 7d` : 'TVL'}
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-slate-300">
                    {air.description}
                  </p>

                  <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px]">
                    <span className="text-fuchsia-300 font-medium">{air.signal}</span>
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      Explore <ExternalLink className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
