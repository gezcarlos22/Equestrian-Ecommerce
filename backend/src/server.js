import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import 'dotenv/config';

import authRoutes     from './routes/authRoutes.js';
import productRoutes  from './routes/productRoutes.js';
import orderRoutes    from './routes/orderRoutes.js';
import campaignRoutes from './routes/campaignRoutes.js';
import siteRoutes     from './routes/siteRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';

const app = express();

// ── Security headers ──────────────────────────────────────────
app.use(helmet());

// ── CORS — only allow the configured frontend origin ──────────
const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim());

app.use(cors({
  origin(origin, cb) {
    // Allow server-to-server calls (no origin) and listed origins
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed.`));
  },
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// ── Health check ──────────────────────────────────────────────
app.get(['/health', '/api/health'], (_req, res) => res.json({ status: 'ok' }));

// ── API routes ────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/products',  productRoutes);
app.use('/api/orders',    orderRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/favoritos', favoriteRoutes);
app.use('/api',           siteRoutes);   // /api/reviews, /api/config, /api/payment-methods

// ── 404 handler ───────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// ── Centralised error handler ─────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  // CORS errors
  if (err.message?.startsWith('CORS:')) {
    return res.status(403).json({ message: err.message });
  }

  // Known operational errors (e.g. stock conflict from orderModel)
  const status = err.status ?? 500;
  const message = status < 500 ? err.message : 'Internal server error.';

  if (status >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(status).json({ message });
});

export default app;
