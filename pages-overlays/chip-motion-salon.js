import { atelierArt } from './atelier-assets.js';
import { POCKETS, balance, award, randomPocket, color, stakes, rate, exchange } from './salon-state.js';
import { effectSettings, gameMotion, setEffectPreference } from './settings.js';
const chip = '<img class="salon-chip" src="' + atelierArt('salon-chip') + '" alt="" width="42" height="42">';
const compact = new Intl.NumberFormat('ru-RU', {
    notation: 'compact',
    maximumFractionDigits: 1
});
const amount = (n)=>n < 10000 ? n.toLocaleString('ru-RU') : compact.format(n);
const chipCopy = (n)=>{
    const rem = n % 10, hundred = n % 100;
    const unit = n >= 10000 || hundred >= 11 && hundred <= 14 ? 'фишек' : rem === 1 ? 'фишка' : rem >= 2 && rem <= 4 ? 'фишки' : 'фишек';
    return amount(n) + ' ' + unit;
};
const tableIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 10h16M9.3 10v9M14.7 10v9M4 14.5h16"/></svg>';
const betSilhouette = (id)=>{
    const zero = id === 'zero', flip = id === 'black' ? ' transform="translate(126 0) scale(-1 1)"' : '';
    const outline = zero ? 'M31 2C47 2 58 13 58 28S47 54 31 54 4 43 4 28 15 2 31 2Z' : 'M16 3H119Q124 3 121 8C111 17 107 23 107 28S111 39 121 48Q124 53 119 53H16C7 53 3 48 3 40V16C3 8 8 3 16 3Z';
    const inset = zero ? 'M31 6C44 6 54 16 54 28S44 50 31 50 8 40 8 28 18 6 31 6Z' : 'M17 7H114C106 15 102 22 102 28s4 13 12 21H17C10 49 7 45 7 39V17C7 11 10 7 17 7Z';
    return '<svg class="salon-bet-shape" viewBox="0 0 ' + (zero ? '62' : '126') + ' 56" preserveAspectRatio="none" aria-hidden="true"><g' + flip + '><path class="salon-shape-body" d="' + outline + '"/><path class="salon-shape-lip" d="' + inset + '"/></g></svg>';
};
const speaker = (on)=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path fill="currentColor" d="M3.5 9.25h3.1l4.29-3.5a.85.85 0 0 1 1.39.66v11.18a.85.85 0 0 1-1.39.66l-4.29-3.5H3.5a.85.85 0 0 1-.85-.85v-3.8c0-.47.38-.85.85-.85Z"/><path stroke="currentColor" stroke-width="1.55" stroke-linecap="round" d="' + (on ? 'M15.25 9a4.7 4.7 0 0 1 0 6m2.6-8.2a7.85 7.85 0 0 1 0 10.4' : 'm15.65 9.7 4.6 4.6m0-4.6-4.6 4.6') + '"/></svg>';
const helpIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><circle cx="12" cy="12" r="8.4" stroke="currentColor" stroke-width="1.45"/><path d="M9.55 9a2.5 2.5 0 0 1 4.9.62c0 1.5-2.28 1.72-2.45 3.26" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><circle cx="12" cy="15.95" r=".86" fill="currentColor"/></svg>';
const history = (pockets, mark = true)=>pockets.map((n, i)=>'<li data-tone="' + color(n) + '"' + (mark && i === 0 ? ' aria-current="true"' : '') + '><span class="salon-visually-hidden">' + (mark && i === 0 ? 'Последнее: ' : '') + pocketName(n) + ' </span>' + n + '</li>').join('');
const foundry = (name, cls)=>'<img class="' + cls + '" src="' + atelierArt('salon-foundry-' + name) + '" alt="" draggable="false">';
const chipArt = (id)=>atelierArt('salon-clay-' + id);
const chipSeal = ()=>'<img class="salon-foundry-chip salon-clay-single" src="' + chipArt('single-red') + '" alt="" draggable="false">';
const payoutPile = ()=>'<img class="salon-foundry-chip" src="' + chipArt('pile-25') + '" alt="" draggable="false">';
const stackCounts = {
    "1": [
        1,
        0,
        0,
        0
    ],
    "5": [
        2,
        1,
        1,
        1
    ],
    "10": [
        4,
        3,
        2,
        1
    ],
    "25": [
        11,
        6,
        5,
        3
    ]
};
const stackSeat = [
    [
        [
            0.2983,
            0.5174,
            "red"
        ],
        [
            0.2826,
            0.4733,
            "red"
        ],
        [
            0.2893,
            0.4419,
            "green"
        ],
        [
            0.2952,
            0.3928,
            "red"
        ],
        [
            0.2798,
            0.3568,
            "pink"
        ],
        [
            0.2964,
            0.3194,
            "red"
        ],
        [
            0.2876,
            0.271,
            "green"
        ],
        [
            0.2839,
            0.2401,
            "blue"
        ],
        [
            0.2981,
            0.1946,
            "red"
        ],
        [
            0.281,
            0.1529,
            "red"
        ],
        [
            0.2918,
            0.1202,
            "red"
        ]
    ],
    [
        [
            0.6504,
            0.5053,
            "blue"
        ],
        [
            0.636,
            0.4703,
            "pink"
        ],
        [
            0.653,
            0.4318,
            "red"
        ],
        [
            0.6426,
            0.384,
            "green"
        ],
        [
            0.6408,
            0.3532,
            "blue"
        ],
        [
            0.6538,
            0.3069,
            "blue"
        ]
    ],
    [
        [
            0.3901,
            0.7013,
            "pink"
        ],
        [
            0.3903,
            0.6706,
            "red"
        ],
        [
            0.4019,
            0.6235,
            "pink"
        ],
        [
            0.3847,
            0.5839,
            "blue"
        ],
        [
            0.3982,
            0.5498,
            "pink"
        ]
    ],
    [
        [
            0.6977,
            0.7124,
            "green"
        ],
        [
            0.7124,
            0.6774,
            "blue"
        ],
        [
            0.7079,
            0.628,
            "green"
        ]
    ]
];
const chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 4 4 4-4 4"/></svg>';
const labels = {
    red: 'Красное',
    black: 'Чёрное',
    even: 'Чёт',
    odd: 'Нечёт',
    low: '1–18',
    high: '19–36',
    number: 'Число'
};
const money = (n)=>'$' + new Intl.NumberFormat('ru-RU', {
        maximumFractionDigits: 2
    }).format(n);
