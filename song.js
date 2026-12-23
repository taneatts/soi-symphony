// The songs: structure, note charts and every instrument. No drawing, no input.
export const LEAD_IN = 2;                 // bars before the first order

// One character per sixteenth. K = mortar, W = wok, B = bell, X = mortar and bell together, H--- = hold the wok.
// Each order is for one neighbour. Serve it and their sound joins the song. n: their seat in the band (PARTS, scene.js SEAT).
// says: their line as they join. always: they come however the dish turned out, and they stay.
// ---- Song 1, the night in the soi. After the fourth order come five bars without notes: the lights are out, two people talk, and Grandpa plays alone.
const SOI = {
  name: 'The Soi', bpm: 112, flight: 2.5, close: 2, rest: { after: 3, bars: 5, tune: [null, null, 0, 1, 7] }, // tune: which bars of the hook he plays, one per bar of the rest
  orders: [
    { dish: 'Som Tam', who: 'the ice-cream man', n: 0, joins: 'The ice-cream man rings in', says: 'Smells like the old days.', tips: { 0: 'Pound the mortar', 4: 'Ring the bell to serve' }, bars: [
      'K...K...K...K...', 'K...K...K.K.K...', 'K...K...K...K...', 'K...K...K.K.K...',
      'K...K.K.K...B...', 'K.K.K...K...B...', 'K...K.K.K...B...', 'K.K.K.K.K...B...'] },
    { dish: 'Pad Thai', who: 'the noodle auntie', n: 1, joins: 'Auntie knocks her bamboo', says: 'I know that rhythm!', tips: { 0: 'Now toss the wok', 4: 'Long noodles: hold the key' }, bars: [
      'W...W...W...W...', 'W...W...W.W.W...', 'K...W...K...W...', 'K.K.W...K...B...',
      'H-------W...W...', 'H-------K...K...', 'H-------K.K.W...', 'W...W...K...B...'] },
    { dish: 'Boat Noodles', who: 'the motorbike taxi', n: 2, joins: 'The motorbike revs the bass', says: 'The fares can wait.', tips: { 0: 'All three stations' }, bars: [
      'K...W...K...B...', 'K.K.W...K...B...', 'H-------K...B...', 'W...W...K.K.B...',
      'K...W.W.K...B...', 'H-------B...B...', 'K.K.W...K...W.W.', 'K.K.K...H--.B...'] },
    { dish: 'Tom Yum', who: 'Grandpa', n: 3, always: true, joins: 'Grandpa plays his khaen', rain: true, tips: { 0: 'Rain. Let it simmer', 4: 'Keep cooking' }, bars: [
      'H-----------B...', 'H-----------B...', 'K.......K...B...', 'H-------W...B...',
      'K...K...W...W...', 'H-------K.K.B...', 'K.K.K...W...B...', 'K.K.K.K.W.W.B...'] },
    { dish: 'The Whole Soi', who: 'the soi dog', n: 4, joins: 'Even the soi dog sings', says: 'Awoooo!', tips: { 0: 'Everybody is hungry', 2: 'Mortar and bell together!' }, bars: [
      'K.K.W...K.K.B...', 'K...W.W.K...B...', 'H-------K.K.X...', 'K.K.W...W...B...',
      'K.K.W.W.K...X...', 'H-------K...B...', 'K.K.K...W.W.B...', 'K...W...K.K.X...'] } // busiest order, but a quick change of station only 7 times (a player found 26 too many)
  ],
  encore: ['X.......X.......', 'H-----------X...', 'K.K.W.W.K.K.B...', 'H-----------....'],
  // When each neighbour sounds inside a bar, in sixteenths. The scene moves them on the same steps.
  parts: [[2, 3, 10, 11, 14], [4, 6, 7, 12, 14, 15], [0, 3, 6, 8, 11, 14], [0, 3, 4, 6, 8, 10, 12, 14], [4, 7, 12]],
  // The tune of the soi: [sixteenth, semitone from A3, length], one bar per step of the chord walk. The opening remembers it, Grandpa plays it alone
  // in the dark, and a phin (Thai lute) carries it through the last order, the encore and the street party.
  hook: [
    [[0, 12, 2], [2, 15, 1], [3, 17, 1], [4, 15, 2], [6, 12, 2], [8, 10, 2], [10, 12, 6]],
    [[0, 19, 2], [2, 17, 1], [3, 15, 1], [4, 17, 2], [6, 15, 2], [8, 12, 3], [11, 15, 1], [12, 12, 4]],
    [[0, 22, 2], [2, 19, 2], [4, 17, 2], [6, 19, 2], [8, 22, 3], [11, 19, 1], [12, 17, 4]],
    [[0, 15, 2], [2, 12, 2], [4, 10, 2], [6, 12, 2], [8, 7, 4], [12, 12, 4]],
    [[0, 15, 2], [2, 19, 2], [4, 22, 2], [6, 19, 2], [8, 15, 2], [10, 19, 1], [11, 22, 1], [12, 24, 4]],
    [[0, 17, 2], [2, 20, 1], [3, 17, 1], [4, 15, 2], [6, 17, 2], [8, 24, 2], [10, 20, 2], [12, 17, 4]],
    [[0, 19, 2], [2, 22, 2], [4, 19, 1], [5, 17, 1], [6, 14, 2], [8, 17, 2], [10, 19, 2], [12, 22, 4]],
    [[0, 24, 3], [3, 22, 1], [4, 19, 2], [6, 17, 2], [8, 15, 2], [10, 12, 6]]
  ],
  stage: [.6, .72, .72, .72, .74, .8], cook: [1, 1.1, 1.4, 1.3, 1.5, 1.6], // level of the band, and of the cook, through the night
  roots: [0, 0, -2, 0, 3, 5, -2, 0], third: [3, 3, 4, 3, 4, 3, 4, 3], // A minor over an eight-bar walk: Am Am G Am C Dm G Am
  scale: [0, 3, 5, 7, 10], last: 24
};
// ---- Song 2, the temple fair: a fast Thai cha-cha-cha in G. "One, two, cha-cha-cha": the three quick ones stay on one station, so it is fast without being a scramble.
const FAIR = {
  name: 'The Temple Fair', bpm: 132, flight: 3, close: 2.4, fair: true,
  orders: [
    { dish: 'Pork Skewers', who: 'Grandpa', n: 3, always: true, joins: 'Grandpa starts the party', says: 'I am only warming up.', tips: { 0: 'One, two, ring!', 2: 'One, two, cha-cha-cha!' }, bars: [
      'K...K...B.......', 'K...K...B.......', 'K...K...B.B.B...', 'K...K...B.B.B...',
      'K...K...K...K...', 'K...K...B.B.B...', 'K...K...K...K...', 'K...K...B.B.B...'] },
    { dish: 'Grilled Squid', who: 'the motorbike taxi', n: 2, joins: 'The motorbike drops the bass', says: 'Now it is a party.', tips: { 0: 'Toss it on the beat', 2: 'Pound, toss, cha-cha-cha!' }, bars: [
      'W...W...W...W...', 'W...W...B.B.B...', 'K...W...B.B.B...', 'K...W...B.B.B...',
      'H-------W...W...', 'K...W...B.B.B...', 'H-------K...K...', 'K...W...B.B.B...'] },
    { dish: 'Banana Roti', who: 'the noodle auntie', n: 1, joins: 'Auntie knocks the cha-cha-cha', says: 'Come on, dance!', tips: { 0: 'Hold, then cha-cha-cha!', 2: 'Now three on the wok' }, bars: [
      'H-------B.B.B...', 'H-------B.B.B...', 'K...K...W.W.W...', 'K...K...B.B.B...',
      'H-------W...W...', 'K...W...B.B.B...', 'W...W...K.K.K...', 'K...W...B.B.B...'] },
    { dish: 'Coconut Cakes', who: 'the ice-cream man', n: 0, joins: 'The ice-cream man rings along', says: 'Free scoops for dancers!', tips: { 0: 'The crowd calls. You answer!', 3: 'All together!', 4: 'Listen... answer!' }, bars: [
      '........B.B.B...', '........W.W.W...', '........K.K.K...', 'K...W...B.B.B...',
      '........B.B.B...', '........K.K.K...', 'K...K...W.W.W...', 'H-----------....'] },
    { dish: 'Sausage Mountain', who: 'the soi dog', n: 4, joins: 'The soi dog takes the stage', says: 'Awoooo!', tips: { 0: 'Mortar and bell together!', 4: 'Light up the sky!' }, bars: [
      'X...X...B.B.B...', 'K...W...K...W...', 'H-------B.B.B...', 'K.K.W...B.B.B...',
      'X...X...W.W.W...', 'K...W...B.B.B...', 'H-------X.X.X...', 'K...W...X...X...'] }
  ],
  encore: ['X...X...X.X.X...', 'H-----------X...', 'K...W...B.B.B...', 'K...K...X.X.X...'],
  // the khaen calls in the first half of the bar and leaves the second half to the cook
  parts: [[2, 6, 14], [0, 3, 6, 10, 12], [0, 4, 6, 8, 12, 14], [0, 2, 3, 4, 6, 7, 14, 15], [4, 14]],
  hook: [
    [[0, 22, 2], [2, 22, 1], [3, 24, 1], [4, 22, 2], [6, 19, 2], [8, 17, 2], [10, 17, 2], [12, 22, 4]],
    [[0, 19, 2], [2, 19, 1], [3, 22, 1], [4, 19, 2], [6, 17, 2], [8, 14, 2], [10, 14, 2], [12, 19, 4]],
    [[0, 15, 2], [2, 19, 2], [4, 22, 2], [6, 24, 2], [8, 22, 2], [10, 22, 2], [12, 19, 4]],
    [[0, 17, 2], [2, 17, 1], [3, 19, 1], [4, 17, 2], [6, 14, 2], [8, 12, 2], [10, 12, 2], [12, 17, 4]],
    [[0, 22, 2], [2, 26, 2], [4, 24, 1], [5, 22, 1], [6, 19, 2], [8, 22, 2], [10, 22, 2], [12, 26, 4]],
    [[0, 26, 2], [2, 24, 1], [3, 22, 1], [4, 19, 2], [6, 22, 2], [8, 19, 2], [10, 19, 2], [12, 22, 4]],
    [[0, 24, 2], [2, 21, 2], [4, 24, 2], [6, 26, 1], [7, 24, 1], [8, 21, 2], [10, 21, 2], [12, 24, 4]],
    [[0, 22, 2], [2, 19, 2], [4, 17, 2], [6, 14, 2], [8, 10, 2], [10, 12, 2], [12, 10, 4]]
  ],
  bells: [[17, 17, 22], [14, 14, 19], [22, 22, 19], [12, 12, 17], [22, 22, 26], [19, 19, 22], [21, 21, 24], [10, 12, 10]], // the cook's bell answers with the end of the tune
  riff: [[17, 17, 19, 17, 14, 12, 12, 14], [19, 19, 22, 19, 17, 14, 17, 19], [19, 19, 22, 24, 22, 19, 19, 17], [17, 17, 19, 17, 12, 12, 14, 17], [17, 17, 19, 22, 19, 17, 17, 19], [22, 22, 24, 22, 19, 17, 19, 17], [24, 24, 21, 24, 26, 24, 21, 24], [22, 22, 19, 17, 14, 12, 10, 12]], // Grandpa's calls, one per bar of the walk
  stage: [.62, .68, .72, .72, .78, .82], cook: [1.15, 1.25, 1.3, 1.35, 1.5, 1.6],
  roots: [-2, 7, 3, 5, -2, 7, 5, -2], third: [4, 3, 4, 4, 4, 3, 4, 4], // G Em C D | G Em D G
  scale: [-2, 0, 2, 5, 7], last: 22
};
export const SONGS = [SOI, FAIR];
const VOICE = { grandpa: [-6, .8], rider: [-4, .8], iceman: [-2, .8], auntie: [0, .64], you: [3, .46] }; // lowest scale step of each voice, counted from the A below middle C, and how strong it is (low voices need more to be heard as loud)

