import { rateLimit } from 'express-rate-limit';

// The parser console requests both endpoints every 2 seconds while a job runs
// (900 requests per window and tab), so they need a budget of their own.
const POLLING_PATHS = new Set(['/api/geo/status', '/api/geo/current-log']);
const isPolling = (req) => req.method === 'GET' && POLLING_PATHS.has(req.path);

const createLimiter = (limit, skip) => rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    skip,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
});

export const createRateLimits = () => [
    createLimiter(300, isPolling),
    createLimiter(3000, req => !isPolling(req)),
];
