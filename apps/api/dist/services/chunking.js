"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.estimateTokens = estimateTokens;
exports.chunkText = chunkText;
function estimateTokens(text) {
    return Math.ceil(text.length / 4);
}
function chunkText(text, maxTokens = 220, overlap = 30) {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const chunks = [];
    let buffer = [];
    let bufferTokens = 0;
    let startPos = 0;
    let currentPos = 0;
    let chunkIndex = 0;
    for (const sentence of sentences) {
        const sentenceTokens = estimateTokens(sentence);
        if (bufferTokens + sentenceTokens > maxTokens && buffer.length > 0) {
            const chunkContent = buffer.join(' ');
            const endPos = currentPos;
            chunks.push({
                content: chunkContent,
                startPos,
                endPos,
                tokenCount: estimateTokens(chunkContent),
                chunkIndex
            });
            const overlapCount = Math.max(1, Math.floor(buffer.length * (overlap / maxTokens)));
            buffer = buffer.slice(-overlapCount);
            bufferTokens = buffer.reduce((sum, s) => sum + estimateTokens(s), 0);
            startPos = currentPos - buffer.join(' ').length;
            chunkIndex += 1;
        }
        buffer.push(sentence);
        bufferTokens += sentenceTokens;
        currentPos += sentence.length + 1;
    }
    if (buffer.length > 0) {
        chunks.push({
            content: buffer.join(' '),
            startPos,
            endPos: currentPos,
            tokenCount: bufferTokens,
            chunkIndex
        });
    }
    return chunks;
}
