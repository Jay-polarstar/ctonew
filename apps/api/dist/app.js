"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const crypto_1 = __importDefault(require("crypto"));
const routes_1 = __importDefault(require("./routes"));
const createApp = () => {
    const app = (0, express_1.default)();
    // Try to attach pino-http if available; otherwise just set request id
    let pinoHttp;
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        pinoHttp = require('pino-http');
    }
    catch { }
    if (pinoHttp != null) {
        const httpLogger = pinoHttp({
            genReqId: (req, res) => {
                const existing = req.headers['x-request-id'];
                const id = existing ?? crypto_1.default.randomUUID();
                res.setHeader('x-request-id', id);
                return id;
            }
        });
        app.use(httpLogger);
    }
    else {
        app.use((req, res, next) => {
            const existing = req.headers['x-request-id'];
            const id = existing ?? crypto_1.default.randomUUID();
            res.setHeader('x-request-id', id);
            next();
        });
    }
    // Access logs: try morgan, else fallback
    let morgan;
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        morgan = require('morgan');
    }
    catch { }
    if (morgan != null) {
        app.use(morgan('combined'));
    }
    else {
        app.use((req, res, next) => {
            const start = Date.now();
            res.on('finish', () => {
                const ms = Date.now() - start;
                // eslint-disable-next-line no-console
                console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
            });
            next();
        });
    }
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({ origin: '*' }));
    app.use(express_1.default.json({ limit: '2mb' }));
    app.use(express_1.default.urlencoded({ extended: true }));
    // Top-level healthz
    app.get('/healthz', (_req, res) => {
        res.status(200).json({ status: 'ok' });
    });
    app.use('/api', routes_1.default);
    app.use((err, _req, res, _next) => {
        console.error('Unhandled error', err);
        res.status(500).json({ error: 'Internal server error' });
    });
    return app;
};
exports.createApp = createApp;
