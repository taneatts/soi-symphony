// Judging, score, orders and which neighbours are playing. No drawing, no sound, so simulate.mjs can use it too.
import { ORDERS, STARTS, BAR, orderOf } from './song.js';

// How kind the game is. Timing in seconds; patience = strikes before a neighbour walks off; winBack = clean hits in a row that bring one back.
export const LEVELS = {
  normal: { perfect: .055, good: .125, patience: 7, winBack: 8, stray: .25 },
  easy: { perfect: .08, good: .17, patience: 9, winBack: 6, stray: .12 },
  practice: { perfect: .08, good: .25, patience: Infinity, winBack: Infinity, stray: 0 }
};
const LET_GO = .18;        // a hold may be released this much early
const IDLE = 1.2;          // tapping is free when nothing is due for this long

// Seconds a player is steadily late (or early, negative), or 0 when there is nothing worth fixing.
export function bias(taps) {
  if (taps.length < 14) return 0; const a = taps.slice(-30).sort((x, y) => x - y), m = a[a.length >> 1];
  return Math.abs(m) >= .035 && a.filter(d => Math.sign(d) === Math.sign(m)).length >= a.length * .75 ? m : 0;
}

export class Round {
  constructor(notes, level = 'normal') {
    this.level = level; this.k = LEVELS[level];
    this.notes = notes.map(n => ({ ...n, state: 0 }));
    this.score = 0; this.combo = 0; this.maxCombo = 0; this.counts = [0, 0, 0]; this.mood = .6; this.crowd = 0; this.strikes = 0;
    this.order = -1; this.done = 0; this.stars = []; this.errs = []; this.held = [null, null, null]; this.strays = ORDERS.map(() => 0);
    this.playing = [false, false, false, false, false]; this.away = []; // by seat in the band (n in song.js), not by order
  }
  press(lane, at) {
    const n = this.notes.find(n => !n.state && n.lane === lane && Math.abs(n.t - at) < this.k.good);
    if (!n) {
      if (this.held[lane] || !this.notes.some(n => !n.state && Math.abs(n.t - at) < IDLE)) return { type: 'idle' };
      this.combo = 0; this.score = Math.max(0, this.score - 15); if (this.order >= 0 && this.order < ORDERS.length) this.strays[this.order]++; this.mood = Math.max(0, this.mood - .03);
      return { type: 'stray', more: this.strike(.5) };
    }
    const d = at - n.t, q = Math.abs(d) <= this.k.perfect ? 2 : 1;
    n.state = q; this.errs.push(d); this.counts[q]++; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.score += (q === 2 ? 100 : 50) * this.mult(); this.mood = Math.min(1, this.mood + (q === 2 ? .035 : .015));
    this.strikes = Math.max(0, this.strikes - (q === 2 ? .34 : .15));
    if (n.len) this.held[lane] = n;
    const more = []; if (this.combo % this.k.winBack === 0 && this.away.length) { const who = this.away.pop(); this.playing[who] = true; more.push({ type: 'back', who }); }
    return { type: 'hit', n, q, d, more };
  }
  release(lane, at) {
    const n = this.held[lane]; if (!n) return null;
    this.held[lane] = null; if (at >= n.t + n.len - LET_GO) return this.held_(n);
    n.broke = true; this.combo = 0; return { type: 'broke', n, more: this.strike(.7) };
  }
  held_(n) { this.held[n.lane] = null; n.done = true; this.score += 100 * this.mult(); return { type: 'held', n, more: [] }; }
  mult() { return 1 + Math.min(this.combo, 50) / 50; }
  strike(v) {
    this.strikes += v; if (this.strikes < this.k.patience) return [];
    this.strikes = 0; const o = [...ORDERS].reverse().find(o => this.playing[o.n] && !o.always); if (!o) return []; // the last to join is the first to go. Grandpa stays: he came for more than the food
    this.playing[o.n] = false; this.away.push(o.n); return [{ type: 'left', who: o.n }];
  }
  // Everything that happens because time passed.
  advance(now) {
    const out = [];
    for (const n of this.held) if (n && now >= n.t + n.len) out.push(this.held_(n));
    for (const n of this.notes) { if (n.t > now) break; if (!n.state && now - n.t > this.k.good) { n.state = -1; this.counts[0]++; this.combo = 0; this.mood = Math.max(0, this.mood - .075); out.push({ type: 'miss', n }, ...this.strike(1)); } }
    if (this.level === 'practice') return out;
    const bar = now / BAR + .02, i = orderOf(bar);
    while (this.done < ORDERS.length && bar >= STARTS[this.done] + 8) out.push(this.serve(this.done++)); // an order goes out after its eight bars; the next may start later (the rest in the middle of the night)
    if (i > this.order) { this.order = i; if (i === ORDERS.length - 1) out.push(this.gather()); out.push({ type: 'order', i }); }
    return out;
  }
  serve(i) {
    const stars = this.grade(i), { n, always } = ORDERS[i], joins = stars > 0 || !!always; this.stars[i] = stars; this.crowd = Math.min(30, this.crowd + stars * 2); if (joins) this.playing[n] = true;
    return { type: 'served', i, n, stars, joins };
  }
  // The last order brings everyone back, whoever walked off and whoever sent their dish back: nobody should miss the whole street playing.
  gather() {
    const back = ORDERS.slice(0, -1).map(o => o.n).filter(n => !this.playing[n]); for (const n of back) this.playing[n] = true;
    this.away = []; this.strikes = 0; this.crowd = Math.max(this.crowd, 12); return { type: 'gather', back };
  }
  points(i) { // share of the order cooked so far, 0 to 1
    const all = this.notes.filter(n => n.order === i);
    return Math.max(0, all.reduce((a, n) => a + (n.state === 2 ? 1 : n.state === 1 ? .6 : 0) * (n.broke ? .5 : 1), 0) - this.strays[i] * this.k.stray) / all.length;
  }
  accuracy() { return Math.max(0, this.counts[2] + this.counts[1] * .6 - this.strays.reduce((a, b) => a + b, 0) * this.k.stray) / this.notes.length; } // taps at nothing count against it, as they do for the stars
  grade(i) { const p = this.points(i); return p >= .9 ? 3 : p >= .7 ? 2 : p >= .4 ? 1 : 0; }
}