// The song being played. Everything that reads these gets the new values after useSong().
export let song, BEAT, STEP, BAR, ORDERS, ENCORE, STARTS, TOTAL_BARS, FINAL_HIT, SONG_END, DARK, SOLO, PARTS, FLIGHT, CLOSE;
let HOOK, STAGE, ROOTS, THIRD, SCALE, RAINY, PARTY_FROM;
export function useSong(k = 0) {
  const g = song = SONGS[k]; BEAT = 60 / g.bpm; STEP = BEAT / 4; BAR = BEAT * 4; FLIGHT = BEAT * g.flight; CLOSE = BEAT * g.close; // how long food falls, and how long its ring closes
  ORDERS = g.orders; ENCORE = g.encore; PARTS = g.parts; HOOK = g.hook; STAGE = g.stage; ROOTS = g.roots; THIRD = g.third; SCALE = g.scale;
  let at = LEAD_IN; STARTS = ORDERS.map((o, i) => { const b = at; at += 8 + (g.rest?.after === i ? g.rest.bars : 0); return b; }); STARTS.push(at); // the bar each order starts on, then the encore
  TOTAL_BARS = at + ENCORE.length; FINAL_HIT = TOTAL_BARS * BAR; SONG_END = FINAL_HIT + BAR * 1.5; PARTY_FROM = (TOTAL_BARS + 1) * 16 + 8; // one last bell; the party groove picks up on the sixteenth the song ends on
  RAINY = ORDERS.findIndex(o => o.rain); const never = [Infinity, Infinity], r = g.rest;
  SOLO = r ? [(STARTS[r.after] + 8) * BAR, STARTS[r.after + 1] * BAR] : never;
  DARK = RAINY < 0 ? never : [(STARTS[RAINY] + 7) * BAR, STARTS[RAINY + 1] * BAR]; // the power cut: the last bar of the rain, cooked in the dark, and Grandpa's solo
}
useSong(0);
// which order a bar belongs to: -1 before the first, ORDERS.length in the encore. The bars of a rest still belong to the order before them.
export function orderOf(bar) { let i = -1; while (i + 1 < STARTS.length && bar >= STARTS[i + 1]) i++; return i; }
// the sixteenths Grandpa plays on in bar b of the rest, for his movements (scene.js)
export const soloSteps = b => { const i = song.rest?.tune[b]; return i == null ? [] : HOOK[i].map(n => n[0]); };
// where a bar sits in the chord walk; the encore uses the second half so it lands home on the last bell
export function walk(bar) { const i = orderOf(bar); return i < 0 ? 0 : i < ORDERS.length ? (bar - STARTS[i]) % 8 : 4 + (bar - STARTS[i]) % 4; }

