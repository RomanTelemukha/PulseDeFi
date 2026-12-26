import { Bot, InlineKeyboard } from 'grammy';
import { getMarketOverview } from './services/marketService.js';
import { getOpportunities } from './services/opportunitiesService.js';

export function startTelegramBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    console.log('[bot] TELEGRAM_BOT_TOKEN not set — running web server only.');
    return null;
  }

  const webAppUrl = process.env.WEBAPP_URL?.trim();
  const bot = new Bot(token);

  const buildLaunchKeyboard = () => {
    const kb = new InlineKeyboard();
    if (webAppUrl && webAppUrl.startsWith('https://')) {
      kb.webApp('🚀 Open PulseDeFi Mini App', webAppUrl);
    }
    return kb;
  };

  bot.command('start', async (ctx) => {
    const intro =
      '⚡ *PulseDeFi — Real-Time Crypto & DeFi Analytics*\n\n' +
      '• Live market sentiment (Bullish / Bearish), Fear & Greed, & DeFi TVL\n' +
      '• Popular coins with 1h/24h/7d performance & Memecoin badges\n' +
      '• Live opportunities: new launches, memecoins, DeFi yields, DEXs, chains & tokenless airdrop candidates\n\n' +
      'Commands:\n' +
      '/market — Quick live market snapshot\n' +
      '/opportunities — Top live DeFi & token opportunities';

    await ctx.reply(intro, {
      parse_mode: 'Markdown',
      reply_markup: buildLaunchKeyboard(),
    });
  });

  bot.command('market', async (ctx) => {
    try {
      const data = await getMarketOverview();
      const icon =
        data.sentiment === 'bullish' ? '🐂' : data.sentiment === 'bearish' ? '🐻' : '⚖️';
      const topCoins = data.coins
        .slice(0, 5)
        .map((c) => {
          const ch = c.change24h ?? 0;
          const badge = c.isMemecoin ? ' 🐸' : '';
          return `• *${c.symbol}*${badge}: $${c.price.toLocaleString('en-US', {
            maximumFractionDigits: c.price < 1 ? 5 : 2,
          })} (${ch >= 0 ? '+' : ''}${ch.toFixed(2)}%)`;
        })
        .join('\n');

      const msg =
        `${icon} *${data.sentimentLabel}*\n\n` +
        `${data.marketSummary}\n\n` +
        `*Top Coins (24h):*\n${topCoins}`;

      await ctx.reply(msg, {
        parse_mode: 'Markdown',
        reply_markup: buildLaunchKeyboard(),
      });
    } catch (err) {
      console.error('[bot] /market error:', err);
      await ctx.reply('Could not fetch live market data right now. Please try again shortly.');
    }
  });

  bot.command('opportunities', async (ctx) => {
    try {
      const ops = await getOpportunities();
      const topYields = ops.yieldPools
        .slice(0, 3)
        .map((y) => `• *${y.symbol}* on ${y.project} (${y.chain}) — *${y.apy.toFixed(1)}% APY*`)
        .join('\n');
      const topAirdrops = ops.airdrops
        .slice(0, 3)
        .map((a) => `• *${a.name}* (${a.category}) — $${(a.tvl / 1e6).toFixed(1)}M TVL`)
        .join('\n');

      const msg =
        `🎯 *Live DeFi Opportunities*\n\n` +
        `*Top Yield Pools:*\n${topYields || 'Loading...'}\n\n` +
        `*Tokenless Protocols (Airdrop Radar):*\n${topAirdrops || 'Loading...'}`;

      await ctx.reply(msg, {
        parse_mode: 'Markdown',
        reply_markup: buildLaunchKeyboard(),
      });
    } catch (err) {
      console.error('[bot] /opportunities error:', err);
      await ctx.reply('Could not fetch live opportunities right now. Please try again shortly.');
    }
  });

  bot.catch((err) => {
    console.error('[bot] Unhandled error:', err);
  });

  bot.start({
    onStart: (info) => {
      console.log(`[bot] Telegram bot @${info.username} started!`);
    },
  });

  return bot;
}
