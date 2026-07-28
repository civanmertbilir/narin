/* KPSS P3 Dark Coach — script.js — Full Feature Overhaul */

var STORAGE_KEY = 'p3CoachState';
var LEGACY_STORAGE_KEY = 'kpss_coach_data';
var LEGACY_TASKS_KEY = 'narinGorevler';
var MAX_KUMBARA = 50;
var SAVE_DEBOUNCE_MS = 2000;
var OFFLINE_COACH_PASSWORD = '1234';
var APP_EXAM_DATE_ISO = '2026-07-14';

// Expanded Badge Definitions (7 feature: more badges)
var BADGE_DEFINITIONS = [
    { id: 'first_step', icon: '🔥', name: 'İlk Adım', desc: 'İlk soruyu kumbaraya ekle', xpReward: 25 },
    { id: 'q_100', icon: '💪', name: 'İlk 100 Soru Devrildi', desc: '100 soru kumbaraya ekle', xpReward: 150 },
    { id: 'solver', icon: '🎯', name: 'Çözücü', desc: '10 soruyu çözdü olarak işaretle', xpReward: 75 },
    { id: 'focus_master', icon: '⏱️', name: 'Odak Ustası', desc: 'Toplam 300 dk odaklanma', xpReward: 100 },
    { id: 'chain_3', icon: '🔗', name: '3 Günlük Seri', desc: '3 gün ard arda çalışma', xpReward: 50 },
    { id: 'chain_lord', icon: '⛓️', name: 'Zincir Efendisi', desc: '7 gün ard arda çalışma', xpReward: 100 },
    { id: 'rising', icon: '📈', name: 'Yükseliş', desc: 'Net ortalaması 80\'i geç', xpReward: 75 },
    { id: 'perfectionist', icon: '💯', name: 'Mükemmeliyetçi', desc: 'Bir denemede 90+ net', xpReward: 150 },
    { id: 'tarih_kurdu', icon: '📜', name: 'Tarih Kurdu', desc: 'Tarih netini 20+ yap', xpReward: 75 },
    { id: 'vatandaslik_prof', icon: '⚖️', name: 'Vatandaşlık Profesörü', desc: 'Vatandaşlık netini 20+ yap', xpReward: 75 },
    { id: 'turkce_usta', icon: '📝', name: 'Türkçe Ustası', desc: 'Türkçe netini 30+ yap', xpReward: 75 },
    { id: 'mat_deha', icon: '🧮', name: 'Matematik Dehası', desc: 'Matematik netini 25+ yap', xpReward: 75 },
    { id: 'legend', icon: '🏆', name: 'Efsane', desc: 'Tüm rozetleri topla', xpReward: 250 }
];

var DEFAULT_TASKS = ['Günde 50 soru çöz', '1 Türkçe paragraf denemesi', '1 Matematik denemesi', 'Yanlış defter kontrolü'];

// Expanded Motivation Quotes (Feature 2)
var MOTIVATION_QUOTES = [
    'Başarı, her gün tekrarlanan küçük çabaların toplamıdır.',
    'Ertelemeyi bırak. Gelecekteki sen, bugünkü sana teşekkür edecek.',
    'Zorluklar, sıradan insanları sıra dışı bir kadere hazırlar.',
    'Bugün çalış, yarın o sahilde rahatça yürü.',
    'Sınav sadece bilgiyi değil, iradeyi de ölçer. Pes etme!',
    'Her çözdüğün soru seni hedefe bir adım daha yaklaştırıyor.',
    'Disiplin motivasyondan daha güçlüdür. Devam et!',
    'Aynı şehirde uyanacağınız sabahları düşün ve devam et.',
    'Küçük adımlar büyük mesafeler kat eder. Bugün de bir adım at!',
    'Bu yolculukta yalnız değilsin; Civan her zaman yanında!',
    'Yorulduğunda dur ama asla vazgeçme.',
    'Her yanlış soru, doğruya giden bir basamaktır.',
    'Gelecekte "iyi ki pes etmemişim" diyeceğin gün çok yakın.',
    'En karanlık gece bile bir gün aydınlığa kavuşur.',
    'Başarı tesadüf değil, kararlılığın sonucudur.',
    'Bugünkü çaban, yarının zaferinin temelidir.',
    'Sınavda seni yenecek tek kişi dünkü sensin.',
    'O memurluk kartını boynuna taktığın gün her şeye değecek.',
    'Hayallerinin peşinden koşmaya devam et, yaklaşıyorsun!',
    'Güçlü kadınlar pes etmez, Kraliçe! 👑'
];

// Chatbot Response Pool (Feature 1)
var CHATBOT_RESPONSES = [
    'Kraliçem, sen bu işi başaracaksın! Her gün biraz daha iyiye gidiyorsun. 💪',
    'Unutma, her yanlış soru yeni bir öğrenme fırsatıdır. Korkma, devam et! 🔥',
    'Denemelerdeki yanlışlarını analiz et, aynı hataları tekrarlama. Bu strateji çok önemli! 📊',
    'Çağdaş Türk Tarihi ve Atatürk İlkeleri\'ne odaklan, en çok soru oradan geliyor! 📜',
    'Paragraf sorularında anahtar cümleyi bulmayı pratik et. Hız kazanacaksın! ✨',
    'Matematik\'te temel formülleri her gün tekrar et. Ezber değil, anlayarak öğren! 🧮',
    'Vatandaşlık\'ta Anayasa değişikliklerini kronolojik olarak çalış. Çok soru geliyor! ⚖️',
    'Şimdi mola ver, 5 dakika nefes al, sonra devam ederiz. Dinlenmek de çalışmanın parçası! 🌸',
    'Her gün 50 soru çözersen ayda 1500 soru yapar. Düşünsene, ne kadar güçlü olacaksın! 💎',
    'Coğrafya\'da harita üzerinden çalış, görseller kalıcılığı artırır! 🗺️',
    'Sana özel çalışma planı hazırlayabilirim. Hangi branşta zorlanıyorsan ona yoğunlaşalım! 📋',
    'Pomodoro tekniği ile çalışmayı dene: 50 dk çalış, 10 dk dinlen. Verimlilik artar! ⏱️',
    'Geçen haftaya göre çok ilerleme kaydetmişsin! Gururlanıyorum seninle! 🌟',
    'Bu yolculukta yalnız değilsin. Civan her zaman burada, yanında! ❤️',
    'O memurluk kartını boynuna taktığın gün, bu zorlukları gülerek hatırlayacaksın! 🎓',
    'Kendine inan! Sen bu sınavı kazanacak güçtesin, bunu biliyorum! 👑',
    'Yanlış defteri tutmayı unutma! En etkili çalışma yöntemi budur. 📒',
    'Sabah erken kalk, zihin en taze o saatlerde çalışır. Erken kalkan yol alır! 🌅',
    'Net artışı bir anda olmaz ama emin ol, çaban boşa gitmiyor. Sabırlı ol! 🌱',
    'Bugün de harika bir gün! Soru çözmeye hazır mısın Kraliçem? 💪🔥'
];

var LAST_AI_WARNING_TOKEN = '';

var appData = {
    netHistory: [60, 65, 72, 70, 75], currentNet: 75,
    radarLabels: ['Türkçe', 'Matematik', 'Tarih', 'Coğrafya', 'Vatandaşlık'],
    radarData: [22, 12, 18, 14, 7], habitDays: [],
    kanban: { todo: [], done: [] },
    totalFocusMinutes: 0, examResults: [],
    dailyTasks: null, dailyTasksDate: null,
    streak: 0, lastStreakDate: null,
    xp: 0, level: 1, badges: [],
    totalQuestionsAdded: 0, totalQuestionsSolved: 0,
    coachGoal: 'Bugün Türkçe\'de 2 dilbilgisi denemesi tamamlanacak.',
    chatHistory: []
};

appData.coachTasks = [];
appData.mood = 'steady';
appData.taskMissedCount = 0;
appData.recurringTemplates = { daily: [], weekly: [] };
appData.ui = { activeTab: 'dashboard', examSimulation: false, theme: { preset: 'default', accent: '#e50914' } };
appData.focus = {
    mode: 'exam',
    totalSeconds: 130 * 60,
    remainingSeconds: 130 * 60,
    sessionSeconds: 0,
    isRunning: false,
    lastTickAt: null,
    runStartedAt: null,
    runStartRemaining: 0,
    runSceneId: '',
    activeSceneId: '',
    ambiences: {},
    sessions: []
};

var DEFAULT_APP_STATE = JSON.parse(JSON.stringify(appData));
var appState = JSON.parse(JSON.stringify(DEFAULT_APP_STATE));
appData = appState;

function createDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_APP_STATE));
}

function isPlainObject(value) {
    return !!value && Object.prototype.toString.call(value) === '[object Object]';
}

function normalizeKanbanCard(card, listType) {
    var input = isPlainObject(card) ? card : {};
    var normalized = {
        id: typeof input.id === 'number' ? input.id : Date.now() + Math.floor(Math.random() * 1000),
        text: typeof input.text === 'string' ? input.text : '',
        difficulty: typeof input.difficulty === 'string' ? input.difficulty : 'Orta',
        branch: typeof input.branch === 'string' ? input.branch : 'Diger',
        image: typeof input.image === 'string' ? input.image : null,
        video: typeof input.video === 'string' ? input.video : '',
        source: typeof input.source === 'string' ? input.source : '',
        solvedOnce: !!input.solvedOnce
    };
    if (listType === 'done') normalized.solvedOnce = true;
    return normalized;
}

function normalizeCoachTask(task) {
    var input = isPlainObject(task) ? task : {};
    var priority = input.priority === 'high' || input.priority === 'low' ? input.priority : 'medium';
    var dueDate = typeof input.dueDate === 'string' ? input.dueDate : '';
    var dueDateValid = /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? dueDate : '';
    return {
        id: typeof input.id === 'number' ? input.id : Date.now() + Math.floor(Math.random() * 1000),
        baslik: typeof input.baslik === 'string' ? input.baslik : '',
        tamamlandi: !!input.tamamlandi,
        atanmaTarihi: input.atanmaTarihi || new Date().toISOString(),
        tamamlanmaTarihi: input.tamamlanmaTarihi || null,
        priority: priority,
        dueDate: dueDateValid
    };
}

function normalizeWeeklyTemplate(template) {
    if (typeof template === 'string') {
        return { text: template, day: 1 };
    }
    if (!isPlainObject(template) || typeof template.text !== 'string') return null;
    var day = Number(template.day);
    if (!Number.isInteger(day) || day < 0 || day > 6) day = 1;
    return { text: template.text, day: day };
}

function mergeState(target, source) {
    if (!isPlainObject(source)) return target;
    Object.keys(source).forEach(function (key) {
        var sourceValue = source[key];
        if (Array.isArray(sourceValue)) {
            target[key] = sourceValue.slice();
            return;
        }
        if (isPlainObject(sourceValue)) {
            if (!isPlainObject(target[key])) target[key] = {};
            mergeState(target[key], sourceValue);
            return;
        }
        target[key] = sourceValue;
    });
    return target;
}

function normalizeState(state) {
    var normalized = mergeState(createDefaultState(), state || {});

    if (!normalized.kanban || !Array.isArray(normalized.kanban.todo) || !Array.isArray(normalized.kanban.done)) {
        normalized.kanban = { todo: [], done: [] };
    }
    normalized.kanban.todo = normalized.kanban.todo.map(function (card) { return normalizeKanbanCard(card, 'todo'); });
    normalized.kanban.done = normalized.kanban.done.map(function (card) { return normalizeKanbanCard(card, 'done'); });
    if (!Array.isArray(normalized.examResults)) normalized.examResults = [];
    if (!Array.isArray(normalized.habitDays)) normalized.habitDays = [];
    if (!Array.isArray(normalized.netHistory)) normalized.netHistory = [60, 65, 72, 70, 75];
    if (!Array.isArray(normalized.badges)) normalized.badges = [];
    if (!Array.isArray(normalized.chatHistory)) normalized.chatHistory = [];
    if (!Array.isArray(normalized.coachTasks)) normalized.coachTasks = [];
    normalized.coachTasks = normalized.coachTasks.map(normalizeCoachTask).filter(function (task) { return !!task.baslik; });
    if (!normalized.recurringTemplates || !Array.isArray(normalized.recurringTemplates.daily) || !Array.isArray(normalized.recurringTemplates.weekly)) {
        normalized.recurringTemplates = { daily: [], weekly: [] };
    }
    normalized.recurringTemplates.daily = normalized.recurringTemplates.daily
        .filter(function (item) { return typeof item === 'string' && !!item.trim(); })
        .map(function (item) { return item.trim(); });
    normalized.recurringTemplates.weekly = normalized.recurringTemplates.weekly
        .map(normalizeWeeklyTemplate)
        .filter(function (item) { return item && item.text; });
    if (typeof normalized.taskMissedCount !== 'number') normalized.taskMissedCount = 0;
    if (!normalized.ui) normalized.ui = { activeTab: 'dashboard' };
    if (!normalized.ui.activeTab) normalized.ui.activeTab = 'dashboard';
    if (!normalized.ui.theme) normalized.ui.theme = { preset: 'default', accent: '#e50914' };
    if (!normalized.ui.theme.preset) normalized.ui.theme.preset = 'default';
    if (!normalized.ui.theme.accent) normalized.ui.theme.accent = '#e50914';
    if (typeof normalized.ui.examSimulation !== 'boolean') normalized.ui.examSimulation = false;
    if (!normalized.focus) normalized.focus = createDefaultState().focus;
    if (!normalized.focus.mode) normalized.focus.mode = 'exam';
    if (typeof normalized.focus.totalSeconds !== 'number' || normalized.focus.totalSeconds <= 0) {
        normalized.focus.totalSeconds = normalized.focus.mode === 'pomodoro' ? 50 * 60 : 130 * 60;
    }
    if (typeof normalized.focus.remainingSeconds !== 'number' || normalized.focus.remainingSeconds < 0) {
        normalized.focus.remainingSeconds = normalized.focus.totalSeconds;
    }
    if (typeof normalized.focus.sessionSeconds !== 'number' || normalized.focus.sessionSeconds < 0) {
        normalized.focus.sessionSeconds = 0;
    }
    if (typeof normalized.focus.runStartedAt !== 'string') normalized.focus.runStartedAt = null;
    if (typeof normalized.focus.runStartRemaining !== 'number' || normalized.focus.runStartRemaining < 0) normalized.focus.runStartRemaining = 0;
    if (typeof normalized.focus.runSceneId !== 'string') normalized.focus.runSceneId = '';
    if (!isPlainObject(normalized.focus.ambiences)) normalized.focus.ambiences = {};
    if (!Array.isArray(normalized.focus.sessions)) normalized.focus.sessions = [];
    normalized.focus.sessions = normalized.focus.sessions
        .filter(function (session) { return isPlainObject(session) && typeof session.startedAt === 'string' && Number(session.durationSec) > 0; })
        .slice(-400);
    return normalized;
}

function syncFocusStateSnapshot() {
    if (!appState.focus) return;
    if (typeof focusMode !== 'undefined') appState.focus.mode = focusMode;
    if (typeof focusTotalSec === 'number') appState.focus.totalSeconds = focusTotalSec;
    if (typeof focusTimeRemaining === 'number') appState.focus.remainingSeconds = focusTimeRemaining;
    if (typeof sessionStartSec === 'number') appState.focus.sessionSeconds = sessionStartSec;
    if (typeof focusRunStartedAt !== 'undefined') appState.focus.runStartedAt = focusRunStartedAt;
    if (typeof focusRunStartRemaining === 'number') appState.focus.runStartRemaining = focusRunStartRemaining;
    if (typeof focusRunSceneId === 'string') appState.focus.runSceneId = focusRunSceneId;
    if (typeof isFocusRunning === 'boolean') {
        appState.focus.isRunning = isFocusRunning;
        appState.focus.lastTickAt = isFocusRunning ? new Date().toISOString() : null;
    }
}

// ======================== Init ========================
document.addEventListener('DOMContentLoaded', function () {
    var inits = ['loadData','initWelcomeScreen','initTabs','initDashboard','initRoadmap','initKanban',
        'initFocusStation','initEmergency','initExamTracker','initDailyTasks','initMoodCheckin',
        'initThemeEditor','initStatePortability','initPWAInstall','initExamSimulation',
        'initBadges','updateLevelDisplay','initChatbot','initOSYMSimulator',
        'initCoachPanel','initAmbianceSelector','initNarinGorevler','initMicroInteractions'];
    inits.forEach(function(fn) {
        try { window[fn](); } catch(e) { console.error(fn + ' error:', e); }
    });
});

// ======================== Storage ========================
function loadData() {
    try {
        var saved = localStorage.getItem(STORAGE_KEY);
        var legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        var parsed = saved ? JSON.parse(saved) : null;
        var legacyParsed = legacy ? JSON.parse(legacy) : null;
        var nextState = createDefaultState();

        if (legacyParsed) mergeState(nextState, legacyParsed);
        if (parsed) mergeState(nextState, parsed);

        if (!nextState.coachTasks || nextState.coachTasks.length === 0) {
            try {
                var legacyTasks = JSON.parse(localStorage.getItem(LEGACY_TASKS_KEY) || '[]');
                if (Array.isArray(legacyTasks)) nextState.coachTasks = legacyTasks;
            } catch (legacyTaskError) {
                console.warn('Legacy task migration skipped', legacyTaskError);
            }
        }

        appState = normalizeState(nextState);
        appData = appState;
    } catch (e) {
        console.error('LocalStorage read error:', e);
        appState = createDefaultState();
        appData = appState;
    }

    var focusEl = document.getElementById('total-focus-time');
    var netInputEl = document.getElementById('current-net-input');
    if (focusEl) focusEl.innerText = appState.totalFocusMinutes;
    if (netInputEl) netInputEl.value = appState.currentNet;
    var goalEl = document.getElementById('coach-daily-goal');
    if (goalEl && appState.coachGoal) goalEl.innerText = appState.coachGoal;
}

var saveDataTimer = null;

function persistStateNow() {
    try {
        if (typeof narinGorevData !== 'undefined') appState.coachTasks = narinGorevData;
        syncFocusStateSnapshot();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
        console.error('Save error:', e);
    }
}

function saveData(force) {
    if (force) {
        if (saveDataTimer) {
            clearTimeout(saveDataTimer);
            saveDataTimer = null;
        }
        persistStateNow();
        return;
    }
    if (saveDataTimer) clearTimeout(saveDataTimer);
    saveDataTimer = setTimeout(function () {
        saveDataTimer = null;
        persistStateNow();
    }, SAVE_DEBOUNCE_MS);
}

window.addEventListener('beforeunload', function () { saveData(true); });
document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveData(true);
});

// ======================== Tabs ========================
function applyActiveTab(targetId, options) {
    var opts = options || {};
    var navItems = document.querySelectorAll('.nav-item');
    var tabPanes = document.querySelectorAll('.tab-pane');

    navItems.forEach(function (item) {
        item.classList.toggle('active', item.getAttribute('data-target') === targetId);
    });

    tabPanes.forEach(function (pane) {
        var isTarget = pane.id === targetId;
        pane.style.display = isTarget ? (targetId === 'focus' ? 'grid' : 'block') : 'none';
        pane.classList.toggle('active', isTarget);
        if (isTarget) {
            pane.classList.remove('fade-in');
            void pane.offsetWidth;
            pane.classList.add('fade-in');
        }
    });

    appState.ui.activeTab = targetId;
    syncImmersiveStage();

    if (targetId === 'dashboard') renderCharts();
    if (!opts.skipQuote) rotateQuote();
    if (!opts.skipSave) saveData();
}

function initTabs() {
    var navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(function (item) {
        item.addEventListener('click', function () {
            applyActiveTab(item.getAttribute('data-target'));
        });
    });
    applyActiveTab(appState.ui.activeTab || 'dashboard', { skipQuote: true, skipSave: true });
}

// ======================== Motivation Quotes (Feature 2) ========================
function rotateQuote() {
    var el = document.getElementById('daily-quote');
    if (el) el.innerText = MOTIVATION_QUOTES[Math.floor(Math.random() * MOTIVATION_QUOTES.length)];
}

function getMoodProfile(mood) {
    var profiles = {
        tired: { label: 'Yorgun', className: 'mood-tired', coachHint: 'Bugün kısa bloklarla ilerle: 25 dakika çalışma, 5 dakika nefes.' },
        steady: { label: 'Dengede', className: 'mood-steady', coachHint: 'Standart plan uygun: görevleri sakin bir tempoyla sırayla tamamla.' },
        motivated: { label: 'Motiveli', className: 'mood-motivated', coachHint: 'Enerjin yüksek: bugün bir ek soru bloğu veya kısa deneme ekleyebilirsin.' },
        locked: { label: 'Derin Odak', className: 'mood-locked', coachHint: 'Tek hedef seç, bildirimleri kapat ve çalışma bloklarını bölmeden tamamla.' }
    };
    return profiles[mood] || profiles.steady;
}

function applyMoodExperience() {
    var profile = getMoodProfile(appState.mood);
    var purposeEl = document.getElementById('mood-purpose-text');
    ['mood-tired', 'mood-steady', 'mood-motivated', 'mood-locked'].forEach(function (className) {
        document.body.classList.remove(className);
    });
    document.body.classList.add(profile.className);
    if (purposeEl) purposeEl.innerText = profile.coachHint;
}

function initMoodCheckin() {
    var buttons = document.querySelectorAll('.mood-btn');
    var label = document.getElementById('mood-state-text');
    var moodLabels = {
        tired: 'Yorgun',
        steady: 'Dengede',
        motivated: 'Motiveli',
        locked: 'Derin Odak'
    };

    function renderMood() {
        var profile = getMoodProfile(appState.mood);
        buttons.forEach(function (button) {
            button.classList.toggle('active', button.getAttribute('data-mood') === appState.mood);
        });
        if (label) label.innerText = profile.label;
        applyMoodExperience();
    }

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            appState.mood = button.getAttribute('data-mood');
            renderMood();
            saveData();
        });
    });

    renderMood();
}

