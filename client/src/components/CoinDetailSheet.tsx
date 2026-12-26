import React from 'react';
import { X, ExternalLink, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import type { CoinItem } from '../types';
import { formatCompactNumber, formatCompactUsd, formatPercent, formatPrice } from '../utils/format';
import { Sparkline } from './Sparkline';

interface CoinDetailSheetProps {
  coin: CoinItem | null;
  onClose: () => void;
  onOpenLink: (url: string) => void;
}

export const CoinDetailSheet: React.FC<CoinDetailSheetProps> = ({ coin, onClose, onOpenLink }) => {
  if (!coin) return null;

  const isPositive24h = (coin.change24h ?? 0) >= 0;
  const rangePos =
    coin.high24h && coin.low24h && coin.high24h > coin.low24h
      ? Math.min(100, Math.max(0, ((coin.price - coin.low24h) / (coin.high24h - coin.low24h)) * 100))
      : 50;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl bg-[#101726] border-t border-slate-700/60 p-5 pb-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-700" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={coin.image} alt={coin.name} className="h-11 w-11 rounded-full bg-slate-800" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">{coin.name}</h3>
                {coin.isMemecoin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    🐸 Meme
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-slate-300">{coin.symbol}</span>
                <span>•</span>
                <span>Rank #{coin.rank}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-slate-800/80 p-2 text-slate-400 hover:text-white active:scale-95"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <div className="text-3xl font-bold tracking-tight text-white tabular-nums">
              {formatPrice(coin.price)}
            </div>
            <div
              className={`mt-1 inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${
                isPositive24h ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {isPositive24h ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              {formatPercent(coin.change24h)} (24h)
            </div>
          </div>
          <Sparkline data={coin.sparkline7d} positive={(coin.change7d ?? 0) >= 0} width={115} height={42} />
        </div>

        {/* Period Changes */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: '1H Change', val: coin.change1h },
            { label: '24H Change', val: coin.change24h },
            { label: '7D Change', val: coin.change7d },
          ].map((item) => {
            const pos = (item.val ?? 0) >= 0;
            return (
              <div
                key={item.label}
                className="rounded-xl bg-slate-900/80 border border-slate-800 p-2.5 text-center"
              >
                <div className="text-[11px] text-slate-400">{item.label}</div>
                <div
                  className={`mt-0.5 text-sm font-bold tabular-nums ${
                    item.val === null
                      ? 'text-slate-500'
                      : pos
                      ? 'text-emerald-400'
                      : 'text-rose-400'
                  }`}
                >
                  {formatPercent(item.val)}
                </div>
              </div>
            );
          })}
        </div>

        {/* 24h Range */}
        {coin.high24h !== null && coin.low24h !== null && (
          <div className="mt-4 rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
              <span>24h Low: {formatPrice(coin.low24h)}</span>
              <span>24h High: {formatPrice(coin.high24h)}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400"
                style={{ width: `${rangePos}%` }}
              />
            </div>
          </div>
        )}

        {/* Key Stats */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-slate-400">Market Cap</div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {formatCompactUsd(coin.marketCap)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-slate-400">24h Volume</div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {formatCompactUsd(coin.volume24h)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-slate-400">All-Time High</div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {formatPrice(coin.ath)}{' '}
              {coin.athChangePercentage !== null && (
                <span className="text-[11px] text-rose-400">
                  ({coin.athChangePercentage.toFixed(1)}%)
                </span>
              )}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3">
            <div className="text-slate-400">Circulating Supply</div>
            <div className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {formatCompactNumber(coin.circulatingSupply)} {coin.symbol}
            </div>
          </div>
        </div>

        <button
          onClick={() => onOpenLink(`https://www.coingecko.com/en/coins/${coin.id}`)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 active:scale-[0.99] transition"
        >
          <Sparkles className="h-4 w-4" />
          View Full Chart on CoinGecko
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
