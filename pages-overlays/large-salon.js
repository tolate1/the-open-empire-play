import { createSalonResultEdge, playSalonResult, warmSalonResult } from './salon-result-edge.js?v=873f619c3cab';
import { atelierArt } from './atelier-assets.js?v=873f619c3cab';
import { POCKETS, balance, award, multiplier, randomPocket, color, stakes, baseStakes, stakeScales, rate, exchange } from './salon-state.js?v=873f619c3cab';
import { effectSettings, gameMotion, setEffectPreference } from './settings.js?v=873f619c3cab';
const chip = '<img class="salon-chip" src="' + atelierArt('salon-wallet-classic') + '" alt="" width="42" height="42">';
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
const cloth = ()=>atelierArt('salon-table-baize');
const guideSteps = [
    {
        asset: 'chips',
        tab: 'Фишки',
        title: 'Выбери сумму',
        text: 'Задай ставку фишками. Переключатель × меняет номиналы, а не списывает фишки.'
    },
    {
        asset: 'pick',
        tab: 'Поле',
        title: 'Отметь число',
        text: 'Нажми на число или группу. Фишка покажет твой выбор. «Готово» вернёт к колесу.'
    },
    {
        asset: 'spin',
        tab: 'Колесо',
        title: 'Запусти рулетку',
        text: 'Фишки списываются только по кнопке «Крутить». Шарик укажет на итог. В пробном режиме ставок нет.'
    }
];
const guideArt = (id)=>atelierArt('salon-guide-' + id);
const tableArt = (id)=>atelierArt('salon-furniture-' + id);
const chipSeal = ()=>'<img class="salon-foundry-chip salon-clay-single" src="' + atelierArt('salon-wallet-classic') + '" alt="" draggable="false">';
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
    ],
    "50": [
        11,
        9,
        7,
        5
    ],
    "100": [
        11,
        10,
        8,
        7
    ],
    "250": [
        11,
        11,
        9,
        8
    ],
    "500": [
        11,
        11,
        10,
        9
    ]
};
const stakeVisual = (n)=>[
        500,
        250,
        100,
        50,
        25,
        10,
        5,
        1
    ].find((size)=>n >= size) ?? 1;