function hexToRgba(hex, alpha) {
    var clean = (hex || '').replace('#', '');
    if (clean.length !== 6) return 'rgba(229,9,20,' + alpha + ')';
    var r = parseInt(clean.substring(0, 2), 16);
    var g = parseInt(clean.substring(2, 4), 16);
    var b = parseInt(clean.substring(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

function applyUserTheme() {
    var root = document.documentElement;
    var theme = appState.ui.theme || { preset: 'default', accent: '#e50914' };
    var presets = {
        default: { accent: '#e50914', background: 'radial-gradient(circle at top, rgba(229, 9, 20, 0.12), transparent 35%), linear-gradient(180deg, #111111 0%, #080808 100%)' },
        ocean: { accent: '#38bdf8', background: 'radial-gradient(circle at top, rgba(56, 189, 248, 0.15), transparent 35%), linear-gradient(180deg, #07121a 0%, #05080c 100%)' },
        sunset: { accent: '#f97316', background: 'radial-gradient(circle at top, rgba(249, 115, 22, 0.18), transparent 35%), linear-gradient(180deg, #1a0c08 0%, #0d0705 100%)' },
        emerald: { accent: '#22c55e', background: 'radial-gradient(circle at top, rgba(34, 197, 94, 0.16), transparent 35%), linear-gradient(180deg, #08170f 0%, #050b08 100%)' },
        mono: { accent: '#d4d4d8', background: 'radial-gradient(circle at top, rgba(212, 212, 216, 0.12), transparent 35%), linear-gradient(180deg, #151515 0%, #090909 100%)' }
    };
    var selected = presets[theme.preset] || presets.default;
    var accent = theme.accent || selected.accent;
    var hover = selected.accent;

    root.style.setProperty('--primary-red', accent);
    root.style.setProperty('--primary-red-hover', hover);
    root.style.setProperty('--primary-red-glow', hexToRgba(accent, 0.42));
    document.body.style.background = selected.background;
}

function initThemeEditor() {
    var presetSelect = document.getElementById('theme-preset-select');
    var accentPicker = document.getElementById('theme-accent-picker');
    if (!presetSelect || !accentPicker) return;

    presetSelect.value = appState.ui.theme.preset || 'default';
    accentPicker.value = appState.ui.theme.accent || '#e50914';
    applyUserTheme();

    presetSelect.addEventListener('change', function () {
        appState.ui.theme.preset = this.value;
        applyUserTheme();
        saveData();
    });

    accentPicker.addEventListener('input', function () {
        appState.ui.theme.accent = this.value;
        applyUserTheme();
        saveData();
    });
}

function initStatePortability() {
    var exportBtn = document.getElementById('export-state-btn');
    var importBtn = document.getElementById('import-state-btn');
    var importInput = document.getElementById('import-state-input');

    if (exportBtn) {
        exportBtn.addEventListener('click', function () {
            var payload = JSON.stringify(appState, null, 2);
            var blob = new Blob([payload], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'p3coach-state-' + new Date().toISOString().split('T')[0] + '.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    if (importBtn && importInput) {
        importBtn.addEventListener('click', function () { importInput.click(); });
        importInput.addEventListener('change', function (event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function (readEvent) {
                try {
                    var parsed = JSON.parse(readEvent.target.result);
                    appState = normalizeState(parsed);
                    appData = appState;
                    saveData(true);
                    location.reload();
                } catch (error) {
                    alert('İçe aktarılan dosya geçerli değil.');
                    console.error('Import error', error);
                }
            };
            reader.readAsText(file, 'utf-8');
            importInput.value = '';
        });
    }
}

var deferredInstallPrompt = null;
function initPWAInstall() {
    var installBtn = document.getElementById('pwa-install-btn');
    deferredInstallPrompt = null;

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(function (registrations) {
            registrations.forEach(function (registration) { registration.unregister(); });
        }).catch(function () {});
        if (window.caches && window.caches.keys) {
            window.caches.keys().then(function (keys) {
                keys.forEach(function (key) { window.caches.delete(key); });
            }).catch(function () {});
        }
    }

    if (installBtn) installBtn.style.display = 'none';
}

function setExamSimulationState(isActive) {
    var overlay = document.getElementById('exam-sim-overlay');
    var toggleBtn = document.getElementById('exam-sim-toggle-btn');
    appState.ui.examSimulation = isActive;
    document.body.classList.toggle('exam-sim-mode', isActive);
    if (overlay) overlay.classList.toggle('hidden', !isActive);
    if (toggleBtn) toggleBtn.innerHTML = isActive
        ? '<i class="fa-solid fa-minimize"></i> Sınav Simülasyonunu Kapat'
        : '<i class="fa-solid fa-expand"></i> Sınav Simülasyonunu Aç';
    saveData();
}

async function enterExamSimulation() {
    try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        }
    } catch (error) {
        console.warn('Tam ekran açılamadı:', error);
    }
    setExamSimulationState(true);
}

async function exitExamSimulation() {
    if (document.fullscreenElement && document.exitFullscreen) {
        try { await document.exitFullscreen(); } catch (error) { console.warn(error); }
    }
    setExamSimulationState(false);
}

function initExamSimulation() {
    var toggleBtn = document.getElementById('exam-sim-toggle-btn');
    var exitBtn = document.getElementById('exam-sim-exit-btn');
    if (!toggleBtn || !exitBtn) return;

    toggleBtn.addEventListener('click', function () {
        if (appState.ui.examSimulation) exitExamSimulation();
        else enterExamSimulation();
    });
    exitBtn.addEventListener('click', function () { exitExamSimulation(); });

    document.addEventListener('fullscreenchange', function () {
        if (!document.fullscreenElement && appState.ui.examSimulation) {
            setExamSimulationState(false);
        }
    });

    if (appState.ui.examSimulation) setExamSimulationState(true);
}

// ======================== Dashboard ========================
var radarChartInstance = null, lineChartInstance = null;

function initDashboard() {
    var countdownMeta = getExamCountdownMeta();
    var el = document.getElementById('days-counter');
    if (el) el.innerText = countdownMeta.diffDays;
    rotateQuote();
    renderCharts();
    renderHabits();
    var habitBtn = document.getElementById('habit-btn');
    var todayStr = new Date().toISOString().split('T')[0];
    if (habitBtn) {
        if (appData.habitDays.includes(todayStr)) {
            habitBtn.disabled = true; habitBtn.innerText = 'Bugünün Hedefi Tamamlandı!';
            habitBtn.classList.add('secondary-btn'); habitBtn.classList.remove('primary-btn');
        }
        habitBtn.addEventListener('click', function () {
            if (!appData.habitDays.includes(todayStr)) {
                appData.habitDays.push(todayStr); saveData();
                habitBtn.disabled = true; habitBtn.innerText = 'Bugünün Hedefi Tamamlandı!';
                habitBtn.classList.add('secondary-btn'); habitBtn.classList.remove('primary-btn');
                renderHabits(); addXP(15); checkBadges();
            }
        });
    }
    renderExamStats();
}

function renderCharts() {
    var radarCanvas = document.getElementById('radarChart');
    if (radarCanvas) {
        var ctx = radarCanvas.getContext('2d');
        if (ctx) {
            if (radarChartInstance) radarChartInstance.destroy();
            var rd = appData.examResults.length > 0 ? calculateAvgBranches() : appData.radarData;
            radarChartInstance = new Chart(ctx, {
                type: 'radar', data: { labels: appData.radarLabels, datasets: [{ label: 'Net', data: rd, backgroundColor: 'rgba(229,9,20,0.2)', borderColor: '#e50914', pointBackgroundColor: '#e50914', borderWidth: 2 }] },
                options: { responsive: true, maintainAspectRatio: false, scales: { r: { angleLines: { color: 'rgba(255,255,255,0.1)' }, grid: { color: 'rgba(255,255,255,0.1)' }, pointLabels: { color: '#a3a3a3', font: { family: 'Inter', size: 12 } }, ticks: { display: false, max: 40, min: 0 } } }, plugins: { legend: { display: false } } }
            });
        }
    }
    var lineCanvas = document.getElementById('lineChart');
    if (lineCanvas) {
        var ctx2 = lineCanvas.getContext('2d');
        if (ctx2) {
            if (lineChartInstance) lineChartInstance.destroy();
            var nd = appData.examResults.length > 0 ? appData.examResults.map(function(e){return e.total;}) : appData.netHistory;
            var labels = nd.map(function(_,i){return 'D '+(i+1);});
            lineChartInstance = new Chart(ctx2, {
                type: 'line', data: { labels: labels, datasets: [{ label: 'Toplam Net', data: nd, borderColor: '#e50914', backgroundColor: 'rgba(229,9,20,0.1)', tension: 0.4, fill: true, borderWidth: 2, pointBackgroundColor: '#fff' }] },
                options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { color: '#a3a3a3' } }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#a3a3a3' }, min: 0, max: 120 } }, plugins: { legend: { display: false } } }
            });
        }
    }
}

function getExamCountdownMeta() {
    var targetDate = new Date(APP_EXAM_DATE_ISO + 'T00:00:00');
    var now = new Date();
    return {
        targetDate: targetDate,
        targetDateIso: APP_EXAM_DATE_ISO,
        todayIso: now.toISOString().split('T')[0],
        diffDays: Math.max(0, Math.ceil((targetDate - now) / 86400000))
    };
}

function renderHabits() {
    var grid = document.getElementById('habit-grid');
    if (!grid) return; grid.innerHTML = '';
    var cnt = Math.min(appData.habitDays.length, 30);
    for (var i = 0; i < 30; i++) { var b = document.createElement('div'); b.className = 'habit-box' + (i < cnt ? ' done' : ''); grid.appendChild(b); }
}

// ======================== Emergency ========================
function initEmergency() {
    var overlay = document.getElementById('breathe-overlay'), btn = document.getElementById('emergency-btn');
    if (btn && overlay) {
        btn.addEventListener('click', function () { overlay.style.display = 'flex'; overlay.classList.remove('hidden'); setTimeout(function () { overlay.style.display = 'none'; overlay.classList.add('hidden'); }, 7000); });
        overlay.addEventListener('click', function () { overlay.style.display = 'none'; overlay.classList.add('hidden'); });
    }
}

// ======================== Roadmap ========================
function initRoadmap() {
    var saveBtn = document.getElementById('save-net-btn'), input = document.getElementById('current-net-input');
    if (saveBtn && input) {
        saveBtn.addEventListener('click', function () {
            var val = parseFloat(input.value);
            if (!isNaN(val)) { appData.currentNet = val; appData.netHistory.push(val); if (appData.netHistory.length > 10) appData.netHistory.shift(); saveData(); updateRoadmapUI(); }
        });
    }
    document.querySelectorAll('.flip-card').forEach(function (card) {
        card.addEventListener('click', function () { var p = this.closest('.timeline-stop'); if (p && p.classList.contains('unlocked')) this.classList.toggle('unlocked-flip'); });
    });
    updateRoadmapUI();
}

function updateRoadmapUI() {
    var net = appData.currentNet;
    document.querySelectorAll('.timeline-stop').forEach(function (stop) {
        var req = parseFloat(stop.getAttribute('data-required-net'));
        if (net >= req) stop.classList.add('unlocked'); else { stop.classList.remove('unlocked'); var fc = stop.querySelector('.flip-card'); if (fc) fc.classList.remove('unlocked-flip'); }
    });
    var indicator = document.getElementById('position-indicator');
    if (indicator) { var pct = Math.max(0, Math.min(100, ((net - 30) / (100 - 30)) * 100)); indicator.style.top = pct + '%'; }
}

// ======================== Kanban ========================
var kanbanImageData = null; // temp storage for image base64

function initKanban() {
    renderKanban();
    var addBtn = document.getElementById('add-kanban-btn'), modal = document.getElementById('kanban-modal');
    var cancelBtn = document.getElementById('cancel-kanban-btn'), saveBtn = document.getElementById('save-kanban-btn');
    var textArea = document.getElementById('kanban-text');
    var imageInput = document.getElementById('kanban-image-input');
    var uploadArea = document.getElementById('image-upload-area');
    var imagePreview = document.getElementById('image-preview');
    var imagePreviewImg = document.getElementById('image-preview-img');
    var removeImageBtn = document.getElementById('remove-image-btn');
    var videoInput = document.getElementById('kanban-video');
    var sourceInput = document.getElementById('kanban-source');

    // Image upload click handler
    if (uploadArea && imageInput) {
        uploadArea.addEventListener('click', function () { imageInput.click(); });
    }
    if (imageInput) {
        imageInput.addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                var reader = new FileReader();
                reader.onload = function (ev) {
                    kanbanImageData = ev.target.result;
                    if (imagePreviewImg) imagePreviewImg.src = kanbanImageData;
                    if (imagePreview) { imagePreview.style.display = 'block'; imagePreview.classList.remove('hidden'); }
                    if (uploadArea) uploadArea.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
    }
    if (removeImageBtn) {
        removeImageBtn.addEventListener('click', function () {
            kanbanImageData = null;
            if (imageInput) imageInput.value = '';
            if (imagePreviewImg) imagePreviewImg.src = '';
            if (imagePreview) { imagePreview.style.display = 'none'; imagePreview.classList.add('hidden'); }
            if (uploadArea) uploadArea.style.display = 'flex';
        });
    }

    function resetModal() {
        if (textArea) textArea.value = '';
        if (videoInput) videoInput.value = '';
        if (sourceInput) sourceInput.value = '';
        kanbanImageData = null;
        if (imageInput) imageInput.value = '';
        if (imagePreviewImg) imagePreviewImg.src = '';
        if (imagePreview) { imagePreview.style.display = 'none'; imagePreview.classList.add('hidden'); }
        if (uploadArea) uploadArea.style.display = 'flex';
    }

    if (addBtn) addBtn.addEventListener('click', function () {
        resetModal();
        if (modal) { modal.style.display = 'flex'; modal.classList.remove('hidden'); }
        if (textArea) textArea.focus();
    });
    if (cancelBtn) cancelBtn.addEventListener('click', function () {
        if (modal) { modal.style.display = 'none'; modal.classList.add('hidden'); }
    });
    if (saveBtn) saveBtn.addEventListener('click', function () {
        var text = textArea ? textArea.value.trim() : '';
        var diffInput = document.querySelector('input[name="difficulty"]:checked');
        var branchSelect = document.getElementById('kanban-branch');
        if (text && diffInput) {
            var cardData = {
                id: Date.now(),
                text: text,
                difficulty: diffInput.value,
                branch: branchSelect ? branchSelect.value : 'Diğer',
                image: kanbanImageData || null,
                video: '',
                source: sourceInput ? sourceInput.value.trim() : '',
                solvedOnce: false
            };
            appData.kanban.todo.push(cardData);
            appData.totalQuestionsAdded++;
            saveData(); renderKanban(); dropCoin(diffInput.value); addXP(10); checkBadges();
            if (modal) { modal.style.display = 'none'; modal.classList.add('hidden'); }
        }
    });
}

function renderKanban() {
    var todoList = document.getElementById('list-todo'), doneList = document.getElementById('list-done');
    if (!todoList || !doneList) return;
    todoList.innerHTML = ''; doneList.innerHTML = '';
    var todoBadge = document.querySelector('#col-todo .count-badge'), doneBadge = document.querySelector('#col-done .count-badge');
    if (todoBadge) todoBadge.innerText = appData.kanban.todo.length;
    if (doneBadge) doneBadge.innerText = appData.kanban.done.length;
    appData.kanban.todo.forEach(function (c) { todoList.appendChild(createCardHTML(c, 'todo')); });
    appData.kanban.done.forEach(function (c) { doneList.appendChild(createCardHTML(c, 'done')); });
    updatePiggyBank();
    initKanbanDragAndDrop();
}

function createCardHTML(card, listType) {
    var el = document.createElement('div');
    el.className = 'kanban-card diff-' + card.difficulty;
    el.draggable = true;
    el.setAttribute('data-card-id', card.id);
    el.setAttribute('data-list-type', listType);

    // Branch badge
    if (card.branch) {
        var b = document.createElement('div');
        b.className = 'kanban-card-branch';
        b.innerText = card.branch;
        el.appendChild(b);
    }

    // Image thumbnail
    if (card.image) {
        var imgWrap = document.createElement('div');
        imgWrap.className = 'kanban-card-image';
        var img = document.createElement('img');
        img.src = card.image;
        img.alt = 'Soru görseli';
        img.addEventListener('click', function () {
            // Open image in fullscreen overlay
            var overlay = document.createElement('div');
            overlay.className = 'kanban-image-overlay';
            overlay.innerHTML = '<img src="' + card.image + '" alt="Soru görseli"><button class="kanban-image-overlay-close"><i class="fa-solid fa-xmark"></i></button>';
            overlay.addEventListener('click', function (e) {
                if (e.target === overlay || e.target.closest('.kanban-image-overlay-close')) {
                    document.body.removeChild(overlay);
                }
            });
            document.body.appendChild(overlay);
        });
        imgWrap.appendChild(img);
        el.appendChild(imgWrap);
    }

    // Card text
    var t = document.createElement('div');
    t.className = 'card-text';
    t.innerText = card.text;
    el.appendChild(t);

    // Meta row: video + source
    if (card.video || card.source) {
        var meta = document.createElement('div');
        meta.className = 'kanban-card-meta';
        if (card.video) {
            var vl = document.createElement('a');
            vl.href = card.video;
            vl.target = '_blank';
            vl.className = 'kanban-meta-tag video-tag';
            vl.innerHTML = '<i class="fa-brands fa-youtube"></i> Video';
            meta.appendChild(vl);
        }
        if (card.source) {
            var sl = document.createElement('span');
            sl.className = 'kanban-meta-tag source-tag';
            sl.innerHTML = '<i class="fa-solid fa-book"></i> ' + card.source;
            meta.appendChild(sl);
        }
        el.appendChild(meta);
    }

    // Action buttons
    var a = document.createElement('div');
    a.className = 'card-actions';
    var orderControls = document.createElement('div');
    orderControls.className = 'card-order-controls';
    var upBtn = document.createElement('button');
    upBtn.className = 'action-btn';
    upBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    upBtn.title = 'Yukari al';
    upBtn.onclick = function () { reorderCard(card.id, listType, -1); };
    orderControls.appendChild(upBtn);
    var downBtn = document.createElement('button');
    downBtn.className = 'action-btn';
    downBtn.innerHTML = '<i class="fa-solid fa-arrow-down"></i>';
    downBtn.title = 'Asagi al';
    downBtn.onclick = function () { reorderCard(card.id, listType, 1); };
    orderControls.appendChild(downBtn);
    a.appendChild(orderControls);
    if (listType === 'todo') {
        var mb = document.createElement('button');
        mb.className = 'action-btn move-btn';
        mb.innerHTML = '<i class="fa-solid fa-check"></i> Anladım';
        mb.onclick = function () { moveCard(card.id, 'todo', 'done'); };
        a.appendChild(mb);
    } else {
        var bb = document.createElement('button');
        bb.className = 'action-btn';
        bb.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Geri';
        bb.onclick = function () { moveCard(card.id, 'done', 'todo'); };
        a.appendChild(bb);
        var db = document.createElement('button');
        db.className = 'action-btn delete-btn';
        db.innerHTML = '<i class="fa-solid fa-trash"></i> Sil';
        db.onclick = function () { deleteCard(card.id, 'done'); };
        a.appendChild(db);
    }
    el.appendChild(a);
    return el;
}

var kanbanDnDBound = false;
var kanbanDragPayload = null;
var kanbanTouchSelection = null;

function moveCardByIndex(id, from, to, dropIndex) {
    var source = appData.kanban[from];
    var target = appData.kanban[to];
    var sourceIndex = source.findIndex(function (item) { return item.id === id; });
    if (sourceIndex < 0) return;

    var moved = source.splice(sourceIndex, 1)[0];
    if (typeof dropIndex !== 'number' || dropIndex < 0 || dropIndex > target.length) {
        dropIndex = target.length;
    }
    target.splice(dropIndex, 0, moved);

    if (from === 'todo' && to === 'done' && !moved.solvedOnce) {
        moved.solvedOnce = true;
        appData.totalQuestionsSolved++;
        addXP(25);
    }
    saveData();
    renderKanban();
    checkBadges();
}

function initKanbanDragAndDrop() {
    if (kanbanDnDBound) return;
    var board = document.querySelector('.kanban-board');
    if (!board) return;
    kanbanDnDBound = true;

    function clearTouchSelection() {
        document.querySelectorAll('.kanban-card.touch-selected').forEach(function (cardEl) {
            cardEl.classList.remove('touch-selected');
        });
        kanbanTouchSelection = null;
    }

    board.addEventListener('dragstart', function (event) {
        var card = event.target.closest('.kanban-card');
        if (!card) return;
        kanbanDragPayload = {
            id: Number(card.getAttribute('data-card-id')),
            from: card.getAttribute('data-list-type')
        };
        card.classList.add('dragging');
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', String(kanbanDragPayload.id));
        }
    });

    board.addEventListener('dragend', function (event) {
        var card = event.target.closest('.kanban-card');
        if (card) card.classList.remove('dragging');
        document.querySelectorAll('.col-body').forEach(function (col) { col.classList.remove('drop-zone-active'); });
    });

    board.addEventListener('dragover', function (event) {
        var col = event.target.closest('.col-body');
        if (!col || !kanbanDragPayload) return;
        event.preventDefault();
        col.classList.add('drop-zone-active');
    });

    board.addEventListener('dragleave', function (event) {
        var col = event.target.closest('.col-body');
        if (!col) return;
        if (col.contains(event.relatedTarget)) return;
        col.classList.remove('drop-zone-active');
    });

    board.addEventListener('drop', function (event) {
        var col = event.target.closest('.col-body');
        if (!col || !kanbanDragPayload) return;
        event.preventDefault();
        col.classList.remove('drop-zone-active');

        var to = col.id === 'list-done' ? 'done' : 'todo';
        var cards = Array.prototype.slice.call(col.querySelectorAll('.kanban-card'));
        var targetCard = event.target.closest('.kanban-card');
        var dropIndex = cards.length;
        if (targetCard) {
            var targetIndex = cards.indexOf(targetCard);
            var rect = targetCard.getBoundingClientRect();
            dropIndex = event.clientY > rect.top + rect.height / 2 ? targetIndex + 1 : targetIndex;
        }

        if (kanbanDragPayload.from === to) {
            var list = appData.kanban[to];
            var currentIndex = list.findIndex(function (item) { return item.id === kanbanDragPayload.id; });
            if (currentIndex < 0) return;
            if (dropIndex > currentIndex) dropIndex--;
            if (dropIndex === currentIndex) return;
            var item = list.splice(currentIndex, 1)[0];
            list.splice(dropIndex, 0, item);
            saveData();
            renderKanban();
            return;
        }

        moveCardByIndex(kanbanDragPayload.id, kanbanDragPayload.from, to, dropIndex);
    });

    board.addEventListener('click', function (event) {
        var isTouchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (!isTouchDevice) return;
        if (event.target.closest('.card-actions') || event.target.closest('.action-btn') || event.target.closest('a')) return;

        var clickedCard = event.target.closest('.kanban-card');
        var clickedCol = event.target.closest('.col-body');
        if (!clickedCard && !clickedCol) return;

        if (!kanbanTouchSelection && clickedCard) {
            kanbanTouchSelection = {
                id: Number(clickedCard.getAttribute('data-card-id')),
                from: clickedCard.getAttribute('data-list-type')
            };
            clickedCard.classList.add('touch-selected');
            return;
        }

        if (!kanbanTouchSelection) return;

        if (clickedCard) {
            var targetListType = clickedCard.getAttribute('data-list-type');
            var cards = Array.prototype.slice.call(clickedCard.parentElement.querySelectorAll('.kanban-card'));
            var targetIndex = cards.indexOf(clickedCard);
            if (kanbanTouchSelection.from === targetListType) {
                var list = appData.kanban[targetListType];
                var currentIndex = list.findIndex(function (item) { return item.id === kanbanTouchSelection.id; });
                if (currentIndex >= 0 && targetIndex >= 0 && currentIndex !== targetIndex) {
                    var item = list.splice(currentIndex, 1)[0];
                    if (targetIndex > currentIndex) targetIndex--;
                    list.splice(targetIndex, 0, item);
                    saveData();
                    renderKanban();
                }
            } else {
                moveCardByIndex(kanbanTouchSelection.id, kanbanTouchSelection.from, targetListType, targetIndex);
            }
            clearTouchSelection();
            return;
        }

        if (clickedCol) {
            var to = clickedCol.id === 'list-done' ? 'done' : 'todo';
            moveCardByIndex(kanbanTouchSelection.id, kanbanTouchSelection.from, to, appData.kanban[to].length);
            clearTouchSelection();
        }
    });
}

function moveCard(id, from, to) {
    var idx = -1;
    for (var i = 0; i < appData.kanban[from].length; i++) { if (appData.kanban[from][i].id === id) { idx = i; break; } }
    if (idx > -1) {
        var c = appData.kanban[from].splice(idx, 1)[0]; appData.kanban[to].push(c);
        if (to === 'done' && !c.solvedOnce) { c.solvedOnce = true; appData.totalQuestionsSolved++; addXP(25); }
        saveData(); renderKanban(); checkBadges();
        if (appData.kanban.todo.length === 0 && appData.kanban.done.length > 0) launchConfetti();
    }
}

function reorderCard(id, listType, direction) {
    var list = appData.kanban[listType];
    var idx = list.findIndex(function (item) { return item.id === id; });
    var nextIdx = idx + direction;
    if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return;
    var current = list[idx];
    list[idx] = list[nextIdx];
    list[nextIdx] = current;
    saveData();
    renderKanban();
}

function deleteCard(id, listType) {
    var idx = -1;
    for (var i = 0; i < appData.kanban[listType].length; i++) { if (appData.kanban[listType][i].id === id) { idx = i; break; } }
    if (idx > -1) { appData.kanban[listType].splice(idx, 1); saveData(); renderKanban(); }
}

// ======================== Piggy Bank ========================
function updatePiggyBank() {
    var total = appData.kanban.todo.length + appData.kanban.done.length;
    var fillPct = Math.min((total / MAX_KUMBARA) * 100, 100);
    var fl = document.getElementById('piggy-fill-level'), pc = document.getElementById('piggy-count'), ft = document.getElementById('piggy-fill-text');
    if (fl) fl.style.width = fillPct + '%'; if (pc) pc.innerText = total; if (ft) ft.innerText = '%' + Math.round(fillPct) + ' dolu';
}

function dropCoin(difficulty) {
    var zone = document.getElementById('coin-drop-zone'), piggy = document.getElementById('piggy-bank');
    if (!zone || !piggy) return;
    var coin = document.createElement('div');
    var dc = difficulty === 'Kolay' ? 'easy' : difficulty === 'Zor' ? 'hard' : 'medium';
    var lb = difficulty === 'Kolay' ? 'K' : difficulty === 'Zor' ? 'Z' : 'O';
    coin.className = 'coin ' + dc; coin.innerText = lb; zone.appendChild(coin);
    setTimeout(function () { piggy.classList.add('piggy-happy'); }, 500);
    setTimeout(function () { if (coin.parentNode) coin.parentNode.removeChild(coin); piggy.classList.remove('piggy-happy'); }, 1200);
}

function launchConfetti() {
    var container = document.getElementById('confetti-container');
    if (!container) return;
    container.classList.remove('hidden'); container.innerHTML = '';
    var colors = ['#e50914','#22c55e','#eab308','#3b82f6','#a855f7','#f97316','#ec4899','#fbbf24'];
    for (var i = 0; i < 80; i++) {
        var p = document.createElement('div'); p.className = 'confetti-piece';
        p.style.left = Math.random()*100+'%'; p.style.backgroundColor = colors[Math.floor(Math.random()*colors.length)];
        p.style.animationDelay = Math.random()*2+'s'; p.style.animationDuration = (2+Math.random()*2)+'s';
        if (Math.random()>0.5) p.style.borderRadius='50%'; else { p.style.width=(6+Math.random()*10)+'px'; p.style.height=(6+Math.random()*10)+'px'; }
        container.appendChild(p);
    }
    setTimeout(function () { container.classList.add('hidden'); container.innerHTML = ''; }, 5000);
}

// ======================== Focus Station ========================
var focusInterval = null, focusTimeRemaining = 130*60, focusTotalSec = 130*60, isFocusRunning = false, sessionStartSec = 0, focusMode = 'exam', currentImmersiveMediaEl = null;
var focusRunStartedAt = null, focusRunStartRemaining = 0, focusRunSceneId = '';

function legacyInitFocusStation() {
    var timerText = document.getElementById('timer-text'), ringCircle = document.getElementById('timer-progress');
    var playBtn = document.getElementById('timer-start'), pauseBtn = document.getElementById('timer-pause'), resetBtn = document.getElementById('timer-reset');
    var modeBtns = document.querySelectorAll('.mode-btn'), statusText = document.getElementById('timer-status');
    var CIRC = 2 * Math.PI * 140;

    function updateUI() {
        var m = Math.floor(focusTimeRemaining/60), s = focusTimeRemaining%60;
        if (timerText) timerText.innerText = (m<10?'0':'')+m+':'+(s<10?'0':'')+s;
        if (ringCircle) { var off = CIRC - (focusTimeRemaining/focusTotalSec)*CIRC; ringCircle.style.strokeDashoffset = off; }
    }
    function start() {
        if (!isFocusRunning && focusTimeRemaining > 0) {
            isFocusRunning = true; if (statusText) statusText.innerText = 'Odaklanma aktif. Başarılar!';
            focusInterval = setInterval(function () {
                focusTimeRemaining--; sessionStartSec++;
                if (sessionStartSec >= 60) { appData.totalFocusMinutes++; saveData(); var fe=document.getElementById('total-focus-time'); if(fe)fe.innerText=appData.totalFocusMinutes; sessionStartSec=0; checkBadges(); }
                if (focusTimeRemaining <= 0) { stop(); if(statusText) statusText.innerText='Süre doldu!'; focusTimeRemaining=0; }
                updateUI();
            }, 1000);
        }
    }
    function stop() { isFocusRunning = false; clearInterval(focusInterval); if(statusText) statusText.innerText='Duraklatıldı.'; }
    function reset() { stop(); focusTimeRemaining=focusTotalSec; sessionStartSec=0; if(statusText) statusText.innerText='Sıfırlandı.'; updateUI(); }

    if (playBtn) playBtn.onclick = start; if (pauseBtn) pauseBtn.onclick = stop; if (resetBtn) resetBtn.onclick = reset;
    modeBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (isFocusRunning) stop();
            modeBtns.forEach(function (b) { b.classList.remove('active'); }); btn.classList.add('active');
            focusTotalSec = btn.getAttribute('data-mode') === 'exam' ? 130*60 : 50*60;
            focusTimeRemaining = focusTotalSec; updateUI();
        });
    });
    updateUI();
    document.querySelectorAll('.ambient-btn').forEach(function (btn) { btn.addEventListener('click', function () { btn.classList.toggle('active'); }); });
}

