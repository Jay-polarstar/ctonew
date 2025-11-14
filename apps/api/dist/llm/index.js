"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLLMProvider = createLLMProvider;
const openaiProvider_1 = require("./openaiProvider");
function createLLMProvider(config) {
    switch (config.provider) {
        case 'openai':
            return new openaiProvider_1.OpenAIProvider(config);
        default:
            throw new Error(`Unknown LLM provider: ${config.provider}`);
    }
}
