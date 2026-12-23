// The song: structure, note chart and every instrument. No drawing, no input.
export const BPM = 112, BEAT = 60 / BPM, STEP = BEAT / 4, BAR = BEAT * 4;
export const LEAD_IN = 2;                 // bars before the first order
export const LANES = ['krok', 'wok', 'bell'];

// One character per sixteenth. K = mortar, W = wok, B = bell, X = mortar and bell together, H--- = hold the wok.
// Each order is for one neighbour. Serve it and their sound joins the song.
export const ORDERS = [
  { dish: 'Som Tam', who: 'the ice-cream man', joins: 'The ice-cream man rings in', tips: { 0: 'Pound the mortar', 4: 'Ring the bell to serve' }, bars: [
    'K...K...K...K...', 'K...K...K.K.K...', 'K...K...K...K...', 'K...K...K.K.K...',
    'K...K.K.K...B...', 'K.K.K...K...B...', 'K...K.K.K...B...', 'K.K.K.K.K...B...'] },
  { dish: 'Pad Thai', who: 'the noodle auntie', joins: 'Auntie knocks her bamboo', tips: { 0: 'Now toss the wok', 4: 'Long noodles: hold the key' }, bars: [
    'W...W...W...W...', 'W...W...W.W.W...', 'K...W...K...W...', 'K.K.W...K...B...',
    'H-------W...W...', 'H-------K...K...', 'H-------K.K.W...', 'W...W...K...B...'] },
  { dish: 'Boat Noodles', who: 'the motorbike taxi', joins: 'The motorbike revs the bass', tips: { 0: 'All three stations' }, bars: [
    'K...W...K...B...', 'K.K.W...K...B...', 'H-------K...B...', 'W...W...K.K.B...',
    'K...W.W.K...B...', 'H-------B...B...', 'K.K.W...K...W.W.', 'K.K.K...H--.B...'] },
  { dish: 'Tom Yum', who: 'Grandpa', joins: 'Grandpa plays his khaen', rain: true, tips: { 0: 'Rain. Let it simmer', 4: 'Keep cooking' }, bars: [
    'H-----------B...', 'H-----------B...', 'K.......K...B...', 'H-------W...B...',
    'K...K...W...W...', 'H-------K.K.B...', 'K.K.K...W...B...', 'K.K.K.K.W.W.B...'] },
  { dish: 'The Whole Soi', who: 'the soi dog', joins: 'Even the soi dog sings', tips: { 0: 'Everybody is hungry', 2: 'Mortar and bell together!' }, bars: [
    'K.K.W...K.K.B...', 'K...W.W.K...B...', 'H-------K.K.X...', 'K.K.W...W...B...',
    'K.K.W.W.K...X...', 'H-------K...B...', 'K.K.K...W.W.B...', 'K...W...K.K.X...'] } // busiest order, but a quick change of station only 7 times (a player found 26 too many)
];
export const ENCORE = ['X.......X.......', 'H-----------X...', 'K.K.W.W.K.K.B...', 'H-----------....'];
export const TOTAL_BARS = LEAD_IN + ORDERS.length * 8 + ENCORE.length;
export const FINAL_HIT = TOTAL_BARS * BAR;   // one last bell
const RAINY = ORDERS.findIndex(o => o.rain);
export const DARK = [(LEAD_IN + RAINY * 8 + 7) * BAR, (LEAD_IN + RAINY * 8 + 8) * BAR]; // the power cut: the last bar of the rain, cooked in the dark
export const SONG_END = FINAL_HIT + BAR * 1.5;

// When each neighbour sounds inside a bar, in sixteenths. The scene moves them on the same steps.
export const PARTS = [[2, 3, 10, 11, 14], [4, 6, 7, 12, 14, 15], [0, 3, 6, 8, 11, 14], [0, 3, 4, 6, 8, 10, 12, 14], [4, 7, 12]];

