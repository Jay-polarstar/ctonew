"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isQueueEnabled = void 0;
exports.getIngestQueue = getIngestQueue;
exports.getKeypointQueue = getKeypointQueue;
exports.getFlashcardQueue = getFlashcardQueue;
exports.enqueueIngest = enqueueIngest;
exports.enqueueKeypoints = enqueueKeypoints;
exports.enqueueFlashcards = enqueueFlashcards;
const config_1 = require("./config");
let ingestQ = null;
let keypointQ = null;
let flashcardQ = null;
function getConn() {
    if (!config_1.config.redisUrl)
        throw new Error('REDIS_URL not configured');
    return { url: config_1.config.redisUrl };
}
function loadQueueClass() {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('bullmq');
    return mod.Queue;
}
const isQueueEnabled = () => config_1.config.queue.enabled;
exports.isQueueEnabled = isQueueEnabled;
function getIngestQueue() {
    if (!ingestQ) {
        const QueueClass = loadQueueClass();
        ingestQ = new QueueClass('ingestQueue', { connection: getConn() });
    }
    return ingestQ;
}
function getKeypointQueue() {
    if (!keypointQ) {
        const QueueClass = loadQueueClass();
        keypointQ = new QueueClass('keypointQueue', { connection: getConn() });
    }
    return keypointQ;
}
function getFlashcardQueue() {
    if (!flashcardQ) {
        const QueueClass = loadQueueClass();
        flashcardQ = new QueueClass('flashcardQueue', { connection: getConn() });
    }
    return flashcardQ;
}
const backoff = { type: 'exponential', delay: 1000 };
async function enqueueIngest(data) {
    return await getIngestQueue().add('ingest', data, { attempts: 5, backoff });
}
async function enqueueKeypoints(data) {
    return await getKeypointQueue().add('keypoints', data, { attempts: 5, backoff });
}
async function enqueueFlashcards(data) {
    return await getFlashcardQueue().add('flashcards', data, { attempts: 5, backoff });
}
