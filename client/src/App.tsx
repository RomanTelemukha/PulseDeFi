import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart2,
  Compass,
  Heart,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Activity,
} from 'lucide-react';
import type { AppTab, CoinItem, MarketOverviewResponse, OpportunitiesResponse } from './types';
import { useTelegram } from './hooks/useTelegram';
import { formatTimeAgo } from './utils/format';
import { MarketTab } from './components/MarketTab';
import { OpportunitiesTab } from './components/OpportunitiesTab';
import { AboutTab } from './components/AboutTab';
import { CoinDetailSheet } from './components/CoinDetailSheet';

export const App: React.FC = () => {
  const { hapticTap, hapticSuccess, openExternal } = useTelegram();

  const [activeTab, setActiveTab] = useState<AppTab>('market');
  const [marketData, setMarketData] = useState<MarketOverviewResponse | null>(null);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState<string | null>(null);

  const [oppData, setOppData] = useState<OpportunitiesResponse | null>(null);
  const [oppLoading, setOppLoading] = useState(true);
  const [oppError, setOppError] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<CoinItem | null>(null);

  const fetchMarket = useCallback(async (force = false) => {
    try {
      if (!force) setMarketLoading(true);
      setMarketError(null);
      const res = await fetch(`/api/market${force ? '?refresh=1' : ''}`);
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const json: MarketOverviewResponse = await res.json();
      setMarketData(json);
    } catch (err) {
      setMarketError(err instanceof Error ? err.message : 'Failed to load market data');
    } finally {
      setMarketLoading(false);
    }
  }, []);

  const fetchOpportunities = useCallback(async (force = false) => {
    try {
      if (!force) setOppLoading(true);
      setOppError(null);
      const res = await fetch(`/api/opportunities${force ? '?refresh=1' : ''}`);
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const json: OpportunitiesResponse = await res.json();
      setOppData(json);
    } catch (err) {
      setOppError(err instanceof Error ? err.message : 'Failed to load opportunities');
    } finally {
      setOppLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarket();
    fetchOpportunities();

    // Auto-refresh live data every 2 minutes
    const timer = setInterval(() => {
      fetchMarket(false);
      fetchOpportunities(false);
    }, 120_000);
    return () => clearInterval(timer);
  }, [fetchMarket, fetchOpportunities]);

  const handleManualRefresh = async () => {
    hapticTap('medium');
    setRefreshing(true);
    await Promise.all([fetchMarket(true), fetchOpportunities(true)]);
    setRefreshing(false);
    hapticSuccess();
  };

  const switchTab = (tab: AppTab) => {
    if (tab !== activeTab) {
      hapticTap('light');
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const sentiment = marketData?.sentiment ?? 'neutral';
  const lastUpdated =
    activeTab === 'opportunities' ? oppData?.updatedAt : marketData?.updatedAt;

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 pb-24">
      {/* Persistent Top Header with Bullish / Bearish Market Sentiment Icon */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 text-slate-950 font-black text-sm shadow">
              P
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-white leading-none">
                PulseDeFi
              </h1>
              <span className="text-[10px] text-slate-400">
                {lastUpdated ? `Live • ${formatTimeAgo(lastUpdated)}` : 'Connecting...'}
              </span>
            </div>
          </div>

          {/* Right: Bullish/Bearish Top Icon + Actions */}
          <div className="flex items-center gap-2">
            {marketData && (
              <div
                title={marketData.sentimentReason}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                  sentiment === 'bullish'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : sentiment === 'bearish'
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                }`}
              >
                {sentiment === 'bullish' ? (
                  <>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                    <span>🐂 Bullish</span>
                  </>
                ) : sentiment === 'bearish' ? (
                  <>
                    <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
                    <span>🐻 Bearish</span>
                  </>
                ) : (
                  <>
                    <Activity className="h-3.5 w-3.5 text-amber-400" />
                    <span>Neutral</span>
                  </>
                )}
              </div>
            )}

            <button
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="rounded-xl bg-slate-900 border border-slate-800 p-2 text-slate-300 hover:text-white active:scale-95 transition"
              aria-label="Refresh live data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-lg px-4 pt-4">
        {activeTab === 'market' && (
          <MarketTab
            data={marketData}
            loading={marketLoading}
            error={marketError}
            onRetry={() => fetchMarket(true)}
            onSelectCoin={(coin) => {
              hapticTap('light');
              setSelectedCoin(coin);
            }}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunitiesTab
            data={oppData}
            loading={oppLoading}
            error={oppError}
            onRetry={() => fetchOpportunities(true)}
            onOpenLink={openExternal}
          />
        )}

        {activeTab === 'about' && (
          <AboutTab onOpenLink={openExternal} onCopySuccess={hapticSuccess} />
        )}
      </main>

      {/* Coin Detail Drawer */}
      <CoinDetailSheet
        coin={selectedCoin}
        onClose={() => setSelectedCoin(null)}
        onOpenLink={openExternal}
      />

      {/* Telegram-style Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-800/90 bg-[#0b101d]/95 backdrop-blur-xl safe-bottom">
        <div className="mx-auto grid max-w-lg grid-cols-3 px-2 pt-2">
          <button
            onClick={() => switchTab('market')}
            className={`flex flex-col items-center gap-1 rounded-xl py-1.5 transition ${
              activeTab === 'market' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="h-5 w-5" />
            <span className="text-[11px] font-semibold">Market</span>
          </button>

          <button
            onClick={() => switchTab('opportunities')}
            className={`flex flex-col items-center gap-1 rounded-xl py-1.5 transition ${
              activeTab === 'opportunities' ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="h-5 w-5" />
            <span className="text-[11px] font-semibold">Opportunities</span>
          </button>

          <button
            onClick={() => switchTab('about')}
            className={`flex flex-col items-center gap-1 rounded-xl py-1.5 transition ${
              activeTab === 'about' ? 'text-rose-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Heart className={`h-5 w-5 ${activeTab === 'about' ? 'fill-rose-400/25' : ''}`} />
            <span className="text-[11px] font-semibold">About & Support</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;