// ======================== Odaklanma Ambiyansı (Feature 4/5) ========================
// ======================== Odaklanma Ambiyansı (Noisli & LifeAt) ========================
function legacyInitAmbianceSelector() {
    var cards = document.querySelectorAll('.mixer-card');
    var bgContainer = document.getElementById('focus-media-bg');
    var grid = document.getElementById('ambiance-mixer-grid');
    var currentMediaEl = null;

    cards.forEach(function (card) {
        var audioId = card.getAttribute('data-audio-id');
        var audioEl = document.getElementById(audioId);
        var slider = card.querySelector('.volume-slider');
        var bgType = card.getAttribute('data-bg-type');
        var bgSrc = card.getAttribute('data-bg-src');

        // Initial volume sync
        if (audioEl && slider) {
            audioEl.volume = slider.value;
        }

        // Handle Slider setup
        if (slider) {
            // Prevent dragging slider from triggering card click
            slider.addEventListener('click', function(e) { e.stopPropagation(); });
            
            slider.addEventListener('input', function() {
                if (audioEl) audioEl.volume = this.value;
                // If slider is moved up from 0 and card is inactive, activate it
                if (this.value > 0 && !card.classList.contains('active')) {
                    activateCard(card, audioEl, bgType, bgSrc);
                } 
                // If slider is moved to 0, deactivate it
                else if (this.value === "0" && card.classList.contains('active')) {
                    deactivateCard(card, audioEl);
                }
            });
        }

        // Handle Card Click
        card.addEventListener('click', function () {
            if (card.classList.contains('active')) {
                deactivateCard(card, audioEl);
            } else {
                activateCard(card, audioEl, bgType, bgSrc);
            }
        });
    });

    function activateCard(card, audioEl, bgType, bgSrc) {
        card.classList.add('active');
        if (grid) grid.classList.add('has-active');
        if (audioEl) {
            // Ensure volume is above 0 if activating via card click
            var slider = card.querySelector('.volume-slider');
            if (slider && slider.value === "0") {
                slider.value = 0.5;
                audioEl.volume = 0.5;
            }
            audioEl.play().catch(function(e){ console.log('Autoplay prevented', e); });
        }
        
        // Update Media Background (LifeAt UX)
        if (bgContainer && bgSrc) {
            // Remove old media
            if (currentMediaEl) {
                currentMediaEl.classList.remove('media-active');
                setTimeout((function(el){ return function(){ if(el && el.parentNode) el.parentNode.removeChild(el); } })(currentMediaEl), 1000);
            }
            
            // Create new media background
            var newMedia;
            if (bgType === 'video') {
                newMedia = document.createElement('video');
                newMedia.src = bgSrc;
                newMedia.autoplay = true;
                newMedia.loop = true;
                newMedia.muted = true;
            } else {
                newMedia = document.createElement('img');
                newMedia.src = bgSrc;
            }
            
            // Pre-add to container to start loading/fading in
            bgContainer.appendChild(newMedia);
            
            // Trigger reflow then add active class for fade in
            void newMedia.offsetWidth;
            newMedia.classList.add('media-active');
            
            currentMediaEl = newMedia;
        }
    }

    function deactivateCard(card, audioEl) {
        card.classList.remove('active');
        if (audioEl) {
            audioEl.pause();
        }
        
        // Check if any cards are still active to maintain grid state
        var anyActive = false;
        var cardsList = document.querySelectorAll('.mixer-card');
        cardsList.forEach(function(c) { if(c.classList.contains('active')) anyActive = true; });
        
        if (!anyActive) {
            if (grid) grid.classList.remove('has-active');
            // Remove media background if no ambiances are active
            if (currentMediaEl && bgContainer) {
                currentMediaEl.classList.remove('media-active');
                setTimeout((function(el){ return function(){ if(el && el.parentNode) el.parentNode.removeChild(el); } })(currentMediaEl), 1000);
                currentMediaEl = null;
            }
        }
    }
}

function hydrateFocusRuntime() {
    var stored = appState.focus || {};
    focusMode = stored.mode === 'pomodoro' ? 'pomodoro' : 'exam';
    focusTotalSec = typeof stored.totalSeconds === 'number' && stored.totalSeconds > 0 ? stored.totalSeconds : (focusMode === 'pomodoro' ? 50 * 60 : 130 * 60);
    focusTimeRemaining = typeof stored.remainingSeconds === 'number' ? Math.max(0, Math.min(stored.remainingSeconds, focusTotalSec)) : focusTotalSec;
    sessionStartSec = typeof stored.sessionSeconds === 'number' ? stored.sessionSeconds : 0;
    isFocusRunning = !!stored.isRunning;
    focusRunStartedAt = typeof stored.runStartedAt === 'string' ? stored.runStartedAt : null;
    focusRunStartRemaining = typeof stored.runStartRemaining === 'number' ? stored.runStartRemaining : focusTimeRemaining;
    focusRunSceneId = typeof stored.runSceneId === 'string' ? stored.runSceneId : (stored.activeSceneId || '');

    if (isFocusRunning && stored.lastTickAt) {
        var elapsed = Math.max(0, Math.floor((Date.now() - new Date(stored.lastTickAt).getTime()) / 1000));
        if (elapsed > 0) {
            focusTimeRemaining = Math.max(0, focusTimeRemaining - elapsed);
            sessionStartSec += elapsed;
            if (sessionStartSec >= 60) {
                var earnedMinutes = Math.floor(sessionStartSec / 60);
                appData.totalFocusMinutes += earnedMinutes;
                sessionStartSec = sessionStartSec % 60;
            }
            if (focusTimeRemaining === 0) {
                isFocusRunning = false;
                finalizeCurrentFocusSession();
            }
        }
    }

    if (isFocusRunning && !focusRunStartedAt) {
        focusRunStartedAt = new Date().toISOString();
    }
    if (isFocusRunning && focusRunStartRemaining <= 0) {
        focusRunStartRemaining = focusTimeRemaining;
    }
    if (!isFocusRunning) {
        focusRunStartedAt = null;
        focusRunStartRemaining = 0;
        focusRunSceneId = '';
    }
}

function updateFocusModeButtons(modeBtns) {
    modeBtns.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-mode') === focusMode);
    });
}

function getSceneLabel(sceneId) {
    var card = document.querySelector('.mixer-card[data-scene-id="' + sceneId + '"] span');
    return card ? card.innerText : 'Ambiyans';
}

function finalizeCurrentFocusSession() {
    if (!focusRunStartedAt) return;
    var elapsed = Math.max(0, focusRunStartRemaining - focusTimeRemaining);
    if (elapsed >= 60) {
        appData.focus.sessions.push({
            id: Date.now(),
            startedAt: focusRunStartedAt,
            endedAt: new Date().toISOString(),
            durationSec: elapsed,
            sceneId: focusRunSceneId || (appData.focus.activeSceneId || '')
        });
        if (appData.focus.sessions.length > 400) {
            appData.focus.sessions = appData.focus.sessions.slice(-400);
        }
        renderFocusInsights();
    }
    focusRunStartedAt = null;
    focusRunStartRemaining = 0;
    focusRunSceneId = '';
}

function renderFocusInsights() {
    var todayEl = document.getElementById('focus-report-today');
    var weekEl = document.getElementById('focus-report-week');
    var hourEl = document.getElementById('focus-report-hour');
    var ambienceEl = document.getElementById('focus-ambience-stats');
    if (!todayEl || !weekEl || !hourEl || !ambienceEl) return;

    var sessions = Array.isArray(appData.focus.sessions) ? appData.focus.sessions : [];
    var todayKey = new Date().toISOString().split('T')[0];
    var weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    var todaySec = 0;
    var weekSec = 0;
    var hourBuckets = {};
    var ambienceBuckets = {};

    sessions.forEach(function (session) {
        var start = new Date(session.startedAt);
        if (isNaN(start.getTime())) return;
        var sec = Number(session.durationSec) || 0;
        if (sec <= 0) return;

        if (start.toISOString().split('T')[0] === todayKey) todaySec += sec;
        if (start >= weekStart) weekSec += sec;

        var hour = String(start.getHours()).padStart(2, '0');
        hourBuckets[hour] = (hourBuckets[hour] || 0) + sec;

        var key = session.sceneId || 'none';
        ambienceBuckets[key] = (ambienceBuckets[key] || 0) + sec;
    });

    var bestHour = '--:00';
    var bestHourSec = 0;
    Object.keys(hourBuckets).forEach(function (hour) {
        if (hourBuckets[hour] > bestHourSec) {
            bestHourSec = hourBuckets[hour];
            bestHour = hour + ':00';
        }
    });

    todayEl.innerText = Math.round(todaySec / 60) + ' dk';
    weekEl.innerText = Math.round(weekSec / 60) + ' dk';
    hourEl.innerText = bestHour;

    ambienceEl.innerHTML = '';
    var sortedAmbience = Object.keys(ambienceBuckets).sort(function (a, b) { return ambienceBuckets[b] - ambienceBuckets[a]; }).slice(0, 4);
    if (sortedAmbience.length === 0) {
        ambienceEl.innerHTML = '<span class="focus-insight-label">Henüz kayıtlı odak oturumu yok.</span>';
        return;
    }
    sortedAmbience.forEach(function (sceneId) {
        var pill = document.createElement('span');
        pill.className = 'focus-ambience-pill';
        pill.innerText = getSceneLabel(sceneId) + ': ' + Math.round(ambienceBuckets[sceneId] / 60) + ' dk';
        ambienceEl.appendChild(pill);
    });
}

function syncImmersiveStage() {
    var stage = document.getElementById('immersive-stage');
    var container = document.getElementById('immersive-media');
    var scene = appState.focus && appState.focus.activeSceneId ? appState.focus.ambiences[appState.focus.activeSceneId] : null;
    var shouldShow = appState.ui && appState.ui.activeTab === 'focus' && scene && scene.active && scene.bgSrc;
    var ambienceThemeClasses = ['ambience-theme-lofi', 'ambience-theme-rain', 'ambience-theme-cafe', 'ambience-theme-forest'];
    var ambienceThemeMap = {
        'soft-glow': 'ambience-theme-lofi',
        rain: 'ambience-theme-rain',
        'warm-blur': 'ambience-theme-cafe',
        forest: 'ambience-theme-forest'
    };

    if (!stage || !container) return;

    function detachCurrentMedia() {
        if (!currentImmersiveMediaEl) return;
        if (currentImmersiveMediaEl.tagName && currentImmersiveMediaEl.tagName.toLowerCase() === 'video') {
            try { currentImmersiveMediaEl.pause(); } catch (e) {}
            currentImmersiveMediaEl.removeAttribute('src');
            try { currentImmersiveMediaEl.load(); } catch (e) {}
        }
        if (currentImmersiveMediaEl.parentNode) currentImmersiveMediaEl.parentNode.removeChild(currentImmersiveMediaEl);
        currentImmersiveMediaEl = null;
    }

    document.body.classList.toggle('focus-mode', !!shouldShow);
    ambienceThemeClasses.forEach(function (className) { document.body.classList.remove(className); });

    if (!shouldShow) {
        stage.className = 'immersive-stage';
        detachCurrentMedia();
        container.innerHTML = '';
        return;
    }

    stage.className = 'immersive-stage';
    if (scene.bgEffect) stage.classList.add('is-' + scene.bgEffect);
    if (scene.bgEffect && ambienceThemeMap[scene.bgEffect]) document.body.classList.add(ambienceThemeMap[scene.bgEffect]);

    var mediaTag = scene.bgType === 'video' ? 'video' : 'img';
    if (currentImmersiveMediaEl && currentImmersiveMediaEl.tagName.toLowerCase() === mediaTag && currentImmersiveMediaEl.getAttribute('data-src') === scene.bgSrc) {
        currentImmersiveMediaEl.classList.add('media-active');
        if (mediaTag === 'video' && currentImmersiveMediaEl.paused) {
            var existingPlayPromise = currentImmersiveMediaEl.play();
            if (existingPlayPromise && existingPlayPromise.catch) existingPlayPromise.catch(function () {});
        }
        return;
    }

    if (currentImmersiveMediaEl) {
        currentImmersiveMediaEl.classList.remove('media-active');
        setTimeout((function (el) {
            return function () {
                if (el && el.parentNode) el.parentNode.removeChild(el);
            };
        })(currentImmersiveMediaEl), 800);
    }

    currentImmersiveMediaEl = scene.bgType === 'video' ? document.createElement('video') : document.createElement('img');
    currentImmersiveMediaEl.setAttribute('data-src', scene.bgSrc);
    currentImmersiveMediaEl.src = scene.bgSrc;
    currentImmersiveMediaEl.onerror = function () {
        console.warn('Ambiyans görseli yüklenemedi:', scene.bgSrc);
        stage.classList.add('is-media-error');
    };

    if (scene.bgType === 'video') {
        currentImmersiveMediaEl.autoplay = true;
        currentImmersiveMediaEl.loop = true;
        currentImmersiveMediaEl.muted = true;
        currentImmersiveMediaEl.playsInline = true;
        currentImmersiveMediaEl.preload = 'auto';
        currentImmersiveMediaEl.addEventListener('canplay', function () {
            var videoPlayPromise = currentImmersiveMediaEl.play();
            if (videoPlayPromise && videoPlayPromise.catch) videoPlayPromise.catch(function () {});
        }, { once: true });
    }

    container.appendChild(currentImmersiveMediaEl);
    void currentImmersiveMediaEl.offsetWidth;
    stage.classList.remove('is-media-error');
    currentImmersiveMediaEl.classList.add('media-active');
}