const quickStakes = (scale)=>scale === 1 ? [
        ...baseStakes,
        50
    ] : baseStakes.map((n)=>n * scale);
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
stackSeat[1].push([
    .643,
    .269,
    "red"
], [
    .650,
    .231,
    "pink"
], [
    .636,
    .191,
    "blue"
], [
    .647,
    .154,
    "red"
], [
    .641,
    .114,
    "blue"
]);
stackSeat[2].push([
    .390,
    .511,
    "green"
], [
    .399,
    .474,
    "pink"
], [
    .388,
    .434,
    "green"
], [
    .397,
    .394,
    "red"
], [
    .391,
    .355,
    "pink"
]);
stackSeat[3].push([
    .698,
    .589,
    "red"
], [
    .707,
    .548,
    "green"
], [
    .701,
    .505,
    "blue"
], [
    .714,
    .464,
    "green"
], [
    .706,
    .426,
    "red"
], [
    .699,
    .385,
    "green"
]);
const chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 4 4 4-4 4"/></svg>';
const labels = {
    red: 'Красное',
    black: 'Чёрное',
    even: 'Чёт',
    odd: 'Нечёт',
    low: '1–18',
    high: '19–36',
    dozen1: '1-я дюжина',
    dozen2: '2-я дюжина',
    dozen3: '3-я дюжина',
    column1: '1-я колонна',
    column2: '2-я колонна',
    column3: '3-я колонна',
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
    if (demo) return '<small class="salon-round-demo" aria-label="Без ставки выпало ' + n + '">Без ставки · ' + n + '</small>';
    if (net === null) return '';
    const won = net > 0, value = amount(Math.abs(net));
    return '<strong class="salon-round-delta ' + (won ? 'salon-win-credit' : 'salon-loss-debit') + '" aria-label="Выпало ' + n + '. ' + (won ? 'Выигрыш: ' : 'Проигрыш: ') + chipCopy(Math.abs(net)) + '">' + (won ? '+' : '−') + value + '</strong>';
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
const sheet = (id, eyebrow, title, body, footer = '')=>'<dialog class="salon-sheet salon-editorial-sheet" data-sheet="' + id + '" aria-labelledby="salon-' + id + '-title"><div class="salon-sheet-scroll"><header class="salon-edit-head"><div>' + (eyebrow ? '<p class="salon-kicker">' + eyebrow + '</p>' : '') + '<h2 id="salon-' + id + '-title">' + title + '</h2></div><button type="button" data-close-sheet aria-label="Закрыть">' + dismiss + '</button></header>' + body + '</div>' + footer + '</dialog>';
const latest = (n)=>n === undefined ? '' : '<div class="salon-final-number" data-tone="' + color(n) + '">' + n + '</div><div><p>Последнее выпадение</p><strong>' + pocketName(n) + '</strong></div>';
export function salonView(s, backIcon) {
    const requestedPreview = String('linked');
    const layoutPreview = requestedPreview === 'table' || requestedPreview === 'focus' || requestedPreview === 'range' || requestedPreview === 'linked' ? requestedPreview : '';
    const { chips, numbers } = balance(s), n = numbers[0] ?? 0, p = POCKETS.indexOf(n), phase = -Math.max(0, p) * stepAngle;
    const lamps = POCKETS.map((_, i)=>{
        const x = 50 + 45.5054 * Math.sin(i * stepAngle * Math.PI / 180), y = 50 - 45.5054 * Math.cos(i * stepAngle * Math.PI / 180);
        return '<i data-rail-lamp="' + i + '" style="left:' + x.toFixed(5) + '%;top:' + y.toFixed(5) + '%"></i>';
    }).join('');
    const values = POCKETS.map((number, i)=>{
        const a = i * stepAngle * Math.PI / 180, x = 50 + 35.5 * Math.sin(a), y = 50 - 35.5 * Math.cos(a);
        return '<span class="salon-value" data-wheel-label="' + number + '" style="left:' + x.toFixed(5) + '%;top:' + y.toFixed(5) + '%"><b>' + number + '</b></span>';
    }).join('');
    const linkedRing = layoutPreview === 'linked' ? '<svg class="salon-link-ring" viewBox="0 0 400 400" aria-hidden="true">' + POCKETS.map((num, index)=>{
        const a = index * stepAngle - stepAngle * .44, b = index * stepAngle + stepAngle * .44;
        return '<path data-link-pocket="' + num + '" d="M' + sectorPoint(151, a) + ' A151 151 0 0 1 ' + sectorPoint(151, b) + ' L' + sectorPoint(131, b) + ' A131 131 0 0 0 ' + sectorPoint(131, a) + ' Z"/>';
    }).join('') + '</svg>' : '';
    const outsideBet = (type, visual, classes = '', aria = labels[type])=>'<button type="button" class="salon-bet ' + classes + '" data-bet="' + type + '" aria-pressed="false" aria-label="' + aria + '">' + visual + '</button>';
    const columns = [
        3,
        2,
        1
    ].map((col)=>outsideBet('column' + col, '<small class="salon-column-index" aria-hidden="true">' + col + '-я</small><b class="salon-column-odds" aria-hidden="true">2:1</b>', 'salon-column-spot', col + '-я колонна, выплата 2 к 1')).join('');
    const dozens = [
        'dozen1',
        'dozen2',
        'dozen3'
    ].map((type, i)=>outsideBet(type, [
            '1st 12',
            '2nd 12',
            '3rd 12'
        ][i], '', labels[type] + ', выплата 2 к 1')).join('');
    const colorPick = (tone)=>outsideBet(tone, '<i class="salon-color-diamond" aria-hidden="true"></i><span class="salon-mobile-color">' + labels[tone] + '</span>', 'salon-color-spot');
    const outside = outsideBet('low', '1–18') + outsideBet('even', 'Чёт') + colorPick('red') + colorPick('black') + outsideBet('odd', 'Нечёт') + outsideBet('high', '19–36');
    const detailedRow = (name, first, second)=>'<div class="salon-linked-pair" role="group" aria-label="' + name + '"><span class="salon-linked-pair-label" aria-hidden="true">' + name + '</span><div class="salon-linked-pads">' + first + second + '</div></div>';
    const parityGlyph = (parity)=>'<svg class="salon-choice-glyph salon-choice-parity" viewBox="0 0 84 22" aria-hidden="true">' + [
            1,
            2,
            3,
            4,
            5,
            6
        ].map((n, i)=>'<circle cx="' + (9 + i * 13) + '" cy="11" r="3.8"' + (n % 2 === parity ? ' data-glyph-on' : '') + '/>').join('') + '</svg>';
    const rangeGlyph = (half)=>'<svg class="salon-choice-glyph salon-choice-range" viewBox="0 0 84 22" aria-hidden="true">' + '<path d="M5 10.5h74"/>' + [
            0,
            1,
            2,
            3,
            4,
            5,
            6
        ].map((i)=>'<path d="M' + (6 + i * 12) + ' 8v5"/>').join('') + '<rect data-glyph-on x="' + (half === 0 ? '5' : '43') + '" y="8" width="36" height="5" rx="2.5"/><path d="M42 5v11"/></svg>';
    const chipGlyph = (tone)=>'<span class="salon-choice-glyph salon-choice-chip" data-glyph-chip="' + tone + '" aria-hidden="true">' + chipSeal() + '</span>';
    const simpleOption = (type, glyph, wideCopy = labels[type])=>outsideBet(type, glyph + (type === 'red' || type === 'black' ? '<i class="salon-color-diamond salon-wide-color-fallback" aria-hidden="true"></i>' : '') + '<span class="salon-choice-caption">' + wideCopy + '</span>', 'salon-glyph-bet' + (type === 'red' || type === 'black' ? ' salon-color-spot' : ''));
    const linkedOutside = detailedRow('Чётность', simpleOption('even', parityGlyph(0)), simpleOption('odd', parityGlyph(1))) + detailedRow('Диапазон', simpleOption('low', rangeGlyph(0)), simpleOption('high', rangeGlyph(1))) + detailedRow('Цвет', simpleOption('red', chipGlyph('red')), simpleOption('black', chipGlyph('black')));
    const middleGroups = '<div class="salon-portrait-group"><h3 class="salon-group-caption">Дюжины <small>2:1</small></h3><div class="salon-dozens" role="group" aria-label="Дюжины">' + dozens + '</div></div>' + '<div class="salon-portrait-group"><h3 class="salon-group-caption">Колонны <small>2:1</small></h3><div class="salon-column-rack" role="group" aria-label="Колонны">' + columns + '</div></div>';
    const outsideSection = '<div class="salon-portrait-group salon-linked-basic"><h3 class="salon-group-caption">Цвет и диапазон <small>1:1</small></h3><div class="salon-bets" role="group" aria-label="Простые ставки">' + (layoutPreview === 'linked' ? linkedOutside : outside) + '</div></div>';
    const linkedAdvanced = '<div class="salon-linked-advanced"><button type="button" class="salon-linked-expand" data-link-extra aria-expanded="false" aria-controls="salon-linked-extra"><span>Дюжины и колонны</span>' + chevron + '</button><div class="salon-linked-extra" id="salon-linked-extra">' + middleGroups + '</div></div>';
    return '<section class="salon salon-european salon-machined salon-quick-room salon-native salon-ceramic salon-classic salon-ledger-room salon-foundry-room"' + (layoutPreview ? ' data-layout-preview="' + layoutPreview + '"' : '') + ' aria-label="Казино, европейская рулетка">' + '<header class="salon-heading"><a href="#home" class="investment-back icon-btn glass-field" aria-label="На главную">' + backIcon + '</a><h1 tabindex="-1" class="salon-visually-hidden">Рулетка</h1>' + '<div class="salon-heading-actions"><button class="salon-help icon-btn glass-field" type="button" data-open-rules aria-label="Как играть в рулетку" aria-haspopup="dialog" title="Как играть">' + helpIcon + '</button>' + '<button class="salon-sound icon-btn glass-field" type="button" aria-label="Звук игры"></button>' + '<button class="salon-balance glass-field" type="button" data-open-cashier aria-haspopup="dialog">' + chipSeal() + '<span><small>Фишки</small><strong data-chip-count>' + amount(chips) + '</strong></span><span class="salon-cash-plus" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path d="M8 3.75v8.5m-4.25-4.25h8.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span></button></div></header>' + '<div class="salon-table"><div class="salon-furniture-shell" aria-hidden="true" style="--furniture-portrait:url(' + tableArt('portrait') + ');--furniture-wide:url(' + tableArt('wide') + ')"></div><div class="salon-display" ><div class="salon-payout-overlay" aria-hidden="true" hidden><div class="salon-payout-stack">' + payoutPile() + '</div><strong data-payout-delta></strong><span data-payout-unit></span></div><div class="salon-inlay" aria-hidden="true"><div class="salon-stage"><img class="salon-furniture-fixture" src="' + tableArt('mount') + '" width="280" height="280" alt="">' + '<div class="salon-rotor-clip"><div class="salon-wheel" style="--phase:' + phase + 'deg;transform:rotate(' + phase + 'deg)"><img class="salon-dial" src="' + rotorAsset('rotor') + '" alt="">' + tier + linkedRing + values + '</div></div>' + '<img class="salon-case" src="' + rotorAsset('housing') + '" alt=""><div class="salon-live-lamps" aria-hidden="true">' + lamps + '</div>' + '<div class="salon-rim-aura"></div><div class="salon-flight-clip"><div class="salon-ball-orbit"' + (numbers.length ? '' : ' hidden') + '><i class="salon-flight-light"></i><i class="salon-ball"></i></div></div>' + '<div class="salon-index"><img class="salon-needle" src="' + rotorAsset('marker') + '" alt=""></div></div></div>' + '<div class="salon-table-stake" aria-hidden="true" hidden><span class="salon-pot-ash"></span><span class="salon-stake-stage" data-stake-pile data-value="1"></span><strong class="salon-pot-multiple"></strong></div></div>' + '<div class="salon-console"><section class="salon-ledger" aria-label="История выпадений"><div class="salon-round-track">' + '<ol class="salon-ledger-strip" aria-label="Последние числа, новые слева"' + (numbers.length ? '' : ' hidden') + '>' + history(numbers.slice(0, 6)) + '</ol>' + '<button class="salon-ledger-title" type="button" data-open-history aria-haspopup="dialog" aria-label="Открыть все выпавшие числа"></button></div>' + '<div class="salon-result salon-round-status" role="status" aria-live="polite" aria-atomic="true"></div>' + '</section>' + '<div class="salon-controls"><div class="salon-quick-bets" role="group" aria-label="Быстрые ставки">' + '<button type="button" data-quick-bet="red">' + betSilhouette('red') + foundry('red', 'salon-foundry-plate') + '<span>Красное</span></button><button type="button" data-quick-bet="zero" aria-label="Зеро, число 0">' + betSilhouette('zero') + foundry('zero', 'salon-foundry-plate') + '<span class="salon-zero-label"><b>0</b><small>Зеро</small></span></button><button type="button" data-quick-bet="black">' + betSilhouette('black') + foundry('black', 'salon-foundry-plate') + '<span>Чёрное</span></button></div>' + '<div class="salon-wager-header"><span class="salon-clay-stake"><span><small data-stake-title>Ставка</small><small data-stake-cue hidden></small><strong data-stake-amount>1 фишка</strong></span></span><button type="button" class="salon-open-numbers" aria-controls="salon-numbers" aria-expanded="false">' + tableIcon + '<span data-open-numbers-label>Числа</span></button></div>' + '<div class="salon-stakes"><select hidden data-roulette-stake aria-label="Сумма ставки в фишках">' + stakes.map((n)=>'<option value="' + n + '">' + chipCopy(n) + '</option>').join('') + '</select><div class="salon-stake-pills" role="group" aria-label="Сумма ставки">' + quickStakes(1).map((n)=>'<button type="button" data-pick-stake="' + n + '" aria-pressed="' + (n === 1) + '">' + n + '</button>').join('') + '</div><span class="salon-level-select"><select class="salon-stake-multiplier" data-stake-tier aria-label="Уровень ставки">' + stakeScales.map((scale)=>'<option value="' + scale + '">×' + scale + '</option>').join('') + '</select>' + chevron + '</span></div>' + '<div class="salon-action-rail"><button type="button" class="salon-spin action"><span class="salon-spin-label">Сделать ставку</span><span class="salon-spin-surface" aria-hidden="true"></span></button></div></div></div>' + '<section hidden id="salon-numbers" class="salon-inline-board salon-editorial-sheet" data-sheet="bet" data-portrait-mode="numbers" aria-labelledby="salon-bet-title"><div class="salon-sheet-scroll"><header class="salon-inline-head"><h2 id="salon-bet-title" tabindex="-1"><span class="salon-wide-title">Числа</span><span class="salon-portrait-title">Ставка</span></h2><button type="button" data-leave-table>Назад</button></header>' + '<div class="salon-portrait-switch" role="group" aria-label="Вид ставки"><button type="button" data-portrait-choice="numbers" aria-pressed="true" aria-controls="salon-portrait-numbers">Числа</button><button type="button" data-portrait-choice="groups" aria-pressed="false" aria-controls="salon-portrait-groups">Группы</button></div>' + (layoutPreview === 'linked' ? '<div class="salon-linked-context" aria-live="polite"><span data-link-label>Числа на колесе</span><strong data-link-count>—</strong></div>' : '') + (layoutPreview === 'focus' ? '<div class="salon-focus-result"><small>ТОЧНАЯ СТАВКА</small><strong data-focus-number>—</strong><span>Число · 35 : 1</span></div>' : '') + '<div class="salon-bet-layout salon-baize-layout salon-reference-grid" style="--salon-baize:url(' + cloth() + ')"><section class="salon-bet-numbers" id="salon-portrait-numbers">' + (layoutPreview === 'range' ? '<div class="salon-range-rail" role="group" aria-label="Показать диапазон чисел">' + [
        '1–12',
        '13–24',
        '25–36'
    ].map((label, i)=>'<button type="button" aria-pressed="' + (i === 0) + '" data-number-range="' + (i + 1) + '">' + label + '</button>').join('') + '</div>' : '') + '<div class="salon-number"><label class="salon-visually-hidden" for="salon-number-select">Выбрать число</label><select class="salon-visually-hidden" tabindex="-1" id="salon-number-select" data-roulette-number>' + Array.from({
        length: 37
    }, (_, i)=>'<option>' + i + '</option>').join('') + '</select><div class="salon-number-grid" role="group" aria-label="Числа рулетки">' + Array.from({
        length: 37
    }, (_, i)=>'<button type="button" aria-pressed="false" data-pick-number="' + i + '" data-number-dozen="' + (i ? Math.ceil(i / 12) : 0) + '" aria-label="' + i + ', ' + pocketName(i) + '" data-tone="' + color(i) + '"' + (i ? ' style="--table-col:' + (2 + Math.floor((i - 1) / 3)) + ';--table-row:' + (3 - (i - 1) % 3) + ';--portrait-row:' + (2 + Math.floor((i - 1) / 3)) + ';--portrait-col:' + (3 + (i - 1) % 3) + '"' : '') + '>' + i + chipSeal() + '</button>').join('') + '</div></div></section>' + '<section class="salon-bet-other" id="salon-portrait-groups" aria-label="Группы чисел">' + (layoutPreview === 'linked' ? outsideSection + linkedAdvanced : middleGroups + outsideSection) + '</section></div></div>' + '<footer class="salon-table-footer"><div class="salon-table-selection" aria-live="polite" aria-atomic="true"><strong data-table-choice>Выбери число или группу</strong><span class="salon-inline-denom" hidden>' + chipSeal() + '<span data-table-details></span></span></div><button type="button" class="salon-table-apply" data-apply-bet disabled>Готово</button></footer></section></div>' + sheet('cash', '', 'Касса', '<div class="salon-cashier-body"><div class="salon-wallet"><div class="salon-cash-asset">' + chipSeal() + '<span><small>Фишки</small><strong data-cash-chips>' + amount(chips) + '</strong></span></div><div><small>Баланс игры</small><strong data-salon-cash>$0</strong></div><span class="salon-cash-transfer" aria-hidden="true"></span></div>' + '<div class="salon-exchange-side" role="group" aria-label="Направление обмена"><button type="button" data-cash-side="buy" aria-pressed="true">Купить</button><button type="button" data-cash-side="sell" aria-pressed="false">Продать</button></div>' + '<div class="salon-cash-size"><div class="salon-exchange-caption"><label for="salon-cash-qty">Количество фишек</label><span>1 фишка = $' + rate + '</span></div>' + '<div class="salon-qty-step"><button type="button" data-cash-step="-1" aria-label="На одну фишку меньше">−</button><input id="salon-cash-qty" data-salon-qty type="number" inputmode="numeric" min="1" max="1000" step="1" value="1" aria-describedby="salon-cash-note" autocomplete="off"><button type="button" data-cash-step="1" aria-label="На одну фишку больше">+</button></div>' + '<div class="salon-cash-pack" role="group" aria-label="Готовые количества">' + [
        1,
        5,
        10
    ].map((n)=>'<button type="button" data-qty="' + n + '" aria-label="' + chipCopy(n) + '">' + n + '</button>').join('') + '<button type="button" data-cash-max aria-label="Максимум фишек">Макс.</button></div></div></div>' + '<footer class="salon-sheet-footer"><p class="salon-cash-note" id="salon-cash-note" role="status" aria-atomic="true"></p><button class="salon-cash-confirm" type="button" data-salon-exchange><span>Купить</span><strong>$10</strong></button></footer>') + sheet('history', '', 'История', '<div class="salon-history-final"' + (numbers.length ? '' : ' hidden') + ' data-history-latest>' + latest(numbers[0]) + '</div>' + '<section class="salon-history-previous"' + (numbers.length > 1 ? '' : ' hidden') + '><div class="salon-sheet-caption"><h3>До этого</h3><span data-history-count>' + Math.max(0, numbers.length - 1) + '</span></div>' + '<ol class="salon-ledger-archive" aria-label="Предыдущие результаты, сначала новые">' + history(numbers.slice(1), false) + '</ol></section>') + sheet('rules', '', 'Как играть', '<div class="salon-guide" role="group" aria-label="Обучение рулетке"><div class="salon-guide-tabs" role="group" aria-label="Шаги">' + guideSteps.map((step, i)=>'<button type="button" data-guide-step="' + i + '" aria-pressed="' + (i === 0) + '" aria-controls="salon-guide-' + i + '"><small>0' + (i + 1) + '</small>' + step.tab + '</button>').join('') + '</div>' + guideSteps.map((step, i)=>'<article class="salon-guide-card" id="salon-guide-' + i + '" data-guide-card="' + i + '"' + (i ? ' hidden' : '') + '><img src="' + guideArt(step.asset) + '" width="580" height="305" alt=""' + (i ? ' loading="lazy"' : '') + '><div aria-live="polite"><h3>' + step.title + '</h3><p>' + step.text + '</p></div></article>').join('') + '</div>' + '<details class="salon-guide-rules"><summary>Выплаты и зеро</summary><dl class="salon-rule-rates"><div><dt>Число 0–36</dt><dd>35 : 1</dd></div><div><dt>Дюжина или колонна</dt><dd>2 : 1</dd></div><div><dt>Цвет, чётность, диапазон</dt><dd>1 : 1</dd></div><div><dt>Выпало 0</dt><dd>Только ставка на 0</dd></div></dl><p class="salon-rule-intro">Фишки только игровые.</p></details><button type="button" class="salon-demo" aria-pressed="false">Пробный режим</button>') + '</section>';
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
                warmSalonResult(ctx);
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
    function roll(duration) {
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
            const seconds = duration / 1000;
            source.playbackRate.setValueAtTime(1.42, t);
            source.playbackRate.exponentialRampToValueAtTime(.63, t + seconds);
            filter.type = 'bandpass';
            filter.Q.value = .72;
            filter.frequency.setValueAtTime(1480, t);
            filter.frequency.exponentialRampToValueAtTime(520, t + seconds);
            gain.gain.setValueAtTime(.0001, t);
            gain.gain.exponentialRampToValueAtTime(.24, t + .085);
            gain.gain.exponentialRampToValueAtTime(.073, t + seconds * .67);
            gain.gain.exponentialRampToValueAtTime(.033, t + seconds);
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
        } catch  {
            stopRoll();
        }
    }
    function close(kind) {
        stopRoll();
        if (kind === 'win' || kind === 'loss') {
            if (!ctx || !bus || document.hidden || !effectSettings().sound) return;
            const context = ctx;
            void playSalonResult(context, bus, kind, ()=>ctx === context && !document.hidden && effectSettings().sound);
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
    const limitButton = el('[data-cash-max]'), transfer = el('.salon-cash-transfer'), cashChips = el('[data-cash-chips]');
    const archive = el('.salon-ledger-archive'), historyButton = el('[data-open-history]');
    let side = 'buy', feedback = '', receipt = false, shownHistory = '';
    const bets = [
        ...table.querySelectorAll('[data-bet]')
    ], audio = createAcoustics();
    const resultEdge = createSalonResultEdge();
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
    ], betBoard = el('#salon-numbers'), betTitle = el('#salon-bet-title');
    const applyBet = el('[data-apply-bet]'), choice = el('[data-table-choice]'), details = el('[data-table-details]'), denom = el('.salon-inline-denom');
    let draft = null;
    const labelNodes = [
        ...wheel.querySelectorAll('[data-wheel-label]')
    ];
    const lamps = [
        ...table.querySelectorAll('[data-rail-lamp]')
    ];
    const linkedPaths = [
        ...wheel.querySelectorAll('[data-link-pocket]')
    ];
    const linkLabel = betBoard.querySelector('[data-link-label]');
    const linkCount = betBoard.querySelector('[data-link-count]');
    let linkBeat, ringBeat;
    let linkedBase;
    let linkedAngle = 0;
    function inspectLinked(number) {
        if (number === null) {
            if (linkedBase) {
                wheel.style.setProperty('--phase', linkedBase.phase);
                wheel.style.transform = linkedBase.transform;
                linkedBase = undefined;
            }
            return;
        }
        if (!linkedBase) {
            linkedBase = {
                phase: wheel.style.getPropertyValue('--phase'),
                transform: wheel.style.transform
            };
            linkedAngle = parseFloat(linkedBase.phase) || 0;
        }
        const index = POCKETS.indexOf(number);
        if (index < 0) return;
        const at = ((linkedAngle + index * stepAngle) % 360 + 360) % 360;
        if (at > 103 && at < 257) {
            const target = -36 - index * stepAngle;
            linkedAngle += ((target - linkedAngle + 180) % 360 + 360) % 360 - 180;
            wheel.style.setProperty('--phase', linkedAngle + 'deg');
            wheel.style.transform = 'rotate(' + linkedAngle + 'deg)';
        }
    }
    function paintLinks(selected, animate = false) {
        if (!linkedPaths.length) return;
        const coverage = new Set(POCKETS.filter((pocket)=>selected && multiplier(selected, pocket) > 0));
        for (const path of linkedPaths)path.toggleAttribute('data-matched', coverage.has(Number(path.dataset.linkPocket)));
        for (const node of labelNodes)node.toggleAttribute('data-matched', coverage.has(Number(node.dataset.wheelLabel)));
        table.toggleAttribute('data-link-active', coverage.size > 0);
        inspectLinked(selected?.type === 'number' ? selected.number : null);
        if (linkLabel) linkLabel.textContent = !selected ? 'Числа на колесе' : selected.type === 'number' ? 'На колесе · №' + selected.number : 'На колесе · ' + coverage.size + ' из 37';
        if (linkCount) linkCount.textContent = !selected ? '—' : selected.type === 'number' ? '35:1' : coverage.size === 12 ? '2:1' : '1:1';
        linkBeat?.cancel();
        ringBeat?.cancel();
        if (animate && coverage.size && !gameMotion.matches && linkCount) {
            linkBeat = linkCount.animate([
                {
                    opacity: .55,
                    transform: 'translateY(2px)'
                },
                {
                    opacity: 1,
                    transform: 'translateY(0)'
                }
            ], {
                duration: 225,
                easing: 'ease-out'
            });
            ringBeat = wheel.querySelector('.salon-link-ring')?.animate([
                {
                    opacity: .38
                },
                {
                    opacity: 1
                }
            ], {
                duration: 215,
                easing: 'ease-out'
            });
        }
    }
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
    const tierButton = el('[data-stake-tier]');
    let tier = 1;
    const pickStakes = [
        ...table.querySelectorAll('[data-pick-stake]')
    ];
    const pockets = [
        ...wheel.querySelectorAll('[data-wheel-number]')
    ];
    let busy = false, raf = 0, previous = Math.max(0, POCKETS.indexOf(balance(keeper.read()).numbers[0]));
    let betFromBoard = false;
    let bet = 'red', practice = balance(keeper.read()).chips === 0, resolveSpin;
    let beforeSpin;
    const pile = el('[data-stake-pile]'), stakeRead = el('[data-stake-amount]');
    const pot = el('.salon-table-stake'), potTag = el('.salon-pot-multiple');
    const potFx = [];
    let potClock = 0;
    function clearPot(reset = true) {
        window.clearTimeout(potClock);
        for (const a of potFx.splice(0))a.cancel();
        pot.querySelectorAll('.salon-pot-earned,.salon-pot-cinder,.salon-pot-hot-edge,.salon-pot-spark,.salon-pot-smoke,.salon-pot-contact').forEach((n)=>n.remove());
        if (reset) {
            delete pot.dataset.pot;
            potTag.textContent = '';
        }
    }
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
        clearPot();
        stopStakeMotion();
        const units = stakeVisual(n), levels = stackCounts[units];
        if (!levels) return;
        const animate = motion && !gameMotion.matches && !document.hidden;
        const old = stackCounts[Number(pile.dataset.units ?? 1)] ?? [
            0,
            0,
            0,
            0
        ];
        const inc = units > Number(pile.dataset.units ?? 1);
        pile.dataset.value = String(n);
        pile.dataset.units = String(units);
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
    let transit = [];
    function clearTransfer() {
        for (const motion of transit)motion.cancel();
        transit = [];
        transfer.replaceChildren();
        if (typeof transfer.hidePopover === 'function' && transfer.matches(':popover-open')) transfer.hidePopover();
        delete transfer.dataset.trade;
    }
    function reflectTrade(direction, q) {
        clearTransfer();
        if (gameMotion.matches || document.hidden) return;
        transfer.dataset.trade = direction;
        const buy = direction === 'buy', target = buy ? cashChips : cash;
        Object.assign(transfer.style, {
            position: 'fixed',
            inset: '0',
            width: '100vw',
            height: '100dvh',
            margin: '0',
            padding: '0',
            border: '0',
            background: 'transparent',
            overflow: 'hidden',
            pointerEvents: 'none'
        });
        if (typeof transfer.showPopover === 'function') {
            transfer.setAttribute('popover', 'manual');
            try {
                transfer.showPopover();
            } catch  {
                transfer.removeAttribute('popover');
            }
        }
        const b = transfer.getBoundingClientRect();
        if (!b.width) return;
        const w = innerWidth, h = innerHeight, n = Math.min(60, (buy ? 26 : 21) + Math.round(Math.log2(q + 1) * 3.3));
        const palette = buy ? [
            'red',
            'green',
            'blue',
            'pink',
            'red'
        ] : [
            'red',
            'pink',
            'red',
            'blue',
            'green'
        ];
        for(let i = 0; i < n; i++){
            const token = document.createElement('img');
            token.src = chipArt('single-' + palette[i % palette.length]);
            token.alt = '';
            token.draggable = false;
            token.className = 'salon-exchange-token';
            const slot = (i * .61803398875 + .19) % 1, x = w * (.025 + slot * .95) - b.left;
            const start = -48 - b.top, finish = h + 55 - b.top, drift = i * 43 % 137 - 68;
            const spin = (i % 2 ? 1 : -1) * (110 + i * 53 % 285), size = .70 + i * 19 % 51 / 66;
            Object.assign(token.style, {
                top: '0',
                width: '29px',
                height: '29px',
                margin: '0 0 0 -14px'
            });
            transfer.append(token);
            const pose = (x, y, angle, tilt)=>'translate3d(' + x + 'px,' + y + 'px,0) rotateZ(' + angle + 'deg) rotateX(' + tilt + 'deg) scale(' + size + ')';
            const poses = [
                {
                    offset: 0,
                    transform: pose(x, start, 0, 26)
                },
                {
                    offset: .42,
                    transform: pose(x + drift * .25, start + (finish - start) * .34, spin * .35, -55)
                },
                {
                    offset: .64,
                    transform: pose(x + drift * .48, start + (finish - start) * .61, spin * .62, 32)
                },
                {
                    offset: 1,
                    transform: pose(x + drift, finish, spin, 72)
                }
            ];
            const motion = token.animate(poses, {
                duration: 620 + i * 29 % 345,
                delay: i * 57 % 390,
                fill: 'both',
                easing: 'cubic-bezier(.44,.16,.68,.77)'
            });
            transit.push(motion);
            motion.onfinish = ()=>{
                token.remove();
                if (!transfer.childElementCount && typeof transfer.hidePopover === 'function' && transfer.matches(':popover-open')) transfer.hidePopover();
            };
        }
        transit.push(target.animate([
            {
                color: 'var(--sheet-fg)',
                scale: 1
            },
            {
                color: buy ? '#f4c7a4' : '#c7ead0',
                scale: 1.075,
                offset: .37
            },
            {
                color: 'var(--sheet-fg)',
                scale: 1
            }
        ], {
            delay: 510,
            duration: 380,
            easing: 'ease-out'
        }));
    }
    function maximum() {
        let low = 0, high = 1000;
        const state = keeper.read(), wallet = keeper.cash();
        while(low < high){
            const q = Math.ceil((low + high) / 2);
            if (exchange(state, wallet, q, side)) low = q;
            else high = q - 1;
        }
        return low;
    }
    function editAmount(n) {
        if (n !== undefined) qty.value = String(Math.min(1000, Math.max(1, n)));
        receipt = false;
        feedback = '';
        cashier();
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
        cashChips.textContent = amount(balance(s).chips);
        const max = maximum();
        limitButton.disabled = busy || max < 1;
        limitButton.setAttribute('aria-label', 'Максимум фишек: ' + max);
        if (qty.value !== '' && !shown) qty.setAttribute('aria-invalid', 'true');
        else qty.removeAttribute('aria-invalid');
        note.toggleAttribute('data-receipt', receipt);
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
        count.textContent = amount(chips);
        walletButton.setAttribute('aria-label', 'Касса: ' + chipCopy(chips));
        walletButton.title = 'Открыть кассу';
        const key = numbers.join(',');
        historyButton.hidden = numbers.length === 0;
        el('.salon-ledger').toggleAttribute('data-has-history', Boolean(numbers.length));
        if (key !== shownHistory) {
            shownHistory = key;
            recents.innerHTML = history(numbers.slice(0, 6));
            archive.innerHTML = history(numbers.slice(1), false);
            const final = el('[data-history-latest]');
            final.hidden = !numbers.length;
            final.innerHTML = latest(numbers[0]);
            el('.salon-history-previous').hidden = numbers.length < 2;
            el('[data-history-count]').textContent = String(Math.max(0, numbers.length - 1));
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
        pot.hidden = practice || !busy && !pot.dataset.pot && needsChips;
        spin.dataset.action = needsChips ? 'cash' : 'spin';
        const stakeCue = el('[data-stake-cue]');
        stakeCue.textContent = practice ? 'Без ставки' : needsChips ? 'Не хватает фишек' : '';
        stakeCue.hidden = !practice && !needsChips;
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
        summary.disabled = busy;
        walletButton.disabled = busy;
        for (const button of pickNumbers)button.setAttribute('aria-pressed', String(bet === 'number' && button.dataset.pickNumber === number.value));
        tierButton.disabled = busy || practice;
        tierButton.value = String(tier);
        tierButton.title = 'Уровень ставки: ×' + tier;
        const visibleStakes = quickStakes(tier);
        pickStakes.forEach((button, i)=>{
            button.hidden = i >= visibleStakes.length;
            button.disabled = button.hidden || busy || practice;
            if (button.hidden) {
                delete button.dataset.pickStake;
                button.setAttribute('aria-pressed', 'false');
                return;
            }
            const value = String(visibleStakes[i]);
            if (button.dataset.pickStake !== value) {
                button.dataset.pickStake = value;
                button.textContent = value;
            }
            button.setAttribute('aria-pressed', String(value === amountPick.value));
        });
        if (practice || needsChips) spin.setAttribute('aria-description', practice ? 'Прокрутка без ставки' : 'Не хватает фишек. Откроется касса.');
        else spin.removeAttribute('aria-description');
        cashier();
    }
    function convert(side) {
        if (busy) return;
        const q = quantity(), outcome = exchange(keeper.read(), keeper.cash(), q, side);
        if (!outcome || !keeper.commit(outcome.state, outcome.delta)) {
            receipt = false;
            feedback = 'Обмен недоступен';
            sync();
            return;
        }
        if (side === 'buy') practice = false;
        receipt = true;
        feedback = side === 'buy' ? 'Куплено · +' + chipCopy(q) : 'Продано · +' + money(outcome.delta);
        audio.start();
        audio.pick(side === 'buy' ? 'chip' : 'cash');
        sync();
        reflectTrade(side, q);
    }
    audioUI();
    drawStake(stake());
    sync();
    function openSheet(name, trigger) {
        const sheet = sheets.find((item)=>item.dataset.sheet === name);
        if (sheet.open) return;
        if (name === 'cash') {
            clearTransfer();
            receipt = false;
            feedback = '';
            cashier();
        }
        sheet.scrollTop = 0;
        sheet.querySelector('.salon-sheet-scroll')?.scrollTo(0, 0);
        sheet.showModal();
        sheet.addEventListener('close', ()=>{
            if (!(trigger instanceof HTMLButtonElement) || !trigger.disabled) trigger.focus({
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
        betFromBoard = false;
        if (next === 'zero') {
            bet = 'number';
            number.value = '0';
        } else bet = next;
        clearPot();
        touch(button);
        sync();
    }, {
        signal
    });
    function paintDraft(animate = false) {
        const n = draft?.type === 'number' ? draft.number : null;
        for (const button of pickNumbers){
            const value = Number(button.dataset.pickNumber);
            button.setAttribute('aria-pressed', String(n !== null && value === n));
            button.toggleAttribute('data-covered', draft !== null && draft.type !== 'number' && multiplier(draft, value) > 0);
        }
        for (const button of bets)button.setAttribute('aria-pressed', String(draft?.type === button.dataset.bet));
        if (n === null) delete choice.dataset.tableTone;
        else choice.dataset.tableTone = color(n);
        choice.textContent = draft ? n === null ? labels[draft.type] : '№' + n : 'Выбери число или группу';
        choice.setAttribute('aria-label', n === null ? choice.textContent : n + ', ' + pocketName(n));
        const focusNumber = betBoard.querySelector('[data-focus-number]');
        if (focusNumber) {
            focusNumber.textContent = n === null ? '—' : String(n);
            if (n === null) delete focusNumber.dataset.focusTone;
            else focusNumber.dataset.focusTone = color(n);
        }
        denom.hidden = !draft;
        details.textContent = draft ? practice ? 'Без ставки' : amount(stake()) : '';
        details.setAttribute('aria-label', draft && !practice ? chipCopy(stake()) : details.textContent);
        applyBet.disabled = !draft;
        paintLinks(draft, animate);
        if (animate && n !== null && !gameMotion.matches) {
            const marker = pickNumbers.find((button)=>Number(button.dataset.pickNumber) === n)?.querySelector('img');
            if (marker) {
                marker.getAnimations().forEach((a)=>a.cancel());
                marker.animate([
                    {
                        transform: 'translate(2px,-7px) scale(1.11)',
                        opacity: .3
                    },
                    {
                        transform: 'translate(0,1px) scale(.96)',
                        opacity: 1,
                        offset: .64
                    },
                    {
                        transform: 'translate(0,0) scale(1)',
                        opacity: 1
                    }
                ], {
                    duration: 186,
                    easing: 'cubic-bezier(.22,.62,.34,1)'
                });
            }
        }
    }
    const numberRanges = [
        ...betBoard.querySelectorAll('[data-number-range]')
    ];
    function showNumberRange(range) {
        betBoard.dataset.numberRange = String(range);
        for (const button of numberRanges)button.setAttribute('aria-pressed', String(Number(button.dataset.numberRange) === range));
    }
    for (const button of numberRanges)button.addEventListener('click', ()=>showNumberRange(Number(button.dataset.numberRange)), {
        signal
    });
    showNumberRange(1);
    const portraitChoices = [
        ...betBoard.querySelectorAll('[data-portrait-choice]')
    ];
    function setPortraitMode(mode) {
        betBoard.dataset.portraitMode = mode;
        for (const button of portraitChoices)button.setAttribute('aria-pressed', String(button.dataset.portraitChoice === mode));
    }
    for (const button of portraitChoices)button.addEventListener('click', ()=>{
        setPortraitMode(button.dataset.portraitChoice === 'groups' ? 'groups' : 'numbers');
    }, {
        signal
    });
    const linkedExtra = betBoard.querySelector('[data-link-extra]');
    function setLinkedExtra(open) {
        linkedExtra?.setAttribute('aria-expanded', String(open));
    }
    linkedExtra?.addEventListener('click', ()=>{
        const opening = linkedExtra.getAttribute('aria-expanded') !== 'true';
        setLinkedExtra(opening);
        if (opening) {
            const footer = el('.salon-table-footer'), dock = document.querySelector('#dock');
            const limit = dock && dock.getClientRects().length ? dock.getBoundingClientRect().top : innerHeight;
            if (footer.getBoundingClientRect().bottom > limit - 8) {
                requestAnimationFrame(()=>{
                    if (!betBoard.hidden && linkedExtra.getAttribute('aria-expanded') === 'true') footer.scrollIntoView({
                        block: 'end',
                        behavior: 'instant'
                    });
                });
            }
        }
    }, {
        signal
    });
    summary.addEventListener('click', ()=>{
        draft = bet === 'number' ? {
            type: 'number',
            number: Number(number.value)
        } : !betFromBoard && (bet === 'red' || bet === 'black') ? null : {
            type: bet
        };
        setPortraitMode(draft && draft.type !== 'number' ? 'groups' : 'numbers');
        setLinkedExtra(!!draft && /^(dozen|column)/.test(draft.type));
        if (draft?.type === 'number' && draft.number > 0) showNumberRange(Math.ceil(draft.number / 12));
        paintDraft();
        touch(summary);
        betBoard.hidden = false;
        table.setAttribute('data-bet-board', '');
        summary.setAttribute('aria-expanded', 'true');
        betTitle.focus({
            preventScroll: true
        });
        const footer = el('.salon-table-footer'), dock = document.querySelector('#dock');
        const dockTop = dock && dock.getClientRects().length ? dock.getBoundingClientRect().top : innerHeight;
        const head = el('.salon-inline-head'), headRect = head.getBoundingClientRect(), footerRect = footer.getBoundingClientRect();
        const sceneTop = el('.salon-heading');
        if (footerRect.bottom - sceneTop.getBoundingClientRect().top < dockTop - 8) {
            if (sceneTop.getBoundingClientRect().top < 4 || footerRect.bottom > dockTop - 4) {
                sceneTop.scrollIntoView({
                    block: 'start',
                    behavior: 'instant'
                });
            }
        } else if ((footerRect.bottom > dockTop - 4 || headRect.top < 0) && footerRect.bottom - headRect.top < dockTop - 12) {
            head.scrollIntoView({
                block: 'start',
                behavior: 'instant'
            });
        } else if (footerRect.bottom > dockTop - 4) footer.scrollIntoView({
            block: 'nearest',
            behavior: 'instant'
        });
    }, {
        signal
    });
    function closeBetBoard() {
        paintLinks(null);
        betBoard.hidden = true;
        table.removeAttribute('data-bet-board');
        summary.setAttribute('aria-expanded', 'false');
        summary.focus({
            preventScroll: true
        });
        const rect = summary.getBoundingClientRect();
        if (rect.bottom > innerHeight || rect.top < 0) summary.scrollIntoView({
            block: 'nearest'
        });
    }
    el('[data-leave-table]').addEventListener('click', closeBetBoard, {
        signal
    });
    document.addEventListener('keydown', (event)=>{
        if (event.key !== 'Escape' || betBoard.hidden || sheets.some((s)=>s.open)) return;
        event.preventDefault();
        closeBetBoard();
    }, {
        signal
    });
    applyBet.addEventListener('click', ()=>{
        if (!draft || busy) return;
        bet = draft.type;
        betFromBoard = true;
        if (draft.type === 'number') number.value = String(draft.number);
        clearPot();
        touch(applyBet);
        sync();
        closeBetBoard();
    }, {
        signal
    });
    walletButton.addEventListener('click', ()=>{
        touch(walletButton);
        openSheet('cash', walletButton);
    }, {
        signal
    });
    historyButton.addEventListener('click', ()=>openSheet('history', historyButton), {
        signal
    });
    const rules = el('[data-open-rules]');
    const guideTabs = [
        ...table.querySelectorAll('[data-guide-step]')
    ];
    const guideCards = [
        ...table.querySelectorAll('[data-guide-card]')
    ];
    function showGuide(step) {
        guideTabs.forEach((button, i)=>button.setAttribute('aria-pressed', String(step === i)));
        guideCards.forEach((card, i)=>{
            card.hidden = step !== i;
        });
    }
    guideTabs.forEach((b, i)=>b.addEventListener('click', ()=>{
            showGuide(i);
            touch(b);
        }, {
            signal
        }));
    rules.addEventListener('click', ()=>{
        showGuide(0);
        el('.salon-guide-rules').open = false;
        openSheet('rules', rules);
    }, {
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
        draft = {
            type: 'number',
            number: Number(button.dataset.pickNumber)
        };
        audio.start();
        audio.pick('chip');
        paintDraft(true);
    }, {
        signal
    });
    tierButton.addEventListener('change', ()=>{
        if (busy || practice) return;
        const prior = stake();
        const next = stakeScales.find((n)=>n === Number(tierButton.value));
        if (!next || next === tier) return;
        tier = next;
        const available = quickStakes(tier);
        amountPick.value = String(available.includes(prior) ? prior : available[0]);
        audio.start();
        audio.pick('chip');
        sync();
        changeStake(stake(), true);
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
    qty.addEventListener('input', ()=>editAmount(), {
        signal
    });
    qty.addEventListener('focus', ()=>qty.select(), {
        signal
    });
    qty.addEventListener('keydown', (e)=>{
        if (e.key === 'Enter' && !confirm.disabled) {
            e.preventDefault();
            confirm.focus();
        }
    }, {
        signal
    });
    for (const button of sideButtons)button.addEventListener('click', ()=>{
        side = button.dataset.cashSide;
        editAmount();
    }, {
        signal
    });
    for (const button of stepButtons)button.addEventListener('click', ()=>{
        const n = quantity();
        editAmount(Number.isFinite(n) ? Math.trunc(n) + Number(button.dataset.cashStep) : 1);
    }, {
        signal
    });
    limitButton.addEventListener('click', ()=>{
        const max = maximum();
        if (max) editAmount(max);
    }, {
        signal
    });
    for (const button of packs)button.addEventListener('click', ()=>{
        editAmount(Number(button.dataset.qty));
        touch(button, 'chip');
    }, {
        signal
    });
    confirm.addEventListener('click', ()=>convert(side), {
        signal
    });
    el('[data-sheet="cash"]').addEventListener('close', clearTransfer, {
        signal
    });
    for (const button of bets)button.addEventListener('click', ()=>{
        draft = {
            type: button.dataset.bet
        };
        audio.start();
        audio.pick('pick');
        paintDraft(true);
    }, {
        signal
    });
    demo.addEventListener('click', ()=>{
        if (result.querySelector('.salon-round-demo')) result.textContent = '';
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
    function finishPot(kind, paid, staked) {
        const reduced = gameMotion.matches || document.hidden;
        pot.dataset.pot = kind;
        const animate = (node, frames, opts)=>{
            const a = node.animate(frames, opts);
            potFx.push(a);
            return a;
        };
        const originals = [
            ...pieces.values()
        ];
        const impact = staked >= 500 ? 3 : staked >= 100 ? 2 : staked >= 25 ? 1 : 0;
        if (kind === 'loss') {
            if (reduced) {
                pot.dataset.pot = 'empty';
                return;
            }
            const order = [
                ...originals
            ].sort((a, b)=>{
                const score = (n)=>Number.parseFloat(n.style.left) * .65 + Number.parseFloat(n.style.top) * .36;
                return score(b) - score(a);
            });
            const leftCut = (x)=>'polygon(' + x + '% 0,100% 0,100% 100%,' + (x - 12) + '% 100%)';
            const rightCut = (x)=>'polygon(0 0,' + x + '% 0,' + (x - 12) + '% 100%,0 100%)';
            const step = Math.min(23, 340 / Math.max(1, order.length));
            order.forEach((chip, i)=>{
                const x = Number.parseFloat(chip.style.left), y = Number.parseFloat(chip.style.top);
                const delay = 48 + i * step, slide = i * 3 % 9 - 4;
                const cinder = chip.cloneNode();
                cinder.classList.add('salon-pot-cinder');
                cinder.setAttribute('role', 'presentation');
                delete cinder.dataset.layer;
                pile.insertBefore(cinder, chip);
                animate(chip, [
                    {
                        clipPath: leftCut(-12),
                        filter: 'brightness(1)'
                    },
                    {
                        clipPath: leftCut(41),
                        filter: 'brightness(1.13) saturate(.85)',
                        offset: .38
                    },
                    {
                        clipPath: leftCut(112),
                        filter: 'brightness(.63) saturate(.35)'
                    }
                ], {
                    duration: 285,
                    delay,
                    easing: 'linear',
                    fill: 'both'
                });
                animate(cinder, [
                    {
                        clipPath: rightCut(-12),
                        filter: 'grayscale(1) brightness(.42)',
                        opacity: 0
                    },
                    {
                        clipPath: rightCut(53),
                        filter: 'grayscale(1) brightness(.52) contrast(1.4)',
                        opacity: 1,
                        offset: .34
                    },
                    {
                        clipPath: rightCut(112),
                        filter: 'grayscale(1) brightness(.43) contrast(1.5)',
                        opacity: 1,
                        offset: .62,
                        transform: 'translate(-50%,-50%) scale(1) rotate(0)'
                    },
                    {
                        clipPath: rightCut(112),
                        filter: 'grayscale(1) brightness(.39) contrast(1.65)',
                        opacity: .78,
                        offset: .81,
                        transform: 'translate(calc(-50% + ' + slide + 'px),calc(-50% + 3px)) scale(.83,.56) rotate(' + slide * 2 + 'deg)'
                    },
                    {
                        clipPath: rightCut(112),
                        filter: 'grayscale(1) brightness(.22)',
                        opacity: 0,
                        transform: 'translate(calc(-50% + ' + slide * 1.6 + 'px),calc(-50% + 8px)) scale(.53,.19) rotate(' + slide * 3 + 'deg)'
                    }
                ], {
                    duration: 590 + i % 4 * 38,
                    delay,
                    fill: 'both',
                    easing: 'linear'
                });
                const edge = document.createElement('i');
                edge.className = 'salon-pot-hot-edge';
                edge.style.left = x + '%';
                edge.style.top = y + '%';
                edge.style.zIndex = String(Number(chip.style.zIndex) + 1);
                edge.style.setProperty('--chip-cut', 'url("' + chip.src + '")');
                pile.append(edge);
                animate(edge, [
                    {
                        opacity: 0,
                        backgroundPosition: '-22px 0'
                    },
                    {
                        opacity: .96,
                        offset: .18
                    },
                    {
                        opacity: .82,
                        offset: .68
                    },
                    {
                        opacity: 0,
                        backgroundPosition: '22px 0'
                    }
                ], {
                    duration: 318,
                    delay,
                    easing: 'linear',
                    fill: 'both'
                });
            });
            for(let i = 0; i < Math.min(50, 5 + originals.length + impact * 4); i++){
                const anchor = order[i % order.length];
                if (!anchor) break;
                const spark = document.createElement('i');
                spark.className = 'salon-pot-spark';
                spark.style.left = Number.parseFloat(anchor.style.left) + i * 3 % 11 - 5 + '%';
                spark.style.top = Number.parseFloat(anchor.style.top) + i * 5 % 9 - 4 + '%';
                pot.append(spark);
                const drift = (i * 17 % 47 - 23) * (1 + impact * .17), height = -(15 + i * 13 % 53 + impact * 10), delay = 88 + i % order.length * step + i * 17 % 122;
                animate(spark, [
                    {
                        opacity: 0,
                        transform: 'translate(0,0) scale(.5)'
                    },
                    {
                        opacity: i % 4 === 0 ? 1 : .81,
                        transform: 'translate(1px,-5px) scale(1)',
                        offset: .13
                    },
                    {
                        opacity: 0,
                        transform: 'translate(' + drift + 'px,' + height + 'px) scale(.05)'
                    }
                ], {
                    duration: 370 + i % 7 * 43,
                    delay,
                    fill: 'both',
                    easing: 'cubic-bezier(.19,.62,.44,1)'
                });
            }
            for(let i = 0; i < 3; i++){
                const haze = document.createElement('i');
                haze.className = 'salon-pot-smoke';
                haze.style.left = 26 + i * 20 + '%';
                pot.append(haze);
                animate(haze, [
                    {
                        opacity: 0,
                        transform: 'translate(-50%,1px) scale(.65)'
                    },
                    {
                        opacity: .24,
                        offset: .29
                    },
                    {
                        opacity: .16,
                        offset: .57
                    },
                    {
                        opacity: 0,
                        transform: 'translate(calc(-50% + ' + (i * 9 - 8) + 'px),-32px) scale(2.4)'
                    }
                ], {
                    duration: 720,
                    delay: 260 + i * 127,
                    fill: 'both',
                    easing: 'ease-out'
                });
            }
            potClock = window.setTimeout(()=>{
                clearPot(false);
                pot.dataset.pot = 'empty';
            }, 1330);
            return;
        }
        const multiple = '×' + (paid / staked).toLocaleString('ru-RU', {
            maximumFractionDigits: 2
        });
        const units = Number(pile.dataset.units ?? 1), levels = stackCounts[units] ?? stackCounts[1];
        potTag.textContent = reduced ? multiple : '';
        const rest = [
            [
                [
                    .28,
                    .52
                ],
                0
            ],
            [
                [
                    .65,
                    .51
                ],
                1
            ],
            [
                [
                    .40,
                    .70
                ],
                2
            ],
            [
                [
                    .70,
                    .71
                ],
                3
            ],
            [
                [
                    .87,
                    .74
                ],
                4
            ],
            [
                [
                    .16,
                    .71
                ],
                5
            ]
        ];
        const lanes = originals.length === 1 ? [
            0
        ] : originals.length <= 5 ? [
            2,
            1,
            3,
            4,
            0
        ] : [
            3,
            2,
            1,
            4,
            5,
            0
        ];
        const layers = [
            ...levels,
            0,
            0
        ], arrivals = [];
        originals.forEach((chip, i)=>{
            const column = lanes[i % lanes.length], layer = layers[column]++;
            const earned = chip.cloneNode();
            earned.classList.add('salon-pot-earned');
            delete earned.dataset.layer;
            const [seat] = rest[column], oldSeat = stackSeat[column]?.[layer];
            const x = oldSeat?.[0] ?? seat[0] + (i * 11 % 5 - 2) * .007;
            const y = oldSeat?.[1] ?? seat[1] - layer * .040;
            earned.style.left = x * 100 + '%';
            earned.style.top = Math.max(.09, y) * 100 + '%';
            earned.style.zIndex = String(column < 4 ? 2 + column * 12 + Math.min(layer, 12) : 54 + column + layer);
            pile.append(earned);
            if (reduced) return;
            const sign = i % 2 === 0 ? -1 : 1, drift = sign * (13 + i * 17 % 41), fall = 48 + impact * 24 + i * 19 % 76;
            const duration = 470 + impact * 24 + i * 37 % 120;
            const delay = 36 + i * Math.min(94, (395 + impact * 85) / Math.max(1, originals.length));
            arrivals.push(duration + delay);
            const pose = (x, y, r, pitch)=>'translate3d(calc(-50% + ' + x + 'px),calc(-50% + ' + y + 'px),0) rotateZ(' + r + 'deg) rotateX(' + pitch + 'deg)';
            animate(earned, [
                {
                    opacity: 0,
                    transform: pose(drift, -fall, sign * 42, 48),
                    offset: 0,
                    easing: 'cubic-bezier(.48,.04,.69,.52)'
                },
                {
                    opacity: 1,
                    transform: pose(drift * .82, -fall * .78, sign * 28, -31),
                    offset: .20,
                    easing: 'cubic-bezier(.51,.06,.74,.56)'
                },
                {
                    opacity: 1,
                    transform: pose(drift * .32, -fall * .32, sign * 14, 24),
                    offset: .51,
                    easing: 'cubic-bezier(.41,.21,.76,.35)'
                },
                {
                    opacity: 1,
                    transform: pose(0, 0, -sign * 4, 0),
                    offset: .73,
                    easing: 'ease-out'
                },
                {
                    opacity: 1,
                    transform: pose(sign, -Math.min(7, 3 + layer * .34), sign * 6, -12),
                    offset: .82,
                    easing: 'ease-in'
                },
                {
                    opacity: 1,
                    transform: pose(0, 0, 2, 0),
                    offset: .92
                },
                {
                    opacity: 1,
                    transform: pose(0, 0, 0, 0)
                }
            ], {
                duration,
                delay,
                fill: 'backwards'
            });
            if (i < Math.min(8, 3 + impact * 2)) {
                const contact = document.createElement('i');
                contact.className = 'salon-pot-contact';
                contact.style.left = earned.style.left;
                contact.style.top = earned.style.top;
                pot.append(contact);
                const a = animate(contact, [
                    {
                        opacity: 0,
                        transform: 'translate(-50%,-50%) scale(.55)'
                    },
                    {
                        opacity: .48,
                        offset: .20
                    },
                    {
                        opacity: 0,
                        transform: 'translate(-50%,-50%) scale(1.45)'
                    }
                ], {
                    duration: 225,
                    delay: delay + Math.round(duration * .72),
                    fill: 'both',
                    easing: 'ease-out'
                });
                a.onfinish = ()=>contact.remove();
            }
        });
        if (!reduced) {
            const finish = Math.max(...arrivals);
            potClock = window.setTimeout(()=>{
                potTag.textContent = multiple;
                animate(potTag, [
                    {
                        opacity: 0,
                        transform: 'translateY(4px) scale(.97)'
                    },
                    {
                        opacity: 1,
                        transform: 'translateY(0) scale(1)'
                    }
                ], {
                    duration: 210,
                    easing: 'ease-out'
                });
            }, finish - 38);
        }
    }
    spin.addEventListener('click', ()=>{
        if (busy || spin.disabled || document.hidden) return;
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
        if (!trial) pot.dataset.pot = 'placed';
        lightAt(null);
        busy = true;
        spin.style.setProperty('--spin-progress', '0');
        spin.setAttribute('aria-busy', 'true');
        delete table.dataset.settled;
        delete table.dataset.outcome;
        for (const node of labelNodes)node.removeAttribute('data-landed');
        for (const pocket of pockets)pocket.removeAttribute('data-landed');
        table.dataset.spinning = '';
        result.textContent = '';
        ball.hidden = false;
        sync();
        const start = -previous * stepAngle, distance = 1080 + (previous - p + 37) % 37 * stepAngle, duration = 3650;
        audio.start();
        audio.tick(1);
        if (!gameMotion.matches) audio.roll(duration);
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
            spin.style.setProperty('--spin-progress', '1');
            pockets[p]?.setAttribute('data-landed', '');
            labelNodes[p]?.setAttribute('data-landed', '');
            delete table.dataset.spinning;
            table.dataset.settled = '';
            table.dataset.outcome = trial ? 'demo' : outcome?.payout ? 'win' : 'loss';
            spin.removeAttribute('aria-busy');
            const net = outcome ? outcome.payout - staked : null;
            result.innerHTML = verdict(n, net, trial);
            if (outcome && !trial) finishPot(outcome.payout ? 'win' : 'loss', outcome.payout, staked);
            busy = false;
            sync();
            if (document.hidden) return;
            const marking = table.dataset.outcome;
            audio.close(marking);
            if (marking === 'win' || marking === 'loss') resultEdge.show(marking, gameMotion.matches);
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
        };
        resolveSpin = finish;
        function step(now) {
            const t = Math.max(0, Math.min(1, (now - t0) / duration));
            if (t >= 1 || gameMotion.matches || document.hidden) {
                finish();
                return;
            }
            spin.style.setProperty('--spin-progress', String(t));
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
            resultEdge.stop();
            audio.stop();
        } else if (!busy) sync();
    }, {
        signal
    });
    window.addEventListener('pagehide', ()=>{
        resolveSpin?.();
        resultEdge.stop();
        audio.stop();
    }, {
        signal
    });
    return ()=>{
        events.abort();
        cancelAnimationFrame(raf);
        clearPot();
        clearTransfer();
        stopStakeMotion();
        resultEdge.stop();
        audio.stop();
    };
}
