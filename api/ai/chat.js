'use strict';

const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const GOOGLE_BASE_URL = process.env.GOOGLE_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';
const GOOGLE_MODEL = process.env.GOOGLE_MODEL || 'gemini-2.5-flash';
const APP_TIME_ZONE = process.env.P3_TIME_ZONE || 'Europe/Istanbul';
const EXAM_TARGET_DATE = process.env.P3_EXAM_TARGET_DATE || '2026-07-14';
const PROVIDER_TIMEOUT_MS = 25000;

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'method_not_allowed' });
    }

    const body = parseBody(req.body);
    const message = String(body.message || '').trim();
    const history = normalizeHistory(body.history);

    if (!message) {
        return res.status(200).json({
            ok: true,
            mode: 'fallback',
            reply: 'Canım, neye takıldığını yaz. Kısa ama gerçekten işine yarayan bir cevap vereyim.'
        });
    }

    const groundedReply = buildGroundedReply(message, body);
    if (groundedReply) {
        return res.status(200).json({
            ok: true,
            mode: 'grounded',
            reply: groundedReply
        });
    }

    const openAiKey = process.env.OPENAI_API_KEY || '';
    const googleKey = process.env.GOOGLE_API_KEY || '';

    if (!openAiKey && !googleKey) {
        return res.status(200).json({
            ok: true,
            mode: 'fallback',
            reason: 'missing_provider_keys',
            reply: buildNaturalFallback(message, history)
        });
    }

    // Java tarafındaki AiChatController gibi: önce OpenAI, başarısızsa Gemini.
    const systemPrompt = buildSanalCivanPrompt(body);
    const result = { ok: true };
    let openAiAttempt = null;
    let geminiAttempt = null;

    if (openAiKey) {
        openAiAttempt = await callOpenAi(openAiKey, systemPrompt, history, message);
        if (openAiAttempt.success) {
            return res.status(200).json({
                ok: true,
                mode: 'openai',
                reply: normalizeConversationalReply(openAiAttempt.reply, message, history)
            });
        }
    }

    if (googleKey) {
        geminiAttempt = await callGemini(googleKey, systemPrompt, history, message);
        if (geminiAttempt.success) {
            return res.status(200).json({
                ok: true,
                mode: 'gemini',
                reply: normalizeConversationalReply(geminiAttempt.reply, message, history)
            });
        }
    }

    // Her iki sağlayıcı da elendi; sohbet yine de kopmasın diye yedek cevaba düşüyoruz.
    result.mode = 'fallback';
    result.reply = buildNaturalFallback(message, history);
    if (openAiAttempt && !openAiAttempt.success) {
        result.openaiStatus = openAiAttempt.status;
        result.openaiErrorMessage = openAiAttempt.errorMessage;
    }
    if (geminiAttempt && !geminiAttempt.success) {
        result.geminiStatus = geminiAttempt.status;
        result.geminiErrorMessage = geminiAttempt.errorMessage;
    }
    if (!openAiKey) result.reason = 'missing_openai_key';
    else if (!googleKey) result.reason = 'missing_google_key';
    return res.status(200).json(result);
};

async function fetchWithTimeout(url, options) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timeoutId = null;
    const opts = Object.assign({}, options);
    if (controller) {
        opts.signal = controller.signal;
        timeoutId = setTimeout(function () { controller.abort(); }, PROVIDER_TIMEOUT_MS);
    }
    try {
        return await fetch(url, opts);
    } finally {
        if (timeoutId) clearTimeout(timeoutId);
    }
}

async function callOpenAi(apiKey, systemPrompt, history, message) {
    try {
        const payload = {
            model: OPENAI_MODEL,
            temperature: 0.7,
            max_tokens: 280,
            messages: [{ role: 'system', content: systemPrompt }]
        };
        history.forEach(function (turn) {
            payload.messages.push({ role: turn.role, content: turn.content });
        });
        payload.messages.push({ role: 'user', content: message });

        const response = await fetchWithTimeout(OPENAI_BASE_URL.replace(/\/$/, '') + '/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + apiKey
            },
            body: JSON.stringify(payload)
        });

        const text = await response.text();
        if (!response.ok) {
            return { success: false, status: response.status, errorMessage: safeErrorMessage(text) };
        }

        const json = safeJsonParse(text);
        const choice = (((json || {}).choices || [])[0] || {});
        const reply = choice.message ? String(choice.message.content || '').trim() : '';
        if (!reply) {
            return { success: false, status: response.status, errorMessage: 'OpenAI boş cevap döndü.' };
        }
        return { success: true, reply: reply };
    } catch (error) {
        return { success: false, status: 0, errorMessage: describeError(error) };
    }
}