const hz = semis => 220 * Math.pow(2, semis / 12);
const deg = n => SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5);
const BELL_TUNE = [5, 7, 8, 7, 5, 4, 5, 8, 9, 8, 7, 5];
const TRIPLE = /[KWBX]\.[KWBX]\.[KWBX]\.\.\.$/; // cha-cha-cha

export function buildChart(easy = false) {
  const out = [], count = [0, 0, 0];
  const pitch = (lane, bi, s) => {
    const root = ROOTS[bi], n = count[lane]++;
    if (lane === 0) return hz(root - 12 + [0, 0, 7, 0][n % 4]);
    if (lane === 1) return hz(root + (root > 0 ? -12 : 0) + [12, 7][n % 2]);
    if (song.bells) return hz(song.bells[bi][s < 10 ? 0 : s < 12 ? 1 : 2]);
    let d = BELL_TUNE[n % BELL_TUNE.length] - 5; const third = root + THIRD[bi];
    while ([1, 11].includes((((deg(d) - third) % 12) + 12) % 12)) d++; // step off notes that rub against the chord
    return hz(12 + deg(d));
  };
  const write = (bars, at, order) => bars.forEach((bar, b) => { const triple = TRIPLE.test(bar); [...bar].forEach((c, s) => {
    const t = (at + b) * BAR + s * STEP, bi = walk(at + b), put = (lane, o = {}) => out.push({ t, lane, order, f: pitch(lane, bi, s), ...o });
    if (easy && c !== '-' && (triple && song.fair ? s > 0 && s < 8 : s % 4)) return; // easy keeps the beat and leaves out what falls between; at the fair it keeps "one" and the cha-cha-cha
    if (easy && c === 'X') return put(2);
    if (c === 'X') { put(0, { pair: true }); put(2, { pair: true }); }
    else if (c === 'H') { let k = 1; while (bar[s + k] === '-') k++; put(1, { len: k * STEP }); }
    else if ('KWB'.includes(c)) put('KWB'.indexOf(c));
  }); });
  ORDERS.forEach((o, i) => write(o.bars, STARTS[i], i));
  write(ENCORE, STARTS[ORDERS.length], ORDERS.length);
  out.push({ t: FINAL_HIT, lane: 2, order: ORDERS.length, f: hz(song.last), final: true });
  return out;
}

