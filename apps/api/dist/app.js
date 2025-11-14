"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const routes_1 = __importDefault(require("./routes"));
const createApp = () => {
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({ origin: '*' }));
    app.use(express_1.default.json({ limit: '2mb' }));
    app.use(express_1.default.urlencoded({ extended: true }));
    app.use('/api', routes_1.default);
    app.get('/healthz', (_req, res) => {
        res.status(200).json({ status: 'ok' });
    });
    app.use((err, _req, res, _next) => {
        console.error('Unhandled error', err);
        res.status(500).json({ error: 'Internal server error' });
    });
    return app;
};
exports.createApp = createApp;
