const express = require('express');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const passport = require('./config/passport');
const env = require('./config/env');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

// Proxies reversos (Render, Vercel, etc.) enviam X-Forwarded-For — necessário para rate-limit e IP real
if (process.env.VERCEL || process.env.RENDER || process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// Middlewares globais
app.use(helmet());
const toOriginMatcher = (pattern) => {
    if (!pattern.includes('*')) return pattern;
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[a-zA-Z0-9-]+');
    return new RegExp(`^${escaped}$`);
};

const corsOrigins = (env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
    .map(toOriginMatcher);

app.use(cors({
    origin: corsOrigins.length <= 1 ? corsOrigins[0] : corsOrigins,
    credentials: true,
    exposedHeaders: ['X-Total-Count', 'X-Total-Pages', 'X-Current-Page'],
}));
app.use(cookieParser());
app.use(express.json());
app.use(passport.initialize());

// Uploads locais (dev) — produção usa Vercel Blob
if (!process.env.VERCEL) {
    app.use(
        '/api/uploads/grupos',
        express.static(path.join(__dirname, '../uploads/grupos'), {
            maxAge: '7d',
            immutable: true,
        })
    );
    app.use(
        '/api/uploads/compras',
        express.static(path.join(__dirname, '../uploads/compras'), {
            maxAge: '7d',
            immutable: true,
        })
    );
}

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: '💜 Pulso API rodando!' });
});

// Rotas da API
const routes = require('./routes');
app.use('/api', routes);

// Error handler (sempre por último)
app.use(errorMiddleware);

module.exports = app;