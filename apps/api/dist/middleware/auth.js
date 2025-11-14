"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminAuth = adminAuth;
const config_1 = require("../config");
function adminAuth(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token === config_1.config.adminToken) {
        next();
    }
    else {
        res.status(401).json({ error: 'Unauthorized' });
    }
}