// The tune of the soi, on a phin (Thai lute): [sixteenth, semitone from A3, length], one bar per step of the chord walk.
// It comes in for the last order and the encore, louder with every neighbour playing, and carries the street party after the song.
export const HOOK = [
  [[0, 12, 2], [2, 15, 1], [3, 17, 1], [4, 15, 2], [6, 12, 2], [8, 10, 2], [10, 12, 6]],
  [[0, 19, 2], [2, 17, 1], [3, 15, 1], [4, 17, 2], [6, 15, 2], [8, 12, 3], [11, 15, 1], [12, 12, 4]],
  [[0, 22, 2], [2, 19, 2], [4, 17, 2], [6, 19, 2], [8, 22, 3], [11, 19, 1], [12, 17, 4]],
  [[0, 15, 2], [2, 12, 2], [4, 10, 2], [6, 12, 2], [8, 7, 4], [12, 12, 4]],
  [[0, 15, 2], [2, 19, 2], [4, 22, 2], [6, 19, 2], [8, 15, 2], [10, 19, 1], [11, 22, 1], [12, 24, 4]],
  [[0, 17, 2], [2, 20, 1], [3, 17, 1], [4, 15, 2], [6, 17, 2], [8, 24, 2], [10, 20, 2], [12, 17, 4]],
  [[0, 19, 2], [2, 22, 2], [4, 19, 1], [5, 17, 1], [6, 14, 2], [8, 17, 2], [10, 19, 2], [12, 22, 4]],
  [[0, 24, 3], [3, 22, 1], [4, 19, 2], [6, 17, 2], [8, 15, 2], [10, 12, 6]]
];
const PARTY_FROM = (TOTAL_BARS + 1) * 16 + 8; // the sixteenth the song ends on (SONG_END), where the party groove picks up

export const STAGE = [.6, .72, .72, .72, .74, .8]; // level of the band through the night
// A minor over an eight-bar walk: Am Am G Am C Dm G Am.
const ROOTS = [0, 0, -2, 0, 3, 5, -2, 0], THIRD = [3, 3, 4, 3, 4, 3, 4, 3];
const PENTA = [0, 3, 5, 7, 10];
const hz = semis => 220 * Math.pow(2, semis / 12);
const deg = n => PENTA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5);
const BELL_TUNE = [5, 7, 8, 7, 5, 4, 5, 8, 9, 8, 7, 5];
// where a bar sits in the walk; the encore uses the second half so it lands home on the last bell
export const walk = body => body < ORDERS.length * 8 ? ((body % 8) + 8) % 8 : 4 + (body - ORDERS.length * 8) % 4;

export function buildChart(easy = false) {
  const out = [], count = [0, 0, 0];
  const pitch = (lane, bi) => {
    const root = ROOTS[bi], n = count[lane]++;
    if (lane === 0) return hz(root - 12 + [0, 0, 7, 0][n % 4]);
    if (lane === 1) return hz(root + (root > 0 ? -12 : 0) + [12, 7][n % 2]);
    let d = BELL_TUNE[n % BELL_TUNE.length] - 5; const third = root + THIRD[bi];
    while ([1, 11].includes((((deg(d) - third) % 12) + 12) % 12)) d++; // step off notes that rub against the chord
    return hz(12 + deg(d));
  };
  const write = (bars, at, order) => bars.forEach((bar, b) => [...bar].forEach((c, s) => {
    const t = (at + b) * BAR + s * STEP, bi = walk(at + b - LEAD_IN), put = (lane, o = {}) => out.push({ t, lane, order, f: pitch(lane, bi), ...o });
    if (easy && s % 4 && c !== '-') return; // easy keeps the beat and leaves out what falls between
    if (easy && c === 'X') return put(2);
    if (c === 'X') { put(0, { pair: true }); put(2, { pair: true }); }
    else if (c === 'H') { let k = 1; while (bar[s + k] === '-') k++; put(1, { len: k * STEP }); }
    else if ('KWB'.includes(c)) put('KWB'.indexOf(c));
  }));
  ORDERS.forEach((o, i) => write(o.bars, LEAD_IN + i * 8, i));
  write(ENCORE, LEAD_IN + ORDERS.length * 8, ORDERS.length);
  out.push({ t: FINAL_HIT, lane: 2, order: ORDERS.length, f: hz(24), final: true });
  return out;
}

