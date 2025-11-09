"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = void 0;
const express_1 = __importDefault(require("express"));
const inviteRoutes_1 = __importDefault(require("./routes/inviteRoutes"));
const rateLimiter_1 = require("./middleware/rateLimiter");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use(express_1.default.json());
app.use('/api/invites/generate', rateLimiter_1.generateLimiter);
app.use('/api/invites/redeem', rateLimiter_1.redeemLimiter);
app.use('/api/invites', inviteRoutes_1.default);
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});
const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
exports.server = server;
exports.default = app;
//# sourceMappingURL=index.js.map