/* ---------- instruments ---------- */
export class Band {
  constructor() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* only Safari has it */ } // without this an iPhone set to silent plays the game without any sound
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = this.ac = new AC({ latencyHint: 'interactive' });
    this.out = ac.createGain(); this.out.gain.value = .62;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .16;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
    const last = ac.createGain(); last.gain.value = .92; this.out.connect(comp).connect(lim).connect(last).connect(ac.destination); // the limiter lets the very first instant of a hit through: a little room above it
    // The backing closes up behind a low-pass when the cook falls apart.
    this.tone = ac.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 16000;
    this.stage = ac.createGain(); this.stage.gain.value = .6; this.dim = ac.createBiquadFilter(); this.dim.type = 'lowpass'; this.dim.frequency.value = 18000; this.duck = ac.createGain(); this.bus = ac.createGain(); this.tone.connect(this.stage).connect(this.dim).connect(this.duck).connect(this.bus).connect(this.out); // dim: the band muffled while the power is out. bus: steps back while somebody talks // the band starts small and grows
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
    if (i >= PARTY_FROM) return this.partyStep(i - PARTY_FROM, t);
    const bar = Math.floor(i / 16), s = i % 16, oi = orderOf(bar), bi = walk(bar), root = ROOTS[bi], third = THIRD[bi];
    if (bar >= TOTAL_BARS) return this.lastBell(i - TOTAL_BARS * 16, t);
    if (oi < 0) { if (s % 4 === 0) this.hiss('highpass', 6000, 1, t, .05, s === 0 ? .3 : .16); if (bar === LEAD_IN - 1 && s % 4 === 0) this.osc('triangle', s === 12 ? 1320 : 880, t, .07, .2); return; }
    if (s === 0 && bar < STARTS[oi] + 8 && (bi === 0 || bi === 4)) { this.cook.gain.setTargetAtTime(song.cook[oi], t, .5); this.stage.gain.setTargetAtTime(oi === RAINY && bi < 4 ? .55 : STAGE[oi], t, .5); }
    if (oi < ORDERS.length && bar >= STARTS[oi] + 8) return this.solo(bar - STARTS[oi] - 8, s, t);
    if (song.fair) return this.fairStep(s, bi, oi, t, root, third);
    if (oi === RAINY && bi === 7 && s === 0) { // power cut: the band drops away behind a muffle, a hum dies, and the rain is suddenly there
      this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(18000, t); this.dim.frequency.exponentialRampToValueAtTime(420, t + .35); this.duck.gain.setTargetAtTime(.22, t, .09); // the band really drops, so the cook is alone in the dark and the next order hits
      this.osc('sawtooth', 120, t, .7, .22, this.out, 30); this.osc('sine', 60, t, .9, .3, this.out, 25); this.rainBed(true, t);
    }
    if (oi === RAINY + 1 && bi === 0 && s === 0 && RAINY >= 0) { this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(2600, t); this.dim.frequency.exponentialRampToValueAtTime(18000, t + .05); this.duck.gain.cancelScheduledValues(t); this.duck.gain.setValueAtTime(1, t); this.rainBed(false, t); this.crash(t); }
    const rain = oi === RAINY, quiet = rain && bi < 4, full = oi >= 4, fill = bi === 7 && s >= 12 && oi < 5;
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
  crash(t) { this.hiss('highpass', 2500, .5, t, 1.6, .5, this.out, 6000); this.osc('sine', 110, t, .5, .7, this.out, 40); }

  // The last bell rings out over the chord. Then the street claps for more, a few hands first and soon everybody, and a roll on the drums lets the party in.
  lastBell(k, t) {
    if (k === 0) { const r = ROOTS[7]; this.kick(t); this.khaen([0, 7, 12, 12 + THIRD[7], 19].map(n => n + r), t, BAR * 1.2, .07); this.osc('sine', hz(r - 24), t, 1.6, .5); if (song.fair) this.crash(t); if (this.playing[4]) this.bark(t + BEAT * 2, 1.15); return; }
    if ((song.fair ? [4, 8, 10, 12, 16, 20, 22] : [4, 8, 12, 16, 18, 20, 22]).includes(k)) this.hands(t, k / 22);
    if (k >= 16) { const u = (k - 16) / 7; this.hiss('bandpass', 1900, .8, t, .07, .08 + u * .3); this.osc('triangle', 200, t, .06, .06 + u * .2, this.tone, 170); if (k % 4 === 0) this.kick(t); }
  }
  hands(t, many) { for (let i = 0, n = 4 + Math.round(many * 8); i < n; i++) { const f = 1000 + Math.random() * 1300, x = t + Math.random() * .03; this.hiss('bandpass', f, 1.1, x, .06, .8 + many * .1, this.out); this.hiss('bandpass', f, 1.1, x + .012, .1, .4, this.send); } } // a crowd clapping together, never quite at once
  // The rest in the middle of the night. Two bars of rain while they talk (story.js); then Grandpa plays the tune of the soi alone in the dark.
  // The others come in behind him, still muffled, like people walking back down the street, and a riser brings the lights up.
  solo(b, s, t) {
    const bi = song.rest.tune[b]; if (b === 1 && s === 8) { this.blow(0, t, BEAT * 2, .035); this.blow(7, t, BEAT * 2, .025); } // he lifts the khaen and finds the note
    if (bi != null) { for (const [at, n, l] of HOOK[bi]) if (at === s) this.blow(n, t, l * STEP * .98, b === 2 ? .21 : .23); if (s === 0) { this.blow(0, t, BAR * .98, .04); this.blow(7, t, BAR * .98, .03); } }
    if (b === 3 && s === 0) { this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(420, t); this.dim.frequency.exponentialRampToValueAtTime(2600, t + BAR * 2); this.duck.gain.setTargetAtTime(.5, t, 1.2); }
    if (b >= 3) for (const who of [0, 1, 2]) { const k = PARTS[who].indexOf(s); if (k >= 0) this.neighbour(who, k, bi, t, b === 3 ? 1.1 : 1.7); }
    if (b >= 3 && s % (b === 3 ? 8 : 4) === 0) this.kick(t);
    if (b === 4 && s === 8) { this.hiss('highpass', 400, .8, t, BEAT * 2, .05, this.out, 9000); for (let j = 0; j < 8; j++) this.osc('triangle', 300 * Math.pow(2, j / 4), t + j * STEP, STEP * .9, .05 + j * .012, this.out); }
  }
  // One breath on the khaen: two reeds a hair apart with their octaves, held level, a slow shake growing on the long ones.
  blow(n, t, d, v) {
    const ac = this.ac, g = ac.createGain(), lfo = ac.createOscillator(), dep = ac.createGain(), end = t + d; lfo.frequency.value = 5.2; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(d > .35 ? 9 : 0, end); lfo.connect(dep);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setValueAtTime(v, Math.max(t + .031, end - .05)); g.gain.linearRampToValueAtTime(.0001, end + .03); g.connect(this.reeds());
    for (const [c, a, type] of [[-.05, .5, 'sawtooth'], [.05, .5, 'sawtooth'], [12, .22, 'square'], [-12, .16, 'sawtooth']]) { const o = ac.createOscillator(), k = ac.createGain(); o.type = type; o.frequency.value = hz(n + c); k.gain.value = a; dep.connect(o.detune); o.connect(k).connect(g); o.start(t); o.stop(end + .06); }
    lfo.start(t); lfo.stop(end + .06);
  }
  reeds() { if (!this._r) { const f = this._r = this.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = .45; f.connect(this.out); const wet = this.ac.createGain(); wet.gain.value = 1.5; f.connect(wet).connect(this.send); } return this._r; } // straight to the mix, past the power-cut muffle, with a lot of street around it
  rainBed(on, t) { // heard only while the band is out. Two loops at odd speeds, so the one-second noise does not repeat audibly
    if (!on) { if (this._rain) { this._rain.g.gain.cancelScheduledValues(t); this._rain.g.gain.setTargetAtTime(0, t, .06); for (const s of this._rain.src) s.stop(t + .6); this._rain = null; } return; }
    if (this._rain) return; const ac = this.ac, g = ac.createGain(), lo = ac.createBiquadFilter(), hi = ac.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 5200; hi.type = 'highpass'; hi.frequency.value = 900; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.085, t + .5);
    const src = [.83, .61].map((r, i) => { const s = ac.createBufferSource(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = r; s.connect(hi); s.start(t, i * .4); return s; }); hi.connect(lo).connect(g).connect(this.out); this._rain = { g, src };
  }

  // ---- The temple fair. The khaen calls in the first half of the bar; the crowd claps three quick ones and the cook answers with them.
  // In the ice-cream man's order the band stops for the call, so the answer stands alone.
  fairStep(s, bi, oi, t, root, third) {
    const call = oi === 3 && ORDERS[3].bars[bi].startsWith('....'), last = oi >= 4, end = oi === ORDERS.length && bi === 7;
    if (oi === 4 && bi === 0 && s === 0) this.crash(t);
    if (call) { if (s === 0 || s === 4) { this.clap(t); this.osc('sine', 150, t, .2, .6, this.tone, 48); } if (s === 8 || s === 10 || s === 12) this.hiss('bandpass', 1500, .9, t, .07, .12); for (const [k, at] of PARTS[3].entries()) if (at === s && s < 8) this.neighbour(3, k, bi, t, 2.6); return; }
    this.chacha(s, bi, t, root, third, last ? 3 : Math.min(2, oi), end);
    PARTS.forEach((p, who) => { const k = p.indexOf(s); if (this.playing[who] && k >= 0) this.neighbour(who, k, bi, t, 2.1); });
    if (last) this.lead(bi, s, t, this.band()); else if (oi === 3 && bi === 7 && s === 8) this.hiss('highpass', 400, .8, t, BEAT * 2, .05, this.out, 9000);
  }
  // Thai cha-cha-cha: kick on every beat, cowbell, congas running into the next bar, a bass that climbs and comes back, organ-like stabs on the offbeat, claps on the three quick ones.
  chacha(s, bi, t, root, third, lvl, end) {
    const full = lvl >= 3, six = third === 4 ? 9 : 10;
    if (s % 4 === 0) { if (full) { this.osc('sine', 165, t, .24, .82, this.bus, 44); this.osc('triangle', 2400, t, .012, .16, this.bus); this.duck.gain.setValueAtTime(.55, t + .004); this.duck.gain.linearRampToValueAtTime(1, t + .17); } else this.kick(t); this.cowbell(t, s === 0 ? .11 : .07); }
    if (s % 4 === 2) this.hiss('highpass', 7200, .9, t, full ? .08 : .05, full ? .24 : .16); else if (s % 2 === 0) this.hiss('highpass', 8500, 1, t, .025, .08); else if (lvl >= 1) this.hiss('highpass', 9500, 1, t, .018, .05);
    if (s === 8 || s === 10 || s === 12) this.hiss('bandpass', 1600, .9, t, .08, full ? .34 : .24);
    if (lvl >= 1 && s % 4 === 2) this.khaen([root, root + 7, root + 12, root + 12 + third].map(n => root > 3 ? n - 12 : n), t, .09, .045);
    if (lvl >= 2) { const c = { 3: [310, .16], 6: [205, .3], 7: [205, .2], 14: [205, .34], 15: [310, .2] }[s]; if (c) this.osc('sine', c[0], t, .13, c[1], this.tone, c[0] * .82); }
    if (s === 4 && lvl >= 1) { this.osc('triangle', 215, t, .1, .26, this.tone, 165); this.hiss('bandpass', 2500, .7, t, .13, .2); }
    if (!this.playing[2]) { const n = { 0: 0, 4: 7, 6: six, 8: 12, 12: six, 14: 7 }[s]; if (n !== undefined) this.bass(hz(root - 24 + n), t, s === 0 || s === 8 ? .22 : .14); }
    if (!end && bi % 4 === 3 && s >= 12) { const k = (s - 12) / 3; this.osc('sine', 300 - k * 120, t, .12, .22 + k * .1, this.tone, 120); this.hiss('bandpass', 1900, .8, t, .06, .1 + k * .16); }
  }
  cowbell(t, v) { for (const f of [562, 845]) this.osc('square', f, t, .08, v, this.bellBus()); }
  bellBus() { if (!this._c) { this._c = this.ac.createBiquadFilter(); this._c.type = 'bandpass'; this._c.frequency.value = 1100; this._c.Q.value = 1.1; this._c.connect(this.tone); } return this._c; }
  firework(t = this.ac.currentTime) { // a soft thump far above and a scatter of crackles
    this.osc('sine', 120, t, .5, .3, this.out, 34); this.hiss('lowpass', 900, .5, t, .45, .16, this.out, 200); for (let i = 0; i < 9; i++) this.hiss('bandpass', 3800 + Math.random() * 3000, 4, t + .14 + Math.random() * .55, .02, .05 + Math.random() * .06, this.out);
  }

  // ---- Voices. Nobody speaks words: each syllable is one short reed note through two vowel filters, on the scale of the song, in the range of whoever talks.
  // The vowels are the ones written on screen. A question goes up at the end, everything else comes down. Returns how long it takes.
  talk(who, text, t = this.ac.currentTime + .04, v = 1, quiet = .5) { // quiet: how far the band steps back meanwhile
    if (who === 'dog') { this.bark(t, 1.1); this.bark(t + .24, 1.25); return .5; } if (!VOICE[who]) return 0; const [low, power] = VOICE[who];
    const words = text.toLowerCase().replace(/[^a-z' ?.!,]/g, '').split(' ').filter(Boolean), out = []; let at = 0;
    for (const w of words) { const syl = (w.replace(/e[.,!?]*$/, m => w.match(/[aeiouy]+/g).length > 1 ? '' : m).match(/[aeiouy]+/g) || ['a']); syl.forEach((v, i) => { out.push([at, v[0], /[ptkbdgcsf]/.test(w[0]) && i === 0]); at += .128; }); at += /[.,!?]$/.test(w) ? .13 : .03; }
    const up = /\?/.test(text), N = out.length; out.forEach(([x, vowel, hard], i) => { const end = N - 1 - i, step = end === 0 ? (up ? 3 : 0) : end === 1 && up ? 2 : [2, 1, 3, 1, 2, 0, 2, 1][(i + N) % 8]; this.syllable(hz(deg(low + step)), vowel, t + x, end === 0 ? .2 : .115, power * v, hard); });
    const g = this.bus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(quiet, t, .07); g.setTargetAtTime(1, t + at, .25); if (this._rain) { const r = this._rain.g.gain; r.cancelScheduledValues(t); r.setTargetAtTime(.032, t, .15); r.setTargetAtTime(.06, t + at + .2, .5); }
    return at;
  }
  syllable(f, vowel, t, d, v, hard) {
    const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(), [a, b] = { a: [760, 1200], e: [520, 1850], i: [320, 2250], o: [540, 900], u: [360, 820], y: [380, 2000] }[vowel] || [600, 1200];
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); o.frequency.exponentialRampToValueAtTime(f * .97, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.setValueAtTime(v, t + d * .6); g.gain.exponentialRampToValueAtTime(.0008, t + d + .05);
    for (const [c, q, k] of [[a, 5, 1], [b, 8, .55], [Math.min(420, f * 1.6), 1.2, .5]]) { const p = ac.createBiquadFilter(), m = ac.createGain(); p.type = 'bandpass'; p.frequency.value = c; p.Q.value = q; m.gain.value = k; o.connect(p).connect(m).connect(g); }
    g.connect(this.out); const w = ac.createGain(); w.gain.value = .5; g.connect(w).connect(this.send); o.start(t); o.stop(t + d + .08); if (hard) this.hiss('bandpass', 2600, .8, t - .005, .02, v * .35, this.out);
  }

  // ---- The opening: a few bars of the party as the soi remembers it, then it winds down to a quiet street, and one burner is lit.
  remember() { this.start(false); this.playing = [true, true, true, true, true]; this.partying = true; this.next = PARTY_FROM; this.t0 = this.ac.currentTime + .08 - PARTY_FROM * STEP; this.stage.gain.value = .74; }
  distant(d) { this.remember(); const t = this.ac.currentTime; this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(340, t); this.dim.frequency.exponentialRampToValueAtTime(2400, t + d); this.stage.gain.value = .5; } // the fair as heard from down the road, coming closer
  windDown() { const t = this.ac.currentTime; this.dim.frequency.cancelScheduledValues(t); this.dim.frequency.setValueAtTime(18000, t); this.dim.frequency.exponentialRampToValueAtTime(260, t + 1.5); this.duck.gain.cancelScheduledValues(t); this.duck.gain.setTargetAtTime(0, t + .35, .55); this.windT = setTimeout(() => { this.partying = false; }, 1900); }
  crickets(d, t = this.ac.currentTime) { this.night ??= this.ac.createGain(); this.night.disconnect(); this.night.connect(this.out); for (let k = 0; k < d; k += .52) for (let j = 0; j < 3; j++) this.osc('sine', 4350 + (k % 1.04 ? 160 : 0), t + k + j * .055, .045, .035, this.night, undefined, .012); }
  ignite(t = this.ac.currentTime) { this.osc('square', 1900, t, .02, .08, this.out); this.hiss('bandpass', 420, .7, t + .06, .7, .55, this.out, 1500); this.osc('sine', 62, t + .06, .5, .5, this.out, 40); }
  band() { const n = this.playing.filter(Boolean).length; return n ? .5 + n * .1 : 0; } // how loud the tune is: nobody playing, no tune
  lead(bi, s, t, v) { if (v) for (const [at, n, l] of HOOK[bi]) if (at === s) this.phin(n, t, l * STEP * 1.15, v); }
  phin(n, t, d, v) { const f = hz(n), bus = this.phinBus(); this.osc('sawtooth', f, t, d, .46 * v, bus, f, .002); this.osc('triangle', f * 2, t, d * .5, .25 * v, bus, f * 2, .002); this.hiss('bandpass', 3400, 3, t, .014, .3 * v, bus); }
  phinBus() { if (!this._p) { this._p = this.ac.createBiquadFilter(); this._p.type = 'lowpass'; this._p.frequency.value = 2900; this._p.Q.value = 1.4; this._p.connect(this.tone); this._p.connect(this.send); } return this._p; }
  // After the last bell the band keeps going while the soi dances: four on the floor, the neighbours who made it, and the tune.
  partyStep(k, t) {
    if (!this.partying) return; const s = k % 16, bi = Math.floor(k / 16) % 8, root = ROOTS[bi], third = THIRD[bi];
    if (song.fair) this.chacha(s, bi, t, root, third, 3, false); else { this.drive(s, bi, t, root, false); if (s % 8 === 4 || s % 8 === 7) this.khaen([root, root + 7, root + 12, root + 12 + third], t, .13, .04); }
    PARTS.forEach((p, who) => { const j = p.indexOf(s); if (this.playing[who] && j >= 0) this.neighbour(who, j, bi, t, 2.1); });
    this.lead(bi, s, t, this.band());
  }
  party() { this.partying = true; const now = this.ac.currentTime; this.tone.frequency.setTargetAtTime(16000, now, .1); this.stage.gain.setTargetAtTime(.8, now, .2); }
  fade() { if (!this.partying) return; const now = this.ac.currentTime; this.out.gain.setTargetAtTime(0, now, 1.1); clearTimeout(this.fadeT); this.fadeT = setTimeout(() => { this.partying = false; }, 5000); }
  neighbour(who, k, bi, t, v) {
    const root = ROOTS[bi];
    if (who === 0) { const f = hz(24 + root + (root > 0 ? -12 : 0) + [7, 7, 7, 7, 12][k]); for (const [m, a, l] of [[1, .13, .5], [2.76, .07, .3], [5.4, .04, .16]]) this.osc('sine', f * m, t, l, a * v, this.tone); }
    if (who === 1) { const f = k % 3 ? 640 : 860; for (const [m, a, l] of [[1, .34, .09], [2.42, .16, .05], [4.1, .06, .025]]) this.osc('sine', f * m * 1.12, t, l, a * v, this.tone, f * m, .001); this.hiss('bandpass', f * 3, 2, t, .018, .22 * v); } // two pieces of bamboo: pok, pok-pok
    if (who === 2) { const six = THIRD[bi] === 4 ? 9 : 10, f = hz(root - 24 + (song.fair ? [0, 7, six, 12, six, 7] : [0, 0, 7, 0, 12, 7])[k]), d = k === 0 ? .3 : .17; this.osc('triangle', f, t, d, .5 * v); this.osc('sawtooth', f * 1.01, t, d, .3 * v, this.motor(), f * .97, .012); this.osc('square', f * .5, t, d, .1 * v, this.motor()); }
    if (who === 3) { const n = song.riff ? song.riff[bi][k] : 12 + deg([5, 7, 8, 7, 5, 4, 5, 7][k] + [0, 1, -1, 0, 2, 3, -1, 0][bi] - 5); this.khaen([n, n + 12], t, k === 0 ? .3 : .17, .15 * v); }
    if (who === 4) this.bark(t, [1, .9, 1.12][k], v);
  }
  bark(t, p, v = 1.6) { this.osc('sawtooth', 520 * p, t, .13, .4 * v, this.throat(), 250 * p, .012); this.hiss('bandpass', 1200 * p, 1.5, t, .09, .22 * v, this.tone, 600); }
  throat() { if (!this._t) { this._t = this.ac.createBiquadFilter(); this._t.type = 'bandpass'; this._t.frequency.value = 950; this._t.Q.value = 1.2; this._t.connect(this.tone); this._t.connect(this.send); } return this._t; }
  motor() { if (!this._m) { this._m = this.ac.createBiquadFilter(); this._m.type = 'lowpass'; this._m.frequency.value = 620; this._m.Q.value = 2; this._m.connect(this.tone); } return this._m; }
  kick(t) { this.osc('sine', 150, t, .24, .85, this.tone, 44); }
  // The dance groove of the last order, the encore and the party (testers wanted it livelier): four on the floor straight to the mix,
  // the rest of the band ducking under each kick, an open hat on the offbeat, a snare on the clap, an octave-bouncing bass, and a snare roll into each half.
  drive(s, bi, t, root, last) {
    if (s % 4 === 0) { this.osc('sine', 160, t, .26, .82, this.bus, 42); this.osc('triangle', 2400, t, .012, .18, this.bus); this.duck.gain.setValueAtTime(.5, t + .004); this.duck.gain.linearRampToValueAtTime(1, t + .2); }
    if (s % 4 === 2) this.hiss('highpass', 7000, .9, t, .1, .26); else if (s % 2) this.hiss('highpass', 9000, 1, t, .025, .08); else this.hiss('highpass', 8000, 1, t, .03, .1);
    if (s === 4 || s === 12) { this.clap(t); this.osc('triangle', 210, t, .11, .3, this.tone, 160); this.hiss('bandpass', 2600, .7, t, .16, .22); }
    if (!this.playing[2] && s % 2 === 0) this.bass(hz(root - 24 + (s % 4 === 2 ? 12 : 0)), t, .13);
    if (!last && ((bi === 3 && s >= 12) || (bi === 7 && s >= 8))) { const k = bi === 7 ? (s - 8) / 7 : (s - 12) / 3; this.hiss('bandpass', 1900, .8, t, .07, .1 + k * .25); this.osc('triangle', 200, t, .06, .08 + k * .16, this.tone, 170); }
  }
  clap(t) { this.hiss('bandpass', 1500, .9, t, .13, .42); this.hiss('bandpass', 1800, 1, t + .012, .08, .3); }
  bass(f, t, d) { this.osc('triangle', f, t, d, .5); this.osc('square', f, t, d * .7, .07); }
  khaen(notes, t, d, v) { for (const n of notes) for (const c of [-.06, .06]) this.osc('sawtooth', hz(n + c), t, d, v * .5, this.khaenBus(), undefined, d > 1 ? .12 : .012); }
  khaenBus() { if (!this._k) { this._k = this.ac.createBiquadFilter(); this._k.type = 'bandpass'; this._k.frequency.value = 1500; this._k.Q.value = .6; this._k.connect(this.tone); this._k.connect(this.send); } return this._k; }

  start(practice = false) { this.practice = practice; this.partying = false; clearTimeout(this.windT); this.rainBed(false, this.ac.currentTime); this.night?.disconnect(); this.dim.frequency.cancelScheduledValues(0); this.dim.frequency.value = 18000; this.duck.gain.cancelScheduledValues(0); this.duck.gain.value = 1; this.bus.gain.cancelScheduledValues(0); this.bus.gain.value = 1; clearTimeout(this.fadeT); this.out.gain.cancelScheduledValues(0); this.out.gain.value = .62; this.stage.gain.cancelScheduledValues(0); this.stage.gain.value = STAGE[0]; this.cook.gain.cancelScheduledValues(0); this.cook.gain.value = 1; this.t0 = this.ac.currentTime + .25; this.next = 0; }
  // Queue everything that falls in the next stretch of time.
  pump(ahead = .18) { const now = this.ac.currentTime; while (this.t0 + this.next * STEP < now + ahead) { const t = this.t0 + this.next * STEP; if (t > now - .02) this.step(this.next, Math.max(t, now)); this.next++; } }
  mood(m) { this.tone.frequency.setTargetAtTime(m > .5 ? 16000 : 500 + m * 5000, this.ac.currentTime, .25); }
}
