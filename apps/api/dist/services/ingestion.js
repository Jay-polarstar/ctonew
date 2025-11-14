"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractFromBuffer = extractFromBuffer;
exports.downloadAndExtract = downloadAndExtract;
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const axios_1 = __importDefault(require("axios"));
async function extractFromBuffer(buffer, type) {
    switch (type) {
        case 'txt':
            return {
                content: normalizeText(buffer.toString('utf-8')),
                metadata: { source: 'upload' }
            };
        case 'pdf': {
            const data = await (0, pdf_parse_1.default)(buffer);
            return {
                content: normalizeText(data.text),
                metadata: {
                    pageCount: data.numpages,
                    source: 'upload'
                }
            };
        }
        default: {
            const exhaustiveCheck = type;
            throw new Error(`Unsupported file type: ${String(exhaustiveCheck)}`);
        }
    }
}
async function downloadAndExtract(url, type) {
    const response = await axios_1.default.get(url, {
        responseType: type === 'pdf' ? 'arraybuffer' : 'text',
        timeout: 30000
    });
    switch (type) {
        case 'txt':
            return {
                content: normalizeText(response.data),
                metadata: { source: 'url' }
            };
        case 'pdf': {
            const data = await (0, pdf_parse_1.default)(Buffer.from(response.data));
            return {
                content: normalizeText(data.text),
                metadata: {
                    pageCount: data.numpages,
                    source: 'url'
                }
            };
        }
        default: {
            const exhaustiveCheck = type;
            throw new Error(`Unsupported type: ${String(exhaustiveCheck)}`);
        }
    }
}
function normalizeText(raw) {
    return raw
        .replace(/\r\n/g, '\n')
        .replace(/\t/g, ' ')
        .replace(/ +/g, ' ')
        .trim();
}