function initFocusStation() {
    var timerText = document.getElementById('timer-text'), ringCircle = document.getElementById('timer-progress');
    var playBtn = document.getElementById('timer-start'), pauseBtn = document.getElementById('timer-pause'), resetBtn = document.getElementById('timer-reset');
    var modeBtns = document.querySelectorAll('.mode-btn'), statusText = document.getElementById('timer-status');
    var CIRC = 2 * Math.PI * 140;

    hydrateFocusRuntime();
    renderFocusInsights();

    function updateUI() {
        var m = Math.floor(focusTimeRemaining/60), s = focusTimeRemaining%60;
        if (timerText) timerText.innerText = (m<10?'0':'')+m+':'+(s<10?'0':'')+s;
        if (ringCircle) {
            var ratio = focusTotalSec > 0 ? focusTimeRemaining / focusTotalSec : 0;
            ringCircle.style.strokeDashoffset = CIRC - (ratio * CIRC);
        }
        updateFocusModeButtons(modeBtns);
    }

    function tick() {
        focusTimeRemaining = Math.max(0, focusTimeRemaining - 1);
        sessionStartSec++;
        if (sessionStartSec >= 60) {
            appData.totalFocusMinutes += Math.floor(sessionStartSec / 60);
            sessionStartSec = sessionStartSec % 60;
            var totalFocusEl = document.getElementById('total-focus-time');
            if (totalFocusEl) totalFocusEl.innerText = appData.totalFocusMinutes;
            checkBadges();
        }
        if (focusTimeRemaining <= 0) {
            focusTimeRemaining = 0;
            isFocusRunning = false;
            clearInterval(focusInterval);
            finalizeCurrentFocusSession();
            if (statusText) statusText.innerText = 'Süre doldu!';
        }
        updateUI();
        saveData();
    }

    function start() {
        if (isFocusRunning || focusTimeRemaining <= 0) return;
        isFocusRunning = true;
        focusRunStartedAt = new Date().toISOString();
        focusRunStartRemaining = focusTimeRemaining;
        focusRunSceneId = appState.focus.activeSceneId || '';
        if (statusText) statusText.innerText = 'Odak aktif. Devam et.';
        clearInterval(focusInterval);
        focusInterval = setInterval(tick, 1000);
        saveData();
    }

    function stop(message) {
        var wasRunning = isFocusRunning;
        isFocusRunning = false;
        clearInterval(focusInterval);
        if (wasRunning) finalizeCurrentFocusSession();
        if (statusText) statusText.innerText = message || 'Duraklatıldı.';
        saveData();
    }

    function reset() {
        stop('Sıfırlandı.');
        focusTimeRemaining = focusTotalSec;
        sessionStartSec = 0;
        focusRunStartedAt = null;
        focusRunStartRemaining = 0;
        focusRunSceneId = '';
        updateUI();
        renderFocusInsights();
        saveData();
    }

    if (playBtn) playBtn.onclick = start;
    if (pauseBtn) pauseBtn.onclick = function () { stop('Duraklatıldı.'); };
    if (resetBtn) resetBtn.onclick = reset;

    modeBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (isFocusRunning || focusRunStartedAt) finalizeCurrentFocusSession();
            focusMode = btn.getAttribute('data-mode') === 'pomodoro' ? 'pomodoro' : 'exam';
            focusTotalSec = focusMode === 'pomodoro' ? 50*60 : 130*60;
            focusTimeRemaining = focusTotalSec;
            sessionStartSec = 0;
            focusRunStartedAt = null;
            focusRunStartRemaining = 0;
            focusRunSceneId = '';
            clearInterval(focusInterval);
            isFocusRunning = false;
            if (statusText) statusText.innerText = focusMode === 'pomodoro' ? 'Pomodoro modu hazır.' : 'Sınav modu hazır.';
            updateUI();
            renderFocusInsights();
            saveData();
        });
    });

    updateUI();
    if (isFocusRunning && focusTimeRemaining > 0) {
        if (!focusRunStartedAt) focusRunStartedAt = new Date().toISOString();
        if (!focusRunStartRemaining || focusRunStartRemaining < focusTimeRemaining) focusRunStartRemaining = focusTimeRemaining;
        if (!focusRunSceneId) focusRunSceneId = appState.focus.activeSceneId || '';
        if (statusText) statusText.innerText = 'Odak geri yüklendi.';
        clearInterval(focusInterval);
        focusInterval = setInterval(tick, 1000);
    } else if (statusText) {
        statusText.innerText = focusTimeRemaining === 0 ? 'Süre doldu!' : 'Derin odak hazır.';
    }
    saveData();
}

function initAmbianceSelector() {
    var cards = document.querySelectorAll('.mixer-card');
    var grid = document.getElementById('ambiance-mixer-grid');
    var audioContext = null;
    var mediaControllers = {};
    var customControllers = {};
    var unlockHandlersBound = false;

    function clampVolume(value) {
        var numeric = parseFloat(value);
        if (isNaN(numeric)) return 0;
        return Math.max(0, Math.min(1, numeric));
    }

    function getDefaultVolume(card) {
        return clampVolume(card && card.getAttribute('data-default-volume') || 0.5);
    }

    function getVolumeBoost(card) {
        var numeric = parseFloat(card && card.getAttribute('data-volume-boost') || '1');
        if (isNaN(numeric) || numeric <= 0) return 1;
        return numeric;
    }

    function getEffectiveVolume(card, rawVolume) {
        return Math.max(0, Math.min(1.75, clampVolume(rawVolume) * getVolumeBoost(card)));
    }

    function ensureAudioContext() {
        if (audioContext) return audioContext;
        var AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCtor) return null;
        audioContext = new AudioContextCtor();
        return audioContext;
    }

    function resumeAudioContext() {
        var ctx = ensureAudioContext();
        if (!ctx || typeof ctx.resume !== 'function' || ctx.state !== 'suspended') {
            return Promise.resolve();
        }
        return ctx.resume().catch(function () { return null; });
    }

    function bindUnlockHandlers() {
        if (unlockHandlersBound) return;
        unlockHandlersBound = true;
        ['pointerdown', 'touchstart', 'keydown'].forEach(function (eventName) {
            window.addEventListener(eventName, function () {
                resumeAudioContext();
            }, { once: true, passive: true });
        });
    }

    function createBrownNoiseSource(ctx) {
        var durationSeconds = 2.5;
        var buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * durationSeconds), ctx.sampleRate);
        var output = buffer.getChannelData(0);
        var lastOut = 0;

        for (var i = 0; i < output.length; i++) {
            var white = Math.random() * 2 - 1;
            lastOut = (lastOut + (0.018 * white)) / 1.018;
            output[i] = lastOut * 3.4;
        }

        var source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.start();
        return source;
    }

    function createCrackleSource(ctx) {
        var durationSeconds = 1.8;
        var buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * durationSeconds), ctx.sampleRate);
        var output = buffer.getChannelData(0);

        for (var i = 0; i < output.length; i++) {
            output[i] = 0;
            if (Math.random() > 0.9974) {
                var burst = Math.max(6, Math.floor(ctx.sampleRate * (0.002 + Math.random() * 0.01)));
                for (var j = 0; j < burst && i + j < output.length; j++) {
                    output[i + j] = (Math.random() * 2 - 1) * (1 - (j / burst));
                }
            }
        }

        var source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.start();
        return source;
    }

    function createMediaController(audioEl) {
        if (!audioEl) return null;
        if (mediaControllers[audioEl.id]) return mediaControllers[audioEl.id];

        var controller = {
            kind: 'media',
            audioEl: audioEl,
            gainNode: null,
            useGainNode: false,
            setVolume: function (card, rawVolume) {
                var effectiveVolume = getEffectiveVolume(card, rawVolume);
                if (this.useGainNode && this.gainNode) {
                    var ctx = ensureAudioContext();
                    if (ctx) this.gainNode.gain.setTargetAtTime(effectiveVolume, ctx.currentTime, 0.08);
                    this.audioEl.volume = 1;
                    return;
                }
                this.audioEl.volume = Math.max(0, Math.min(1, effectiveVolume));
            },
            play: function () {
                var playElement = this.audioEl;
                return resumeAudioContext().then(function () {
                    return playElement.play();
                });
            },
            pause: function () {
                this.audioEl.pause();
            }
        };

        var ctx = ensureAudioContext();
        if (ctx) {
            try {
                var sourceNode = ctx.createMediaElementSource(audioEl);
                var gainNode = ctx.createGain();
                gainNode.gain.value = 0;
                sourceNode.connect(gainNode);
                gainNode.connect(ctx.destination);
                controller.gainNode = gainNode;
                controller.useGainNode = true;
                audioEl.volume = 1;
                bindUnlockHandlers();
            } catch (error) {
                console.warn('Medya ses motoru temel moda düştü:', error);
            }
        }

        mediaControllers[audioEl.id] = controller;
        return controller;
    }

    function createProceduralLofiController(sceneId) {
        if (customControllers[sceneId]) return customControllers[sceneId];

        var controller = {
            kind: 'procedural-lofi',
            isReady: false,
            isPlaying: false,
            targetGain: 0,
            masterGain: null,
            padOscillators: [],
            chordTimer: null,
            setup: function () {
                if (this.isReady) return true;

                var ctx = ensureAudioContext();
                if (!ctx) return false;

                bindUnlockHandlers();

                var ambienceLowpass = ctx.createBiquadFilter();
                ambienceLowpass.type = 'lowpass';
                ambienceLowpass.frequency.value = 2450;
                ambienceLowpass.Q.value = 0.7;

                var ambienceHighpass = ctx.createBiquadFilter();
                ambienceHighpass.type = 'highpass';
                ambienceHighpass.frequency.value = 120;
                ambienceHighpass.Q.value = 0.3;

                this.masterGain = ctx.createGain();
                this.masterGain.gain.value = 0;

                ambienceLowpass.connect(ambienceHighpass);
                ambienceHighpass.connect(this.masterGain);
                this.masterGain.connect(ctx.destination);

                var noiseGain = ctx.createGain();
                noiseGain.gain.value = 0.13;
                var brownNoise = createBrownNoiseSource(ctx);
                brownNoise.connect(noiseGain);
                noiseGain.connect(ambienceLowpass);

                var crackleHighpass = ctx.createBiquadFilter();
                crackleHighpass.type = 'highpass';
                crackleHighpass.frequency.value = 1800;
                var crackleGain = ctx.createGain();
                crackleGain.gain.value = 0.028;
                var crackle = createCrackleSource(ctx);
                crackle.connect(crackleHighpass);
                crackleHighpass.connect(crackleGain);
                crackleGain.connect(this.masterGain);

                var padGain = ctx.createGain();
                padGain.gain.value = 0.028;
                padGain.connect(ambienceLowpass);

                var noteTypes = ['triangle', 'sine', 'triangle'];
                for (var i = 0; i < 3; i++) {
                    var osc = ctx.createOscillator();
                    var oscGain = ctx.createGain();
                    osc.type = noteTypes[i];
                    osc.frequency.value = i === 0 ? 196 : i === 1 ? 246.94 : 293.66;
                    osc.detune.value = i === 1 ? -4 : i === 2 ? 5 : 0;
                    oscGain.gain.value = i === 0 ? 0.9 : 0.65;
                    osc.connect(oscGain);
                    oscGain.connect(padGain);
                    osc.start();
                    this.padOscillators.push(osc);
                }

                var humOsc = ctx.createOscillator();
                humOsc.type = 'sine';
                humOsc.frequency.value = 58;
                var humGain = ctx.createGain();
                humGain.gain.value = 0.03;
                humOsc.connect(humGain);
                humGain.connect(this.masterGain);
                humOsc.start();

                var lfo = ctx.createOscillator();
                lfo.type = 'sine';
                lfo.frequency.value = 0.16;
                var lfoDepth = ctx.createGain();
                lfoDepth.gain.value = 0.012;
                lfo.connect(lfoDepth);
                lfoDepth.connect(padGain.gain);
                lfo.start();

                var progression = [
                    [196, 246.94, 293.66],
                    [174.61, 220, 261.63],
                    [164.81, 207.65, 246.94],
                    [174.61, 233.08, 277.18]
                ];
                var self = this;
                var chordIndex = 0;
                function applyChord(chord) {
                    self.padOscillators.forEach(function (oscillator, oscillatorIndex) {
                        var nextFrequency = chord[oscillatorIndex] || chord[chord.length - 1];
                        oscillator.frequency.setTargetAtTime(nextFrequency, ctx.currentTime, 0.45);
                    });
                }

                applyChord(progression[0]);
                this.chordTimer = window.setInterval(function () {
                    chordIndex = (chordIndex + 1) % progression.length;
                    applyChord(progression[chordIndex]);
                }, 2800);

                this.isReady = true;
                return true;
            },
            setVolume: function (card, rawVolume) {
                var ctx = ensureAudioContext();
                var effectiveVolume = getEffectiveVolume(card, rawVolume);
                this.targetGain = Math.max(0, Math.min(0.42, effectiveVolume * 0.24));
                if (this.masterGain && ctx) {
                    this.masterGain.gain.setTargetAtTime(this.isPlaying ? this.targetGain : 0, ctx.currentTime, 0.18);
                }
            },
            play: function () {
                if (!this.setup()) {
                    return Promise.reject(new Error('AudioContextNotSupported'));
                }

                var ctx = ensureAudioContext();
                var self = this;
                this.isPlaying = true;
                return resumeAudioContext().then(function () {
                    if (self.masterGain && ctx) {
                        self.masterGain.gain.cancelScheduledValues(ctx.currentTime);
                        self.masterGain.gain.setTargetAtTime(self.targetGain, ctx.currentTime, 0.24);
                    }
                });
            },
            pause: function () {
                var ctx = ensureAudioContext();
                this.isPlaying = false;
                if (this.masterGain && ctx) {
                    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
                    this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.16);
                }
            }
        };

        customControllers[sceneId] = controller;
        return controller;
    }

    function createHybridForestController(sceneId, audioEl) {
        if (customControllers[sceneId]) return customControllers[sceneId];

        var controller = {
            kind: 'hybrid-forest',
            audioEl: audioEl,
            isReady: false,
            isPlaying: false,
            masterGain: null,
            mediaGain: null,
            windGain: null,
            rustleGain: null,
            targetMasterGain: 0,
            targetMediaGain: 0,
            targetWindGain: 0,
            targetRustleGain: 0,
            setup: function () {
                if (this.isReady) return true;

                var ctx = ensureAudioContext();
                if (!ctx || !this.audioEl) return false;

                bindUnlockHandlers();

                var compressor = ctx.createDynamicsCompressor();
                compressor.threshold.value = -26;
                compressor.knee.value = 18;
                compressor.ratio.value = 3.2;
                compressor.attack.value = 0.02;
                compressor.release.value = 0.28;

                this.masterGain = ctx.createGain();
                this.masterGain.gain.value = 0;
                this.masterGain.connect(compressor);
                compressor.connect(ctx.destination);

                var mediaSource = ctx.createMediaElementSource(this.audioEl);
                var mediaHighpass = ctx.createBiquadFilter();
                mediaHighpass.type = 'highpass';
                mediaHighpass.frequency.value = 95;
                mediaHighpass.Q.value = 0.75;

                var mediaLowpass = ctx.createBiquadFilter();
                mediaLowpass.type = 'lowpass';
                mediaLowpass.frequency.value = 4200;
                mediaLowpass.Q.value = 0.6;

                var mediaPresence = ctx.createBiquadFilter();
                mediaPresence.type = 'peaking';
                mediaPresence.frequency.value = 1700;
                mediaPresence.Q.value = 0.9;
                mediaPresence.gain.value = 3.6;

                this.mediaGain = ctx.createGain();
                this.mediaGain.gain.value = 0;

                mediaSource.connect(mediaHighpass);
                mediaHighpass.connect(mediaLowpass);
                mediaLowpass.connect(mediaPresence);
                mediaPresence.connect(this.mediaGain);
                this.mediaGain.connect(this.masterGain);
                this.audioEl.volume = 1;

                var windSource = createBrownNoiseSource(ctx);
                var windHighpass = ctx.createBiquadFilter();
                windHighpass.type = 'highpass';
                windHighpass.frequency.value = 110;
                var windLowpass = ctx.createBiquadFilter();
                windLowpass.type = 'lowpass';
                windLowpass.frequency.value = 720;
                var windColor = ctx.createBiquadFilter();
                windColor.type = 'peaking';
                windColor.frequency.value = 420;
                windColor.Q.value = 0.8;
                windColor.gain.value = 2.4;
                this.windGain = ctx.createGain();
                this.windGain.gain.value = 0;
                windSource.connect(windHighpass);
                windHighpass.connect(windLowpass);
                windLowpass.connect(windColor);
                windColor.connect(this.windGain);
                this.windGain.connect(this.masterGain);

                var windLfo = ctx.createOscillator();
                windLfo.type = 'sine';
                windLfo.frequency.value = 0.14;
                var windDepth = ctx.createGain();
                windDepth.gain.value = 0.028;
                windLfo.connect(windDepth);
                windDepth.connect(this.windGain.gain);
                windLfo.start();

                var gustLfo = ctx.createOscillator();
                gustLfo.type = 'triangle';
                gustLfo.frequency.value = 0.065;
                var gustDepth = ctx.createGain();
                gustDepth.gain.value = 180;
                gustLfo.connect(gustDepth);
                gustDepth.connect(windLowpass.frequency);
                gustLfo.start();

                var rustleSource = createCrackleSource(ctx);
                var rustleHighpass = ctx.createBiquadFilter();
                rustleHighpass.type = 'highpass';
                rustleHighpass.frequency.value = 1400;
                var rustleLowpass = ctx.createBiquadFilter();
                rustleLowpass.type = 'lowpass';
                rustleLowpass.frequency.value = 5200;
                this.rustleGain = ctx.createGain();
                this.rustleGain.gain.value = 0;
                rustleSource.connect(rustleHighpass);
                rustleHighpass.connect(rustleLowpass);
                rustleLowpass.connect(this.rustleGain);
                this.rustleGain.connect(this.masterGain);

                this.isReady = true;
                return true;
            },
            setVolume: function (card, rawVolume) {
                var ctx = ensureAudioContext();
                var effectiveVolume = getEffectiveVolume(card, rawVolume);
                this.targetMasterGain = Math.max(0, Math.min(0.84, effectiveVolume * 0.48));
                this.targetMediaGain = Math.max(0, Math.min(1.45, effectiveVolume * 1.12));
                this.targetWindGain = Math.max(0.035, Math.min(0.22, effectiveVolume * 0.12));
                this.targetRustleGain = Math.max(0.008, Math.min(0.06, effectiveVolume * 0.028));

                if (!ctx) return;
                if (this.mediaGain) this.mediaGain.gain.setTargetAtTime(this.isPlaying ? this.targetMediaGain : 0, ctx.currentTime, 0.12);
                if (this.windGain) this.windGain.gain.setTargetAtTime(this.isPlaying ? this.targetWindGain : 0, ctx.currentTime, 0.18);
                if (this.rustleGain) this.rustleGain.gain.setTargetAtTime(this.isPlaying ? this.targetRustleGain : 0, ctx.currentTime, 0.16);
                if (this.masterGain) this.masterGain.gain.setTargetAtTime(this.isPlaying ? this.targetMasterGain : 0, ctx.currentTime, 0.16);
            },
            play: function () {
                if (!this.setup()) {
                    return Promise.reject(new Error('AudioContextNotSupported'));
                }

                var ctx = ensureAudioContext();
                var self = this;
                this.isPlaying = true;
                return resumeAudioContext().then(function () {
                    if (self.audioEl) self.audioEl.volume = 1;
                    return self.audioEl.play();
                }).then(function () {
                    if (!ctx) return;
                    if (self.mediaGain) self.mediaGain.gain.setTargetAtTime(self.targetMediaGain, ctx.currentTime, 0.12);
                    if (self.windGain) self.windGain.gain.setTargetAtTime(self.targetWindGain, ctx.currentTime, 0.18);
                    if (self.rustleGain) self.rustleGain.gain.setTargetAtTime(self.targetRustleGain, ctx.currentTime, 0.16);
                    if (self.masterGain) self.masterGain.gain.setTargetAtTime(self.targetMasterGain, ctx.currentTime, 0.16);
                });
            },
            pause: function () {
                var ctx = ensureAudioContext();
                this.isPlaying = false;
                if (this.audioEl) this.audioEl.pause();
                if (!ctx) return;
                if (this.mediaGain) this.mediaGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
                if (this.windGain) this.windGain.gain.setTargetAtTime(0, ctx.currentTime, 0.14);
                if (this.rustleGain) this.rustleGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
                if (this.masterGain) this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
            }
        };

        customControllers[sceneId] = controller;
        return controller;
    }

    function getAudioController(card, audioEl) {
        var sceneId = card.getAttribute('data-scene-id');
        var audioEngine = card.getAttribute('data-audio-engine') || 'media';
        if (audioEngine === 'procedural-lofi') return createProceduralLofiController(sceneId);
        if (audioEngine === 'hybrid-forest') return createHybridForestController(sceneId, audioEl);
        return createMediaController(audioEl);
    }

    function tryFallbackSource(audioEl) {
        if (!audioEl) return false;
        var srcQueue = audioEl.getAttribute('data-src-queue');
        if (!srcQueue) {
            var queue = [];
            if (audioEl.getAttribute('src')) queue.push(audioEl.getAttribute('src'));
            var fallbackSrc = audioEl.getAttribute('data-fallback-src');
            if (fallbackSrc) {
                fallbackSrc.split('|').forEach(function (src) {
                    var clean = src.trim();
                    if (clean && queue.indexOf(clean) === -1) queue.push(clean);
                });
            }
            srcQueue = queue.join('|');
            audioEl.setAttribute('data-src-queue', srcQueue);
            audioEl.setAttribute('data-src-index', '0');
        }

        var candidates = srcQueue.split('|').filter(function (src) { return !!src; });
        var currentIndex = Number(audioEl.getAttribute('data-src-index') || '0');
        if (currentIndex + 1 >= candidates.length) return false;

        currentIndex++;
        audioEl.setAttribute('data-src-index', String(currentIndex));
        audioEl.src = candidates[currentIndex];
        audioEl.load();
        return true;
    }

    function playAudio(card, controller, sceneState) {
        if (!controller || typeof controller.play !== 'function') return;
        var playPromise = controller.play();
        if (!playPromise || !playPromise.catch) return;
        playPromise.catch(function (error) {
            if (error && error.name === 'NotAllowedError') return;
            if (!controller.audioEl || !tryFallbackSource(controller.audioEl)) {
                markCardAudioIssue(card, sceneState, error);
                return;
            }
            var fallbackPromise = controller.play();
            if (fallbackPromise && fallbackPromise.catch) {
                fallbackPromise.catch(function (fallbackError) {
                    if (fallbackError && fallbackError.name === 'NotAllowedError') return;
                    if (!controller.audioEl || !tryFallbackSource(controller.audioEl)) {
                        markCardAudioIssue(card, sceneState, fallbackError || error);
                        return;
                    }
                    playAudio(card, controller, sceneState);
                });
            }
        });
    }

    function getSceneState(sceneId, card) {
        if (!appState.focus.ambiences[sceneId]) {
            appState.focus.ambiences[sceneId] = { active: false, volume: getDefaultVolume(card) };
        }
        var sceneState = appState.focus.ambiences[sceneId];
        if (sceneState.disabled) delete sceneState.disabled;
        if (typeof sceneState.volume !== 'number' || isNaN(sceneState.volume)) {
            sceneState.volume = getDefaultVolume(card);
        }
        return sceneState;
    }

    function syncGridState() {
        var hasActive = Object.keys(appState.focus.ambiences).some(function (sceneId) {
            return appState.focus.ambiences[sceneId] && appState.focus.ambiences[sceneId].active;
        });
        if (grid) grid.classList.toggle('has-active', hasActive);
        if (!hasActive) appState.focus.activeSceneId = '';
    }

    function markCardAudioIssue(card, sceneState, error) {
        sceneState.audioIssue = true;
        card.classList.add('audio-unavailable');
        card.title = 'Bu cihazda ambiyans sesi açılamadı. Görsel ortam aktif kaldı.';
        if (error) console.warn('Ambiyans sesi açılamadı:', error);
        syncGridState();
        syncImmersiveStage();
        saveData();
        setTimeout(function () {
            card.classList.remove('audio-unavailable');
            card.title = '';
        }, 2600);
    }

    function disableCard(card, sceneState) {
        card.classList.remove('active');
        card.classList.add('disabled');
        card.title = 'Bu ambiyans şu anda kullanılamıyor.';
        sceneState.active = false;
        if (appState.focus.activeSceneId === card.getAttribute('data-scene-id')) {
            appState.focus.activeSceneId = '';
        }
        syncGridState();
        syncImmersiveStage();
        saveData();
        setTimeout(function () {
            card.classList.remove('disabled');
            card.title = '';
        }, 2500);
    }

    function deactivateOtherCards(activeCard) {
        cards.forEach(function (otherCard) {
            if (otherCard === activeCard) return;

            var otherSceneId = otherCard.getAttribute('data-scene-id');
            var otherAudioId = otherCard.getAttribute('data-audio-id');
            var otherAudioEl = document.getElementById(otherAudioId);
            var otherSceneState = getSceneState(otherSceneId, otherCard);
            if (!otherSceneState.active) return;

            otherSceneState.active = false;
            otherCard.classList.remove('active');

            var otherController = getAudioController(otherCard, otherAudioEl);
            if (otherController && typeof otherController.pause === 'function') {
                otherController.pause();
            }
        });
    }

    function activateCard(card, controller) {
        var sceneId = card.getAttribute('data-scene-id');
        var slider = card.querySelector('.volume-slider');
        var sceneState = getSceneState(sceneId, card);
        var fallbackVolume = getDefaultVolume(card);

        if (slider && parseFloat(slider.value) === 0) slider.value = String(fallbackVolume);
        deactivateOtherCards(card);

        sceneState.active = true;
        sceneState.volume = slider ? clampVolume(slider.value) : fallbackVolume;
        sceneState.audioId = card.getAttribute('data-audio-id');
        sceneState.audioEngine = card.getAttribute('data-audio-engine') || 'media';
        sceneState.bgType = card.getAttribute('data-bg-type');
        sceneState.bgSrc = card.getAttribute('data-bg-src');
        sceneState.bgEffect = card.getAttribute('data-bg-effect') || '';
        sceneState.audioIssue = false;
        appState.focus.activeSceneId = sceneId;

        card.classList.add('active');
        card.classList.remove('audio-unavailable');
        if (controller && typeof controller.setVolume === 'function') {
            controller.setVolume(card, sceneState.volume);
            playAudio(card, controller, sceneState);
        }

        syncGridState();
        syncImmersiveStage();
        saveData();
    }

    function deactivateCard(card, controller) {
        var sceneId = card.getAttribute('data-scene-id');
        var sceneState = getSceneState(sceneId, card);

        sceneState.active = false;
        card.classList.remove('active');
        if (controller && typeof controller.pause === 'function') controller.pause();

        if (appState.focus.activeSceneId === sceneId) {
            var nextSceneId = Object.keys(appState.focus.ambiences).find(function (candidateId) {
                return appState.focus.ambiences[candidateId] && appState.focus.ambiences[candidateId].active;
            });
            appState.focus.activeSceneId = nextSceneId || '';
        }

        syncGridState();
        syncImmersiveStage();
        saveData();
    }

    cards.forEach(function (card) {
        var sceneId = card.getAttribute('data-scene-id');
        var audioId = card.getAttribute('data-audio-id');
        var audioEl = document.getElementById(audioId);
        var slider = card.querySelector('.volume-slider');
        var sceneState = getSceneState(sceneId, card);

        sceneState.audioId = audioId;
        sceneState.audioEngine = card.getAttribute('data-audio-engine') || 'media';
        sceneState.bgType = card.getAttribute('data-bg-type');
        sceneState.bgSrc = card.getAttribute('data-bg-src');
        sceneState.bgEffect = card.getAttribute('data-bg-effect') || '';

        if (audioEl && sceneState.audioEngine === 'media') {
            audioEl.addEventListener('error', function () {
                var controller = getAudioController(card, audioEl);
                if (!tryFallbackSource(audioEl)) {
                    markCardAudioIssue(card, sceneState);
                    return;
                }
                if (sceneState.active && sceneState.volume > 0) {
                    if (controller && typeof controller.setVolume === 'function') {
                        controller.setVolume(card, sceneState.volume);
                    }
                    playAudio(card, controller, sceneState);
                }
            });
        }

        if (slider) {
            slider.value = String(typeof sceneState.volume === 'number' ? sceneState.volume : getDefaultVolume(card));
            slider.addEventListener('click', function (e) { e.stopPropagation(); });
            slider.addEventListener('input', function () {
                if (card.classList.contains('disabled')) return;
                var controller = getAudioController(card, audioEl);
                sceneState.volume = clampVolume(this.value);
                if (controller && typeof controller.setVolume === 'function') {
                    controller.setVolume(card, sceneState.volume);
                }
                if (sceneState.volume > 0) activateCard(card, controller);
                else deactivateCard(card, controller);
            });
        }

        var initialController = getAudioController(card, audioEl);
        if (initialController && typeof initialController.setVolume === 'function') {
            initialController.setVolume(card, slider ? slider.value : sceneState.volume);
        }

        card.addEventListener('click', function () {
            if (card.classList.contains('disabled')) return;
            var controller = getAudioController(card, audioEl);
            if (sceneState.active) deactivateCard(card, controller);
            else activateCard(card, controller);
        });

        if (sceneState.active) {
            card.classList.add('active');
            if (initialController && sceneState.volume > 0) playAudio(card, initialController, sceneState);
        }
    });

    syncGridState();
    if (!appState.focus.activeSceneId) {
        var firstActiveScene = Object.keys(appState.focus.ambiences).find(function (sceneId) {
            return appState.focus.ambiences[sceneId] && appState.focus.ambiences[sceneId].active;
        });
        appState.focus.activeSceneId = firstActiveScene || '';
    }
    if (appState.focus.activeSceneId) {
        cards.forEach(function (card) {
            var sceneId = card.getAttribute('data-scene-id');
            if (sceneId !== appState.focus.activeSceneId) {
                var sceneState = getSceneState(sceneId, card);
                if (!sceneState.active) return;
                sceneState.active = false;
                card.classList.remove('active');
                var audioEl = document.getElementById(card.getAttribute('data-audio-id'));
                var controller = getAudioController(card, audioEl);
                if (controller && typeof controller.pause === 'function') controller.pause();
            }
        });
        saveData(true);
    }
    syncImmersiveStage();
}

