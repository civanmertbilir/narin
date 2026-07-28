'use strict';

// Java tarafındaki KocController ile aynı kilitleme kuralları.
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 5;
const LOCK_MS = LOCK_MINUTES * 60 * 1000;

// Serverless örneği sıcak kaldığı sürece yaşar. Java tarafındaki ConcurrentHashMap gibi
// bu da tek örneğe bağlı, yani en iyi çaba (best-effort) bir koruma.
const failedAttempts = new Map();
const blockedUntil = new Map();

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'method_not_allowed' });
    }

    const body = parseBody(req.body);
    const incoming = String(body.password || '');
    const coachPassword = process.env.COACH_PASSWORD || '1234';
    const clientKey = resolveClientKey(req);
    const now = Date.now();

    pruneExpired(now);

    const blockedTime = blockedUntil.get(clientKey);
    if (blockedTime && blockedTime > now) {
        return res.status(200).json({
            ok: false,
            reason: 'blocked',
            blockedUntil: new Date(blockedTime).toISOString()
        });
    }

    if (safeEquals(incoming, coachPassword)) {
        failedAttempts.delete(clientKey);
        blockedUntil.delete(clientKey);
        return res.status(200).json({ ok: true });
    }

    const nextFailCount = (failedAttempts.get(clientKey) || 0) + 1;
    if (nextFailCount >= MAX_FAILED_ATTEMPTS) {
        const lockUntil = now + LOCK_MS;
        blockedUntil.set(clientKey, lockUntil);
        failedAttempts.delete(clientKey);
        return res.status(200).json({
            ok: false,
            reason: 'blocked',
            blockedUntil: new Date(lockUntil).toISOString()
        });
    }

    failedAttempts.set(clientKey, nextFailCount);
    return res.status(200).json({
        ok: false,
        reason: 'invalid_password'
    });
};

function resolveClientKey(req) {
    const headers = (req && req.headers) || {};
    const forwarded = headers['x-forwarded-for'];
    if (forwarded) {
        const first = String(forwarded).split(',')[0].trim();
        if (first) return first;
    }
    if (headers['x-real-ip']) return String(headers['x-real-ip']).trim();
    const socket = (req && req.socket) || {};
    return socket.remoteAddress || 'unknown';
}

function pruneExpired(now) {
    blockedUntil.forEach(function (until, key) {
        if (until <= now) {
            blockedUntil.delete(key);
            failedAttempts.delete(key);
        }
    });
}

// Karşılaştırmayı erken kesmeyerek zamanlama sızıntısını azaltır.
function safeEquals(a, b) {
    const left = String(a);
    const right = String(b);
    if (left.length !== right.length) return false;
    let diff = 0;
    for (let i = 0; i < left.length; i += 1) {
        diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
    }
    return diff === 0;
}

function parseBody(body) {
    if (!body) return {};
    if (typeof body !== 'string') return body;
    try {
        return JSON.parse(body);
    } catch (error) {
        return {};
    }
}