/* ---------- instruments ---------- */
export class Band {
  constructor() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = this.ac = new AC({ latencyHint: 'interactive' });
    this.out = ac.createGain(); this.out.gain.value = .62;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .16;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
    this.out.connect(comp).connect(lim).connect(ac.destination);
    // The backing closes up behind a low-pass when the cook falls apart.
    this.tone = ac.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 16000;
    this.stage = ac.createGain(); this.stage.gain.value = .6; this.dim = ac.createBiquadFilter(); this.dim.type = 'lowpass'; this.dim.frequency.value = 18000; this.duck = ac.createGain(); this.tone.connect(this.stage).connect(this.dim).connect(this.duck).connect(this.out); // dim: the band muffled while the power is out // the band starts small and grows
    this.playing = [];
    this.cook = ac.createGain(); this.cook.gain.value = 1; this.cook.connect(this.out);
    const ir = ac.createBuffer(2, ac.sampleRate * 1.1, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    const rev = ac.createConvolver(); rev.buffer = ir; this.send = ac.createGain(); this.send.gain.value = .22; this.send.connect(rev).connect(this.out);
    this.cook.connect(this.send);
    this.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    this.t0 = 0; this.next = 0;
  }
  osc(type, f, t, d, v, dest = this.tone, f1 = f, attack = .003) {
    const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02);
  }
  hiss(type, f, q, t, d, v, dest = this.tone, f1 = f) {
    const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain();
    s.buffer = this.noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f1 !== f) b.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(dest); s.start(t, Math.random() * .8); s.stop(t + d + .02);
  }

  // What the cook plays. Pitched, so clean hits carry the tune.
  play(lane, f, quality, t = this.ac.currentTime) {
    const v = quality === 2 ? 1 : .6, d = this.cook;
    if (lane === 0) { this.osc('sine', f * 2.1, t, .2, .75 * v, d, f); this.osc('triangle', f * 4, t, .07, .3 * v, d, f * 2); this.hiss('bandpass', 1900, 2.2, t, .045, .7 * v, d); }
    if (lane === 1) { this.osc('triangle', f * 2, t, .34, .32 * v, d); this.osc('square', f * 5.42, t, .12, .05 * v, d); this.hiss('highpass', 3600, .6, t, .34, .34 * v, d, 7000); }
    if (lane === 2) for (const [m, a, l] of [[2, .3, 1.1], [5.4, .12, .6], [8.9, .05, .3]]) this.osc('sine', f * m, t, l, a * v, d);
  }
  // A held wok: a soft sizzle bed, oil crackling over it and a slow rise until it is let go.
  // Kept low and narrow: a steady wide hiss here sat on the hats, claps and phin and covered the whole band (a tester's note).
  sustain(f, len, t = this.ac.currentTime) {
    const ac = this.ac, g = ac.createGain(), s = ac.createBufferSource(), b = ac.createBiquadFilter(), o = ac.createOscillator(), og = ac.createGain();
    s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.setValueAtTime(3800, t); b.frequency.linearRampToValueAtTime(5600, t + len);
    o.type = 'triangle'; o.frequency.value = f * 2; og.gain.setValueAtTime(.02, t); og.gain.linearRampToValueAtTime(.08, t + len);
    const bed = ac.createGain(); bed.gain.value = .12; s.connect(b).connect(bed).connect(g); o.connect(og).connect(g);
    for (let k = t + .03; k < t + len + .6; k += .035 + Math.random() * .07) this.hiss('bandpass', 2600 + Math.random() * 3800, 3, k, .012 + Math.random() * .016, .12 + Math.random() * .18, g);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .06); g.connect(this.cook); s.start(t); o.start(t);
    const stop = at => { g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0, at, .03); s.stop(at + .25); o.stop(at + .25); }; return stop;
  }
  flare(f, t = this.ac.currentTime) { this.hiss('highpass', 3000, .6, t, .5, .4, this.cook, 9000); this.osc('triangle', f * 4, t, .4, .22, this.cook); }
  dud(lane) { const t = this.ac.currentTime; this.hiss('lowpass', [500, 900, 1500][lane], 1, t, .07, .22, this.cook); }
  cheer(size) { const t = this.ac.currentTime; this.hiss('bandpass', 1100, .7, t, 1.5, .12 + size * .2, this.out, 700); for (let i = 0; i < 5 + size * 14; i++) this.hiss('bandpass', 1300 + Math.random() * 900, 2, t + Math.random() * 1.1, .03, .25, this.out); }

  // The backing band, one sixteenth at a time. It stays thin: the neighbours fill it in.
  step(i, t) {
    if (this.practice) { const s = i % 16; if (s % 4 === 0) this.kick(t); if (s % 4 === 2) this.hiss('highpass', 7500, 1, t, .05, .16); if (s % 8 === 0) this.bass(hz(-24 + (i % 32 < 16 ? 0 : 3)), t, .3); if (s === 4 || s === 12) this.khaen([0, 7, 12], t, .13, .04); return; }
    const bar = Math.floor(i / 16), s = i % 16, body = bar - LEAD_IN, oi = body < 0 ? -1 : Math.floor(body / 8), bi = walk(body), root = ROOTS[bi], third = THIRD[bi];
    if (i >= PARTY_FROM) return this.partyStep(i - PARTY_FROM, t);
    if (bar > TOTAL_BARS) return;
    if (bar === TOTAL_BARS) { if (s === 0) { this.kick(t); this.khaen([0, 7, 12, 15, 19], t, BAR * 1.2, .07); this.osc('sine', hz(-24), t, 1.6, .5); if (this.playing[4]) this.bark(t + BEAT * 2, 1.15); } return; }
    if (oi < 0) { if (s % 4 === 0) this.hiss('highpass', 6000, 1, t, .05, s === 0 ? .3 : .16); if (bar === LEAD_IN - 1 && s % 4 === 0) this.osc('triangle', s === 12 ? 1320 : 880, t, .07, .2); return; }
    if (oi === RAINY && bi === 7) { // power cut: the band drops away behind a muffle, a hum dies, then a riser brings the lights back
      if (s === 0) { this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(18000, t); this.dim.frequency.exponentialRampToValueAtTime(420, t + .35); this.duck.gain.setTargetAtTime(.22, t, .09); /* the band really drops, so the cook is alone in the dark and the next order hits */ this.osc('sawtooth', 120, t, .7, .22, this.out, 30); this.osc('sine', 60, t, .9, .3, this.out, 25); }
      if (s === 8) { this.hiss('highpass', 400, .8, t, BEAT * 2, .05, this.out, 9000); for (let j = 0; j < 8; j++) this.osc('triangle', 300 * Math.pow(2, j / 4), t + j * STEP, STEP * .9, .05 + j * .012, this.out); }
    }
    if (oi === RAINY + 1 && bi === 0 && s === 0) { this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(420, t); this.dim.frequency.exponentialRampToValueAtTime(18000, t + .05); this.duck.gain.setValueAtTime(1, t); this.hiss('highpass', 2500, .5, t, 1.6, .5, this.out, 6000); this.osc('sine', 110, t, .5, .7, this.out, 40); }
    const rain = oi === 3, quiet = rain && bi < 4, full = oi >= 4, fill = bi === 7 && s >= 12 && oi < 5;
    if (s === 0 && (bi === 0 || bi === 4)) this.cook.gain.setTargetAtTime([1, 1.1, 1.4, 1.3, 1.5, 1.6][oi], t, .5);
    if (s === 0 && (bi === 0 || bi === 4)) this.stage.gain.setTargetAtTime(quiet ? .55 : STAGE[oi], t, .5);
    if (full) this.drive(s, bi, t, root, oi === ORDERS.length && bi === 7);
    else {
    if (!quiet) { if (s === 0 || s === 8 || (oi >= 2 && s === 6)) this.kick(t); if (oi >= 2 && (s === 4 || s === 12)) this.clap(t); }
    if (!quiet || s % 4 === 2) if (s % 2 === 0) this.hiss('highpass', 7500, 1, t, s % 4 === 2 ? .07 : .03, s % 4 === 2 ? .2 : .1);
    if (fill && !quiet) this.osc('sine', 260 - (s - 12) * 35, t, .12, .28, this.tone, 110);
    if (oi >= 1 && !quiet && !this.playing[2] && s % 8 === 0) this.bass(hz(root - 24), t, .3);
    }
    if (oi >= 2) { if (rain) { if (s === 0) this.khaen([root, root + 7, root + 12], t, BAR * .96, .035); } else if (s % 8 === 4 || s % 8 === 7) this.khaen([root, root + 7, root + 12, root + 12 + third], t, .13, .04); }
    PARTS.forEach((p, who) => { const k = p.indexOf(s); if (this.playing[who] && k >= 0) this.neighbour(who, k, bi, t, quiet ? 1.3 : 2.1); });
    if (oi >= 4) this.lead(bi, s, t, this.band());
  }
  band() { const n = this.playing.filter(Boolean).length; return n ? .5 + n * .1 : 0; } // how loud the tune is: nobody playing, no tune
  lead(bi, s, t, v) { if (v) for (const [at, n, l] of HOOK[bi]) if (at === s) this.phin(n, t, l * STEP * 1.15, v); }
  phin(n, t, d, v) { const f = hz(n), bus = this.phinBus(); this.osc('sawtooth', f, t, d, .46 * v, bus, f, .002); this.osc('triangle', f * 2, t, d * .5, .25 * v, bus, f * 2, .002); this.hiss('bandpass', 3400, 3, t, .014, .3 * v, bus); }
  phinBus() { if (!this._p) { this._p = this.ac.createBiquadFilter(); this._p.type = 'lowpass'; this._p.frequency.value = 2900; this._p.Q.value = 1.4; this._p.connect(this.tone); this._p.connect(this.send); } return this._p; }
  // After the last bell the band keeps going while the soi dances: four on the floor, the neighbours who made it, and the tune.
  partyStep(k, t) {
    if (!this.partying) return; const s = k % 16, bi = Math.floor(k / 16) % 8, root = ROOTS[bi], third = THIRD[bi];
    this.drive(s, bi, t, root, false);
    if (s % 8 === 4 || s % 8 === 7) this.khaen([root, root + 7, root + 12, root + 12 + third], t, .13, .04);
    PARTS.forEach((p, who) => { const j = p.indexOf(s); if (this.playing[who] && j >= 0) this.neighbour(who, j, bi, t, 2.1); });
    this.lead(bi, s, t, this.band());
  }
  party() { this.partying = true; const now = this.ac.currentTime; this.tone.frequency.setTargetAtTime(16000, now, .1); this.stage.gain.setTargetAtTime(.8, now, .2); }
  fade() { if (!this.partying) return; const now = this.ac.currentTime; this.out.gain.setTargetAtTime(0, now, 1.1); clearTimeout(this.fadeT); this.fadeT = setTimeout(() => { this.partying = false; }, 5000); }
  neighbour(who, k, bi, t, v) {
    const root = ROOTS[bi];
    if (who === 0) { const f = hz(24 + root + (root > 0 ? -12 : 0) + [7, 7, 7, 7, 12][k]); for (const [m, a, l] of [[1, .13, .5], [2.76, .07, .3], [5.4, .04, .16]]) this.osc('sine', f * m, t, l, a * v, this.tone); }
    if (who === 1) { const f = k % 3 ? 640 : 860; for (const [m, a, l] of [[1, .34, .09], [2.42, .16, .05], [4.1, .06, .025]]) this.osc('sine', f * m * 1.12, t, l, a * v, this.tone, f * m, .001); this.hiss('bandpass', f * 3, 2, t, .018, .22 * v); } // two pieces of bamboo: pok, pok-pok
    if (who === 2) { const f = hz(root - 24 + [0, 0, 7, 0, 12, 7][k]), d = k === 0 ? .3 : .17; this.osc('triangle', f, t, d, .5 * v); this.osc('sawtooth', f * 1.01, t, d, .3 * v, this.motor(), f * .97, .012); this.osc('square', f * .5, t, d, .1 * v, this.motor()); }
    if (who === 3) { const n = [5, 7, 8, 7, 5, 4, 5, 7][k] + [0, 1, -1, 0, 2, 3, -1, 0][bi] - 5; this.khaen([12 + deg(n), 24 + deg(n)], t, k === 0 ? .3 : .17, .15 * v); }
    if (who === 4) this.bark(t, [1, .9, 1.12][k], v);
  }
  bark(t, p, v = 1.6) { this.osc('sawtooth', 520 * p, t, .13, .4 * v, this.throat(), 250 * p, .012); this.hiss('bandpass', 1200 * p, 1.5, t, .09, .22 * v, this.tone, 600); }
  throat() { if (!this._t) { this._t = this.ac.createBiquadFilter(); this._t.type = 'bandpass'; this._t.frequency.value = 950; this._t.Q.value = 1.2; this._t.connect(this.tone); this._t.connect(this.send); } return this._t; }
  motor() { if (!this._m) { this._m = this.ac.createBiquadFilter(); this._m.type = 'lowpass'; this._m.frequency.value = 620; this._m.Q.value = 2; this._m.connect(this.tone); } return this._m; }
  kick(t) { this.osc('sine', 150, t, .24, .85, this.tone, 44); }
  // The dance groove of the last order, the encore and the party (testers wanted it livelier): four on the floor straight to the mix,
  // the rest of the band ducking under each kick, an open hat on the offbeat, a snare on the clap, an octave-bouncing bass, and a snare roll into each half.
  drive(s, bi, t, root, last) {
    if (s % 4 === 0) { this.osc('sine', 160, t, .26, .82, this.out, 42); this.osc('triangle', 2400, t, .012, .18, this.out); this.duck.gain.setValueAtTime(.5, t + .004); this.duck.gain.linearRampToValueAtTime(1, t + .2); }
    if (s % 4 === 2) this.hiss('highpass', 7000, .9, t, .1, .26); else if (s % 2) this.hiss('highpass', 9000, 1, t, .025, .08); else this.hiss('highpass', 8000, 1, t, .03, .1);
    if (s === 4 || s === 12) { this.clap(t); this.osc('triangle', 210, t, .11, .3, this.tone, 160); this.hiss('bandpass', 2600, .7, t, .16, .22); }
    if (!this.playing[2] && s % 2 === 0) this.bass(hz(root - 24 + (s % 4 === 2 ? 12 : 0)), t, .13);
    if (!last && ((bi === 3 && s >= 12) || (bi === 7 && s >= 8))) { const k = bi === 7 ? (s - 8) / 7 : (s - 12) / 3; this.hiss('bandpass', 1900, .8, t, .07, .1 + k * .25); this.osc('triangle', 200, t, .06, .08 + k * .16, this.tone, 170); }
  }
  clap(t) { this.hiss('bandpass', 1500, .9, t, .13, .42); this.hiss('bandpass', 1800, 1, t + .012, .08, .3); }
  bass(f, t, d) { this.osc('triangle', f, t, d, .5); this.osc('square', f, t, d * .7, .07); }
  khaen(notes, t, d, v) { for (const n of notes) for (const c of [-.06, .06]) this.osc('sawtooth', hz(n + c), t, d, v * .5, this.khaenBus(), undefined, d > 1 ? .12 : .012); }
  khaenBus() { if (!this._k) { this._k = this.ac.createBiquadFilter(); this._k.type = 'bandpass'; this._k.frequency.value = 1500; this._k.Q.value = .6; this._k.connect(this.tone); this._k.connect(this.send); } return this._k; }

  start(practice = false) { this.practice = practice; this.partying = false; this.dim.frequency.cancelScheduledValues(0); this.dim.frequency.value = 18000; this.duck.gain.cancelScheduledValues(0); this.duck.gain.value = 1; clearTimeout(this.fadeT); this.out.gain.cancelScheduledValues(0); this.out.gain.value = .62; this.stage.gain.cancelScheduledValues(0); this.stage.gain.value = STAGE[0]; this.cook.gain.cancelScheduledValues(0); this.cook.gain.value = 1; this.t0 = this.ac.currentTime + .25; this.next = 0; }
  // Queue everything that falls in the next stretch of time.
  pump(ahead = .18) { const now = this.ac.currentTime; while (this.t0 + this.next * STEP < now + ahead) { const t = this.t0 + this.next * STEP; if (t > now - .02) this.step(this.next, Math.max(t, now)); this.next++; } }
  mood(m) { this.tone.frequency.setTargetAtTime(m > .5 ? 16000 : 500 + m * 5000, this.ac.currentTime, .25); }
}