// ======================== Exam Tracker ========================
function initExamTracker() {
    var addBtn = document.getElementById('add-exam-btn'), modal = document.getElementById('exam-modal');
    var cancelBtn = document.getElementById('cancel-exam-btn'), saveBtn = document.getElementById('save-exam-btn'), dateInput = document.getElementById('exam-date');
    var bIds = ['exam-turkce','exam-mat','exam-tarih','exam-cog','exam-vat'];
    bIds.forEach(function (id) { var inp = document.getElementById(id); if (inp) inp.addEventListener('input', updateExamTotal); });
    if (addBtn) addBtn.addEventListener('click', function () { bIds.forEach(function(id){var i=document.getElementById(id);if(i)i.value='';}); if(dateInput)dateInput.value=new Date().toISOString().split('T')[0]; updateExamTotal(); if(modal){modal.style.display='flex';modal.classList.remove('hidden');} });
    if (cancelBtn) cancelBtn.addEventListener('click', function () { if(modal){modal.style.display='none';modal.classList.add('hidden');} });
    if (saveBtn) saveBtn.addEventListener('click', function () {
        var t=parseFloat(document.getElementById('exam-turkce').value)||0, m=parseFloat(document.getElementById('exam-mat').value)||0;
        var h=parseFloat(document.getElementById('exam-tarih').value)||0, c=parseFloat(document.getElementById('exam-cog').value)||0, v=parseFloat(document.getElementById('exam-vat').value)||0;
        var total=t+m+h+c+v, date=dateInput?dateInput.value:new Date().toISOString().split('T')[0];
        if (total > 0) {
            appData.examResults.push({turkce:t,mat:m,tarih:h,cog:c,vat:v,total:total,date:date});
            appData.currentNet = total; saveData(); renderExamStats(); renderCharts(); updateRoadmapUI(); addXP(50); checkBadges();
            if(modal){modal.style.display='none';modal.classList.add('hidden');}
        }
    });
}

function updateExamTotal() {
    var ids=['exam-turkce','exam-mat','exam-tarih','exam-cog','exam-vat'], total=0;
    ids.forEach(function(id){var v=parseFloat(document.getElementById(id).value);if(!isNaN(v))total+=v;});
    var el=document.getElementById('exam-total'); if(el)el.innerText=total.toFixed(1);
}

function renderExamStats() {
    var r=appData.examResults, a=document.getElementById('stat-avg-net'), mx=document.getElementById('stat-max-net'), mn=document.getElementById('stat-min-net'), tt=document.getElementById('stat-total-exam');
    if(r.length===0){if(a)a.innerText='--';if(mx)mx.innerText='--';if(mn)mn.innerText='--';if(tt)tt.innerText='0';return;}
    var tots=r.map(function(x){return x.total;}), avg=tots.reduce(function(a,b){return a+b;},0)/tots.length;
    if(a)a.innerText=avg.toFixed(1); if(mx)mx.innerText=Math.max.apply(null,tots).toFixed(1); if(mn)mn.innerText=Math.min.apply(null,tots).toFixed(1); if(tt)tt.innerText=r.length;
}

function calculateAvgBranches() {
    var r=appData.examResults; if(r.length===0) return appData.radarData;
    var s={turkce:0,mat:0,tarih:0,cog:0,vat:0}; r.forEach(function(x){s.turkce+=x.turkce;s.mat+=x.mat;s.tarih+=x.tarih;s.cog+=x.cog;s.vat+=x.vat;});
    var l=r.length; return [+(s.turkce/l).toFixed(1),+(s.mat/l).toFixed(1),+(s.tarih/l).toFixed(1),+(s.cog/l).toFixed(1),+(s.vat/l).toFixed(1)];
}

// ======================== Daily Tasks ========================
function initDailyTasks() {
    var todayStr = new Date().toISOString().split('T')[0];
    var todayDay = new Date().getDay();
    if (!appData.recurringTemplates) appData.recurringTemplates = { daily: [], weekly: [] };
    if (appData.dailyTasksDate !== todayStr || appData.dailyTasks === null) {
        if (appData.dailyTasksDate && appData.dailyTasksDate !== todayStr && Array.isArray(appData.dailyTasks)) {
            var missed = appData.dailyTasks.filter(function (task) { return !task.completed; }).length;
            appData.taskMissedCount += missed;
            var y = new Date();
            y.setDate(y.getDate() - 1);
            if (appData.lastStreakDate !== y.toISOString().split('T')[0] && appData.lastStreakDate !== todayStr) appData.streak = 0;
        }

        var merged = DEFAULT_TASKS.slice();
        appData.recurringTemplates.daily.forEach(function (taskText) {
            if (merged.indexOf(taskText) === -1) merged.push(taskText);
        });
        appData.recurringTemplates.weekly.forEach(function (template) {
            var normalized = normalizeWeeklyTemplate(template);
            if (!normalized) return;
            if (normalized.day === todayDay && merged.indexOf(normalized.text) === -1) merged.push(normalized.text);
        });
        appData.dailyTasks = merged.map(function (text, index) {
            return { id: Date.now() + index, text: text, completed: false, isDefault: DEFAULT_TASKS.indexOf(text) > -1 };
        });
        appData.dailyTasksDate = todayStr;
        saveData();
    }
    renderDailyTasks();
    var addBtn=document.getElementById('add-task-btn'), modal=document.getElementById('task-modal'), cancelBtn=document.getElementById('cancel-task-btn'), saveBtn=document.getElementById('save-task-btn'), taskInput=document.getElementById('task-text-input'), recurrenceInput=document.getElementById('task-recurrence-input'), recurrenceDayWrap=document.getElementById('task-recurrence-day-wrap'), recurrenceDayInput=document.getElementById('task-recurrence-day-input');
    function syncRecurrenceDayVisibility() {
        if (!recurrenceDayWrap || !recurrenceInput) return;
        recurrenceDayWrap.classList.toggle('hidden', recurrenceInput.value !== 'weekly');
    }
    if (recurrenceInput && recurrenceInput.getAttribute('data-bound') !== '1') {
        recurrenceInput.setAttribute('data-bound', '1');
        recurrenceInput.addEventListener('change', syncRecurrenceDayVisibility);
    }
    if(addBtn) addBtn.addEventListener('click',function(){
        if(taskInput)taskInput.value='';
        if(recurrenceInput) recurrenceInput.value='none';
        if(recurrenceDayInput) recurrenceDayInput.value = String(todayDay);
        syncRecurrenceDayVisibility();
        if(modal){modal.style.display='flex';modal.classList.remove('hidden');}
        if(taskInput)taskInput.focus();
    });
    if(cancelBtn) cancelBtn.addEventListener('click',function(){if(modal){modal.style.display='none';modal.classList.add('hidden');}});
    if(saveBtn) saveBtn.addEventListener('click',function(){
        var t=taskInput?taskInput.value.trim():'';
        var recurrence = recurrenceInput ? recurrenceInput.value : 'none';
        var recurrenceDay = recurrenceDayInput ? Number(recurrenceDayInput.value) : 1;
        if(!t) return;
        appData.dailyTasks.push({id:Date.now(),text:t,completed:false,isDefault:false});
        if (recurrence === 'daily' && appData.recurringTemplates.daily.indexOf(t) === -1) appData.recurringTemplates.daily.push(t);
        if (recurrence === 'weekly') {
            var exists = appData.recurringTemplates.weekly.some(function (template) {
                var normalized = normalizeWeeklyTemplate(template);
                return normalized && normalized.text === t && normalized.day === recurrenceDay;
            });
            if (!exists) appData.recurringTemplates.weekly.push({ text: t, day: recurrenceDay });
        }
        saveData();
        renderDailyTasks();
        if(modal){modal.style.display='none';modal.classList.add('hidden');}
    });
    syncRecurrenceDayVisibility();
    updateTaskMissedAlert();
    updateStreakDisplay();
}

function renderDailyTasks() {
    var list=document.getElementById('task-list'); if(!list||!appData.dailyTasks)return; list.innerHTML='';
    appData.dailyTasks.forEach(function(task){
        var item=document.createElement('div'); item.className='task-item'+(task.completed?' completed':'');
        var cb=document.createElement('button'); cb.className='task-checkbox'+(task.completed?' checked':''); cb.innerHTML=task.completed?'<i class="fa-solid fa-check"></i>':''; cb.onclick=function(){toggleTask(task.id);};
        var ts=document.createElement('span'); ts.className='task-item-text'; ts.innerText=task.text;
        item.appendChild(cb); item.appendChild(ts);
        if(!task.isDefault){var db=document.createElement('button');db.className='task-delete-btn';db.innerHTML='<i class="fa-solid fa-xmark"></i>';db.onclick=function(){deleteTask(task.id);};item.appendChild(db);}
        list.appendChild(item);
    });
    updateTaskProgress();
}

function toggleTask(id){if(!appData.dailyTasks)return;for(var i=0;i<appData.dailyTasks.length;i++){if(appData.dailyTasks[i].id===id){appData.dailyTasks[i].completed=!appData.dailyTasks[i].completed;if(appData.dailyTasks[i].completed)addXP(15);break;}}saveData();renderDailyTasks();var allDone=appData.dailyTasks.every(function(t){return t.completed;});if(allDone&&appData.dailyTasks.length>0){var ts=new Date().toISOString().split('T')[0];if(appData.lastStreakDate!==ts){appData.streak++;appData.lastStreakDate=ts;saveData();updateStreakDisplay();}}checkBadges();}
function deleteTask(id){if(!appData.dailyTasks)return;appData.dailyTasks=appData.dailyTasks.filter(function(t){return t.id!==id;});saveData();renderDailyTasks();}
function updateTaskProgress(){if(!appData.dailyTasks||appData.dailyTasks.length===0)return;var c=appData.dailyTasks.filter(function(t){return t.completed;}).length,total=appData.dailyTasks.length,pct=Math.round((c/total)*100);var f=document.getElementById('task-progress-fill'),t=document.getElementById('task-progress-text');if(f)f.style.width=pct+'%';if(t)t.innerText=pct+'%';}
function updateStreakDisplay(){var el=document.getElementById('streak-count');if(el)el.innerText=appData.streak;}
function updateTaskMissedAlert() {
    var alertEl = document.getElementById('task-missed-alert');
    var countEl = document.getElementById('task-missed-count');
    if (!alertEl || !countEl) return;
    countEl.innerText = appData.taskMissedCount || 0;
    alertEl.classList.toggle('hidden', !appData.taskMissedCount);
}

