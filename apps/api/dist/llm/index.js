"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLLMProvider = createLLMProvider;
const openaiProvider_1 = require("./openaiProvider");
function createLLMProvider(config) {
    if (config.provider === 'openai') {
        return new openaiProvider_1.OpenAIProvider(config);
    }
    const exhaustiveCheck = config.provider;
    throw new Error(`Unknown LLM provider: ${String(exhaustiveCheck)}`);
}
