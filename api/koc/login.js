'use strict';

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'method_not_allowed' });
    }

    const body = parseBody(req.body);
    const incoming = String(body.password || '');
    const coachPassword = process.env.COACH_PASSWORD || '1234';

    if (incoming === coachPassword) {
        return res.status(200).json({ ok: true });
    }

    return res.status(200).json({
        ok: false,
        reason: 'invalid_password'
    });
};

function parseBody(body) {
    if (!body) return {};
    if (typeof body !== 'string') return body;
    try {
        return JSON.parse(body);
    } catch (error) {
        return {};
    }
}