// ======================== Badges / XP (Feature 7: Expanded) ========================
function initBadges() {
    renderBadges();
    var closeBtn = document.getElementById('badge-notif-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { var o=document.getElementById('badge-notification'); if(o){o.style.display='none';o.classList.add('hidden');} });
}

function renderBadges() {
    var grid = document.getElementById('badge-grid'); if (!grid) return; grid.innerHTML = '';
    BADGE_DEFINITIONS.forEach(function (badge) {
        var isUnlocked = appData.badges.indexOf(badge.id) > -1;
        var card = document.createElement('div'); card.className = 'badge-card ' + (isUnlocked ? 'unlocked' : 'locked');
        var si = document.createElement('div');
        if (isUnlocked) { si.className='badge-check-icon'; si.innerHTML='<i class="fa-solid fa-circle-check"></i>'; } else { si.className='badge-lock-icon'; si.innerHTML='<i class="fa-solid fa-lock"></i>'; }
        var ic = document.createElement('div'); ic.className='badge-icon'; ic.innerText=badge.icon;
        var nm = document.createElement('div'); nm.className='badge-name'; nm.innerText=badge.name;
        var ds = document.createElement('div'); ds.className='badge-desc'; ds.innerText=badge.desc;
        card.appendChild(si); card.appendChild(ic); card.appendChild(nm); card.appendChild(ds); grid.appendChild(card);
    });
}

function addXP(amount) { appData.xp += amount; var nl=Math.floor(appData.xp/100)+1; if(nl>appData.level) appData.level=nl; saveData(); updateLevelDisplay(); }
function updateLevelDisplay() {
    var ld=document.getElementById('xp-level-display'),xt=document.getElementById('xp-text'),xf=document.getElementById('xp-bar-fill'),xd=document.getElementById('xp-total-display'),nl=document.getElementById('nav-level-text');
    var cx=appData.xp%100,pct=(cx/100)*100;
    if(ld)ld.innerText=appData.level;if(xt)xt.innerText=cx+' / 100 XP';if(xf)xf.style.width=pct+'%';if(xd)xd.innerText=appData.xp;if(nl)nl.innerText=appData.level;
}

function checkBadges() {
    var nb = [];
    if (appData.totalQuestionsAdded >= 1 && appData.badges.indexOf('first_step') === -1) nb.push('first_step');
    if (appData.totalQuestionsAdded >= 100 && appData.badges.indexOf('q_100') === -1) nb.push('q_100');
    if (appData.totalQuestionsSolved >= 10 && appData.badges.indexOf('solver') === -1) nb.push('solver');
    if (appData.totalFocusMinutes >= 300 && appData.badges.indexOf('focus_master') === -1) nb.push('focus_master');
    if (appData.streak >= 3 && appData.badges.indexOf('chain_3') === -1) nb.push('chain_3');
    if (appData.streak >= 7 && appData.badges.indexOf('chain_lord') === -1) nb.push('chain_lord');
    if (appData.examResults.length > 0) {
        var avg = appData.examResults.reduce(function(s,r){return s+r.total;},0)/appData.examResults.length;
        if (avg >= 80 && appData.badges.indexOf('rising') === -1) nb.push('rising');
        var lastExam = appData.examResults[appData.examResults.length - 1];
        if (lastExam) {
            if (lastExam.tarih >= 20 && appData.badges.indexOf('tarih_kurdu') === -1) nb.push('tarih_kurdu');
            if (lastExam.vat >= 20 && appData.badges.indexOf('vatandaslik_prof') === -1) nb.push('vatandaslik_prof');
            if (lastExam.turkce >= 30 && appData.badges.indexOf('turkce_usta') === -1) nb.push('turkce_usta');
            if (lastExam.mat >= 25 && appData.badges.indexOf('mat_deha') === -1) nb.push('mat_deha');
        }
    }
    if (appData.examResults.some(function(r){return r.total>=90;}) && appData.badges.indexOf('perfectionist') === -1) nb.push('perfectionist');
    if (nb.length > 0) {
        nb.forEach(function(bid){ awardBadge(bid); });
        var others = BADGE_DEFINITIONS.filter(function(b){return b.id!=='legend';});
        if (others.every(function(b){return appData.badges.indexOf(b.id)>-1;}) && appData.badges.indexOf('legend')===-1) setTimeout(function(){awardBadge('legend');},2000);
    }
}

function awardBadge(bid) {
    if (appData.badges.indexOf(bid) > -1) return; appData.badges.push(bid);
    var badge = null; for(var i=0;i<BADGE_DEFINITIONS.length;i++){if(BADGE_DEFINITIONS[i].id===bid){badge=BADGE_DEFINITIONS[i];break;}}
    if (badge) { addXP(badge.xpReward); showBadgeNotification(badge); } saveData(); renderBadges();
}

function showBadgeNotification(badge) {
    var o=document.getElementById('badge-notification'),ic=document.getElementById('badge-notif-icon'),nm=document.getElementById('badge-notif-name'),ds=document.getElementById('badge-notif-desc'),xp=document.getElementById('badge-notif-xp');
    if(!o)return; if(ic)ic.innerText=badge.icon; if(nm)nm.innerText=badge.name; if(ds)ds.innerText=badge.desc; if(xp)xp.innerText='+'+badge.xpReward+' XP';
    o.style.display='flex'; o.classList.remove('hidden'); launchConfetti();
}

// ======================== Sanal Civan Chat Bot (Feature 1: Active) ========================
function initChatbotLegacy() {
    var toggleBtn=document.getElementById('chat-toggle-btn'), chatWindow=document.getElementById('chat-window'), closeBtn=document.getElementById('chat-close-btn');
    var chatInput=document.getElementById('chat-input'), sendBtn=document.getElementById('chat-send-btn'), msgContainer=document.getElementById('chat-messages');

    function openChat(){chatWindow.style.display='flex';chatWindow.classList.remove('hidden');toggleBtn.classList.add('active');scrollChat();}
    function closeChat(){chatWindow.style.display='none';chatWindow.classList.add('hidden');toggleBtn.classList.remove('active');}
    function scrollChat(){if(msgContainer)setTimeout(function(){msgContainer.scrollTop=msgContainer.scrollHeight;},100);}

    if(toggleBtn) toggleBtn.addEventListener('click',function(){chatWindow.classList.contains('hidden')?openChat():closeChat();});
    if(closeBtn) closeBtn.addEventListener('click',closeChat);

    async function fetchSanalCivanResponse(userMessage) {
        var moodProfile = getMoodProfile(appState.mood);
        var payload = {
            message: userMessage,
            mood: appState.mood,
            moodLabel: moodProfile.label,
            context: {
                currentNet: appData.currentNet || 0,
                totalFocusMinutes: appData.totalFocusMinutes || 0,
                pendingTaskCount: Array.isArray(appData.dailyTasks) ? appData.dailyTasks.filter(function (task) { return !task.completed; }).length : 0
            }
        };
        var result = await apiCall('/ai/chat', 'POST', payload, { force: true });
        if (!result || result.ok !== true || typeof result.reply !== 'string') return null;
        return {
            reply: result.reply.trim(),
            mode: result.mode || 'fallback',
            errorCode: result.errorCode || '',
            errorMessage: result.errorMessage || ''
        };
    }

    function analyzeMessage(text) {
        var lowerText = text.toLowerCase();
        var moodProfile = getMoodProfile(appState.mood);
        
        // Duygusal & Motivasyon Analizi
        if (/yoruldum|ağlayacağım|pes|yapamıyorum|bıktım|tükendim|olmuyor/i.test(lowerText)) {
            return "Kraliçem... Seni çok iyi anlıyorum. Bazen yolun sonu hiç gelmeyecekmiş gibi hissedebilirsin. Gözyaşların, yorgunluğun, verdiğin bu büyük emeğin bir kanıtı aslında. Hiçbir başarı kolay kazanılmıyor. Ama o atanma haberini aldığın gün, bugünkü gözyaşlarına gülümseyerek bakacaksın. Lütfen kendine haksızlık etme. Şimdi derin bir nefes al, kapat kitapları, sevdiğin bir müziği aç ve sadece dinlen. Çünkü sen pes etmeyecek kadar güçlüsün ve harikalar yaratacaksın. Ben her zaman yanındayım! ❤️👑";
        }
        
        // Ders Odaklı: Tarih
        if (lowerText.includes("tarih")) {
            return "Tarih dersi gözünü korkutmasın! Özellikle Çağdaş Türk Tarihi ve İnkılap Tarihi kısımlarına çok dikkat etmeliyiz. Sana tavsiyem olayları ezberlemek yerine kronolojik bir hikaye gibi kafanda canlandırman. Hadi bugün beraber Osmanlı Kültür ve Medeniyeti'nden bir test patlatalım! 📜🇹🇷";
        }
        
        // Ders Odaklı: Coğrafya
        if (lowerText.includes("coğrafya")) {
            return "Coğrafya demek harita demektir! Dağları, nehirleri ezberlerken mutlaka dilsiz harita kullanıp üzerine kendin yaz. Bir de madenler ve tarım ürünleri denemelerde hep çıkar, oraya özel bir tekrar şart. Unutma, Türkiye'nin her köşesini bilmek sana net kazandırır! 🗺️🏔️";
        }
        
        // Ders Odaklı: Matematik
        if (lowerText.includes("matematik") || lowerText.includes("mat ")) {
            return "Matematik pratik işidir Kraliçem! Yapamadığın bir soru olduğunda üzerinde saatlerce durma, çözüme bak, mantığını anla ve geç. Özellikle problemler konusundan her gün 10 soru çözmek seni rakiplerinin çok önüne geçirecektir. Sen bu sayıların hakkından gelirsin! 🧮🧮";
        }

        // Genel varsayılan
        if (/plan|bugün ne yapayım|nasıl çalışayım|program/i.test(lowerText)) {
            return 'Ruh haline göre önerim: ' + moodProfile.coachHint;
        }
        return CHATBOT_RESPONSES[Math.floor(Math.random() * CHATBOT_RESPONSES.length)];
    }

    async function sendMessage() {
        var text = chatInput ? chatInput.value.trim() : '';
        if (!text) return;
        var startedAt = Date.now();
        
        // Add user message
        addChatBubble('user', 'Narin', text);
        chatInput.value = '';
        scrollChat();
        
        // Show typing indicator
        var typingEl = document.createElement('div');
        typingEl.className = 'chat-bubble bot';
        var typingName = document.createElement('div');
        typingName.className = 'chat-bubble-name';
        typingName.innerText = 'Sanal Civan';
        var typingDots = document.createElement('div');
        typingDots.className = 'chat-typing';
        typingDots.innerHTML = '<span></span><span></span><span></span>';
        typingEl.appendChild(typingName);
        typingEl.appendChild(typingDots);
        if (msgContainer) msgContainer.appendChild(typingEl);
        scrollChat();
        
        // AI response fetch or fallback
        var aiResult = await fetchSanalCivanResponse(text);
        var reply;
        if (!aiResult) {
            reply = analyzeMessage(text);
        } else {
            reply = aiResult.reply;
            if (typeof aiResult.mode === 'string' && aiResult.mode.indexOf('_error') > -1) {
                var token = (aiResult.errorCode || '') + '|' + (aiResult.errorMessage || '');
                if (token !== LAST_AI_WARNING_TOKEN) {
                    var detail = aiResult.errorCode ? (' (' + aiResult.errorCode + ')') : '';
                    reply += '\n\nNot: Gerçek model şu anda kullanılamıyor' + detail + '. Geçici olarak yerel koç modu aktif.';
                    LAST_AI_WARNING_TOKEN = token;
                }
            }
        }

        // Bot reply with minimal typing delay
        var elapsed = Date.now() - startedAt;
        var wait = Math.max(80, 180 - elapsed);
        setTimeout(function () {
            if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
            addChatBubble('bot', 'Sanal Civan', reply);
            scrollChat();
        }, wait);
    }

    function addChatBubble(type, name, text) {
        if (!msgContainer) return;
        var bubble = document.createElement('div'); bubble.className = 'chat-bubble ' + type;
        var nameEl = document.createElement('div'); nameEl.className = 'chat-bubble-name'; nameEl.innerText = name;
        var pEl = document.createElement('p'); pEl.innerText = text;
        bubble.appendChild(nameEl); bubble.appendChild(pEl); msgContainer.appendChild(bubble);
    }

    if(sendBtn) sendBtn.addEventListener('click', sendMessage);
    if(chatInput) chatInput.addEventListener('keydown', function(e) { if(e.key==='Enter') { e.preventDefault(); sendMessage(); } });
}

// ======================== Coach Panel (Feature 5) ========================
function initCoachPanel() {
    var logo = document.getElementById('nav-brand-logo');
    var modal = document.getElementById('coach-panel-modal');
    var closeBtn = document.getElementById('close-coach-panel');
    var passwordInput = document.getElementById('coach-password-input');
    var passwordBtn = document.getElementById('coach-password-btn');
    var passwordError = document.getElementById('coach-password-error');
    var passwordInfo = document.getElementById('coach-password-info');
    var passwordGate = document.getElementById('coach-password-gate');
    var panelContent = document.getElementById('coach-panel-content');
    var goalInput = document.getElementById('coach-goal-input');
    var saveGoalBtn = document.getElementById('coach-save-goal');
    var saveFeedback = document.getElementById('coach-save-feedback');

    var clickCount = 0, clickTimer = null;
    var isAuthenticating = false;

    function openCoachModal() {
        if (passwordGate) passwordGate.style.display = 'block';
        if (panelContent) { panelContent.style.display = 'none'; panelContent.classList.add('hidden'); }
        if (passwordError) passwordError.classList.add('hidden');
        if (passwordInfo) {
            passwordInfo.classList.add('hidden');
            passwordInfo.innerText = '';
        }
        if (passwordInput) passwordInput.value = '';
        if (modal) { modal.style.display = 'flex'; modal.classList.remove('hidden'); }
    }

    if (logo) {
        logo.addEventListener('click', function () {
            clickCount++;
            if (clickTimer) clearTimeout(clickTimer);
            clickTimer = setTimeout(function () { clickCount = 0; }, 1000);
            if (clickCount >= 3) {
                clickCount = 0;
                openCoachModal();
            }
        });
    }

    var floatingBtn = document.getElementById('koc-giris-btn');
    if (floatingBtn) {
        floatingBtn.addEventListener('click', function() {
            openCoachModal();
        });
    }

    if (closeBtn) closeBtn.addEventListener('click', function () { if(modal){modal.style.display='none';modal.classList.add('hidden');} });
    if (passwordBtn) passwordBtn.addEventListener('click', async function () {
        if (isAuthenticating) return;
        var pw = passwordInput ? passwordInput.value : '';
        if (!pw) return;
        isAuthenticating = true;
        var originalText = passwordBtn.innerText;
        passwordBtn.disabled = true;
        passwordBtn.innerText = 'Kontrol...';
        if (passwordError) passwordError.classList.add('hidden');
        if (passwordInfo) passwordInfo.classList.add('hidden');

        var auth = await authenticateCoachPassword(pw);
        if (auth.ok) {
            if(passwordGate) passwordGate.style.display = 'none';
            if(panelContent) { panelContent.style.display = 'block'; panelContent.classList.remove('hidden'); }
            if(goalInput) goalInput.value = appData.coachGoal || '';
            if (passwordError) passwordError.classList.add('hidden');
            if (passwordInfo && auth.reason === 'offline_mode') {
                passwordInfo.innerText = 'Backend kapalı. Yerel yedek şifre ile giriş yapıldı.';
                passwordInfo.classList.remove('hidden');
            }
        } else {
            if (auth.reason === 'blocked') {
                if (passwordInfo) {
                    var until = auth.blockedUntil ? new Date(auth.blockedUntil) : null;
                    var untilText = until && !isNaN(until.getTime()) ? until.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'birkaç dakika';
                    passwordInfo.innerText = 'Çok fazla yanlış deneme. ' + untilText + ' saatine kadar bekleyin.';
                    passwordInfo.classList.remove('hidden');
                }
            } else if (auth.reason === 'api_offline') {
                if (passwordInfo) {
                    passwordInfo.innerText = 'Sunucuya ulaşılamadı. Canlı yayında ise Vercel ortam değişkenlerini ve /api fonksiyonlarını kontrol et.';
                    passwordInfo.classList.remove('hidden');
                }
            } else if (passwordError) {
                passwordError.classList.remove('hidden');
            }
        }
        passwordBtn.disabled = false;
        passwordBtn.innerText = originalText;
        isAuthenticating = false;
    });
    if(passwordInput) passwordInput.addEventListener('keydown', function(e) { if(e.key==='Enter') { e.preventDefault(); if (passwordBtn) passwordBtn.click(); } });

    if (saveGoalBtn) saveGoalBtn.addEventListener('click', function () {
        var goal = goalInput ? goalInput.value.trim() : '';
        if (goal) {
            appData.coachGoal = goal; saveData();
            var goalEl = document.getElementById('coach-daily-goal');
            if (goalEl) goalEl.innerText = goal;
            if(saveFeedback) { saveFeedback.classList.remove('hidden'); setTimeout(function(){saveFeedback.classList.add('hidden');},2000); }
        }
    });
}

// ======================== ÖSYM Simulator ========================
function initOSYMSimulator() {
    var triggerBtn=document.getElementById('osym-trigger-btn'), modal=document.getElementById('osym-modal'), closeBtn=document.getElementById('osym-close-btn');
    if(!triggerBtn||!modal) return;
    triggerBtn.addEventListener('click',function(){modal.style.display='flex';modal.classList.remove('hidden');launchOSYMConfetti();});
    if(closeBtn) closeBtn.addEventListener('click',function(){modal.style.display='none';modal.classList.add('hidden');var c=document.getElementById('osym-confetti-container');if(c)c.innerHTML='';});
    modal.addEventListener('click',function(e){if(e.target===modal||e.target.classList.contains('osym-modal-content')){modal.style.display='none';modal.classList.add('hidden');var c=document.getElementById('osym-confetti-container');if(c)c.innerHTML='';}});
}

function launchOSYMConfetti() {
    var c=document.getElementById('osym-confetti-container'); if(!c)return; c.innerHTML='';
    var colors=['#22c55e','#e50914','#fbbf24','#3b82f6','#a855f7','#f97316','#ec4899','#14b8a6'];
    for(var i=0;i<120;i++){var p=document.createElement('div');p.className='confetti-piece';p.style.left=Math.random()*100+'%';p.style.backgroundColor=colors[Math.floor(Math.random()*colors.length)];p.style.animationDelay=Math.random()*3+'s';p.style.animationDuration=(2.5+Math.random()*3)+'s';var r=Math.random();if(r>0.5){p.style.borderRadius='50%';var s=6+Math.random()*8;p.style.width=s+'px';p.style.height=s+'px';}else{p.style.width=(4+Math.random()*12)+'px';p.style.height=(6+Math.random()*14)+'px';}c.appendChild(p);}
    setTimeout(function(){c.innerHTML='';},6000);
}

// ======================== API Layer ========================
function isPrivateNetworkHost(host) {
    if (!host) return false;
    if (host === 'localhost' || host === '127.0.0.1') return true;
    if (/\.local$/i.test(host)) return true;
    if (!/^\d+\.\d+\.\d+\.\d+$/.test(host)) return false;
    if (/^10\./.test(host)) return true;
    if (/^192\.168\./.test(host)) return true;
    var match = host.match(/^172\.(\d{1,2})\./);
    if (!match) return false;
    var secondOctet = Number(match[1]);
    return secondOctet >= 16 && secondOctet <= 31;
}

function resolveApiBase() {
    var stored = '';
    try { stored = localStorage.getItem('p3CoachApiBase') || ''; } catch (e) { stored = ''; }
    if (stored) return stored.replace(/\/$/, '');

    if (typeof window !== 'undefined' && window.__P3_COACH_CONFIG__ && window.__P3_COACH_CONFIG__.apiBase) {
        return String(window.__P3_COACH_CONFIG__.apiBase).replace(/\/$/, '');
    }

    var queryMatch = typeof window !== 'undefined' && window.location && window.location.search
        ? window.location.search.match(/[?&]apiBase=([^&]+)/)
        : null;
    if (queryMatch && queryMatch[1]) {
        try {
            return decodeURIComponent(queryMatch[1]).replace(/\/$/, '');
        } catch (e) {
            return queryMatch[1].replace(/\/$/, '');
        }
    }

    if (typeof window !== 'undefined' && window.location && /^https?:$/.test(window.location.protocol)) {
        var host = window.location.hostname;
        var proto = window.location.protocol;
        var isLocalHost = host === 'localhost' || host === '127.0.0.1';
        if (isLocalHost) return proto + '//localhost:8080/api';
        if (isPrivateNetworkHost(host)) return proto + '//' + host + ':8080/api';
        return window.location.origin.replace(/\/$/, '') + '/api';
    }

    return 'http://localhost:8080/api';
}

var API_BASE = resolveApiBase();
var API_AVAILABLE = null; // null=unknown, true/false
var API_LAST_FAILURE_AT = 0;
var API_RETRY_COOLDOWN_MS = 4000;

async function apiCall(path, method, body, options) {
    var optsInput = options || {};
    var force = !!optsInput.force;
    var timeoutMs = typeof optsInput.timeoutMs === 'number' && optsInput.timeoutMs > 0 ? optsInput.timeoutMs : 9000;
    var now = Date.now();
    if (!force && API_AVAILABLE === false && now - API_LAST_FAILURE_AT < API_RETRY_COOLDOWN_MS) return null;
    var timeoutId = null;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    try {
        var opts = { method: method || 'GET', headers: { 'Content-Type': 'application/json' } };
        if (body) opts.body = JSON.stringify(body);
        if (controller) {
            opts.signal = controller.signal;
            timeoutId = setTimeout(function () { controller.abort(); }, timeoutMs);
        }
        var res = await fetch(API_BASE + path, opts);
        if (timeoutId) clearTimeout(timeoutId);
        if (!res.ok) {
            // 4xx sunucunun ayakta olduğunu gösterir: sadece o uç nokta yok ya da istek hatalı.
            // Bu durumda tüm API'yi kapalı işaretleyip diğer çağrıları da bekletmiyoruz.
            if (res.status >= 500) {
                API_AVAILABLE = false;
                API_LAST_FAILURE_AT = Date.now();
            } else {
                API_AVAILABLE = true;
                API_LAST_FAILURE_AT = 0;
            }
            return null;
        }
        API_AVAILABLE = true;
        API_LAST_FAILURE_AT = 0;
        return await res.json();
    } catch (e) {
        if (timeoutId) clearTimeout(timeoutId);
        API_AVAILABLE = false;
        API_LAST_FAILURE_AT = Date.now();
        return null;
    }
}

async function authenticateCoachPassword(password) {
    var result = await apiCall('/koc/login', 'POST', { password: password }, { force: true });
    if (result && result.ok === true) return { ok: true };
    if (result && result.reason === 'blocked') return { ok: false, reason: 'blocked', blockedUntil: result.blockedUntil || '' };
    // Sunucu geçerli bir cevap döndüyse şifre gerçekten yanlıştır.
    if (result) return { ok: false, reason: 'invalid_password' };

    // Cevap yok: ağ hatası, eksik /api fonksiyonu ya da 5xx. Yerel yedek şifreye izin ver.
    if (password === OFFLINE_COACH_PASSWORD) return { ok: true, reason: 'offline_mode' };
    return { ok: false, reason: 'api_offline' };
}

// ======================== Welcome Screen (Feature 5) ========================
function initWelcomeScreen() {
    var overlay = document.getElementById('welcome-overlay');
    var greetEl = document.getElementById('welcome-greeting');
    if (!overlay) return;
    if (window.sessionStorage && window.sessionStorage.getItem('p3CoachWelcomed') === '1') {
        overlay.classList.add('hidden');
        overlay.style.display = 'none';
        return;
    }
    var h = new Date().getHours();
    var greeting = h < 6 ? 'İyi Geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi Çalışmalar' : 'İyi Akşamlar';
    if (greetEl) greetEl.innerText = greeting;
    // Auto-hide after animation (3.6s = 2.8s delay + 0.8s fade)
    setTimeout(function () {
        overlay.classList.add('hidden');
        overlay.style.display = 'none';
        if (window.sessionStorage) window.sessionStorage.setItem('p3CoachWelcomed', '1');
    }, 3800);
}

// ======================== Narin'in Görevleri (Civan'ın Atadığı Görevler) ========================
var narinGorevData = [];

function initNarinGorevler() {
    loadNarinGorevler();
}

function loadNarinGorevler() {
    narinGorevData = Array.isArray(appState.coachTasks) ? appState.coachTasks.map(normalizeCoachTask) : [];
    appState.coachTasks = narinGorevData;
    renderNarinGorevler();
}

function startOfDay(dateValue) {
    var date = new Date(dateValue);
    if (isNaN(date.getTime())) return null;
    date.setHours(0, 0, 0, 0);
    return date;
}

function gorevPriorityRank(priority) {
    if (priority === 'high') return 3;
    if (priority === 'medium') return 2;
    return 1;
}

function isGorevOverdue(gorev) {
    if (!gorev || gorev.tamamlandi || !gorev.dueDate) return false;
    var due = startOfDay(gorev.dueDate);
    if (!due) return false;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
}

function comparePendingGorev(a, b) {
    var overdueA = isGorevOverdue(a) ? 1 : 0;
    var overdueB = isGorevOverdue(b) ? 1 : 0;
    if (overdueA !== overdueB) return overdueB - overdueA;

    var priorityDiff = gorevPriorityRank(b.priority) - gorevPriorityRank(a.priority);
    if (priorityDiff !== 0) return priorityDiff;

    var dueA = a.dueDate ? startOfDay(a.dueDate) : null;
    var dueB = b.dueDate ? startOfDay(b.dueDate) : null;
    if (dueA && dueB) {
        var dueDiff = dueA.getTime() - dueB.getTime();
        if (dueDiff !== 0) return dueDiff;
    } else if (dueA && !dueB) {
        return -1;
    } else if (!dueA && dueB) {
        return 1;
    }

    return new Date(b.atanmaTarihi || 0).getTime() - new Date(a.atanmaTarihi || 0).getTime();
}

function compareCompletedGorev(a, b) {
    return new Date(b.tamamlanmaTarihi || b.atanmaTarihi || 0).getTime() - new Date(a.tamamlanmaTarihi || a.atanmaTarihi || 0).getTime();
}

function formatDueDateLabel(dueDate) {
    if (!dueDate) return '';
    var parsed = startOfDay(dueDate);
    if (!parsed) return '';
    return parsed.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function priorityLabel(priority) {
    if (priority === 'high') return 'Yüksek';
    if (priority === 'low') return 'Düşük';
    return 'Orta';
}

function renderNarinGorevler() {
    var list = document.getElementById('civan-gorev-list');
    var empty = document.getElementById('civan-gorev-empty');
    var countEl = document.getElementById('civan-gorev-count');
    
    // Also update Focus Tab lists
    var focusList = document.getElementById('focus-civan-gorev-list');
    var focusEmpty = document.getElementById('focus-civan-gorev-empty');

    var pending = narinGorevData.filter(function(v) { return !v.tamamlandi; }).sort(comparePendingGorev);
    var completed = narinGorevData.filter(function(v) { return v.tamamlandi; }).sort(compareCompletedGorev);
    
    if (countEl) countEl.innerText = pending.length;
    
    if (list) {
        list.innerHTML = '';
        if (empty) empty.style.display = narinGorevData.length === 0 ? 'block' : 'none';

        pending.concat(completed).forEach(function(gorev) {
            list.appendChild(createGorevCard(gorev));
        });
    }

    if (focusList) {
        focusList.innerHTML = '';
        if (focusEmpty) focusEmpty.style.display = pending.length === 0 && completed.length > 0 ? 'block' : (narinGorevData.length===0 ? 'block' :'none');
        // Mostly want to see pending in focus mode
        pending.forEach(function(gorev) {
            focusList.appendChild(createGorevCard(gorev, true)); // pass true for small version
        });
        if(focusList.children.length === 0 && narinGorevData.length > 0) {
           if(focusEmpty) { focusEmpty.style.display = 'block'; focusEmpty.innerText = 'Tüm hedefler tamamlandı! 🎉'; }
        } else if (narinGorevData.length === 0) {
           if(focusEmpty) { focusEmpty.style.display = 'block'; focusEmpty.innerText = 'Henüz hedefin yok.'; }
        }
    }
    renderCoachVideoList();
}

function createGorevCard(gorev, isSmall) {
    var safeGorev = normalizeCoachTask(gorev);
    var overdue = isGorevOverdue(safeGorev);
    var dueLabel = formatDueDateLabel(safeGorev.dueDate);
    var card = document.createElement('div');
    card.className = 'video-gorev-card' + (safeGorev.tamamlandi ? ' completed' : '') + (overdue ? ' overdue' : '');
    card.style.transition = 'all 0.3s ease';

    var cb = document.createElement('button');
    cb.className = 'video-gorev-checkbox' + (safeGorev.tamamlandi ? ' checked' : '');
    cb.innerHTML = safeGorev.tamamlandi ? '<i class="fa-solid fa-check"></i>' : '';
    cb.onclick = function(e) { if (!gorev.tamamlandi) markGorevTamamlandi(gorev, e); };

    var info = document.createElement('div');
    info.className = 'video-gorev-info';
    
    var title = document.createElement('div');
    title.className = 'video-gorev-title';
    title.innerText = safeGorev.baslik;
    if (isSmall) title.style.fontSize = '0.8rem';

    if (safeGorev.tamamlandi) {
        title.style.textDecoration = 'line-through';
        title.style.opacity = '0.6';
    }

    var meta = document.createElement('div');
    meta.className = 'video-gorev-meta';

    var priorityEl = document.createElement('span');
    priorityEl.className = 'video-gorev-priority ' + (safeGorev.priority || 'medium');
    priorityEl.innerText = priorityLabel(safeGorev.priority);
    meta.appendChild(priorityEl);

    if (dueLabel) {
        var dueEl = document.createElement('span');
        dueEl.className = 'video-gorev-due';
        dueEl.innerText = overdue ? 'Gecikti: ' + dueLabel : 'Teslim: ' + dueLabel;
        meta.appendChild(dueEl);
    }

    info.appendChild(title);
    info.appendChild(meta);
    card.appendChild(cb);
    card.appendChild(info);
    return card;
}

function markGorevTamamlandi(gorev, event) {
    gorev.tamamlandi = true;
    gorev.tamamlanmaTarihi = new Date().toISOString();

    appState.coachTasks = narinGorevData;
    saveData();
    renderNarinGorevler();
    
    // Confetti effect
    launchConfetti();
    spawnParticles(event ? event.target : null, ['🎉','⭐','✅']);
    
    addXP(30);
    checkBadges();
}

// ======================== Coach Panel Enhanced (Feature 3) ========================
// (initCoachPanel already exists — we extend by overwriting it)
var _origInitCoachPanel = window.initCoachPanel;
window.initCoachPanel = function() {
    // Call original for password gate + goal save
    if (_origInitCoachPanel) _origInitCoachPanel();
    initCoachTabs();
    initCoachVideoAssign();
};

function initCoachTabs() {
    var tabs = document.querySelectorAll('.coach-tab');
    var panes = document.querySelectorAll('.coach-tab-pane');
    tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            tabs.forEach(function(t) { t.classList.remove('active'); });
            panes.forEach(function(p) { p.classList.remove('active'); });
            tab.classList.add('active');
            var targetId = 'coach-tab-' + tab.getAttribute('data-coach-tab');
            var targetPane = document.getElementById(targetId);
            if (targetPane) targetPane.classList.add('active');
            // Load data when switching to izleme tab
            if (tab.getAttribute('data-coach-tab') === 'izleme') loadCoachStats();
            if (tab.getAttribute('data-coach-tab') === 'video-ekle') renderCoachVideoList();
        });
    });
}

