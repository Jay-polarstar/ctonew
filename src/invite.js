'use strict';

const crypto = require('crypto');

// Crockford Base32 (no I, L, O, U, 0, 1) to reduce transcription errors
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function chunk(str, size) {
  const out = [];
  for (let i = 0; i < str.length; i += size) out.push(str.slice(i, i + size));
  return out;
}

function randomString(length, alphabet = ALPHABET) {
  const bytes = crypto.randomBytes(length);
  let s = '';
  for (let i = 0; i < length; i += 1) {
    s += alphabet[bytes[i] % alphabet.length];
  }
  return s;
}

function checksumFromBody(body, alphabet = ALPHABET) {
  // Simple checksum: sum of character indices modulo alphabet length
  let sum = 0;
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue; // ignore separators
    sum = (sum + idx) % alphabet.length;
  }
  return alphabet[sum];
}

function normalizePrefix(prefix) {
  if (prefix == null) return 'CTO';
  // allow empty string to remove prefix entirely
  return String(prefix).toUpperCase();
}

function generateInviteCode(options = {}) {
  const {
    prefix = 'CTO',
    groups = 3,
    groupSize = 4,
    useChecksum = true,
    alphabet = ALPHABET,
  } = options;

  const body = randomString(groups * groupSize, alphabet);
  const parts = chunk(body, groupSize);

  const p = normalizePrefix(prefix);
  const segments = [];
  if (p) segments.push(p);
  segments.push(...parts);

  if (useChecksum) {
    const check = checksumFromBody(parts.join(''), alphabet);
    segments.push(check);
  }

  return segments.join('-');
}

function verifyInviteCode(code, options = {}) {
  const {
    prefix = 'CTO',
    groups = 3,
    groupSize = 4,
    useChecksum = true,
    alphabet = ALPHABET,
  } = options;

  if (typeof code !== 'string') return false;
  const segments = code.trim().toUpperCase().split('-');

  let idx = 0;
  const p = normalizePrefix(prefix);
  if (p) {
    if (segments[0] !== p) return false;
    idx = 1;
  }

  // Expect groups segments of length groupSize
  const bodySegs = segments.slice(idx, idx + groups);
  if (bodySegs.length !== groups) return false;
  if (!bodySegs.every(s => s.length === groupSize)) return false;

  const allowed = new Set(alphabet.split(''));
  for (const s of bodySegs) {
    for (const ch of s) {
      if (!allowed.has(ch)) return false;
    }
  }

  const afterBody = segments.slice(idx + groups);
  if (useChecksum) {
    if (afterBody.length !== 1) return false;
    const expected = checksumFromBody(bodySegs.join(''), alphabet);
    if (afterBody[0] !== expected) return false;
  } else {
    if (afterBody.length !== 0) return false;
  }

  return true;
}

module.exports = {
  ALPHABET,
  generateInviteCode,
  verifyInviteCode,
};
