// The playable lesson: five moves, one at a time, each repeated until it lands.
import { BEAT, BAR, STEP } from './song.js';

const F = [110, 440, 880];
export const LESSONS = [
  { name: 'Pound', keys: 'Press \u2190 when the ring closes on the circle', touch: 'Tap the left side when the ring closes on the circle', bar: 'K...K...K...K...', need: 3 },
  { name: 'Toss', keys: 'Press \u2193 for the wok', touch: 'Tap the middle for the wok', bar: 'W...W...W...W...', need: 3 },
  { name: 'Long noodles', keys: 'Hold \u2193 until they run out', touch: 'Hold the middle until they run out', bar: 'H-----..H-----..', need: 2 },
  { name: 'Ring', keys: 'Press \u2192 to serve', touch: 'Tap the right side to serve', bar: 'B...B...B...B...', need: 3 },
  { name: 'Together', keys: 'Press \u2190 and \u2192 at once', touch: 'Tap left and right at once', bar: 'X.......X.......', need: 2 }
];

export class Lesson {
  constructor(round) { this.round = round; this.i = 0; this.got = 0; this.next = BAR; this.done = false; this.endAt = Infinity; }
  get now() { return LESSONS[this.i]; }
  // Count what the rules just reported. Returns true when a move has been learned.
  see(events, now) {
    if (this.endAt < Infinity) return false;
    for (const e of events) {
      const n = e.n; if (!n || n.lesson !== this.i) continue;
      if (e.type === 'held' || (e.type === 'hit' && !n.len && (!n.pair || this.round.notes.filter(m => m.pair && m.t === n.t).every(m => m.state > 0)))) this.got++;
    }
    if (this.got < this.now.need) return false;
    this.gone = this.round.notes.filter(n => !n.state && n.t > now - .3); this.round.notes = this.round.notes.filter(n => !this.gone.includes(n)); // the rest of the bar is not needed
    if (this.i === LESSONS.length - 1) this.endAt = now + BEAT * 2.5;
    else { this.i++; this.got = 0; this.next = Math.ceil((now + BEAT * 3) / (BEAT * 2)) * BEAT * 2; }
    return true;
  }
  // Keep one bar of notes coming.
  feed(now) {
    if (now > this.endAt) this.done = true;
    while (this.endAt === Infinity && this.next - now < BEAT * 2.9) {
      [...this.now.bar].forEach((c, s) => {
        const t = this.next + s * STEP, put = (lane, o = {}) => this.round.notes.push({ t, lane, f: F[lane], order: -1, state: 0, lesson: this.i, ...o });
        if (c === 'X') { put(0, { pair: true }); put(2, { pair: true }); } else if (c === 'H') { let k = 1; while (this.now.bar[s + k] === '-') k++; put(1, { len: k * STEP }); } else if ('KWB'.includes(c)) put('KWB'.indexOf(c));
      });
      this.next += BAR;
    }
  }
}