function renderCoachVideoList() {
    var list = document.getElementById('coach-video-history');
    if (!list) return;
    list.innerHTML = '';

    if (!Array.isArray(narinGorevData) || narinGorevData.length === 0) {
        list.innerHTML = '<p class="text-gray text-sm text-center">Henüz atanmış görev yok.</p>';
        return;
    }

    var sorted = narinGorevData.slice().sort(function (a, b) {
        return new Date(b.atanmaTarihi || 0).getTime() - new Date(a.atanmaTarihi || 0).getTime();
    });

    sorted.slice(0, 20).forEach(function (task) {
        var safeTask = normalizeCoachTask(task);
        var row = document.createElement('div');
        row.className = 'coach-list-item';

        var dueLabel = safeTask.dueDate ? formatDueDateLabel(safeTask.dueDate) : 'Tarihsiz';
        var statusLabel = safeTask.tamamlandi ? 'Tamamlandı' : (isGorevOverdue(safeTask) ? 'Gecikti' : 'Bekliyor');
        var priority = priorityLabel(safeTask.priority);

        var main = document.createElement('span');
        main.className = 'item-main';
        main.innerText = safeTask.baslik + ' · ' + priority + ' · ' + dueLabel;
        row.appendChild(main);

        var badge = document.createElement('span');
        badge.className = 'item-badge ' + (safeTask.tamamlandi ? 'badge-done' : 'badge-net');
        badge.innerText = statusLabel;
        row.appendChild(badge);

        list.appendChild(row);
    });
}

function initCoachVideoAssign() {
    var btn = document.getElementById('coach-gorev-ekle-btn');
    var feedback = document.getElementById('coach-gorev-feedback');
    var titleInput = document.getElementById('coach-gorev-adi');
    var priorityInput = document.getElementById('coach-gorev-priority');
    var dueDateInput = document.getElementById('coach-gorev-due-date');
    if (!btn) return;
    if (btn.getAttribute('data-bound') === '1') return;
    btn.setAttribute('data-bound', '1');

    btn.addEventListener('click', function() {
        var baslik = titleInput ? titleInput.value.trim() : '';
        var priority = priorityInput ? priorityInput.value : 'medium';
        var dueDate = dueDateInput ? dueDateInput.value : '';
        if (!baslik) return;

        var gorev = normalizeCoachTask({
            id: Date.now(),
            baslik: baslik,
            tamamlandi: false,
            atanmaTarihi: new Date().toISOString(),
            priority: priority,
            dueDate: dueDate || ''
        });

        narinGorevData.push(gorev);
        appState.coachTasks = narinGorevData;
        saveData();

        // Render instantly on Narin's screen
        renderNarinGorevler();

        if (titleInput) titleInput.value = '';
        if (priorityInput) priorityInput.value = 'medium';
        if (dueDateInput) dueDateInput.value = '';
        if (feedback) { feedback.classList.remove('hidden'); setTimeout(function(){feedback.classList.add('hidden');},2000); }
    });
}

async function loadCoachStats() {
    // Try API first
    var stats = await apiCall('/koc/ozet');
    if (stats) {
        var sd = document.getElementById('coach-stat-deneme'); if(sd) sd.innerText = stats.toplamDeneme;
        var ss = document.getElementById('coach-stat-soru'); if(ss) ss.innerText = stats.toplamSoru;
        var sc = document.getElementById('coach-stat-cozulen'); if(sc) sc.innerText = stats.cozulenSoru;
        var sv = document.getElementById('coach-stat-video'); if(sv) sv.innerText = stats.izlenenVideo;
    } else {
        // LocalStorage fallback
        var sd2 = document.getElementById('coach-stat-deneme'); if(sd2) sd2.innerText = appData.examResults.length;
        var ss2 = document.getElementById('coach-stat-soru'); if(ss2) ss2.innerText = appData.kanban.todo.length + appData.kanban.done.length;
        var sc2 = document.getElementById('coach-stat-cozulen'); if(sc2) sc2.innerText = appData.kanban.done.length;
        var sv2 = document.getElementById('coach-stat-video'); if(sv2) sv2.innerText = narinGorevData.filter(function(v){return v.tamamlandi;}).length;
    }
    renderCoachDenemeList();
    renderCoachSoruList();
}

function renderCoachDenemeList() {
    var list = document.getElementById('coach-deneme-list');
    if (!list) return;
    list.innerHTML = '';
    var results = appData.examResults;
    if (results.length === 0) { list.innerHTML = '<p class="text-gray text-sm text-center">Henüz deneme yok.</p>'; return; }
    results.slice(0, 10).forEach(function(r) {
        var item = document.createElement('div');
        item.className = 'coach-list-item';
        item.innerHTML = '<span class="item-main">Tür:' + r.turkce + ' Mat:' + r.mat + ' Tar:' + r.tarih + ' Coğ:' + r.cog + ' Vat:' + r.vat + '</span>' +
            '<span class="item-badge badge-net">' + r.total.toFixed(1) + ' net</span>';
        list.appendChild(item);
    });
}

function renderCoachSoruList() {
    var list = document.getElementById('coach-soru-list');
    if (!list) return;
    list.innerHTML = '';
    var all = appData.kanban.todo.concat(appData.kanban.done);
    if (all.length === 0) { list.innerHTML = '<p class="text-gray text-sm text-center">Henüz soru yok.</p>'; return; }
    all.slice(0, 15).forEach(function(q) {
        var isDone = appData.kanban.done.some(function(d) { return d.id === q.id; });
        var item = document.createElement('div');
        item.className = 'coach-list-item';
        item.innerHTML = '<span class="item-main">[' + (q.branch || '') + '] ' + q.text.substring(0, 40) + (q.text.length > 40 ? '...' : '') + '</span>' +
            '<span class="item-badge ' + (isDone ? 'badge-done' : 'badge-net') + '">' + (isDone ? '✓ Çözüldü' : q.difficulty) + '</span>';
        list.appendChild(item);
    });
}

// ======================== Micro-Interactions (Feature 5) ========================
function initMicroInteractions() {
    // Add particle burst to important buttons
    document.addEventListener('click', function(e) {
        var btn = e.target.closest('.primary-btn, .move-btn, .task-checkbox, #habit-btn');
        if (btn) {
            var emojis = ['❤️','⭐','✨','🔥'];
            spawnParticles(btn, emojis);
        }
    });
}

