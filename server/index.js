import express from 'express';
import cors from 'cors';
import geoRoutes from './routes/router.js';
import 'dotenv/config';
import { logger } from './utils/logger.js';
import helmet from 'helmet';
import { createRateLimits } from './middleware/rateLimit.js';
import { interruptActiveJobs } from './services/parserRunner.js';
import { startAutopilot } from './autopilot/index.js';

const app = express();
const PORT = process.env.PORT || 3001;
// Behind nginx on the same machine the server listens on 127.0.0.1 only.
const HOST = process.env.HOST || '0.0.0.0';

// Only a proxy on this machine may name the visitor's address: the request limits count per address.
app.set('trust proxy', 'loopback');

app.use(helmet());

const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
    : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'ngrok-skip-browser-warning']
}));

app.use(createRateLimits());

// Додай цей блок спеціально для Ngrok
app.use((req, res, next) => {
    res.setHeader('ngrok-skip-browser-warning', 'true');
    next();
});

app.use('/api/geo', geoRoutes);

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date() });
});

app.use((err, req, res, next) => {
    logger.error('[EXPRESS ERROR] ' + err.message);
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error',
        ...(err.details && { details: err.details }),
        success: false
    });
});

const server = app.listen(PORT, HOST, () => {
    logger.info(`🚀 Backend API Parser Server running on port ${PORT}`);
    startAutopilot();
});

let shuttingDown = false;
const gracefulShutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`${signal} received. Shutting down gracefully...`);
    setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
    }, 10000).unref();

    const httpClosed = new Promise(resolve => server.close(resolve));
    await interruptActiveJobs();
    await httpClosed;
    logger.info('HTTP server closed');
    process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
