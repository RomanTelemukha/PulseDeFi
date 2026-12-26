import React, { useState } from 'react';
import {
  Heart,
  Copy,
  Check,
  QrCode,
  ExternalLink,
  Info,
  Wallet,
  Database,
  ShieldAlert,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { CRYPTO_WALLETS, DONATION_LINKS, PROJECT_INFO } from '../config/creator';

interface AboutTabProps {
  onOpenLink: (url: string) => void;
  onCopySuccess: () => void;
}

export const AboutTab: React.FC<AboutTabProps> = ({ onOpenLink, onCopySuccess }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openQrId, setOpenQrId] = useState<string | null>(null);

  const handleCopy = async (id: string, address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedId(id);
      onCopySuccess();
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Fallback for older webviews
      const input = document.createElement('textarea');
      input.value = address;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedId(id);
      onCopySuccess();
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Project Hero */}
      <section className="rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-500/15 via-indigo-500/10 to-transparent p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-sky-500 text-slate-950 font-black text-lg shadow-lg">
              P
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                {PROJECT_INFO.name}
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  v{PROJECT_INFO.version}
                </span>
              </h2>
              <p className="text-[11px] text-sky-300">{PROJECT_INFO.tagline}</p>
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-300">{PROJECT_INFO.description}</p>

        <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
          <Info className="h-3.5 w-3.5 text-sky-400 shrink-0" />
          <span>Built by {PROJECT_INFO.creatorName} ({PROJECT_INFO.creatorHandle})</span>
        </div>
      </section>

      {/* Support & Donation Links */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-rose-400 fill-rose-400/20" />
            Support the Creator
          </h3>
          <span className="text-[11px] text-slate-400">Direct Links</span>
        </div>

        <div className="space-y-2">
          {DONATION_LINKS.map((link) => (
            <button
              key={link.id}
              onClick={() => onOpenLink(link.url)}
              className="glass-card w-full rounded-2xl p-3 flex items-center justify-between gap-3 text-left hover:border-rose-400/40 active:scale-[0.99] transition"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white">{link.label}</span>
                  <span className="rounded-md bg-rose-500/15 border border-rose-500/30 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-300">
                    {link.badge}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400 truncate">{link.subtitle}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* Crypto Wallet Addresses */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Wallet className="h-4 w-4 text-emerald-400" />
            Crypto Donations
          </h3>
          <span className="text-[11px] text-slate-400">Multi-Chain Wallets</span>
        </div>

        <div className="space-y-2.5">
          {CRYPTO_WALLETS.map((wallet) => {
            const isCopied = copiedId === wallet.id;
            const isQrOpen = openQrId === wallet.id;

            return (
              <div
                key={wallet.id}
                className={`rounded-2xl border bg-gradient-to-br p-3.5 ${wallet.accentClass}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{wallet.network}</span>
                      <span className="rounded-md bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold">
                        {wallet.symbol}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300/80">{wallet.tokenNote}</p>
                  </div>

                  <button
                    onClick={() => setOpenQrId(isQrOpen ? null : wallet.id)}
                    className={`rounded-lg p-1.5 border transition ${
                      isQrOpen
                        ? 'bg-white text-slate-950 border-white'
                        : 'bg-black/30 text-slate-200 border-white/15 hover:bg-black/50'
                    }`}
                    title="Show QR Code"
                    aria-label={`Toggle QR code for ${wallet.network}`}
                  >
                    <QrCode className="h-4 w-4" />
                  </button>
                </div>

                {/* Address Box + Copy */}
                <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-black/40 border border-white/10 p-2">
                  <code className="flex-1 truncate text-[11px] font-mono text-slate-200 select-all">
                    {wallet.address}
                  </code>
                  <button
                    onClick={() => handleCopy(wallet.id, wallet.address)}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                      isCopied
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>

                {/* Expandable Scannable QR Code */}
                {isQrOpen && (
                  <div className="mt-3 flex flex-col items-center rounded-xl bg-white p-3.5 text-slate-900">
                    <QRCodeSVG value={wallet.address} size={148} level="M" />
                    <span className="mt-2 text-[11px] font-semibold text-slate-700">
                      Scan to send {wallet.symbol} on {wallet.network}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Data Sources */}
      <section className="glass-card rounded-2xl p-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 text-sky-400" />
          100% Real-Time Data Sources
        </h3>
        <div className="space-y-2">
          {PROJECT_INFO.dataSources.map((src) => (
            <button
              key={src.name}
              onClick={() => onOpenLink(src.url)}
              className="flex w-full items-center justify-between gap-2 rounded-xl bg-slate-900/70 border border-slate-800/80 px-3 py-2 text-left hover:border-slate-700 transition"
            >
              <div>
                <div className="text-xs font-bold text-white">{src.name}</div>
                <div className="text-[11px] text-slate-400">{src.role}</div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-3.5 flex items-start gap-2.5 text-[11px] text-slate-400 leading-relaxed">
        <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          All metrics are pulled live from public crypto & DeFi APIs for informational purposes only.
          Nothing in this app is financial advice — always DYOR before investing or interacting with
          smart contracts.
        </p>
      </section>
    </div>
  );
};