function spawnParticles(target, emojis) {
    if (!target) return;
    var rect = target.getBoundingClientRect();
    var container = document.createElement('div');
    container.className = 'particle-container';
    container.style.left = (rect.left + rect.width / 2) + 'px';
    container.style.top = (rect.top + rect.height / 2) + 'px';
    container.style.position = 'fixed';
    for (var i = 0; i < 6; i++) {
        var p = document.createElement('div');
        p.className = 'particle';
        p.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        var angle = Math.random() * Math.PI * 2;
        var dist = 30 + Math.random() * 40;
        p.style.setProperty('--px', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--py', Math.sin(angle) * dist + 'px');
        container.appendChild(p);
    }
    document.body.appendChild(container);
    setTimeout(function() { if (container.parentNode) container.parentNode.removeChild(container); }, 1000);
}

MOTIVATION_QUOTES = [
    'Başarı, her gün tekrarlanan küçük çabaların toplamıdır.',
    'Bugün kurduğun düzen, sınav günündeki rahatlığını belirler.',
    'Uzun programdan çok düzenli tekrar ve soru analizi fark yaratır.',
    'Küçük ama istikrarlı adımlar net artışını getirir.',
    'Zorlandığın konu, doğru yöntemle çalışıldığında en büyük ilerleme alanına dönüşür.',
    'Bugün tek bir işi iyi yapmak, dağınık beş işten daha değerlidir.',
    'Yanlışların, bir sonraki doğruyu hızlandıran veridir.',
    'Ritmi korumak, mükemmel olmaktan daha önemlidir.'
];

CHATBOT_RESPONSES = [
    'Sorunu biraz netleştir; sana kısa ve uygulanabilir bir plan çıkarayım.',
    'İstersen konu adını yaz. O konu için tekrar, soru ve analiz sırasını netleştireyim.',
    'Uzun motivasyon yerine uygulanabilir adımlar kurmak daha faydalı olur. Nerede takıldığını yaz.',
    'Bir dersi seç ve neyin zor geldiğini söyle; sana sade bir çözüm planı hazırlayayım.'
];

function initChatbot() {
    var toggleBtn = document.getElementById('chat-toggle-btn');
    var chatWindow = document.getElementById('chat-window');
    var closeBtn = document.getElementById('chat-close-btn');
    var clearBtn = document.getElementById('chat-clear-btn');
    var chatInput = document.getElementById('chat-input');
    var sendBtn = document.getElementById('chat-send-btn');
    var msgContainer = document.getElementById('chat-messages');
    var suggestionButtons = document.querySelectorAll('.chat-suggestion-btn');
    var isReplyPending = false;

    if (toggleBtn && toggleBtn.parentNode !== document.body) {
        document.body.appendChild(toggleBtn);
    }
    if (chatWindow && chatWindow.parentNode !== document.body) {
        document.body.appendChild(chatWindow);
    }
    var welcomeMessage = 'Canım, neye sıkıştıysan bana yaz. Birlikte sakin sakin çözeriz.';

    function openChat() {
        if (!chatWindow || !toggleBtn) return;
        chatWindow.style.display = 'flex';
        chatWindow.style.opacity = '1';
        chatWindow.style.transform = 'translateY(0) scale(1)';
        chatWindow.classList.remove('hidden');
        document.body.classList.add('chat-open');
        toggleBtn.classList.add('active');
        scrollChat();
    }

    function closeChat() {
        if (!chatWindow || !toggleBtn) return;
        chatWindow.style.opacity = '1';
        chatWindow.style.transform = 'translateY(0) scale(1)';
        chatWindow.style.display = 'none';
        chatWindow.classList.add('hidden');
        document.body.classList.remove('chat-open');
        toggleBtn.classList.remove('active');
    }

    function scrollChat() {
        if (!msgContainer) return;
        setTimeout(function () {
            msgContainer.scrollTop = msgContainer.scrollHeight;
        }, 80);
    }

    function getChatHistory() {
        if (!Array.isArray(appState.chatHistory)) appState.chatHistory = [];
        return appState.chatHistory;
    }

    function getApiHistory() {
        return getChatHistory()
            .slice(-8)
            .map(function (item) {
                return {
                    role: item && item.role === 'assistant' ? 'assistant' : 'user',
                    content: item && typeof item.content === 'string' ? item.content.trim() : ''
                };
            })
            .filter(function (item) { return !!item.content; });
    }

    function persistChatMessage(role, text) {
        if (!text) return;
        var nextMessage = {
            role: role === 'assistant' ? 'assistant' : 'user',
            content: text,
            createdAt: new Date().toISOString()
        };
        var history = getChatHistory();
        history.push(nextMessage);
        if (history.length > 30) {
            appState.chatHistory = history.slice(history.length - 30);
        }
        saveData();
    }

    function clearChatHistory() {
        appState.chatHistory = [];
        saveData(true);
        renderChatHistory();
        if (chatInput) {
            chatInput.value = '';
            chatInput.focus();
        }
    }

    function addChatBubble(type, name, text) {
        if (!msgContainer) return;
        var bubble = document.createElement('div');
        bubble.className = 'chat-bubble ' + type;

        var nameEl = document.createElement('div');
        nameEl.className = 'chat-bubble-name';
        nameEl.innerText = name;

        var pEl = document.createElement('p');
        pEl.textContent = text;

        bubble.appendChild(nameEl);
        bubble.appendChild(pEl);
        msgContainer.appendChild(bubble);
    }

    function renderChatHistory() {
        if (!msgContainer) return;
        msgContainer.innerHTML = '';

        var history = getChatHistory();
        if (!history.length) {
            addChatBubble('bot', 'Sanal Civan', welcomeMessage);
            return;
        }

        history.forEach(function (message) {
            var isAssistant = message && message.role === 'assistant';
            addChatBubble(isAssistant ? 'bot' : 'user', isAssistant ? 'Sanal Civan' : 'Narin', message.content || '');
        });
        scrollChat();
    }

    function buildPlanReply() {
        var moodProfile = getMoodProfile(appState.mood);
        var pendingTaskCount = Array.isArray(appData.dailyTasks)
            ? appData.dailyTasks.filter(function (task) { return !task.completed; }).length
            : 0;
        var coachGoal = (appData.coachGoal || '').trim();
        var summary = coachGoal
            ? 'Koç hedefin: ' + coachGoal
            : 'Bugün tek bir ana konu seçip o konu üzerinden ilerlemek daha doğru olur.';

        return summary + '\n' +
            '1. 30 dakika konu tekrarı yap.\n' +
            '2. Hemen arkasından 20 soru çöz.\n' +
            '3. Son 15 dakikada sadece yanlışları analiz et.\n' +
            'Şu an ruh hali önerin: ' + moodProfile.coachHint + (pendingTaskCount > 0 ? '\nBekleyen görev sayın: ' + pendingTaskCount + '.' : '');
    }

    function localCoachReply(text) {
        var lowerText = text.toLocaleLowerCase('tr-TR');

        if (/ezber|ezberleyem|aklımda kalm|akilda kalm|unutuyorum|nasıl ezber|nasil ezber/i.test(lowerText)) {
            return 'Sorun büyük ihtimalle pasif tekrar. Şunu dene:\n' +
                '1. Konuyu 3-4 küçük başlığa böl.\n' +
                '2. Defteri kapatıp her başlığı kendi cümlenle anlat.\n' +
                '3. Ardından 5 kısa soru çöz ya da 5 madde yazıp kontrol et.\n' +
                'İstersen hangi derste zorlandığını yaz; aynı yöntemi derse göre uyarlayayım.';
        }

        if (/yoruldum|bıktım|tükendim|tukendim|ağlayacağım|aglayacagim|pes|yapamıyorum|yapamiyorum|olmuyor/i.test(lowerText)) {
            return 'Şu an sorun bilgi eksiğinden çok zihinsel yük olabilir.\n' +
                '1. 10 dakika ara ver, telefon yerine nefesine ve kısa yürüyüşe odaklan.\n' +
                '2. Dönünce sadece 15 dakikalık tek bir görev seç.\n' +
                '3. O görev bitince devam edip etmeye yeniden karar ver.\n' +
                'Amaç bugün kusursuz olmak değil, ritmi kaybetmemek.';
        }

        if (/plan|program|bugün ne yapayım|bugun ne yapayim|nasıl çalışayım|nasil calisayim/i.test(lowerText)) {
            return buildPlanReply();
        }

        if (/matematik|problem|geometri/i.test(lowerText)) {
            return 'Matematikte takılınca süreyi tek soruda tüketme.\n' +
                '1. Çözemediğin soruda 2-3 dakika içinde yöntem oluşmuyorsa çözümü gör.\n' +
                '2. Çözümden sonra aynı tipten 3 soru daha çöz.\n' +
                '3. Hata nedenini kısa not düş: işlem mi, dikkat mi, konu eksiği mi?\n' +
                'İstersen hangi matematik konusunun zor geldiğini yaz.';
        }

        if (/tarih/i.test(lowerText)) {
            return 'Tarihte ezber yükünü azaltmak için kronoloji ve neden-sonuç birlikte gitmeli.\n' +
                '1. Konuyu bir zaman çizgisine yerleştir.\n' +
                '2. Her başlık için “neden oldu, sonucu ne” diye iki soru çıkar.\n' +
                '3. Gün sonunda 10 soruluk mini testle kontrol et.';
        }

        if (/coğrafya|cografya/i.test(lowerText)) {
            return 'Coğrafyada sadece okuyarak ilerlemek kalıcılığı düşürür.\n' +
                '1. Harita üzerinden çalış.\n' +
                '2. Her konu için 5 anahtar eşleştirme yap.\n' +
                '3. Aynı gün kısa soru setiyle kontrol et.';
        }

        if (/paragraf|türkçe|turkce|dil bilgisi|dilbilgisi/i.test(lowerText)) {
            return 'Türkçede hız ve doğruluk birlikte çalışılmalı.\n' +
                '1. 15-20 soruluk kısa set çöz.\n' +
                '2. Yanlışlarda nedenini tek cümleyle not et.\n' +
                '3. Aynı hata türünden 5 soru daha çözerek kapat.';
        }

        return 'Sorunu biraz daha net yaz. Örneğin “paragrafta yavaşım”, “tarihi unutuyorum” ya da “bugün için plan çıkar”.';
    }

    function buildReplyFrame(summary, steps, nextStep) {
        var actionLines = Array.isArray(steps) ? steps : [];
        return 'Durum: ' + summary + '\n' +
            'Hemen yap:\n' +
            actionLines.map(function (item, index) {
                return (index + 1) + '. ' + item;
            }).join('\n') + '\n' +
            'Sonraki adım: ' + nextStep;
    }

    function sanitizeAssistantReply(text) {
        if (!text) return '';
        var cleaned = String(text)
            .replace(/\r/g, '')
            .replace(/\n{3,}/g, '\n\n')
            .replace(/kraliçem/ig, 'Narin')
            .replace(/savaş modu/ig, 'odak modu')
            .replace(/pasif okuma yok/ig, 'Pasif tekrar tek başına yetmez')
            .trim();

        if (cleaned && !/[.!?]$/.test(cleaned)) cleaned += '.';
        return cleaned;
    }

    function looksActionableReply(text) {
        var cleaned = sanitizeAssistantReply(text);
        if (!cleaned || cleaned.length < 70) return false;
        if (/kraliçem|savaş modu açık|pasif okuma yok/i.test(cleaned)) return false;
        var hasSections = /(Durum|Sorun|Hemen yap|Sonraki adım)\s*:/i.test(cleaned);
        var hasSteps = /(^|\n)1\.\s.+/m.test(cleaned) && /(^|\n)2\.\s.+/m.test(cleaned);
        return hasSections && hasSteps;
    }

    function buildStructuredPlanReply() {
        var moodProfile = getMoodProfile(appState.mood);
        var pendingTaskCount = Array.isArray(appData.dailyTasks)
            ? appData.dailyTasks.filter(function (task) { return !task.completed; }).length
            : 0;
        var coachGoal = (appData.coachGoal || '').trim();
        var summary = coachGoal
            ? 'Koç hedefin: ' + coachGoal
            : 'Bugün tek bir ana konu seçip o konu üzerinden ilerlemek daha doğru olur.';

        return buildReplyFrame(
            summary + ' ' + moodProfile.coachHint + (pendingTaskCount > 0 ? ' Bekleyen görev sayın: ' + pendingTaskCount + '.' : ''),
            [
                '30 dakika boyunca tek konu çalış ve sadece ana başlıkları çıkar.',
                'Hemen ardından 20 soru çöz; çözemediğin soruları işaretleyip geç.',
                'Son 15 dakikada sadece yanlışlarının nedenini not et ve aynı hatadan 3 soru daha çöz.'
            ],
            'İlk blok bitince hangi derste zorlandığını yaz; planı o derse göre daraltalım.'
        );
    }

    function buildStructuredCoachReply(text) {
        var lowerText = String(text || '').toLocaleLowerCase('tr-TR');

        if (/ezber|ezberleyem|aklımda kalm|akilda kalm|unutuyorum|nasıl ezber|nasil ezber/i.test(lowerText)) {
            return buildReplyFrame(
                'Ezberin kalmamasının ana nedeni büyük ihtimalle pasif tekrar.',
                [
                    'Konuyu 3 veya 4 küçük başlığa böl ve her başlık için tek cümlelik özet çıkar.',
                    'Defteri kapatıp her başlığı sesli olarak kendi cümlelerinle anlat.',
                    'Aynı konudan 5 kısa soru çöz ya da 5 madde yazıp hemen kontrol et.'
                ],
                'Dersi yazarsan bu yöntemi tarih, coğrafya ya da vatandaşlığa göre netleştiririm.'
            );
        }

        if (/yoruldum|bıktım|tükendim|tukendim|ağlayacağım|aglayacagim|pes|yapamıyorum|yapamiyorum|olmuyor/i.test(lowerText)) {
            return buildReplyFrame(
                'Şu an sorun bilgi eksiğinden çok zihinsel yük gibi görünüyor.',
                [
                    '10 dakika ara ver; telefon yerine su iç, nefesini düzenle ve kısa yürüyüş yap.',
                    'Döndüğünde sadece 15 dakikalık tek bir görev seç.',
                    'O görev bitince devam edip etmeye yeniden karar ver; tüm günü düşünme.'
                ],
                'İstersen sana 15 dakikalık çok kısa bir toparlanma planı çıkarayım.'
            );
        }

        if (/plan|program|bugün ne yapayım|bugun ne yapayim|nasıl çalışayım|nasil calisayim/i.test(lowerText)) {
            return buildStructuredPlanReply();
        }

        if (/matematik|problem|geometri/i.test(lowerText)) {
            return buildReplyFrame(
                'Matematikte sorun çoğu zaman tek soruda fazla süre tüketmekten kaynaklanır.',
                [
                    'Bir soruda 2 veya 3 dakika içinde yöntem oluşmuyorsa çözümü gör ve oyalanma.',
                    'Çözümü gördükten sonra aynı tipten en az 3 soru daha çöz.',
                    'Hata nedenini kısa not et: işlem hatası mı, dikkat mi, konu eksiği mi?'
                ],
                'Hangi matematik konusunda zorlandığını yaz; örneğin problemler ya da geometri.'
            );
        }

        if (/tarih/i.test(lowerText)) {
            return buildReplyFrame(
                'Tarihte kalıcılık için kronoloji ile neden-sonuç birlikte çalışılmalı.',
                [
                    'Konuyu kısa bir zaman çizgisine yerleştir.',
                    'Her başlık için "neden oldu, sonucu ne" diye iki soru çıkar.',
                    'Gün sonunda 10 soruluk mini testle bilgiyi geri çağır.'
                ],
                'İstersen hangi tarih konusunu unuttuğunu yaz; örnek planı ona göre vereyim.'
            );
        }

        if (/coğrafya|cografya/i.test(lowerText)) {
            return buildReplyFrame(
                'Coğrafyada sadece okuyarak ilerlemek kalıcılığı düşürür.',
                [
                    'Harita, şekil ya da tablo üzerinden çalış.',
                    'Her konu için 5 anahtar eşleştirme yap; örneğin bölge-hammadde ya da iklim-bitki.',
                    'Aynı gün kısa soru setiyle bilgiyi kontrol et.'
                ],
                'Zorlandığın coğrafya başlığını yazarsan ezber yerine görsel bir plan çıkarırım.'
            );
        }

        if (/paragraf|türkçe|turkce|dil bilgisi|dilbilgisi/i.test(lowerText)) {
            return buildReplyFrame(
                'Türkçede hız ve doğruluk birlikte çalışılmalı.',
                [
                    '15 ila 20 soruluk kısa bir set çöz.',
                    'Yanlışlarda nedenini tek cümleyle not et; dikkat mi, kural mı, hız mı?',
                    'Aynı hata türünden 5 soru daha çözerek boşluğu kapat.'
                ],
                'İstersen paragraf mı, dil bilgisi mi zor geliyor yaz; planı daraltayım.'
            );
        }

        return buildReplyFrame(
            'Sorun henüz çok genel kaldı; bunu biraz daha daraltırsak net çözüm çıkar.',
            [
                'Tek bir ders ya da tek bir problem yaz.',
                'Nerede zorlandığını bir cümleyle söyle; örneğin unutuyorum, yavaşım ya da plan kuramıyorum.',
                'İstersen bugün için kısa plan istediğini de belirt.'
            ],
            'Örneğin "tarihi unutuyorum", "paragrafta yavaşım" ya da "bugün için plan çıkar" diye yazabilirsin.'
        );
    }

    function cleanConversationalReply(text) {
        if (!text) return '';
        var cleaned = String(text)
            .replace(/\r/g, '')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

        if (cleaned && !/[.!?]$/.test(cleaned)) cleaned += '.';
        return cleaned;
    }

    function looksConversationalReply(text) {
        var cleaned = cleanConversationalReply(text);
        if (!cleaned || cleaned.length < 24) return false;
        if (/(Durum|Sorun|Hemen yap|Sonraki adım)\s*:/i.test(cleaned)) return false;
        if (/(^|\n)1\.\s.+/m.test(cleaned) || /(^|\n)2\.\s.+/m.test(cleaned)) return false;
        if (/savaş modu açık|pasif okuma yok/i.test(cleaned)) return false;
        var punctuationCount = (cleaned.match(/[.!?]/g) || []).length;
        var hasParagraphBreak = cleaned.indexOf('\n\n') > -1;
        if (!hasParagraphBreak && cleaned.length < 68) return false;
        if (!hasParagraphBreak && punctuationCount < 2) return false;
        if (/ bir de bu\.| ve bu\.| çünkü bu\.| ama bu\./i.test(cleaned)) return false;
        return punctuationCount > 0 || hasParagraphBreak;
    }

    function inferRecentStudyTopic(text, history) {
        var candidates = [];
        if (typeof text === 'string' && text.trim()) candidates.push(text);
        (Array.isArray(history) ? history : []).slice().reverse().forEach(function (item) {
            if (item && item.role === 'user' && typeof item.content === 'string' && item.content.trim()) {
                candidates.push(item.content);
            }
        });

        var combined = candidates.join(' ').toLocaleLowerCase('tr-TR');
        if (/matematik|problem|geometri/.test(combined)) return 'matematik';
        if (/tarih/.test(combined)) return 'tarih';
        if (/coğrafya|cografya/.test(combined)) return 'coğrafya';
        if (/türkçe|turkce|paragraf|dil bilgisi|dilbilgisi/.test(combined)) return 'türkçe';
        if (/vatandaşlık|vatandaslik/.test(combined)) return 'vatandaşlık';
        return '';
    }

    function buildSoftProgressNudge() {
        var parts = [];
        var pendingTaskCount = Array.isArray(appData.dailyTasks) ? appData.dailyTasks.filter(function (task) { return !task.completed; }).length : 0;
        if (appData.totalFocusMinutes > 0) parts.push('Bugün zaten ' + appData.totalFocusMinutes + ' dakika emek vermişsin.');
        if (appData.currentNet > 0) parts.push('Bu kadar yüklenmen bile netlerinin boşa gitmediğini gösteriyor.');
        if (pendingTaskCount > 0 && pendingTaskCount <= 3) parts.push('Üstelik kapanmaya yakın ' + pendingTaskCount + ' görevin kalmış.');
        return parts.join(' ');
    }

    function buildGoalNudge() {
        var goal = (appData.coachGoal || '').trim();
        if (!goal) return '';
        return 'Bugünkü hedefin de aklının bir köşesinde dursun: ' + goal;
    }

    function buildNaturalCoachReply(text, history) {
        var lowerText = String(text || '').toLocaleLowerCase('tr-TR');
        var recentTopic = inferRecentStudyTopic(text, history);
        var progressNudge = buildSoftProgressNudge();
        var goalNudge = buildGoalNudge();

        if (/kötü hissediyorum|yoruldum|bıktım|biktim|ağlayacağım|aglayacagim|tükendim|tukendim|olmuyor|yapamıyorum|yapamiyorum/i.test(lowerText)) {
            return 'Kraliçem, şu an ne kadar yorulduğunu hissediyorum. Kendine bu kadar yüklenme, tamam mı?\n\nMasadan biraz uzaklaş, su iç, nefesini toparla. ' +
                (progressNudge ? progressNudge + ' ' : '') +
                'Sonra istersen bana neyin üstüne çöktüğünü yaz, birlikte sakince çözeriz.';
        }

        if (/ezber|ezberleyem|aklımda kalm|akilda kalm|unutuyorum|nasıl ezber|nasil ezber/i.test(lowerText)) {
            var subjectLine = recentTopic ? (recentTopic.charAt(0).toUpperCase() + recentTopic.slice(1) + ' tarafında bunu daha da hızlı toparlarız.') : '';
            return 'Sevgilim, sorun sende değil; biraz pasif tekrar yapınca bilgi elden kayıyor. Senin daha aktif çalışman lazım.\n\n' +
                (subjectLine ? subjectLine + ' ' : '') +
                'Konuyu küçük başlıklara böl, defteri kapatıp kendi cümlelerinle geri anlat, sonra minicik bir soru turu yap. İstersen hangi derste takıldığını yaz, sana daha tatlı bir yol çıkarayım.';
        }

        if (/plan|program|bugün ne yapayım|bugun ne yapayim|nasıl çalışayım|nasil calisayim/i.test(lowerText)) {
            return 'Canım, bugün kendini uzun planlara boğma. Tek bir derse gir, kısa tekrar yap, üstüne soru çöz, en sonda yanlışlarına dön.\n\n' +
                (goalNudge ? goalNudge + ' ' : '') +
                'Böyle kurunca gün daha az yoruyor. İstersen bugünü birlikte iki net blok halinde toparlayalım.';
        }

        if (/matematik|problem|geometri/i.test(lowerText)) {
            return 'Biriciğim, matematikte takılınca moralin hemen düşüyor biliyorum ama mesele sende değil, ritimde. Bir soruya fazla gömülme; yöntemi görünce benzerinden birkaç tane çöz, elin açılıyor.\n\nBiraz daha sabredersen o kırmızı 3008 hayali sandığından yakın olacak.';
        }

        if (/tarih|coğrafya|cografya|türkçe|turkce|vatandaşlık|vatandaslik/i.test(lowerText)) {
            return 'Sevgilim, bu derslerde mesele saatlerce bakmak değil doğru yerden tutmak. Konuyu kısa toparlayıp hemen soruya geçtiğinde bilgi çok daha iyi oturuyor.\n\n' +
                (goalNudge ? goalNudge + ' ' : '') +
                'Hangi derste düğümlendiğini yaz, sana uzatmadan tam yerine oturan bir şey söyleyeyim.';
        }

        return 'Canım, bana biraz daha net yaz. Nerede düğümlendiğini bir cümlede söyle, ben de sana gerçekten işine yarayacak bir şey söyleyeyim.';
    }

    function normalizeConversationalReply(text, originalMessage) {
        var cleaned = cleanConversationalReply(text);
        if (!looksConversationalReply(cleaned)) return buildNaturalCoachReply(originalMessage, getApiHistory());
        return cleaned;
    }

    function normalizeAssistantReply(text, originalMessage) {
        var cleaned = sanitizeAssistantReply(text);
        if (!looksActionableReply(cleaned)) return buildStructuredCoachReply(originalMessage);
        return cleaned;
    }

    async function fetchSanalCivanResponse(userMessage, history) {
        var moodProfile = getMoodProfile(appState.mood);
        var countdownMeta = getExamCountdownMeta();
        var payload = {
            message: userMessage,
            mood: appState.mood,
            moodLabel: moodProfile.label,
            history: Array.isArray(history) ? history : [],
            context: {
                currentNet: appData.currentNet || 0,
                totalFocusMinutes: appData.totalFocusMinutes || 0,
                pendingTaskCount: Array.isArray(appData.dailyTasks) ? appData.dailyTasks.filter(function (task) { return !task.completed; }).length : 0,
                coachGoal: appData.coachGoal || '',
                examDate: countdownMeta.targetDateIso,
                countdownDays: countdownMeta.diffDays,
                todayIso: countdownMeta.todayIso
            }
        };
        var result = await apiCall('/ai/chat', 'POST', payload, { force: true });
        if (!result || result.ok !== true || typeof result.reply !== 'string') return null;
        return {
            reply: result.reply.trim(),
            mode: result.mode || 'fallback',
            errorCode: result.errorCode || '',
            errorMessage: result.errorMessage || ''
        };
    }

    async function sendMessage() {
        var text = chatInput ? chatInput.value.trim() : '';
        if (!text || isReplyPending) return;

        var historyForApi = getApiHistory();
        var startedAt = Date.now();
        var reply = '';
        isReplyPending = true;
        if (sendBtn) sendBtn.disabled = true;

        addChatBubble('user', 'Narin', text);
        persistChatMessage('user', text);
        if (chatInput) chatInput.value = '';
        scrollChat();

        var typingEl = document.createElement('div');
        typingEl.className = 'chat-bubble bot';
        var typingName = document.createElement('div');
        typingName.className = 'chat-bubble-name';
        typingName.innerText = 'Sanal Civan';
        var typingDots = document.createElement('div');
        typingDots.className = 'chat-typing';
        typingDots.innerHTML = '<span></span><span></span><span></span>';
        typingEl.appendChild(typingName);
        typingEl.appendChild(typingDots);
        if (msgContainer) msgContainer.appendChild(typingEl);
        scrollChat();

        try {
            var aiResult = await fetchSanalCivanResponse(text, historyForApi);
            if (!aiResult || !aiResult.reply) {
                reply = buildNaturalCoachReply(text, historyForApi);
            } else {
                reply = normalizeConversationalReply(aiResult.reply, text);
                if (typeof aiResult.mode === 'string' && aiResult.mode.indexOf('_error') > -1) {
                    var token = (aiResult.errorCode || '') + '|' + (aiResult.errorMessage || '');
                    if (token && token !== LAST_AI_WARNING_TOKEN) {
                        console.warn('Sanal Civan yedek moda geçti:', aiResult.mode, aiResult.errorCode || aiResult.errorMessage || '');
                        LAST_AI_WARNING_TOKEN = token;
                    }
                }
            }
        } catch (error) {
            console.error('Sanal Civan yanıt hatası:', error);
            reply = buildNaturalCoachReply(text, historyForApi);
        }

        var elapsed = Date.now() - startedAt;
        var wait = Math.max(180, 340 - elapsed);

        setTimeout(function () {
            if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
            addChatBubble('bot', 'Sanal Civan', reply);
            persistChatMessage('assistant', reply);
            scrollChat();
            isReplyPending = false;
            if (sendBtn) sendBtn.disabled = false;
            if (chatInput) chatInput.focus();
        }, wait);
    }

    renderChatHistory();

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            if (chatWindow && chatWindow.classList.contains('hidden')) openChat();
            else closeChat();
        });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeChat);
    if (clearBtn) clearBtn.addEventListener('click', clearChatHistory);
    if (sendBtn) sendBtn.addEventListener('click', sendMessage);
    suggestionButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            if (!chatInput || isReplyPending) return;
            chatInput.value = button.getAttribute('data-prompt') || '';
            chatInput.focus();
            sendMessage();
        });
    });
    if (chatInput) {
        chatInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
            }
        });
    }
}
