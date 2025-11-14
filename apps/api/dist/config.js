"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
require("dotenv/config");
exports.config = {
    port: Number(process.env.PORT ?? 4000),
    adminToken: process.env.ADMIN_TOKEN ?? 'changeme',
    maxChunkTokens: Number(process.env.MAX_CHUNK_TOKENS ?? 220),
    chunkOverlap: Number(process.env.CHUNK_OVERLAP ?? 30),
    llm: {
        provider: 'openai',
        apiKey: process.env.OPENAI_API_KEY ?? '',
        model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
        temperature: Number(process.env.OPENAI_TEMPERATURE ?? 0.3),
        maxRetries: Number(process.env.OPENAI_RETRIES ?? 2),
        maxTokens: Number(process.env.OPENAI_MAX_TOKENS ?? 2048)
    },
    rateLimit: {
        windowMs: Number(process.env.RATE_LIMIT_WINDOW ?? 60_000),
        max: Number(process.env.RATE_LIMIT_MAX ?? 10)
    },
    redisUrl: process.env.REDIS_URL ?? '',
    queue: {
        enabled: process.env.NODE_ENV !== 'test' && Boolean(process.env.REDIS_URL) && process.env.QUEUE_ENABLED !== 'false'
    }
};
