"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIProvider = void 0;
const openai_1 = __importDefault(require("openai"));
const sleep = async (ms) => {
    await new Promise(resolve => setTimeout(resolve, ms));
};
class OpenAIProvider {
    client;
    model;
    temperature;
    maxTokens;
    retry;
    constructor(config) {
        this.model = config.model ?? 'gpt-4o-mini';
        this.temperature = config.temperature ?? 0.3;
        this.maxTokens = config.maxTokens ?? 2048;
        this.retry = {
            retries: config.maxRetries ?? 2,
            delayMs: 1000
        };
        if (config.apiKey.length > 0) {
            this.client = new openai_1.default({
                apiKey: config.apiKey
            });
        }
        else {
            this.client = null;
        }
    }
    async summarizeChunks(chunks, topics) {
        if (this.client === null) {
            return this.fallbackSummaries(chunks, topics);
        }
        const prompt = this.buildSummaryPrompt(chunks, topics);
        const response = await this.callWithRetry(async () => {
            if (this.client === null) {
                throw new Error('OpenAI client is not initialized');
            }
            return await this.client.chat.completions.create({
                model: this.model,
                temperature: this.temperature,
                max_tokens: this.maxTokens,
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert study assistant who extracts concise key points.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            });
        });
        const text = response.choices[0].message.content ?? '';
        return this.parseKeyPoints(text);
    }
    async generateFlashcardsFromKeypoints(keypoints, style) {
        if (this.client === null) {
            return this.fallbackFlashcards(keypoints, style);
        }
        const prompt = this.buildFlashcardPrompt(keypoints, style);
        const response = await this.callWithRetry(async () => {
            if (this.client === null) {
                throw new Error('OpenAI client is not initialized');
            }
            return await this.client.chat.completions.create({
                model: this.model,
                temperature: this.temperature,
                max_tokens: this.maxTokens,
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert flashcard creation assistant.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ]
            });
        });
        const text = response.choices[0].message.content ?? '';
        return this.parseFlashcards(text, style);
    }
    async callWithRetry(fn) {
        let attempt = 0;
        while (true) {
            try {
                return await fn();
            }
            catch (error) {
                attempt += 1;
                if (attempt > this.retry.retries) {
                    throw error;
                }
                await sleep(this.retry.delayMs * attempt);
            }
        }
    }
    buildSummaryPrompt(chunks, topics) {
        const topicPhrase = topics != null && topics.length > 0
            ? `Focus on these topics: ${topics.join(', ')}.`
            : 'Focus on the most exam-relevant insights.';
        return [
            `${topicPhrase} Extract 3-5 concise key points per chunk.`,
            'Respond as JSON array with items: { "point": string, "importance": number (1-10), "topics": string[] }.',
            'Chunks:',
            ...chunks.map((chunk, idx) => `Chunk ${idx + 1}: ${chunk.trim()}`)
        ].join('\n');
    }
    parseKeyPoints(raw) {
        try {
            const parsed = JSON.parse(raw);
            return parsed.map(item => ({
                content: item.point?.trim() ?? '',
                importance: item.importance ?? 5,
                topics: (item.topics ?? []).map(t => t.trim()).filter(Boolean)
            })).filter(item => item.content.length > 0);
        }
        catch (error) {
            const lines = raw.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
            return lines.map(line => ({ content: line, importance: 5, topics: [] }));
        }
    }
    buildFlashcardPrompt(keypoints, style) {
        const instructions = style === 'cloze'
            ? 'Create cloze deletions where important terms are hidden using {{c1::term}} notation.'
            : 'Create question-answer style flashcards.';
        return [
            'Create 1-2 flashcards per key point. Return JSON array of { "front": string, "back": string }',
            instructions,
            'Key points:',
            ...keypoints.map((kp, idx) => `${idx + 1}. ${kp}`)
        ].join('\n');
    }
    parseFlashcards(raw, _style) {
        try {
            const parsed = JSON.parse(raw);
            return parsed.map(item => ({
                front: item.front?.trim() ?? '',
                back: item.back?.trim() ?? ''
            })).filter(item => item.front.length > 0 && item.back.length > 0);
        }
        catch (error) {
            const lines = raw.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
            const pairs = [];
            for (const line of lines) {
                const [front, back] = line.split(' - ');
                if (front != null && back != null) {
                    pairs.push({ front: front.trim(), back: back.trim() });
                }
            }
            return pairs;
        }
    }
    fallbackSummaries(chunks, topics) {
        const topicSet = new Set((topics ?? []).map(t => t.trim()).filter(Boolean));
        return chunks.flatMap(chunk => {
            const sentences = chunk.split(/(?<=[.!?])\s+/);
            return sentences.slice(0, 3).map(sentence => ({
                content: sentence.trim(),
                importance: 5,
                topics: Array.from(topicSet)
            })).filter(item => item.content.length > 0);
        });
    }
    fallbackFlashcards(keypoints, style) {
        return keypoints.map((kp, idx) => {
            const trimmed = kp.trim();
            if (style === 'cloze') {
                const words = trimmed.split(' ');
                if (words.length > 6) {
                    const hidden = words.slice(-3).join(' ');
                    const visible = words.slice(0, -3).join(' ');
                    return {
                        front: `${visible} {{c1::${hidden}}}`,
                        back: trimmed
                    };
                }
            }
            return {
                front: `Explain: ${trimmed}`,
                back: trimmed
            };
        });
    }
}
exports.OpenAIProvider = OpenAIProvider;
