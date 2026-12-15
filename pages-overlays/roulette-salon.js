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
const speaker = (on)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/>' + (on ? '<path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9.5 9.5 0 0 1 0 13"/>' : '<path d="m16 9 6 6m0-6-6 6"/>') + '</svg>';
const history = (pockets)=>pockets.map((n)=>'<li data-tone="' + color(n) + '">' + n + '</li>').join('');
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
const point = (radius, angle)=>{
    const a = angle * Math.PI / 180;
    return (200 + radius * Math.sin(a)).toFixed(3) + ' ' + (200 - radius * Math.cos(a)).toFixed(3);
};
const ring = POCKETS.map((n, i)=>{
    const a = i * stepAngle - stepAngle * .5, b = a + stepAngle;
    return '<path data-wheel-number="' + n + '" fill="url(#salon-felt-' + color(n) + ')" d="M' + point(165, a) + ' A165 165 0 0 1 ' + point(165, b) + ' L' + point(58, b) + ' A58 58 0 0 0 ' + point(58, a) + ' Z"/>';
}).join('');
const gradients = [
    [
        'green',
        '#267054',
        '#153f34'
    ],
    [
        'red',
        '#953c3c',
        '#521f27'
    ],
    [
        'black',
        '#343640',
        '#1b1b1f'
    ]
].map(([tone, outer, inner])=>'<radialGradient id="salon-felt-' + tone + '" gradientUnits="userSpaceOnUse" cx="200" cy="200" r="165"><stop offset=".50" stop-color="' + inner + '"/><stop offset="1" stop-color="' + outer + '"/></radialGradient>').join('');
const tier = '<svg class="salon-pockets" viewBox="0 0 400 400" aria-hidden="true"><defs>' + gradients + '</defs><g stroke="#c6a579" stroke-width=".58">' + ring + '</g><g fill="none" stroke="#dac49b" stroke-width="1.15"><circle cx="200" cy="200" r="165"/><circle cx="200" cy="200" r="58"/></g></svg>';
const verdict = (n, w)=>'<b data-tone="' + color(n) + '">' + n + '</b><span><strong>' + pocketName(n) + '</strong>' + (w === null ? '' : '<small>' + (w ? 'Выплата: ' + chipCopy(w) : 'Без выигрыша') + '</small>') + '</span>';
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
    return '<a class="salon-invite" href="#casino" aria-label="Открыть казино. Только игровая валюта">' + '<span class="salon-scene" aria-hidden="true"><img src="' + atelierArt('salon-invite') + '" alt="" width="212" height="155"></span>' + '<span class="salon-invite-title"><strong>Открыть казино</strong><small>' + chip + '<span data-invite-chips>' + chipCopy(balance(s).chips) + '</span></small></span>' + '<span class="salon-enter">' + arrow + '</span></a>';
};
export function salonView(s, backIcon) {
    const { chips, numbers } = balance(s), n = numbers[0] ?? 0, p = POCKETS.indexOf(n), phase = -Math.max(0, p) * stepAngle;
    const values = POCKETS.map((number, i)=>'<span class="salon-value" style="--bearing:' + i * stepAngle + 'deg"><b>' + number + '</b></span>').join('');
    const buttons = Object.entries(labels).map(([type, label], i)=>'<button type="button" class="salon-bet" data-bet="' + type + '" aria-pressed="' + (i === 0) + '">' + label + '</button>').join('');
    return '<section class="salon salon-european" aria-label="Казино, европейская рулетка">' + '<header class="salon-heading"><a href="#home" class="investment-back" aria-label="На главную">' + backIcon + '</a><h1 tabindex="-1">Рулетка</h1>' + '<button class="salon-sound" type="button" aria-label="Звук игры"></button>' + '<button class="salon-balance" type="button" data-open-cashier aria-haspopup="dialog">' + chip + '<span><small>Касса</small><strong data-chip-count>' + amount(chips) + '</strong></span></button></header>' + '<div class="salon-table"><div class="salon-inlay" aria-hidden="true"><div class="salon-stage">' + '<div class="salon-wheel" style="--phase:' + phase + 'deg;transform:rotate(' + phase + 'deg)"><img class="salon-dial" src="' + atelierArt('salon-dial') + '" alt="">' + tier + values + '</div>' + '<img class="salon-case" src="' + atelierArt('salon-case') + '" alt="">' + '<div class="salon-ball-orbit"' + (numbers.length ? '' : ' hidden') + '><i class="salon-ball"></i></div>' + '<div class="salon-index"><img class="salon-needle" src="' + atelierArt('salon-needle') + '" alt=""></div></div></div>' + '<div class="salon-console"><div class="salon-outcome"><div class="salon-result" role="status" aria-live="polite" aria-atomic="true">' + (numbers.length ? verdict(n, null) : '<span class="salon-idle">Европейская · одно зеро</span>') + '</div>' + '<ol class="salon-history" aria-label="Последние числа, новые слева"' + (numbers.length ? '' : ' hidden') + '>' + history(numbers) + '</ol></div>' + '<div class="salon-controls"><button type="button" class="salon-bet-summary" aria-haspopup="dialog"><span class="salon-bet-dot"></span><span><small>Ставка</small><strong data-bet-summary>Красное · 1 фишка</strong></span><i aria-hidden="true"></i></button>' + '<button type="button" class="salon-spin"><span>Крутить</span></button></div>' + '<div class="salon-utilities"><span>Только игровая валюта</span><button type="button" data-open-rules aria-haspopup="dialog">Правила</button></div></div></div>' + '<dialog class="salon-sheet" data-sheet="bet" aria-labelledby="salon-bet-title"><div class="salon-sheet-scroll"><header><h2 id="salon-bet-title">Ставка</h2><button type="button" data-close-sheet aria-label="Закрыть">×</button></header>' + '<div class="salon-bets" role="group" aria-label="Тип ставки">' + buttons + '</div>' + '<div class="salon-number" hidden><label class="salon-visually-hidden" for="salon-number-select">Выбрать число</label><select class="salon-visually-hidden" tabindex="-1" id="salon-number-select" data-roulette-number>' + Array.from({
        length: 37
    }, (_, i)=>'<option>' + i + '</option>').join('') + '</select><div class="salon-number-grid" role="group" aria-label="Числа рулетки">' + Array.from({
        length: 37
    }, (_, i)=>'<button type="button" aria-pressed="' + (i === 0) + '" data-pick-number="' + i + '" data-tone="' + color(i) + '">' + i + '</button>').join('') + '</div></div>' + '<div class="salon-stakes"><label>Фишки <select class="salon-visually-hidden" tabindex="-1" data-roulette-stake aria-label="Сумма ставки в фишках">' + stakes.map((n)=>'<option value="' + n + '">' + chipCopy(n) + '</option>').join('') + '</select></label><div class="salon-stake-pills" role="group" aria-label="Сумма ставки">' + stakes.map((n)=>'<button type="button" data-pick-stake="' + n + '" aria-pressed="' + (n === 1) + '">' + n + '</button>').join('') + '</div></div>' + '<button type="button" class="salon-demo" aria-pressed="false">Демо без ставки</button><button type="button" class="salon-done" data-close-sheet>Готово</button></div></dialog>' + '<dialog class="salon-sheet" data-sheet="cash" aria-labelledby="salon-cash-title"><div class="salon-sheet-scroll"><header><h2 id="salon-cash-title">Касса</h2><button type="button" data-close-sheet aria-label="Закрыть">×</button></header>' + '<div class="salon-cashier-body"><div class="salon-cash-wallet">Баланс игры <strong data-salon-cash>$0</strong></div>' + '<div class="salon-cash-rate">1 фишка = $' + rate + ' · только валюта игры</div>' + '<label>Фишек <input data-salon-qty type="number" inputmode="numeric" min="1" max="1000" step="1" value="1"></label>' + '<div class="salon-cash-actions"><button type="button" data-salon-buy>Купить · $10</button><button type="button" data-salon-sell>Продать · $10</button></div>' + '<div class="salon-cash-note" role="status"></div></div></div></dialog>' + '<dialog class="salon-sheet" data-sheet="rules" aria-labelledby="salon-rules-title"><div class="salon-sheet-scroll"><header><h2 id="salon-rules-title">Правила и шансы</h2><button type="button" data-close-sheet aria-label="Закрыть">×</button></header>' + '<p>37 равновероятных чисел. На число: 35 к 1. На цвет, чётность или половину: 1 к 1. Зеро выигрывает только в ставке на 0. Выплата включает исходную ставку. Демо не влияет на баланс.</p><p>Реальных платежей и вывода нет.</p></div></dialog></section>';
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
                    data[i] = (seed / 2147483648 - 1) * (.51 + .23 * Math.sin(phase * 13) + .14 * Math.sin(phase * 29));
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
            gain.gain.exponentialRampToValueAtTime(.16, t + .13);
            gain.gain.exponentialRampToValueAtTime(.047, t + 1.6);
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
            note(523.25, .071, .21, 0, .997);
            note(783.99, .040, .3, .052, 1.001);
            note(1046.5, .014, .21, .067, 1.001);
        } else if (kind === 'loss') {
            note(218, .052, .095, 0, .76);
            note(431, .023, .06, .008, .91);
        } else note(335, .026, .072, 0, .96);
    }
    return {
        start,
        stop,
        tick,
        roll,
        close
    };
}
export function mountSalon(host, keeper) {
    const el = (s)=>host.querySelector(s);
    const table = el('.salon'), wheel = el('.salon-wheel'), spin = el('.salon-spin');
    const sound = el('.salon-sound'), count = el('[data-chip-count]'), result = el('.salon-result'), recents = el('.salon-history');
    const amountPick = el('[data-roulette-stake]'), number = el('[data-roulette-number]'), demo = el('.salon-demo');
    const numberRow = el('.salon-number'), ball = el('.salon-ball-orbit'), qty = el('[data-salon-qty]');
    const cash = el('[data-salon-cash]'), buy = el('[data-salon-buy]'), sell = el('[data-salon-sell]'), note = el('.salon-cash-note');
    const bets = [
        ...table.querySelectorAll('[data-bet]')
    ], audio = createAcoustics();
    const events = new AbortController(), signal = events.signal;
    const summary = el('.salon-bet-summary'), walletButton = el('[data-open-cashier]');
    const sheets = [
        ...table.querySelectorAll('.salon-sheet')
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
    const stake = ()=>Number(amountPick.value), quantity = ()=>qty.valueAsNumber, bucket = ()=>bet === 'number' ? {
            type: bet,
            number: Number(number.value)
        } : {
            type: bet
        };
    function audioUI() {
        const on = effectSettings().sound;
        sound.setAttribute('aria-pressed', String(on));
        sound.innerHTML = speaker(on);
    }
    function cashier() {
        const s = keeper.read(), wallet = keeper.cash(), q = quantity();
        const shown = Number.isSafeInteger(q) && q >= 1 && q <= 1000;
        cash.textContent = money(wallet);
        buy.textContent = shown ? 'Купить · ' + money(q * rate) : 'Купить';
        sell.textContent = shown ? 'Продать · ' + money(q * rate) : 'Продать';
        buy.disabled = busy || !exchange(s, wallet, q, 'buy');
        sell.disabled = busy || !exchange(s, wallet, q, 'sell');
        qty.disabled = busy;
    }
    function sync() {
        const { chips, numbers } = busy && beforeSpin ? beforeSpin : balance(keeper.read());
        count.textContent = amount(chips);
        recents.hidden = !numbers.length;
        recents.innerHTML = history(numbers);
        demo.setAttribute('aria-pressed', String(practice));
        demo.disabled = busy;
        for (const button of bets){
            button.disabled = busy;
            button.setAttribute('aria-pressed', String(button.dataset.bet === bet));
        }
        numberRow.hidden = bet !== 'number';
        number.disabled = busy;
        amountPick.disabled = busy || practice;
        spin.disabled = busy;
        const needsChips = !practice && stake() > chips;
        spin.dataset.action = needsChips ? 'cash' : 'spin';
        spin.firstElementChild.textContent = busy ? 'Крутится…' : practice ? 'Крутить в демо' : needsChips ? 'Пополнить фишки' : 'Крутить';
        summary.dataset.choice = practice ? 'demo' : bet;
        el('[data-bet-summary]').textContent = practice ? 'Демо · без ставки' : (bet === 'number' ? 'Число ' + number.value : labels[bet]) + ' · ' + chipCopy(stake());
        summary.disabled = busy;
        walletButton.disabled = busy;
        for (const button of pickNumbers)button.setAttribute('aria-pressed', String(button.dataset.pickNumber === number.value));
        for (const button of pickStakes){
            button.disabled = practice;
            button.setAttribute('aria-pressed', String(button.dataset.pickStake === amountPick.value));
        }
        spin.setAttribute('aria-label', busy ? 'Рулетка крутится' : needsChips ? 'Пополнить фишки' : practice ? 'Крутить в демо без ставки' : 'Крутить: ' + chipCopy(stake()));
        cashier();
    }
    function convert(side) {
        if (busy) return;
        const outcome = exchange(keeper.read(), keeper.cash(), quantity(), side);
        if (!outcome || !keeper.commit(outcome.state, outcome.delta)) {
            note.textContent = 'Обмен недоступен';
            sync();
            return;
        }
        if (side === 'buy') practice = false;
        note.textContent = side === 'buy' ? 'Куплено: ' + chipCopy(quantity()) : 'На баланс игры: ' + money(outcome.delta);
        keeper.tap();
        sync();
    }
    audioUI();
    sync();
    function openSheet(name, trigger) {
        const sheet = sheets.find((item)=>item.dataset.sheet === name);
        if (sheet.open) return;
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
    summary.addEventListener('click', ()=>openSheet('bet', summary), {
        signal
    });
    walletButton.addEventListener('click', ()=>openSheet('cash', walletButton), {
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
        sheet.addEventListener('pointerdown', (event)=>{
            downOnBackground = event.target === sheet;
        }, {
            signal
        });
        sheet.addEventListener('click', (event)=>{
            if (downOnBackground && event.target === sheet) sheet.close();
            downOnBackground = false;
        }, {
            signal
        });
    }
    for (const button of pickNumbers)button.addEventListener('click', ()=>{
        number.value = button.dataset.pickNumber;
        sync();
    }, {
        signal
    });
    for (const button of pickStakes)button.addEventListener('click', ()=>{
        amountPick.value = button.dataset.pickStake;
        sync();
    }, {
        signal
    });
    number.addEventListener('change', sync, {
        signal
    });
    qty.addEventListener('input', cashier, {
        signal
    });
    buy.addEventListener('click', ()=>convert('buy'), {
        signal
    });
    sell.addEventListener('click', ()=>convert('sell'), {
        signal
    });
    for (const button of bets)button.addEventListener('click', ()=>{
        bet = button.dataset.bet;
        sync();
        if (bet === 'number') pickNumbers[Number(number.value)]?.focus({
            preventScroll: true
        });
    }, {
        signal
    });
    demo.addEventListener('click', ()=>{
        practice = !practice;
        sync();
    }, {
        signal
    });
    amountPick.addEventListener('change', sync, {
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
    spin.addEventListener('click', ()=>{
        if (busy || spin.disabled || document.hidden) return;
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
        const n = POCKETS[p], trial = practice;
        beforeSpin = balance(keeper.read());
        const outcome = trial ? null : award(keeper.read(), p, stake(), bucket());
        if (!trial && (!outcome || !keeper.commit(outcome.state))) {
            result.textContent = 'Сохранение недоступно';
            return;
        }
        busy = true;
        spin.setAttribute('aria-busy', 'true');
        delete table.dataset.settled;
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
            ball.style.setProperty('--orbit', '0deg');
            ball.style.setProperty('--ball-top', '16.7%');
            pockets[p]?.setAttribute('data-landed', '');
            delete table.dataset.spinning;
            table.dataset.settled = '';
            spin.removeAttribute('aria-busy');
            result.innerHTML = verdict(n, outcome?.payout ?? null);
            if (trial) result.querySelector('span')?.insertAdjacentHTML('beforeend', '<small>Демо · без ставки</small>');
            busy = false;
            sync();
            if (document.hidden) return;
            audio.close(trial ? 'demo' : outcome?.payout ? 'win' : 'loss');
            if (!gameMotion.matches) result.animate([
                {
                    opacity: .62,
                    transform: 'translateY(3px)'
                },
                {
                    opacity: 1,
                    transform: 'translateY(0)'
                }
            ], {
                duration: 220,
                easing: 'cubic-bezier(.2,.72,.3,1)'
            });
        };
        resolveSpin = finish;
        function step(now) {
            const t = Math.max(0, Math.min(1, (now - t0) / duration));
            if (t >= 1 || gameMotion.matches || document.hidden) {
                finish();
                return;
            }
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
                top = 10.4 + 3.1 * Math.pow(t / tDrop, 9);
                ball.style.setProperty('--orbit', drift - 1440 * ingress + offset + 'deg');
            } else {
                if (t < beats[0]) {
                    const u = (t - tDrop) / (beats[0] - tDrop);
                    offset = damped(-1.1, -.5, u);
                    top = damped(13.5, 16.3, u);
                } else if (t < beats[1]) {
                    const u = (t - beats[0]) / (beats[1] - beats[0]);
                    offset = damped(-.5, .5, u);
                    top = 16.3 - .58 * Math.sin(Math.PI * u);
                } else {
                    const u = (t - beats[1]) / (1 - beats[1]);
                    offset = .5 * Math.pow(1 - u, 2) * Math.cos(Math.PI * 1.25 * u);
                    top = damped(16.3, 16.7, u) - .19 * Math.sin(Math.PI * u);
                }
                ball.style.setProperty('--orbit', drift - 1440 + offset * stepAngle + 'deg');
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
            audio.stop();
        } else if (!busy) sync();
    }, {
        signal
    });
    window.addEventListener('pagehide', ()=>{
        resolveSpin?.();
        audio.stop();
    }, {
        signal
    });
    return ()=>{
        events.abort();
        cancelAnimationFrame(raf);
        audio.stop();
    };
}
