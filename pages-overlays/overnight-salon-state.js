export const POCKETS = [
    0,
    32,
    15,
    19,
    4,
    21,
    2,
    25,
    17,
    34,
    6,
    27,
    13,
    36,
    11,
    30,
    8,
    23,
    10,
    5,
    24,
    16,
    33,
    1,
    20,
    14,
    31,
    9,
    22,
    18,
    29,
    7,
    28,
    12,
    35,
    3,
    26
];
const RED = new Set([
    1,
    3,
    5,
    7,
    9,
    12,
    14,
    16,
    18,
    19,
    21,
    23,
    25,
    27,
    30,
    32,
    34,
    36
]);
export const color = (n)=>n === 0 ? 'green' : RED.has(n) ? 'red' : 'black';
export const rate = 10, maxCash = 1e15, maxChips = 1e12;
export const baseStakes = [
    1,
    5,
    10,
    25
];
export const stakeScales = [
    1,
    10,
    50,
    100
];
export const stakes = Array.from(new Set(stakeScales.flatMap((scale)=>baseStakes.map((n)=>n * scale))));
const whole = (v, max)=>typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= max;
export function decodeSalon(value) {
    const r = value;
    if (!r || !whole(r.day, 100_000_000) || !whole(r.chips, Number.MAX_SAFE_INTEGER - 6)) return;
    return {
        version: 2,
        day: r.day,
        chips: r.chips,
        numbers: r.version === 2 && Array.isArray(r.numbers) ? r.numbers.filter((x)=>whole(x, 36)).slice(0, 24) : []
    };
}
export function balance(s) {
    return s ?? {
        version: 2,
        day: Math.floor(Date.now() / 86400000),
        chips: 0,
        numbers: []
    };
}
export const dailyChips = 0;
export function multiplier(bet, n) {
    if (!whole(n, 36)) return 0;
    if (bet.type === 'number') return n === bet.number ? 36 : 0;
    if (!n) return 0;
    switch(bet.type){
        case 'red':
        case 'black':
            return color(n) === bet.type ? 2 : 0;
        case 'even':
            return n % 2 === 0 ? 2 : 0;
        case 'odd':
            return n % 2 ? 2 : 0;
        case 'low':
            return n <= 18 ? 2 : 0;
        case 'high':
            return n >= 19 ? 2 : 0;
        case 'dozen1':
            return n <= 12 ? 3 : 0;
        case 'dozen2':
            return n >= 13 && n <= 24 ? 3 : 0;
        case 'dozen3':
            return n >= 25 ? 3 : 0;
        case 'column1':
            return n % 3 === 1 ? 3 : 0;
        case 'column2':
            return n % 3 === 2 ? 3 : 0;
        case 'column3':
            return n % 3 === 0 ? 3 : 0;
    }
}
export function award(previous, sector, stake, bet) {
    const s = balance(previous);
    if (!whole(sector, 36) || !stakes.some((n)=>n === stake) || stake > s.chips) return null;
    const n = POCKETS[sector], payout = stake * multiplier(bet, n), chips = s.chips - stake + payout;
    if (!whole(chips, Number.MAX_SAFE_INTEGER - 6)) return null;
    return {
        state: {
            ...s,
            chips,
            numbers: [
                n,
                ...s.numbers.slice(0, 23)
            ]
        },
        payout
    };
}
export function exchange(salon, cash, quantity, side) {
    const s = balance(salon);
    if (!Number.isFinite(cash) || cash < 0 || cash > maxCash || !whole(quantity, 1000) || !quantity) return null;
    if (side !== 'buy' && side !== 'sell') return null;
    const sign = side === 'buy' ? 1 : -1;
    const chips = s.chips + sign * quantity, delta = -sign * quantity * rate;
    if (cash + delta < 0 || cash + delta > maxCash || chips < 0 || sign === 1 && chips > maxChips) return null;
    return {
        state: {
            ...s,
            chips
        },
        delta
    };
}
export function randomPocket() {
    const bits = new Uint8Array(1), ceiling = 256 - 256 % POCKETS.length;
    do {
        crypto.getRandomValues(bits);
    }while (bits[0] >= ceiling)
    return bits[0] % POCKETS.length;
}