const pocketName = (n)=>n === 0 ? 'зеро' : color(n) === 'red' ? 'красное' : 'чёрное';
const stepAngle = 360 / POCKETS.length;
const rotorAsset = (name)=>atelierArt('salon-machined-' + name);
const sectorPoint = (radius, angle)=>{
    const a = angle * Math.PI / 180;
    return (200 + radius * Math.sin(a)).toFixed(3) + ' ' + (200 - radius * Math.cos(a)).toFixed(3);
};
const ring = POCKETS.map((n, i)=>{
    const a = i * stepAngle - stepAngle * .47, b = i * stepAngle + stepAngle * .47;
    return '<path data-wheel-number="' + n + '" d="M' + sectorPoint(148, a) + ' A148 148 0 0 1 ' + sectorPoint(148, b) + ' L' + sectorPoint(74, b) + ' A74 74 0 0 0 ' + sectorPoint(74, a) + ' Z"/>';
}).join('');
const tier = '<svg class="salon-pockets" viewBox="0 0 400 400" aria-hidden="true">' + ring + '</svg>';
const verdict = (n, net, demo = false)=>{
    const state = demo ? 'Демо · без ставки' : net === null ? 'Последнее выпадение' : net > 0 ? 'Выигрыш' : 'Проигрыш';
    return '<b data-tone="' + color(n) + '" aria-label="Выпало ' + n + '">' + n + '</b><span class="salon-verdict-copy"><strong>' + state + '</strong><small>' + pocketName(n) + '</small></span>' + (net === null ? '' : '<strong class="salon-net ' + (net > 0 ? 'salon-win-credit' : 'salon-loss-debit') + '" aria-label="' + (net > 0 ? 'Чистый выигрыш: ' : 'Потеряно: ') + chipCopy(Math.abs(net)) + '"><span>' + (net > 0 ? '+' : '−') + amount(Math.abs(net)) + '</span><small>' + chipCopy(Math.abs(net)).split(' ').at(-1) + '</small></strong>');
};
let invitationDay = -1;
export function refreshSalonInvite(host, s) {
    const day = Math.floor(Date.now() / 86400000);
    if (day === invitationDay) return;
    const small = host.querySelector('[data-invite-chips]');
    if (small) {
        small.textContent = chipCopy(balance(s).chips);
        invitationDay = day;
    }
}
export const salonInvite = (s, arrow)=>{
    invitationDay = Math.floor(Date.now() / 86400000);
    return '<a class="salon-invite salon-native-invite glass-panel" href="#casino" aria-label="Открыть казино. Только игровая валюта">' + '<span class="salon-scene" aria-hidden="true"><img src="' + rotorAsset('model') + '" alt="" width="212" height="155"></span>' + '<span class="salon-invite-title"><strong>Открыть казино</strong><small>' + chip + '<span data-invite-chips>' + chipCopy(balance(s).chips) + '</span></small></span>' + '<span class="salon-enter">' + arrow + '</span></a>';
};
const dismiss = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="m8 8 8 8m0-8-8 8"/></svg>';
const sheet = (id, eyebrow, title, body)=>'<dialog class="salon-sheet salon-editorial-sheet" data-sheet="' + id + '" aria-labelledby="salon-' + id + '-title"><div class="salon-sheet-scroll"><header class="salon-edit-head"><div>' + (eyebrow ? '<p class="salon-kicker">' + eyebrow + '</p>' : '') + '<h2 id="salon-' + id + '-title">' + title + '</h2></div><button type="button" data-close-sheet aria-label="Закрыть">' + dismiss + '</button></header>' + body + '</div></dialog>';
const latest = (n)=>n === undefined ? '' : '<div class="salon-final-number" data-tone="' + color(n) + '">' + n + '</div><div><p>Последнее выпадение</p><strong>' + pocketName(n) + '</strong></div>';
export function salonView(s, backIcon) {
    const { chips, numbers } = balance(s), n = numbers[0] ?? 0, p = POCKETS.indexOf(n), phase = -Math.max(0, p) * stepAngle;
    const lamps = POCKETS.map((_, i)=>{
        const x = 50 + 45.5054 * Math.sin(i * stepAngle * Math.PI / 180), y = 50 - 45.5054 * Math.cos(i * stepAngle * Math.PI / 180);
        return '<i data-rail-lamp="' + i + '" style="left:' + x.toFixed(5) + '%;top:' + y.toFixed(5) + '%"></i>';
    }).join('');
    const values = POCKETS.map((number, i)=>{
        const a = i * stepAngle * Math.PI / 180, x = 50 + 35.5 * Math.sin(a), y = 50 - 35.5 * Math.cos(a);
        return '<span class="salon-value" data-wheel-label="' + number + '" style="left:' + x.toFixed(5) + '%;top:' + y.toFixed(5) + '%"><b>' + number + '</b></span>';
    }).join('');
    const buttons = Object.entries(labels).filter(([type])=>![
            'red',
            'black',
            'number'
        ].includes(type)).map(([type, label])=>'<button type="button" class="salon-bet" data-bet="' + type + '" aria-pressed="' + false + '">' + label + '</button>').join('');
    return '<section class="salon salon-european salon-machined salon-quick-room salon-native salon-ceramic salon-classic salon-ledger-room salon-foundry-room" aria-label="Казино, европейская рулетка">' + '<header class="salon-heading"><a href="#home" class="investment-back icon-btn glass-field" aria-label="На главную">' + backIcon + '</a><h1 tabindex="-1" class="salon-visually-hidden">Рулетка</h1>' + '<div class="salon-heading-actions"><button class="salon-help icon-btn glass-field" type="button" data-open-rules aria-label="Правила рулетки" aria-haspopup="dialog" title="Правила">' + helpIcon + '</button>' + '<button class="salon-sound icon-btn glass-field" type="button" aria-label="Звук игры"></button>' + '<button class="salon-balance glass-field" type="button" data-open-cashier aria-haspopup="dialog">' + chipSeal() + '<span><small>Фишки</small><strong data-chip-count>' + amount(chips) + '</strong></span></button></div></header>' + '<div class="salon-table"><div class="salon-display"><div class="salon-payout-overlay" aria-hidden="true" hidden><div class="salon-payout-stack">' + payoutPile() + '</div><strong data-payout-delta></strong><span data-payout-unit></span></div><div class="salon-inlay" aria-hidden="true"><div class="salon-stage">' + '<div class="salon-rotor-clip"><div class="salon-wheel" style="--phase:' + phase + 'deg;transform:rotate(' + phase + 'deg)"><img class="salon-dial" src="' + rotorAsset('rotor') + '" alt="">' + tier + values + '</div></div>' + '<img class="salon-case" src="' + rotorAsset('housing') + '" alt=""><div class="salon-live-lamps" aria-hidden="true">' + lamps + '</div>' + '<div class="salon-rim-aura"></div><div class="salon-flight-clip"><div class="salon-ball-orbit"' + (numbers.length ? '' : ' hidden') + '><i class="salon-flight-light"></i><i class="salon-ball"></i></div></div>' + '<div class="salon-index"><img class="salon-needle" src="' + rotorAsset('marker') + '" alt=""></div></div></div></div>' + '<div class="salon-console"><div class="salon-outcome"><div class="salon-result" role="status" aria-live="polite" aria-atomic="true">' + (numbers.length ? verdict(n, null) : '<span class="salon-idle">Стол открыт</span>') + '</div>' + '</div><section class="salon-ledger" aria-label="История выпадений"><button class="salon-ledger-title" type="button" data-open-history aria-haspopup="dialog"><span>История</span>' + chevron + '</button>' + '<ol class="salon-ledger-strip" aria-label="Последние 6 чисел, новые слева"' + (numbers.length ? '' : ' hidden') + '>' + history(numbers.slice(0, 6)) + '</ol>' + '<p class="salon-ledger-empty"' + (numbers.length ? ' hidden' : '') + '>Пока нет результатов</p></section>' + '<div class="salon-controls"><div class="salon-quick-bets" role="group" aria-label="Быстрые ставки">' + '<button type="button" data-quick-bet="red">' + betSilhouette('red') + foundry('red', 'salon-foundry-plate') + '<span>Красное</span></button><button type="button" data-quick-bet="zero" aria-label="Зеро, число 0">' + betSilhouette('zero') + foundry('zero', 'salon-foundry-plate') + '<span class="salon-zero-label"><b>0</b><small>Зеро</small></span></button><button type="button" data-quick-bet="black">' + betSilhouette('black') + foundry('black', 'salon-foundry-plate') + '<span>Чёрное</span></button></div>' + '<div class="salon-stakes"><span class="salon-clay-stake"><span class="salon-stake-stage" data-stake-pile data-value="1" aria-hidden="true"></span><span><small>Ставка</small><strong data-stake-amount>1 фишка</strong></span></span><select hidden data-roulette-stake aria-label="Сумма ставки в фишках">' + stakes.map((n)=>'<option value="' + n + '">' + chipCopy(n) + '</option>').join('') + '</select><div class="salon-stake-pills" role="group" aria-label="Сумма ставки">' + stakes.map((n)=>'<button type="button" data-pick-stake="' + n + '" aria-pressed="' + (n === 1) + '">' + n + '</button>').join('') + '</div></div>' + '<div class="salon-action-rail"><button type="button" class="salon-spin action"><span>Крутить</span><small class="salon-spin-stake" aria-hidden="true"></small></button><button type="button" class="salon-open-numbers" aria-haspopup="dialog">' + tableIcon + '<span data-open-numbers-label>Числа</span></button></div></div>' + '<div class="salon-utilities"><button type="button" class="salon-demo" aria-pressed="false">Демо</button></div></div></div>' + sheet('bet', '', 'Числа', '<div class="salon-bet-layout"><section class="salon-bet-numbers"><div class="salon-sheet-caption"><h3>На число</h3><span>35 к 1</span></div>' + '<div class="salon-number"><label class="salon-visually-hidden" for="salon-number-select">Выбрать число</label><select class="salon-visually-hidden" tabindex="-1" id="salon-number-select" data-roulette-number>' + Array.from({
        length: 37
    }, (_, i)=>'<option>' + i + '</option>').join('') + '</select><div class="salon-number-grid" role="group" aria-label="Числа рулетки">' + Array.from({
        length: 37
    }, (_, i)=>'<button type="button" aria-pressed="false" data-pick-number="' + i + '" aria-label="' + i + ', ' + pocketName(i) + '" data-tone="' + color(i) + '">' + i + '</button>').join('') + '</div></div></section>' + '<section class="salon-bet-other"><div class="salon-sheet-caption"><h3>Другие ставки</h3><span>1 к 1</span></div><div class="salon-bets" role="group" aria-label="Чётность и диапазоны">' + buttons + '</div></section></div>') + sheet('cash', '', 'Касса', '<div class="salon-cashier-body"><div class="salon-wallet"><div class="salon-cash-asset">' + chipSeal() + '<span><small>Фишки</small><strong data-cash-chips>' + amount(chips) + '</strong></span></div><div><small>Баланс игры</small><strong data-salon-cash>$0</strong></div></div>' + '<div class="salon-exchange-side" role="group" aria-label="Направление обмена"><button type="button" data-cash-side="buy" aria-pressed="true">Купить</button><button type="button" data-cash-side="sell" aria-pressed="false">Продать</button></div>' + '<div class="salon-cash-size"><div class="salon-exchange-caption"><label for="salon-cash-qty">Фишки к обмену</label><span>1 фишка = $' + rate + '</span></div>' + '<div class="salon-qty-step"><button type="button" data-cash-step="-1" aria-label="На одну фишку меньше">−</button><input id="salon-cash-qty" data-salon-qty type="number" inputmode="numeric" min="1" max="1000" step="1" value="1"><button type="button" data-cash-step="1" aria-label="На одну фишку больше">+</button></div>' + '<div class="salon-cash-pack" role="group" aria-label="Готовые количества">' + [
        1,
        5,
        10
    ].map((n)=>'<button type="button" data-qty="' + n + '" aria-label="' + chipCopy(n) + '">' + n + '</button>').join('') + '</div></div></div>' + '<footer class="salon-sheet-footer"><p class="salon-cash-note" role="status"></p><button class="salon-cash-confirm" type="button" data-salon-exchange><span>Купить</span><strong>$10</strong></button></footer>') + sheet('history', '', 'История', '<div class="salon-history-final"' + (numbers.length ? '' : ' hidden') + ' data-history-latest>' + latest(numbers[0]) + '</div>' + '<section class="salon-history-previous"' + (numbers.length > 1 ? '' : ' hidden') + '><div class="salon-sheet-caption"><h3>До этого</h3><span data-history-count>' + Math.max(0, numbers.length - 1) + '</span></div>' + '<ol class="salon-ledger-archive" aria-label="Предыдущие результаты, сначала новые">' + history(numbers.slice(1), false) + '</ol></section>' + '<p class="salon-history-empty"' + (numbers.length ? ' hidden' : '') + '>Здесь появятся результаты игровых раундов. Демо не записывается.</p>') + sheet('rules', '', 'Правила', '<dl class="salon-rule-rates"><div><dt>Число 0–36</dt><dd>35 : 1</dd></div><div><dt>Цвет, чётность, диапазон</dt><dd>1 : 1</dd></div><div><dt>Выпало 0</dt><dd>Только ставка на 0</dd></div></dl>' + '<p class="salon-rule-intro">Демо без ставок. Фишки только игровые.</p>') + '</section>';
}
function createAcoustics() {
    let ctx, bus, idleTimer = 0, impact, rollBuffer, serial = 0;
    let rolling;
    function stopRoll() {
        const item = rolling;
        rolling = undefined;
        if (!item || !ctx) return;
        try {
            const t = ctx.currentTime;
            item.gain.gain.cancelScheduledValues(t);
            item.gain.gain.setTargetAtTime(.0001, t, .009);
            item.source.stop(t + .045);
        } catch  {}
    }
    function stop() {
        clearTimeout(idleTimer);
        stopRoll();
        if (bus) try {
            bus.disconnect();
        } catch  {}
        bus = impact = rollBuffer = undefined;
        const old = ctx;
        ctx = undefined;
        if (old && old.state !== 'closed') void old.close().catch(()=>{});
    }
    function start() {
        if (!effectSettings().sound || document.hidden) return;
        try {
            ctx ??= new AudioContext({
                latencyHint: 'interactive'
            });
            if (ctx.state === 'suspended') void ctx.resume().catch(()=>{});
            if (!bus) {
                bus = ctx.createGain();
                bus.gain.value = .56;
                bus.connect(ctx.destination);
            }
            clearTimeout(idleTimer);
            idleTimer = window.setTimeout(stop, 6700);
        } catch  {
            stop();
        }
    }
    function note(freq, amp, decay, delay = 0, ratio = 1) {
        if (!ctx || !bus || document.hidden || !effectSettings().sound) return;
        const t = ctx.currentTime + delay, voice = ctx.createOscillator(), gain = ctx.createGain();
        voice.type = 'sine';
        voice.frequency.setValueAtTime(freq, t);
        voice.frequency.exponentialRampToValueAtTime(freq * ratio, t + decay);
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.exponentialRampToValueAtTime(amp, t + .0025);
        gain.gain.exponentialRampToValueAtTime(.0001, t + decay);
        voice.connect(gain);
        gain.connect(bus);
        voice.onended = ()=>{
            voice.disconnect();
            gain.disconnect();
        };
        voice.start(t);
        voice.stop(t + decay + .01);
    }
    function cutPawl(context) {
        const sr = context.sampleRate, buffer = context.createBuffer(1, Math.ceil(sr * .068), sr);
        const channel = buffer.getChannelData(0), phase = Math.PI * 2;
        let noise = 71, prev = 0;
        for(let i = 0; i < channel.length; i++){
            const t = i / sr;
            noise = Math.imul(noise, 1664525) + 1013904223 >>> 0;
            const rand = noise / 2147483648 - 1;
            const knock = .34 * Math.sin(phase * 350 * t) * Math.exp(-t * 156) + .18 * Math.sin(phase * 760 * t) * Math.exp(-t * 160);
            const pin = .15 * Math.sin(phase * 2290 * t) * Math.exp(-t * 194) + .064 * Math.sin(phase * 3630 * t) * Math.exp(-t * 116);
            const grit = (rand - .55 * prev) * Math.exp(-t * 420) * .15;
            channel[i] = (knock + pin + grit) * Math.min(1, t * 5000);
            prev = rand;
        }
        return buffer;
    }
    function tick(velocity) {
        if (!ctx || !bus || document.hidden || !effectSettings().sound) return;
        try {
            impact ??= cutPawl(ctx);
            const source = ctx.createBufferSource(), gain = ctx.createGain();
            source.buffer = impact;
            source.playbackRate.value = .87 + .21 * velocity + .015 * (++serial * 7 % 5 - 2);
            gain.gain.value = .68 - .17 * velocity;
            source.connect(gain);
            gain.connect(bus);
            source.onended = ()=>{
                source.disconnect();
                gain.disconnect();
            };
            source.start();
        } catch  {
            note(780, .15, .034);
        }
    }
    function roll() {
        if (!ctx || !bus || document.hidden || !effectSettings().sound) return;
        stopRoll();
        try {
            if (!rollBuffer) {
                const sr = ctx.sampleRate, len = Math.ceil(sr * .5);
                rollBuffer = ctx.createBuffer(1, len, sr);
                const data = rollBuffer.getChannelData(0);
                let seed = 127;
                for(let i = 0; i < len; i++){
                    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
                    const phase = i / len * Math.PI * 2;
                    const rattle = Math.pow(Math.max(0, Math.sin(phase * 21)), 7);
                    data[i] = (seed / 2147483648 - 1) * (.38 + .41 * rattle) + .083 * rattle * Math.sin(phase * 367);
                }
            }
            const t = ctx.currentTime, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
            source.buffer = rollBuffer;
            source.loop = true;
            source.playbackRate.setValueAtTime(1.42, t);
            source.playbackRate.exponentialRampToValueAtTime(.63, t + 2.7);
            filter.type = 'bandpass';
            filter.Q.value = .72;
            filter.frequency.setValueAtTime(1480, t);
            filter.frequency.exponentialRampToValueAtTime(520, t + 2.7);
            gain.gain.setValueAtTime(.0001, t);
            gain.gain.exponentialRampToValueAtTime(.24, t + .085);
            gain.gain.exponentialRampToValueAtTime(.073, t + 1.8);
            gain.gain.exponentialRampToValueAtTime(.0001, t + 2.75);
            source.connect(filter);
            filter.connect(gain);
            gain.connect(bus);
            const item = {
                source,
                gain
            };
            rolling = item;
            source.onended = ()=>{
                source.disconnect();
                filter.disconnect();
                gain.disconnect();
                if (rolling === item) rolling = undefined;
            };
            source.start(t);
            source.stop(t + 2.78);
        } catch  {
            stopRoll();
        }
    }
    function close(kind) {
        stopRoll();
        if (kind === 'win') {
            note(523.25, .116, .24, 0, .999);
            note(783.99, .095, .28, .091, 1);
            note(1046.5, .110, .37, .177, 1);
            note(659.25, .041, .30, .18, 1);
        } else if (kind === 'loss') {
            note(296, .108, .145, 0, .78);
            note(164, .087, .19, .126, .69);
            note(594, .019, .043, .128, .76);
        } else note(335, .026, .072, 0, .96);
    }
    function pick(kind) {
        if (kind === 'pick') {
            note(1050, .04, .05, 0, .79);
            note(1820, .018, .032, 0, .91);
        }
        if (kind === 'chip') {
            note(1420, .043, .045, 0, .86);
            note(2385, .019, .028, .004, .87);
        }
        if (kind === 'cash') {
            note(680, .046, .09, 0, .92);
            note(1015, .03, .105, .034, .96);
        }
        if (kind === 'arrival') {
            note(940, .039, .135, 0, .97);
            note(1430, .021, .12, .028, .98);
        }
    }
    return {
        start,
        stop,
        tick,
        roll,
        close,
        pick
    };
}
export function mountSalon(host, keeper) {
    const el = (s)=>host.querySelector(s);
    const table = el('.salon'), wheel = el('.salon-wheel'), spin = el('.salon-spin');
    const sound = el('.salon-sound'), count = el('[data-chip-count]'), result = el('.salon-result'), recents = el('.salon-ledger-strip');
    const amountPick = el('[data-roulette-stake]'), number = el('[data-roulette-number]'), demo = el('.salon-demo');
    const ball = el('.salon-ball-orbit'), qty = el('[data-salon-qty]');
    const cash = el('[data-salon-cash]'), confirm = el('[data-salon-exchange]'), note = el('.salon-cash-note');
    const sideButtons = [
        ...table.querySelectorAll('[data-cash-side]')
    ], stepButtons = [
        ...table.querySelectorAll('[data-cash-step]')
    ];
    const archive = el('.salon-ledger-archive'), empty = el('.salon-ledger-empty'), archiveEmpty = el('.salon-history-empty'), historyButton = el('[data-open-history]');
    let animatedBalance = null;
    let side = 'buy', feedback = '', shownHistory = '';
    const bets = [
        ...table.querySelectorAll('[data-bet]')
    ], audio = createAcoustics();
    const events = new AbortController(), signal = events.signal;
    for (const image of table.querySelectorAll('.salon-foundry-plate')){
        const loaded = ()=>{
            if (image.naturalWidth) image.setAttribute('data-art-ready', '');
        };
        if (image.complete) loaded();
        else image.addEventListener('load', loaded, {
            once: true,
            signal
        });
    }
    const summary = el('.salon-open-numbers'), quick = [
        ...table.querySelectorAll('[data-quick-bet]')
    ], walletButton = el('[data-open-cashier]');
    const sheets = [
        ...table.querySelectorAll('.salon-sheet')
    ], betSheet = sheets.find((sheet)=>sheet.dataset.sheet === 'bet');
    const labelNodes = [
        ...wheel.querySelectorAll('[data-wheel-label]')
    ];
    const lamps = [
        ...table.querySelectorAll('[data-rail-lamp]')
    ];
    let currentLamp = -1;
    function lightAt(angle) {
        const i = angle === null ? -1 : Math.round((angle % 360 + 360) % 360 / stepAngle) % 37;
        if (i === currentLamp) return;
        lamps[currentLamp]?.removeAttribute('data-lit');
        currentLamp = i;
        lamps[i]?.setAttribute('data-lit', '');
    }
    function moveBall(angle) {
        ball.style.setProperty('--orbit', angle + 'deg');
        lightAt(angle);
    }
    const packs = [
        ...table.querySelectorAll('[data-qty]')
    ];
    const pickNumbers = [
        ...table.querySelectorAll('[data-pick-number]')
    ];
    const pickStakes = [
        ...table.querySelectorAll('[data-pick-stake]')
    ];
    const pockets = [
        ...wheel.querySelectorAll('[data-wheel-number]')
    ];
    let busy = false, raf = 0, previous = Math.max(0, POCKETS.indexOf(balance(keeper.read()).numbers[0]));
    let bet = 'red', practice = balance(keeper.read()).chips === 0, resolveSpin;
    let beforeSpin;
    const pile = el('[data-stake-pile]'), stakeRead = el('[data-stake-amount]');
    const pieces = new Map(), chipsInFlight = new Set();
    function stopStakeMotion() {
        for (const a of chipsInFlight)a.cancel();
        chipsInFlight.clear();
        for (const child of pile.querySelectorAll('[data-leaving]'))child.remove();
    }
    function makeChip(column, layer) {
        const [x, y, tone] = stackSeat[column][layer], chipped = document.createElement('img');
        chipped.src = chipArt('single-' + tone);
        chipped.alt = '';
        chipped.draggable = false;
        chipped.className = 'salon-stake-piece';
        chipped.style.left = 100 * x + '%';
        chipped.style.top = 100 * y + '%';
        chipped.style.zIndex = String(2 + column * 12 + layer);
        chipped.dataset.layer = column + ':' + layer;
        pile.append(chipped);
        pieces.set(chipped.dataset.layer, chipped);
        return chipped;
    }
    for (const k of [
        'red',
        'green',
        'pink',
        'blue'
    ]){
        const sprite = new Image();
        sprite.src = chipArt('single-' + k);
    }
    function drawStake(n) {
        changeStake(n, false);
    }
    function changeStake(n, motion) {
        stopStakeMotion();
        const levels = stackCounts[n];
        if (!levels) return;
        const animate = motion && !gameMotion.matches && !document.hidden;
        const old = stackCounts[Number(pile.dataset.value)] ?? [
            0,
            0,
            0,
            0
        ];
        const inc = n > Number(pile.dataset.value);
        pile.dataset.value = String(n);
        stakeRead.textContent = chipCopy(n);
        const moves = [];
        for(let distance = 0; distance < 11; distance++)for (const column of [
            0,
            1,
            2,
            3
        ]){
            const lower = Math.min(old[column], levels[column]), upper = Math.max(old[column], levels[column]);
            const layer = inc ? lower + distance : upper - 1 - distance;
            if (layer >= lower && layer < upper) moves.push({
                column,
                layer
            });
        }
        const clock = new Map(moves.map(({ column, layer }, index)=>[
                column + ':' + layer,
                index
            ]));
        function play(chip, frames, options, remove = false) {
            const a = chip.animate(frames, options);
            chipsInFlight.add(a);
            a.onfinish = a.oncancel = ()=>{
                chipsInFlight.delete(a);
                if (remove) chip.remove();
            };
        }
        for (const [id, chip] of pieces){
            const [column, layer] = id.split(':').map(Number);
            if (layer < levels[column]) continue;
            pieces.delete(id);
            if (!animate) {
                chip.remove();
                continue;
            }
            chip.dataset.leaving = '';
            play(chip, [
                {
                    transform: 'translate(-50%,-50%)',
                    opacity: 1
                },
                {
                    transform: 'translate(-50%,calc(-50% - 13px))',
                    opacity: 0
                }
            ], {
                duration: 138,
                delay: (clock.get(id) ?? 0) * Math.min(14, 150 / Math.max(1, moves.length)),
                easing: 'ease-in',
                fill: 'both'
            }, true);
        }
        const spacing = moves.length <= 4 ? 27 : moves.length <= 7 ? 21 : moves.length <= 15 ? 10 : 7;
        for(let column = 0; column < levels.length; column++)for(let layer = 0; layer < levels[column]; layer++){
            const id = column + ':' + layer;
            if (pieces.has(id)) continue;
            const chip = makeChip(column, layer);
            if (!animate) continue;
            const fall = 20 + column * 1.6 + Math.min(9, layer * .7);
            play(chip, [
                {
                    offset: 0,
                    transform: 'translate(-50%,calc(-50% - ' + fall + 'px)) rotate(-8deg)',
                    opacity: 0,
                    easing: 'cubic-bezier(.44,.03,.69,.38)'
                },
                {
                    offset: .18,
                    transform: 'translate(-50%,calc(-50% - ' + fall * .91 + 'px)) rotate(-5deg)',
                    opacity: 1,
                    easing: 'cubic-bezier(.54,.12,.83,.5)'
                },
                {
                    offset: .78,
                    transform: 'translate(-50%,-50%) rotate(0)',
                    opacity: 1,
                    easing: 'ease-out'
                },
                {
                    offset: .89,
                    transform: 'translate(-50%,calc(-50% - 1.1px)) rotate(1deg)',
                    opacity: 1,
                    easing: 'ease-in'
                },
                {
                    offset: 1,
                    transform: 'translate(-50%,-50%)',
                    opacity: 1
                }
            ], {
                duration: 188,
                delay: (clock.get(id) ?? 0) * spacing,
                fill: 'backwards'
            });
        }
    }
    const stake = ()=>Number(amountPick.value), quantity = ()=>qty.valueAsNumber, bucket = ()=>bet === 'number' ? {
            type: bet,
            number: Number(number.value)
        } : {
            type: bet
        };
    function audioUI() {
        const on = effectSettings().sound;
        sound.setAttribute('aria-pressed', String(on));
        sound.title = on ? 'Выключить звук' : 'Включить звук';
        sound.innerHTML = speaker(on);
    }
    function cashier() {
        const s = keeper.read(), wallet = keeper.cash(), q = quantity();
        const shown = Number.isSafeInteger(q) && q >= 1 && q <= 1000;
        cash.textContent = money(wallet);
        el('[data-cash-chips]').textContent = amount(balance(s).chips);
        for (const button of packs){
            button.setAttribute('aria-pressed', String(Number(button.dataset.qty) === q));
            button.disabled = busy;
        }
        for (const button of sideButtons){
            button.setAttribute('aria-pressed', String(button.dataset.cashSide === side));
            button.disabled = busy;
        }
        for (const button of stepButtons)button.disabled = busy || shown && (button.dataset.cashStep === '-1' ? q <= 1 : q >= 1000);
        const ok = Boolean(exchange(s, wallet, q, side));
        confirm.firstElementChild.textContent = (side === 'buy' ? 'Купить' : 'Продать') + (shown ? ' ' + chipCopy(q) : '');
        confirm.lastElementChild.textContent = shown ? money(q * rate) : '—';
        confirm.disabled = busy || !ok;
        qty.disabled = busy;
        const short = side === 'buy' ? 'Не хватает ' + money(Math.max(0, q * rate - wallet)) : 'Недостаточно фишек';
        note.textContent = feedback || (!shown ? 'Введи от 1 до 1 000 фишек' : ok ? '' : side === 'buy' && q * rate <= wallet ? 'Достигнут лимит обмена' : side === 'sell' && q <= balance(s).chips ? 'Достигнут лимит обмена' : short);
    }
    function sync() {
        const { chips, numbers } = busy && beforeSpin ? beforeSpin : balance(keeper.read());
        count.textContent = amount(animatedBalance ?? chips);
        walletButton.setAttribute('aria-label', 'Касса: ' + chipCopy(chips));
        walletButton.title = 'Открыть кассу';
        const key = numbers.join(',');
        if (key !== shownHistory) {
            shownHistory = key;
            recents.innerHTML = history(numbers.slice(0, 6));
            archive.innerHTML = history(numbers.slice(1), false);
            const final = el('[data-history-latest]');
            final.hidden = !numbers.length;
            final.innerHTML = latest(numbers[0]);
            el('.salon-history-previous').hidden = numbers.length < 2;
            el('[data-history-count]').textContent = String(Math.max(0, numbers.length - 1));
            empty.hidden = archiveEmpty.hidden = Boolean(numbers.length);
            recents.hidden = !numbers.length;
            if (!gameMotion.matches) recents.firstElementChild?.animate([
                {
                    opacity: .55,
                    translate: '0 -3px'
                },
                {
                    opacity: 1,
                    translate: '0 0'
                }
            ], {
                duration: 245,
                easing: 'ease-out'
            });
        }
        if (practice && pile.dataset.value !== String(stake())) {
            stopStakeMotion();
            drawStake(stake());
        }
        el('.salon-clay-stake').toggleAttribute('data-demo', practice);
        demo.setAttribute('aria-pressed', String(practice));
        demo.disabled = busy;
        for (const button of bets){
            button.disabled = busy;
            button.setAttribute('aria-pressed', String(button.dataset.bet === bet));
        }
        number.disabled = busy;
        amountPick.disabled = busy || practice;
        spin.disabled = busy;
        const needsChips = !practice && stake() > chips;
        spin.dataset.action = needsChips ? 'cash' : 'spin';
        spin.firstElementChild.textContent = busy ? 'Крутится…' : practice ? 'Крутить в демо' : needsChips ? 'Пополнить фишки' : 'Крутить';
        const chosen = bet === 'number' && number.value === '0' ? 'zero' : bet;
        for (const button of quick){
            button.disabled = busy;
            button.setAttribute('aria-pressed', String(button.dataset.quickBet === chosen));
        }
        const custom = ![
            'red',
            'black',
            'zero'
        ].includes(chosen);
        summary.toggleAttribute('data-selected', custom);
        el('[data-open-numbers-label]').textContent = custom ? bet === 'number' ? '№' + number.value : labels[bet] : 'Числа';
        summary.setAttribute('aria-label', custom ? (bet === 'number' ? 'Выбрано число ' + number.value : 'Выбрано: ' + labels[bet]) + '. Открыть стол' : 'Открыть стол чисел');
        el('.salon-spin-stake').textContent = busy || practice || needsChips ? '' : chipCopy(stake());
        summary.disabled = busy;
        walletButton.disabled = busy;
        for (const button of pickNumbers)button.setAttribute('aria-pressed', String(bet === 'number' && button.dataset.pickNumber === number.value));
        for (const button of pickStakes){
            button.disabled = busy || practice;
            button.setAttribute('aria-pressed', String(button.dataset.pickStake === amountPick.value));
        }
        spin.setAttribute('aria-label', busy ? 'Рулетка крутится' : needsChips ? 'Пополнить фишки' : practice ? 'Крутить в демо без ставки' : 'Крутить: ' + (chosen === 'zero' ? 'зеро' : bet === 'number' ? 'число ' + number.value : labels[bet]) + ', ' + chipCopy(stake()));
        cashier();
    }
    function convert(side) {
        if (busy) return;
        const outcome = exchange(keeper.read(), keeper.cash(), quantity(), side);
        if (!outcome || !keeper.commit(outcome.state, outcome.delta)) {
            feedback = 'Обмен недоступен';
            sync();
            return;
        }
        if (side === 'buy') practice = false;
        feedback = side === 'buy' ? 'Куплено: ' + chipCopy(quantity()) : 'На баланс игры: ' + money(outcome.delta);
        audio.start();
        audio.pick('cash');
        sync();
    }
    audioUI();
    drawStake(stake());
    sync();
    function openSheet(name, trigger) {
        const sheet = sheets.find((item)=>item.dataset.sheet === name);
        if (sheet.open) return;
        sheet.scrollTop = 0;
        sheet.showModal();
        sheet.addEventListener('close', ()=>{
            if (!trigger.disabled) trigger.focus({
                preventScroll: true
            });
        }, {
            once: true,
            signal
        });
    }
    function touch(button, kind = 'pick') {
        audio.start();
        audio.pick(kind);
        if (!gameMotion.matches) button.animate([
            {
                scale: 1
            },
            {
                scale: .96,
                offset: .36
            },
            {
                scale: 1
            }
        ], {
            duration: 210,
            easing: 'ease-out'
        });
    }
    for (const button of quick)button.addEventListener('click', ()=>{
        const next = button.dataset.quickBet;
        if (next === 'zero') {
            bet = 'number';
            number.value = '0';
        } else bet = next;
        touch(button);
        sync();
    }, {
        signal
    });
    summary.addEventListener('click', ()=>{
        touch(summary);
        openSheet('bet', summary);
    }, {
        signal
    });
    walletButton.addEventListener('click', ()=>{
        clearReward();
        feedback = '';
        cashier();
        touch(walletButton);
        openSheet('cash', walletButton);
    }, {
        signal
    });
    historyButton.addEventListener('click', ()=>openSheet('history', historyButton), {
        signal
    });
    const rules = el('[data-open-rules]');
    rules.addEventListener('click', ()=>openSheet('rules', rules), {
        signal
    });
    for (const sheet of sheets){
        for (const button of sheet.querySelectorAll('[data-close-sheet]'))button.addEventListener('click', ()=>sheet.close(), {
            signal
        });
        let downOnBackground = false;
        const outside = (event)=>{
            const r = sheet.getBoundingClientRect();
            return event.target === sheet && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom);
        };
        sheet.addEventListener('pointerdown', (event)=>{
            downOnBackground = outside(event);
        }, {
            signal
        });
        sheet.addEventListener('click', (event)=>{
            if (downOnBackground && outside(event)) sheet.close();
            downOnBackground = false;
        }, {
            signal
        });
    }
    for (const button of pickNumbers)button.addEventListener('click', ()=>{
        number.value = button.dataset.pickNumber;
        bet = 'number';
        touch(button, 'chip');
        sync();
        betSheet.close();
    }, {
        signal
    });
    for (const button of pickStakes)button.addEventListener('click', ()=>{
        amountPick.value = button.dataset.pickStake;
        touch(button, 'chip');
        sync();
        changeStake(stake(), true);
    }, {
        signal
    });
    number.addEventListener('change', sync, {
        signal
    });
    qty.addEventListener('input', ()=>{
        feedback = '';
        cashier();
    }, {
        signal
    });
    for (const button of sideButtons)button.addEventListener('click', ()=>{
        side = button.dataset.cashSide;
        feedback = '';
        cashier();
    }, {
        signal
    });
    for (const button of stepButtons)button.addEventListener('click', ()=>{
        qty.value = String(Math.min(1000, Math.max(1, (Number.isFinite(quantity()) ? Math.trunc(quantity()) : 1) + Number(button.dataset.cashStep))));
        feedback = '';
        cashier();
    }, {
        signal
    });
    for (const button of packs)button.addEventListener('click', ()=>{
        qty.value = button.dataset.qty;
        feedback = '';
        touch(button, 'chip');
        cashier();
    }, {
        signal
    });
    confirm.addEventListener('click', ()=>convert(side), {
        signal
    });
    for (const button of bets)button.addEventListener('click', ()=>{
        bet = button.dataset.bet;
        touch(button);
        sync();
        betSheet.close();
    }, {
        signal
    });
    demo.addEventListener('click', ()=>{
        practice = !practice;
        touch(demo);
        sync();
    }, {
        signal
    });
    amountPick.addEventListener('change', ()=>{
        stopStakeMotion();
        drawStake(stake());
        sync();
    }, {
        signal
    });
    sound.addEventListener('click', ()=>{
        setEffectPreference('sound', !effectSettings().sound);
        audioUI();
        if (effectSettings().sound) {
            audio.start();
            audio.tick(.88);
        } else audio.stop();
    }, {
        signal
    });
    const overlay = el('.salon-payout-overlay'), stack = el('.salon-payout-stack'), delta = el('[data-payout-delta]');
    let rewardFrame = 0, flight = null;
    const rewardAnimations = [];
    function clearReward() {
        cancelAnimationFrame(rewardFrame);
        for (const a of rewardAnimations.splice(0))a.cancel();
        flight?.remove();
        flight = null;
        overlay.hidden = true;
        delete overlay.dataset.lifted;
        if (animatedBalance !== null) {
            animatedBalance = null;
            count.textContent = amount(balance(keeper.read()).chips);
        }
    }
    function reward(from, net) {
        const to = balance(keeper.read()).chips;
        const exact = (value)=>value.toLocaleString('ru-RU');
        if (gameMotion.matches) return;
        overlay.hidden = false;
        delta.textContent = '+' + exact(Math.min(net, 1));
        const unit = el('[data-payout-unit]');
        unit.textContent = chipCopy(Math.min(net, 1)).split(' ').at(-1);
        animatedBalance = from;
        count.textContent = amount(from);
        const t0 = performance.now();
        const play = (node, frames, opts)=>rewardAnimations.push(node.animate(frames, opts));
        play(overlay, [
            {
                opacity: 0,
                translate: '0 6px'
            },
            {
                opacity: 1,
                translate: '0 0'
            }
        ], {
            duration: 245,
            easing: 'ease-out'
        });
        play(stack, [
            {
                scale: .86,
                translate: '0 -8px'
            },
            {
                scale: 1.04,
                translate: '0 2px',
                offset: .72
            },
            {
                scale: 1,
                translate: '0 0'
            }
        ], {
            duration: 300,
            easing: 'cubic-bezier(.22,.75,.32,1)'
        });
        let lifted = false, arrived = false;
        function frame(now) {
            const t = now - t0;
            if (!table.isConnected || document.hidden || gameMotion.matches) {
                clearReward();
                return;
            }
            if (t <= 450) {
                const u = Math.min(1, t / 400), value = Math.max(1, Math.round(net * (1 - (1 - u) ** 2)));
                const visible = '+' + exact(value);
                if (delta.textContent !== visible) {
                    delta.textContent = visible;
                    unit.textContent = chipCopy(value).split(' ').at(-1);
                }
            } else if (!lifted) {
                delta.textContent = '+' + exact(net);
                unit.textContent = chipCopy(net).split(' ').at(-1);
            }
            if (t >= 1080 && !lifted) {
                lifted = true;
                const a = stack.getBoundingClientRect(), b = walletButton.querySelector('img').getBoundingClientRect();
                const x = a.x + a.width / 2, y = a.y + a.height / 2, dx = b.x + b.width / 2 - x, dy = b.y + b.height / 2 - y;
                overlay.dataset.lifted = '';
                flight = document.createElement('span');
                flight.className = 'salon-payout-flight';
                flight.setAttribute('aria-hidden', 'true');
                flight.innerHTML = payoutPile();
                flight.style.left = x + 'px';
                flight.style.top = y + 'px';
                document.body.append(flight);
                play(flight, [
                    {
                        transform: 'translate(-50%,-50%) scale(1)',
                        opacity: 1
                    },
                    {
                        transform: 'translate(calc(-50% + ' + dx * .37 + 'px),calc(-50% + ' + (dy * .40 - 13) + 'px)) scale(.76)',
                        opacity: 1,
                        offset: .46
                    },
                    {
                        transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.33)',
                        opacity: .95,
                        offset: .86
                    },
                    {
                        transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.28)',
                        opacity: 0
                    }
                ], {
                    duration: 460,
                    easing: 'cubic-bezier(.35,.07,.29,1)',
                    fill: 'forwards'
                });
                play(overlay, [
                    {
                        opacity: 1
                    },
                    {
                        opacity: 0
                    }
                ], {
                    duration: 230,
                    fill: 'forwards',
                    easing: 'ease-out'
                });
            }
            if (t >= 1530 && !arrived) {
                arrived = true;
                flight?.remove();
                flight = null;
                overlay.hidden = true;
                delete overlay.dataset.lifted;
                audio.pick('arrival');
                play(count, [
                    {
                        scale: 1
                    },
                    {
                        scale: 1.12,
                        offset: .38
                    },
                    {
                        scale: 1
                    }
                ], {
                    duration: 295,
                    easing: 'ease-out'
                });
            }
            if (arrived) {
                const u = Math.min(1, (t - 1530) / 360);
                animatedBalance = from + Math.floor((to - from) * (1 - (1 - u) ** 2));
                count.textContent = amount(animatedBalance);
            }
            if (t < 1910) rewardFrame = requestAnimationFrame(frame);
            else clearReward();
        }
        rewardFrame = requestAnimationFrame(frame);
    }
    spin.addEventListener('click', ()=>{
        if (busy || spin.disabled || document.hidden) return;
        clearReward();
        stopStakeMotion();
        drawStake(stake());
        if (!practice && stake() > balance(keeper.read()).chips) {
            openSheet('cash', spin);
            return;
        }
        let p;
        try {
            p = randomPocket();
        } catch  {
            result.textContent = 'Вращение недоступно';
            return;
        }
        const n = POCKETS[p], trial = practice, staked = stake();
        beforeSpin = balance(keeper.read());
        const outcome = trial ? null : award(keeper.read(), p, staked, bucket());
        if (!trial && (!outcome || !keeper.commit(outcome.state))) {
            result.textContent = 'Сохранение недоступно';
            return;
        }
        lightAt(null);
        busy = true;
        spin.setAttribute('aria-busy', 'true');
        delete table.dataset.settled;
        delete table.dataset.outcome;
        for (const node of labelNodes)node.removeAttribute('data-landed');
        for (const pocket of pockets)pocket.removeAttribute('data-landed');
        table.dataset.spinning = '';
        result.textContent = trial ? 'Демо-раунд' : 'Шарик в движении';
        ball.hidden = false;
        sync();
        audio.start();
        audio.tick(1);
        if (!gameMotion.matches) audio.roll();
        const start = -previous * stepAngle, distance = 1080 + (previous - p + 37) % 37 * stepAngle, duration = 3650;
        const t0 = performance.now();
        let contacts = 0;
        const finish = ()=>{
            if (!busy) return;
            cancelAnimationFrame(raf);
            resolveSpin = undefined;
            previous = p;
            wheel.style.setProperty('--phase', -p * stepAngle + 'deg');
            wheel.style.transform = 'rotate(' + -p * stepAngle + 'deg)';
            ball.style.setProperty('--contact', '0');
            moveBall(0);
            ball.style.setProperty('--ball-top', '22%');
            table.style.setProperty('--spin-progress', '1');
            pockets[p]?.setAttribute('data-landed', '');
            labelNodes[p]?.setAttribute('data-landed', '');
            delete table.dataset.spinning;
            table.dataset.settled = '';
            table.dataset.outcome = trial ? 'demo' : outcome?.payout ? 'win' : 'loss';
            spin.removeAttribute('aria-busy');
            const net = outcome ? outcome.payout - staked : null;
            result.innerHTML = verdict(n, net, trial);
            if (net !== null && net > 0 && !document.hidden && !gameMotion.matches) animatedBalance = beforeSpin?.chips ?? balance(keeper.read()).chips - net;
            busy = false;
            sync();
            if (document.hidden) return;
            const marking = table.dataset.outcome;
            audio.close(marking);
            if (!gameMotion.matches) {
                if (marking === 'loss') {
                    result.querySelector('.salon-loss-debit')?.animate([
                        {
                            opacity: .16,
                            translate: '0 -5px'
                        },
                        {
                            opacity: 1,
                            translate: '0 0'
                        }
                    ], {
                        duration: 310,
                        easing: 'ease-out'
                    });
                    walletButton.animate([
                        {
                            backgroundColor: 'transparent'
                        },
                        {
                            backgroundColor: '#8c3b4a38',
                            offset: .3
                        },
                        {
                            backgroundColor: 'transparent'
                        }
                    ], {
                        duration: 470,
                        easing: 'ease-out'
                    });
                }
            }
            if (net !== null && net > 0) reward(beforeSpin?.chips ?? balance(keeper.read()).chips - net, net);
        };
        resolveSpin = finish;
        function step(now) {
            const t = Math.max(0, Math.min(1, (now - t0) / duration));
            if (t >= 1 || gameMotion.matches || document.hidden) {
                finish();
                return;
            }
            table.style.setProperty('--spin-progress', String(t));
            const moved = distance * (1 - Math.pow(1 - t, 3.2));
            wheel.style.setProperty('--phase', start + moved + 'deg');
            wheel.style.transform = 'rotate(' + (start + moved) + 'deg)';
            const tDrop = .74, final = start + distance, drift = start + moved - final;
            const ingress = 1 - Math.pow(1 - t / tDrop, 2.4);
            const beats = [
                .812,
                .899,
                .976
            ];
            const damped = (a, b, x)=>a + (b - a) * Math.max(0, Math.min(1, x));
            let offset, top;
            if (t < tDrop) {
                offset = -stepAngle * 1.1;
                top = 6.9 + 7.6 * Math.pow(t / tDrop, 9);
                moveBall(drift - 1440 * ingress + offset);
            } else {
                if (t < beats[0]) {
                    const u = (t - tDrop) / (beats[0] - tDrop);
                    offset = damped(-1.1, -.5, u);
                    top = damped(14.5, 19.4, u);
                } else if (t < beats[1]) {
                    const u = (t - beats[0]) / (beats[1] - beats[0]);
                    offset = damped(-.5, .5, u);
                    top = 19.4 - .88 * Math.sin(Math.PI * u);
                } else {
                    const u = (t - beats[1]) / (1 - beats[1]);
                    offset = .5 * Math.pow(1 - u, 2) * Math.cos(Math.PI * 1.25 * u);
                    top = damped(19.4, 22, u) - .19 * Math.sin(Math.PI * u);
                }
                moveBall(drift - 1440 + offset * stepAngle);
                while(contacts < beats.length && t >= beats[contacts]){
                    audio.tick(.64 - contacts * .22);
                    contacts++;
                }
                const tap = contacts ? Math.max(0, 1 - (t - beats[contacts - 1]) / .021) : 0;
                ball.style.setProperty('--contact', String(tap));
            }
            ball.style.setProperty('--ball-top', top + '%');
            raf = requestAnimationFrame(step);
        }
        raf = requestAnimationFrame(step);
    }, {
        signal
    });
    document.addEventListener('visibilitychange', ()=>{
        if (document.hidden) {
            resolveSpin?.();
            clearReward();
            audio.stop();
        } else if (!busy) sync();
    }, {
        signal
    });
    window.addEventListener('pagehide', ()=>{
        resolveSpin?.();
        clearReward();
        audio.stop();
    }, {
        signal
    });
    return ()=>{
        events.abort();
        cancelAnimationFrame(raf);
        clearReward();
        stopStakeMotion();
        audio.stop();
    };
}