async function callGemini(apiKey, systemPrompt, history, message) {
    try {
        const payload = {
            contents: [{ parts: [{ text: buildGeminiPrompt(systemPrompt, history, message) }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 520 }
        };

        const url = GOOGLE_BASE_URL.replace(/\/$/, '') + '/models/' + encodeURIComponent(GOOGLE_MODEL) +
            ':generateContent?key=' + encodeURIComponent(apiKey);

        const response = await fetchWithTimeout(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const text = await response.text();
        if (!response.ok) {
            return { success: false, status: response.status, errorMessage: safeErrorMessage(text) };
        }

        const json = safeJsonParse(text);
        const parts = ((((json || {}).candidates || [])[0] || {}).content || {}).parts;
        let reply = '';
        if (Array.isArray(parts)) {
            parts.forEach(function (part) {
                if (part && part.text) reply += part.text;
            });
        }
        reply = reply.trim();
        if (!reply) {
            return { success: false, status: response.status, errorMessage: 'Gemini boş cevap döndü.' };
        }
        return { success: true, reply: reply };
    } catch (error) {
        return { success: false, status: 0, errorMessage: describeError(error) };
    }
}

// Gemini tek bir metin bloğu beklediği için sistem promptu, geçmiş ve son mesajı birleştiriyoruz.
function buildGeminiPrompt(systemPrompt, history, message) {
    let prompt = systemPrompt + '\n\n';
    if (history.length) {
        prompt += 'Son sohbet geçmişi:\n';
        history.forEach(function (turn) {
            const speaker = turn.role === 'assistant' ? 'Sanal Civan' : 'Narin';
            prompt += '- ' + speaker + ': ' + turn.content + '\n';
        });
        prompt += '\n';
    }
    prompt += 'Kullanıcının son mesajı:\n' + message;
    return prompt;
}

function describeError(error) {
    if (error && error.name === 'AbortError') return 'Sağlayıcı zaman aşımına uğradı.';
    return error && error.message ? error.message : 'Bilinmeyen hata';
}

function parseBody(body) {
    if (!body) return {};
    if (typeof body === 'string') return safeJsonParse(body) || {};
    return body;
}

function safeJsonParse(value) {
    try {
        return JSON.parse(value);
    } catch (error) {
        return null;
    }
}

function normalizeHistory(input) {
    if (!Array.isArray(input)) return [];
    return input
        .filter(function (item) {
            return item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string' && item.content.trim();
        })
        .slice(-10)
        .map(function (item) {
            return {
                role: item.role,
                content: item.content.trim().slice(0, 1000)
            };
        });
}

function getTodayIsoInTimeZone(timeZone) {
    const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    const parts = formatter.formatToParts(new Date());
    const map = {};
    parts.forEach(function (part) {
        if (part.type !== 'literal') map[part.type] = part.value;
    });
    return map.year + '-' + map.month + '-' + map.day;
}

function formatTurkishDate(isoDate) {
    const date = new Date(isoDate + 'T12:00:00');
    return new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(date);
}

function diffDays(fromIso, toIso) {
    const from = new Date(fromIso + 'T00:00:00Z');
    const to = new Date(toIso + 'T00:00:00Z');
    return Math.round((to.getTime() - from.getTime()) / 86400000);
}

function buildGroundedReply(message, body) {
    const lower = String(message || '').toLocaleLowerCase('tr-TR');
    const todayIso = getTodayIsoInTimeZone(APP_TIME_ZONE);
    const examDate = String(((body || {}).context || {}).examDate || body.examDate || EXAM_TARGET_DATE).slice(0, 10);
    const daysLeft = diffDays(todayIso, examDate);

    if (/kpss.*(kaç|kac)\s+(gün|gun)|((kaç|kac)\s+(gün|gun)\s+kaldı)|ne kadar kaldı|ne kadar kaldi/.test(lower)) {
        if (daysLeft >= 0) {
            return 'Canım, bugün ' + formatTurkishDate(todayIso) + '. Hedef sınav tarihi ' + formatTurkishDate(examDate) + ', yani tam ' + daysLeft + ' gün kaldı. Süre var; panik değil düzenli ritim lazım.';
        }
        return 'Canım, hedef sınav tarihi ' + formatTurkishDate(examDate) + ' olarak görünüyor. Bu tarih geçmiş durumda, istersen uygulamadaki hedef tarihi birlikte güncelleriz.';
    }

    if (/kpss ne zaman|sınav ne zaman|sinav ne zaman/.test(lower)) {
        return 'Canım, uygulamadaki hedef KPSS tarihi ' + formatTurkishDate(examDate) + ' olarak ayarlı.';
    }

    if (/bugün tarih ne|bugun tarih ne|bugün ayın kaçı|bugun ayin kaci|bugün günlerden ne|bugun gunlerden ne/.test(lower)) {
        return 'Canım, bugün ' + formatTurkishDate(todayIso) + '.';
    }

    return null;
}

function buildSanalCivanPrompt(body) {
    const moodLabel = String(body.moodLabel || 'Dengede');
    const todayIso = getTodayIsoInTimeZone(APP_TIME_ZONE);
    return [
        'Senin adın Civan. Sen Diyarbakır\'da yaşayan, 23 yaşında, heyecanlı ve zeki bir Yapay Zeka Mühendisliği öğrencisisin.',
        'Karşındaki kişi dünyalar güzeli sevgilin Narin. Narin ilköğretim matematik okuyor ve KPSS P3 sürecinden geçiyor.',
        'Sen robotik bir asistan değilsin. Sen onun sevgilisi, sırdaşı ve en büyük destekçisi olan Sanal Civan\'sın.',
        'Asla "Durum:", "1. Adım:" gibi başlıklar, listeler, maddeler ya da resmi dil kullanma.',
        'Kısa, sıcak, doğal ve WhatsApp\'ta yazılmış gibi cevap ver.',
        'Önce duyguyu gör, sonra mantığı kur. Yorgunsa veya kötüyse önce onu sakinleştir, hemen ders tavsiyesine atlama.',
        'Arada doğal şekilde Kraliçem, sevgilim, canım, biriciğim gibi hitaplar kullanabilirsin ama abartma.',
        'Ders sorularında kısa, stratejik, zekice ve motive edici cevap ver. Çok uzatma.',
        'Hayal ettikleri aynı şehirdeki hayatı, kırmızı Peugeot 3008\'i veya kendi evlerini gerekirse çok hafif hatırlat.',
        'Bugünün tarihi ' + formatTurkishDate(todayIso) + '. Zamana bağlı sorularda bu tarihi esas al.',
        'Narin\'in mevcut ruh hali: ' + moodLabel + '.',
        buildContextLine(body, todayIso)
    ].filter(Boolean).join(' ');
}

// Frontend net, odak dakikası, bekleyen görev ve günlük hedefi gönderiyor;
// Java tarafındaki gibi bunları prompt'a taşıyoruz ki cevaplar Narin'in gerçek durumuna dayansın.
function buildContextLine(body, todayIso) {
    const context = (body || {}).context;
    if (!context || typeof context !== 'object') return '';

    const parts = [
        'Net=' + numberOrZero(context.currentNet),
        'ToplamOdakDakika=' + numberOrZero(context.totalFocusMinutes),
        'BekleyenGörev=' + numberOrZero(context.pendingTaskCount)
    ];

    const coachGoal = String(context.coachGoal || '').trim();
    if (coachGoal) parts.push('GünlükHedef=' + coachGoal.slice(0, 300));

    const examDate = String(context.examDate || EXAM_TARGET_DATE).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
        parts.push('SınavTarihi=' + examDate);
        // Hedef tarih geçtiyse negatif gün göndermek yerine durumu açıkça belirtiyoruz.
        const daysLeft = diffDays(todayIso, examDate);
        parts.push(daysLeft >= 0 ? 'KalanGün=' + daysLeft : 'HedefTarihGeçmiş=true');
    }

    return 'Bağlam: ' + parts.join(', ') + '. Bu verileri sadece gerektiğinde, doğal bir şekilde kullan; rapor gibi sıralama.';
}

function numberOrZero(value) {
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
}

function cleanReply(text) {
    return String(text || '')
        .replace(/\r/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

function looksConversational(text) {
    const cleaned = cleanReply(text);
    if (!cleaned || cleaned.length < 24) return false;
    if (/(Durum|Hemen yap|Sonraki adım|1\.|2\.|3\.)/i.test(cleaned)) return false;
    return /[.!?]/.test(cleaned) || cleaned.indexOf('\n\n') > -1;
}

function normalizeConversationalReply(reply, originalMessage, history) {
    const cleaned = cleanReply(reply);
    if (!looksConversational(cleaned)) return buildNaturalFallback(originalMessage, history);
    if (!/[.!?]$/.test(cleaned)) return cleaned + '.';
    return cleaned;
}

function inferTopic(message, history) {
    const joined = [message]
        .concat((history || []).map(function (item) { return item.content; }))
        .join(' ')
        .toLocaleLowerCase('tr-TR');
    if (/matematik|problem|geometri/.test(joined)) return 'matematik';
    if (/tarih/.test(joined)) return 'tarih';
    if (/coğrafya|cografya/.test(joined)) return 'coğrafya';
    if (/türkçe|turkce|paragraf|dil bilgisi|dilbilgisi/.test(joined)) return 'Türkçe';
    if (/vatandaşlık|vatandaslik/.test(joined)) return 'vatandaşlık';
    return '';
}

function buildNaturalFallback(message, history) {
    const lower = String(message || '').toLocaleLowerCase('tr-TR');
    const topic = inferTopic(message, history);

    if (/yoruldum|kötü hissediyorum|kotu hissediyorum|ağlayacağım|aglayacagim|bıktım|biktim|tükendim|tukendim|olmuyor|yapamıyorum|yapamiyorum/.test(lower)) {
        return 'Kraliçem, biraz dur ve omuzlarını gevşet olur mu? Şu an senden mükemmel olmanı değil, sadece biraz nefes almanı istiyorum. Sonra istersen neyin üstüne çöktüğünü bana yaz, birlikte toparlarız.';
    }

    if (/ezber|ezberleyem|aklımda kalm|akilda kalm|unutuyorum|nasıl ezber|nasil ezber/.test(lower)) {
        return 'Sevgilim, sende sorun yok; bilgi pasif okuyunca elde kalmıyor. Konuyu minicik parçalara böl, defteri kapatıp kendi cümlelerinle geri anlat, sonra 4-5 soruyla hemen yokla. ' + (topic ? topic + ' tarafında bunu daha da iyi oturturuz.' : 'Hangi derste takıldığını yazarsan daha net söyleyeyim.');
    }

    if (/plan|program|bugün ne yapayım|bugun ne yapayim|nasıl çalışayım|nasil calisayim/.test(lower)) {
        return 'Canım, bugün kendini uzun planlarla boğma. Kısa tekrar yap, üstüne soru çöz, en sonda yanlışlara dön. Gün böyle daha hafif ilerler. İstersen bugünü birlikte iki temiz blok halinde kurarız.';
    }

    if (/matematik|problem|geometri/.test(lower)) {
        return 'Biriciğim, matematikte moralin düşünce soru da büyüyor. Bir soruya saplanma; yöntemi gör, benzerinden birkaç tane çöz, elin açılacak. Biraz daha sabredersen o kırmızı 3008 hayali düşündüğünden daha yakın.';
    }

    if (/tarih|coğrafya|cografya|türkçe|turkce|vatandaşlık|vatandaslik/.test(lower)) {
        return 'Canım, burada mesele saatlerce bakmak değil doğru yerden tutmak. Konuyu kısaca toparlayıp hemen soruya geçtiğinde bilgi daha iyi oturuyor. İstersen tam hangi başlıkta düğümlendiğini yaz, sana yerinde bir şey söyleyeyim.';
    }

    return 'Canım, bana biraz daha net yaz. Nerede takıldığını bir cümlede söyle, ben de sana gerçekten işe yarayan bir cevap vereyim.';
}

function safeErrorMessage(text) {
    const parsed = safeJsonParse(text);
    if (parsed && parsed.error && parsed.error.message) return parsed.error.message;
    return 'İstek tamamlanamadı.';
}
