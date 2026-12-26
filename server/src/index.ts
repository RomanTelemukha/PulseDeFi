import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getMarketOverview } from './services/marketService.js';
import { getOpportunities } from './services/opportunitiesService.js';
import { startTelegramBot } from './bot.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PulseDeFi API',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/market', async (req, res) => {
  try {
    const force = req.query.refresh === '1';
    const data = await getMarketOverview(force);
    res.json(data);
  } catch (err) {
    console.error('[api/market] Error:', err);
    res.status(502).json({
      error: 'Unable to fetch live market data from upstream providers.',
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

app.get('/api/opportunities', async (req, res) => {
  try {
    const force = req.query.refresh === '1';
    const data = await getOpportunities(force);
    res.json(data);
  } catch (err) {
    console.error('[api/opportunities] Error:', err);
    res.status(502).json({
      error: 'Unable to fetch live DeFi opportunities from upstream providers.',
      details: err instanceof Error ? err.message : String(err),
    });
  }
});

// Serve built frontend in production if client/dist exists
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[server] PulseDeFi API running on http://localhost:${PORT}`);
  startTelegramBot();
});
