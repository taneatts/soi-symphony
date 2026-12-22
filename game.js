// Timing, judging, score and the on-screen text.
import { Band, buildChart, ORDERS, LEAD_IN, BAR, BEAT, SONG_END, DARK } from './song.js';
import { Round, bias } from './rules.js';
import { Lesson, LESSONS } from './learn.js';
import { Scene, LANE_COLORS } from './scene.js';

const $ = id => document.getElementById(id), params = new URLSearchParams(location.search);
const auto = params.has('auto'); // plays itself, for recording and tests
const store = { get(k) { try { return localStorage.getItem('soi.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('soi.' + k, v); } catch { /* private mode */ } } };
const shown = {}, put = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }; // touching the page costs time even when nothing changes
const PRAISE = ['Aroi!', 'Saep!', 'Perfect'];

const scene = new Scene($('c'));
let band = null, mode = 'title', now = -2, offset = +(store.get('offset') || 0) / 1000;
let round = new Round([]), sizzle = null, warned = false, count = 0;
let lesson = null, level = store.get('level') === 'easy' ? 'easy' : 'normal', taps = [], offered = false; // taps = how far off each hit was since the timing was last set
const touch = matchMedia('(pointer: coarse)').matches;
const view = name => { document.body.className = name + (lesson ? ' learn' : ''); };

function reset(fresh) {
  round = fresh; quiet(); warned = offered = false; fingers.clear(); band.playing = round.playing;
  scene.clear(); for (const id of ['ticket', 'banner', 'fixToast']) $(id).classList.remove('in'); clearTimeout(bt); $('count').textContent = ''; hud();
}
async function begin(fresh, practice) {
  uncover(); clearInterval(count); band ??= new Band(); await band.ac.resume(); reset(fresh); band.start(practice); now = -.25; mode = 'play';
  view('play'); $('c').focus();
}
function start() { lesson = null; store.set('learned', 1); return begin(new Round(buildChart(level === 'easy'), level), false); }
async function practice() { const r = new Round([], 'practice'); lesson = new Lesson(r); await begin(r, true); lessonTicket(); }
function lessonTicket() {
  const l = lesson.now; $('num').textContent = `Practice ${lesson.i + 1} of ${LESSONS.length}`; $('dish').textContent = l.name; $('tip').textContent = touch ? l.touch : l.keys; $('ticket').classList.add('in');
}
function learned(gone) {
  scene.vanish(gone); band.cheer(.4);
  if (lesson.endAt < Infinity) banner('Nicely done!', ''); else { banner(['Good!', 'Nice!', 'Sizzling!', 'Order up!'][lesson.i - 1], ''); lessonTicket(); }
}
// After practice: pick a level, with the one that suits how it went already in focus.
function ready() {
  const e = [...round.errs].sort((a, b) => a - b), mid = e[e.length >> 1] || 0, shaky = round.counts[0] > 4 || e.filter(d => Math.abs(d - mid) < .06).length < e.length * .6; // uneven, not just late
  mode = 'ready'; quiet(); lesson = null; store.set('learned', 1);
  setLevel(shaky ? 'easy' : level); view('ready'); showFix(); $('readyGo').focus();
}
function setLevel(l) { level = l; store.set('level', l); document.querySelectorAll('.level input').forEach(i => { i.checked = i.value === l; }); }

/* ---------- timing help ---------- */
function showFix() {
  const m = auto ? 0 : bias(taps), ms = Math.round(Math.abs(m) * 1000); document.querySelectorAll('.fix').forEach(b => { b.hidden = !m; b.textContent = `You hit about ${ms} ms ${m > 0 ? 'late' : 'early'}. ${b.id === 'fixToast' && !touch ? 'Press T to fix it' : 'Fix it'}`; });
  if (m && mode === 'play' && !lesson && !offered) { offered = true; $('fixToast').classList.add('in'); setTimeout(() => $('fixToast').classList.remove('in'), 9000); }
}
function fix() {
  const m = bias(taps); if (!m) return; offset = Math.max(-.3, Math.min(.3, offset + m)); taps = []; store.set('offset', Math.round(offset * 1000)); showOffset(); showFix(); $('fixToast').classList.remove('in');
  if (mode === 'play') { banner('Timing fixed', ''); $('c').focus(); } else document.querySelectorAll('.fixed').forEach(p => { p.textContent = 'Timing fixed'; setTimeout(() => { p.textContent = ''; }, 2500); });
}

// Song position as the player hears it, smoothed because the audio clock moves in small jumps.
function clock(dt) {
  const heard = band.ac.currentTime - band.t0 - (band.ac.outputLatency || band.ac.baseLatency || 0) - offset, guess = now + dt;
  now = Math.abs(heard - guess) > .06 ? heard : guess + (heard - guess) * .12;
}

// When the key moved, not when the frame drew.
const moment = stamp => stamp ? now + Math.max(-.05, Math.min(.1, (stamp - last) / 1000)) : now;
function press(lane, stamp) {
  flashKey(lane, true);
  if (mode !== 'play') return;
  const r = round.press(lane, moment(stamp));
  if (r.type !== 'hit') { scene.hit(lane, null, 0); band.dud(lane); if (r.type === 'stray') { taps.length = Math.max(0, taps.length - 2); tell(r.more); } hud(); return; } // wild tapping says nothing about timing
  const { n, q, d } = r; if (!auto) { taps.push(d); if (taps.length > 40) taps.shift(); if (taps.length % 5 === 0) showFix(); } band.play(lane, n.f, q); scene.hit(lane, n, q);
  if (n.len) { quiet(); sizzle = band.sustain(n.f, n.t + n.len - now); }
  if (!n.pair || lane === 0) say(n.pair ? 1 : lane, n.pair ? 'Together!' : n.len ? 'Hold' : q === 2 ? PRAISE[round.combo % 3] : d < 0 ? 'Early' : 'Late', q === 2 ? LANE_COLORS[lane] : '#fff6e0');
  if (round.combo % 25 === 0) { band.cheer(.4); if (!$('banner').classList.contains('in')) banner(round.combo + ' in a row!', ''); }
  if (n.final) band.cheer(1);
  tell(r.more); hud(); if (lesson) study([r]);
}
function release(lane, stamp) { flashKey(lane, false); if (mode !== 'play') return; const r = round.release(lane, moment(stamp)); if (r) tell([r, ...r.more]); hud(); }
function quiet() { if (sizzle) { sizzle(band.ac.currentTime); sizzle = null; } }

function study(events) { if (lesson.see(events, now)) learned(lesson.gone); }

// Everything the rules report, shown and heard.
function tell(events) {
  for (const e of events) {
    if (e.type === 'miss') { scene.miss(e.n); say(e.n.lane, 'Dropped it', '#ff8f9c'); }
    if (e.type === 'held') { if (auto) flashKey(1, false); quiet(); band.flare(e.n.f); scene.hit(1, null, 2); scene.burst(1, 16); say(1, 'Sizzling!', LANE_COLORS[1]); }
    if (e.type === 'broke') { quiet(); band.dud(1); say(1, 'Too soon', '#ff8f9c'); }
    if (e.type === 'left') banner(NAMES[e.who] + ' walked off', winHint(), true);
    if (e.type === 'back') { banner(NAMES[e.who] + ' is back', ''); band.cheer(.4); }
    if (e.type === 'served') { scene.serve(e.i, e.stars); band.cheer(e.stars / 4); if (e.stars) banner(ORDERS[e.i].joins, '\u2605'.repeat(e.stars) + '\u2606'.repeat(3 - e.stars)); else banner('They sent it back', '\u2606\u2606\u2606', true); }
    if (e.type === 'order') ticket(e.i);
  }
}
const NAMES = ['The ice-cream man', 'The noodle auntie', 'The motorbike', 'Grandpa', 'The soi dog'], winHint = () => round.k.winBack + ' in a row wins them back';
let tipAt = -1;
function ticket(i) {
  tipAt = -1; const o = ORDERS[i]; scene.setDish(o ? i : -1);
  $('dish').textContent = o ? o.dish : 'Encore'; $('num').textContent = o ? `Order ${i + 1} of ${ORDERS.length}, for ${o.who}` : 'One more time'; $('ticket').classList.add('in'); if (!o) $('tip').textContent = 'Everybody play';
}
function finish() {
  mode = 'over'; quiet(); const r = round, total = r.notes.length, acc = r.accuracy(), s = Math.round(r.score), bk = r.level === 'easy' ? 'bestEasy' : 'best2', best = +(store.get(bk) || 0), band5 = r.playing.filter(Boolean).length;
  if (s > best && !auto) store.set(bk, s);
  $('endTitle').textContent = ['A quiet night', 'A duet in the soi', 'Word is getting around', 'A proper street party', 'The soi has a band', 'The whole soi is playing'][band5];
  $('endScore').textContent = s.toLocaleString('en-US'); $('endBest').textContent = s > best ? 'New best' : 'Best ' + best.toLocaleString('en-US');
  $('endAcc').textContent = Math.round(acc * 100) + '%'; $('endCombo').textContent = r.maxCombo; $('endCrowd').textContent = band5 + ' of 5';
  $('endList').replaceChildren(...ORDERS.map((o, i) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'), st = r.stars[i] || 0; a.textContent = o.dish; b.textContent = '\u2605'.repeat(st) + '\u2606'.repeat(3 - st); b.setAttribute('aria-label', st + ' of 3 stars'); li.append(a, b); return li; }));
  // a few seconds of street party before the score card, if anyone is left to dance (any key or tap skips it)
  if (band5) band.party(); // the band plays on through the street party, then fades under the score card
  if (band5 && !calm) { view('party'); band.cheer(1); banner(band5 === 5 ? 'The whole soi is dancing!' : 'The soi is dancing!', ''); clearTimeout(partyT); partyT = setTimeout(endCard, 4200); } else endCard();
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let partyT;
async function photo() { // a picture of the street party with the night's result written on it, saved or shared
  const c = scene.photo(), k = c.getContext('2d'), w = c.width, h = c.height, r = round, band5 = r.playing.filter(Boolean).length, u = w / 1280 * (w > h ? 1 : 1.6);
  const fade = k.createLinearGradient(0, h * .62, 0, h); fade.addColorStop(0, 'rgba(26,18,48,0)'); fade.addColorStop(1, 'rgba(26,18,48,.92)'); k.fillStyle = fade; k.fillRect(0, h * .6, w, h * .4);
  k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.shadowColor = 'rgba(0,0,0,.5)'; k.shadowBlur = 8 * u;
  k.fillStyle = '#ffc83d'; k.font = `${54 * u}px Pattaya, cursive`; k.fillText($('endTitle').textContent, 40 * u, h - 120 * u);
  k.fillStyle = '#fff6e6'; k.font = `600 ${40 * u}px Mitr, sans-serif`; k.fillText(Math.round(r.score).toLocaleString('en-US') + ' points', 40 * u, h - 66 * u);
  k.font = `400 ${24 * u}px Mitr, sans-serif`; k.fillText(band5 + ' of 5 neighbours playing  \u00b7  ' + ORDERS.map((o, i) => '\u2605'.repeat(r.stars[i] || 0) + '\u2606'.repeat(3 - (r.stars[i] || 0))).join('  '), 40 * u, h - 28 * u);
  k.textAlign = 'right'; k.fillStyle = '#ffc83d'; k.font = `${30 * u}px Pattaya, cursive`; k.fillText('Soi Symphony', w - 34 * u, h - 28 * u);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)), name = 'soi-symphony-party.jpg', file = new File([blob], name, { type: 'image/jpeg' }), btn = $('photo');
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  btn.textContent = 'Photo saved'; setTimeout(() => { btn.textContent = 'Save a photo'; }, 2500);
}
function endCard() { clearTimeout(partyT); if (mode !== 'over' || document.body.classList.contains('over')) return; band.fade(); view('over'); showFix(); $('again').focus(); }

/* ---------- text on screen ---------- */
let scored = -1; function hud() { const s = Math.round(round.score); if (s !== scored) { scored = s; put('score', s.toLocaleString('en-US')); } put('combo', round.combo >= 5 ? round.combo + ' combo' : ''); }
function say(lane, s, col) { const [px, y] = scene.point(lane), edge = innerWidth < 620 ? 78 : 100, x = Math.max(edge, Math.min(innerWidth - edge, px)), e = document.createElement('div'); e.className = 'say'; e.textContent = s; e.style.cssText = `left:${x}px;top:${y}px;color:${col}`; $('says').append(e); setTimeout(() => e.remove(), 700); }
var bt; function banner(a, b, bad) { $('banner').classList.toggle('bad', !!bad); $('bannerA').textContent = a; $('bannerB').textContent = b; $('banner').classList.add('in'); clearTimeout(bt); bt = setTimeout(() => $('banner').classList.remove('in'), 1700); }
function flashKey(l, on) { document.querySelectorAll('.key')[l].classList.toggle('on', on); }

/* ---------- input ---------- */
const KEYS = { ArrowLeft: 0, KeyA: 0, KeyD: 0, ArrowDown: 1, ArrowUp: 1, KeyF: 1, KeyS: 1, Space: 1, ArrowRight: 2, KeyJ: 2, KeyK: 2, KeyL: 2 };
addEventListener('keydown', e => {
  if (mode === 'sync') { if (e.code === 'Escape') syncClose(); else if (sync?.on && !e.repeat && e.code !== 'Tab') { e.preventDefault(); syncTap(e.timeStamp); } return; }
  if (document.body.classList.contains('party')) { e.preventDefault(); endCard(); return; }
  if (e.code === 'Escape') { if (mode === 'play' || mode === 'count') pause(); else if (mode === 'pause') resume(); return; }
  if (e.target.matches?.('input') || (mode !== 'play' && (e.code === 'Enter' || e.code === 'Space'))) return; // let buttons work
  if (e.code === 'KeyT' && $('fixToast').classList.contains('in')) { fix(); return; }
  if (e.code in KEYS) { e.preventDefault(); if (!e.repeat) press(KEYS[e.code], e.timeStamp); }
});
addEventListener('keyup', e => { if (e.code in KEYS) release(KEYS[e.code], e.timeStamp); });
const fingers = new Map(); // which finger is on which station
$('c').addEventListener('pointerdown', e => { e.preventDefault(); if (document.body.classList.contains('party')) return endCard(); if (mode !== 'play') return; const l = Math.min(2, Math.floor(e.clientX / innerWidth * 3)); fingers.set(e.pointerId, l); press(l, e.timeStamp); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (fingers.has(e.pointerId)) { release(fingers.get(e.pointerId), e.timeStamp); fingers.delete(e.pointerId); } });
$('c').addEventListener('contextmenu', e => e.preventDefault());
$('photo').onclick = () => { photo().catch(() => {}); }; $('go').onclick = () => store.get('learned') || auto ? start() : practice(); $('again').onclick = $('readyGo').onclick = $('skip').onclick = start; $('practice').onclick = $('practice2').onclick = practice; $('resume').onclick = resume; $('restart').onclick = () => lesson ? practice() : start();
document.querySelectorAll('.level input').forEach(i => { i.onchange = () => setLevel(i.value); }); setLevel(level); document.querySelectorAll('.fix').forEach(b => { b.onclick = fix; }); $('pauseBtn').onclick = pause;
function showOffset() { $('offVal').textContent = (offset > 0 ? '+' : '') + Math.round(offset * 1000) + ' ms'; $('off').value = Math.round(offset * 1000); }
$('off').oninput = e => { offset = e.target.value / 1000; taps = []; showFix(); store.set('offset', e.target.value); showOffset(); }; showOffset();

/* ---------- sound check ---------- */
// Phones (and wireless headphones) play sound later than the browser says. The player taps on clicks they can only hear,
// and the median delay moves the rings and the judging onto the music they actually hear. Taps on the rings can't find this.
const SYNC = { gap: .75, clicks: 12, skip: 2 }; let sync = null; // 80 a minute, so a tap belongs to one click even with a slow headset
function syncOpen() { sync = { back: mode }; mode = 'sync'; view('sync'); $('syncTip').hidden = false; $('syncDots').textContent = ''; $('syncSays').textContent = ''; $('syncGo').textContent = 'Start'; $('syncGo').hidden = false; $('syncBack').textContent = 'Back'; $('syncGo').focus(); }
async function syncStart() {
  band ??= new Band(); await band.ac.resume(); const ac = band.ac; if (mode !== 'sync') return;
  clearTimeout(band.fadeT); band.partying = false; band.out.gain.cancelScheduledValues(0); band.out.gain.value = .62;
  sync.bus?.disconnect(); sync.bus = ac.createGain(); sync.bus.connect(band.out);
  const t0 = ac.currentTime + .9; sync.clicks = Array.from({ length: SYNC.clicks }, (_, i) => t0 + i * SYNC.gap); sync.taps = []; sync.on = true;
  sync.clicks.forEach((t, i) => { band.osc('sine', i < SYNC.skip ? 1320 : 1760, t, .07, .55, sync.bus); band.osc('square', 880, t, .03, .12, sync.bus); });
  $('syncGo').hidden = $('syncTip').hidden = true; $('syncSays').textContent = 'Tap on every click'; syncDots();
  clearTimeout(sync.end); sync.end = setTimeout(syncDone, (t0 - ac.currentTime + SYNC.clicks * SYNC.gap + .3) * 1000);
}
function syncDots() { const n = sync.taps.length; $('syncDots').textContent = '\u25cf'.repeat(n) + '\u25cb'.repeat(Math.max(0, SYNC.clicks - SYNC.skip - n)); }
function syncTap(stamp) {
  if (!sync?.on) return; const t = band.ac.currentTime - Math.max(0, (performance.now() - stamp) / 1000);
  const i = Math.floor((t - sync.clicks[0] + .2) / SYNC.gap); // a tap counts for the click up to .2 s after it or .55 s before it
  if (i < SYNC.skip || i >= SYNC.clicks || sync.taps.some(x => x.i === i)) return;
  sync.taps.push({ i, d: t - sync.clicks[i] }); syncDots();
}
function syncDone() {
  if (!sync?.on) return; sync.on = false; const d = sync.taps.map(x => x.d).sort((a, b) => a - b), n = d.length, mid = d[n >> 1];
  $('syncGo').hidden = false; $('syncGo').textContent = 'Try again';
  if (n < 6) { $('syncSays').textContent = 'Not enough taps. Try again and tap on every click.'; return; }
  if (d.filter(x => Math.abs(x - mid) < .07).length < n * .7) { $('syncSays').textContent = 'The taps were uneven. Try again, listening for a steady beat.'; return; }
  offset = Math.max(-.3, Math.min(.5, mid - (band.ac.outputLatency || band.ac.baseLatency || 0))); taps = []; store.set('offset', Math.round(offset * 1000)); showOffset(); showFix();
  $('syncSays').textContent = `Sound reaches you about ${Math.max(0, Math.round(mid * 1000))} ms late here. The rings now follow what you hear.`; $('syncBack').textContent = 'Done'; $('syncBack').focus();
}
function syncClose() {
  if (!sync) return; clearTimeout(sync.end); sync.on = false; sync.bus?.disconnect(); mode = sync.back; sync = null; view(mode);
  ({ title: $('go'), ready: $('readyGo'), over: $('again') })[mode]?.focus();
}
document.querySelectorAll('.syncBtn').forEach(b => { b.onclick = syncOpen; }); $('syncGo').onclick = syncStart; $('syncBack').onclick = syncClose;
$('syncScreen').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); syncTap(e.timeStamp); });
function pause() {
  if (mode !== 'play' && mode !== 'count') return; clearInterval(count); mode = 'pause'; fingers.clear(); band.ac.suspend(); $('count').textContent = '';
  for (const n of round.held) if (n) { round.held[n.lane] = null; n.done = true; } quiet(); // a hold cut short by the pause is forgiven
  view('pause'); showFix(); $('resume').focus();
}
// Three beats to get your hands back before the music moves.
function resume() {
  if (mode !== 'pause') return; mode = 'count'; view('play'); $('c').focus(); let left = 3; $('count').textContent = left;
  count = setInterval(async () => { if (--left) { $('count').textContent = left; return; } clearInterval(count); $('count').textContent = ''; await band.ac.resume(); if (mode === 'count') mode = 'play'; }, BEAT * 1000);
}
// Build the instruments while the title is up, so the first press starts at once. The browser keeps them silent until then.
(window.requestIdleCallback || setTimeout)(() => { try { band ??= new Band(); } catch { /* begin() tries again */ } });
addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('resize', () => scene.resize());

/* ---------- first visit ---------- */
// The street stays under a cover until every model is in and its dances are recorded, then it is drawn a few times out of sight,
// so the first thing seen is the finished soi, not stand-in shapes that jump and stutter while 57 models arrive.
let covered = true, warm = 0; const coverT0 = performance.now();
scene.onStep = (k, n) => { if (k < 0) { $('loadSays').textContent = 'The neighbours are learning their dances'; $('loadBar').style.transform = 'scaleX(.96)'; } else $('loadBar').style.transform = `scaleX(${.04 + .86 * k / n})`; };
function uncover() { if (!covered) return; covered = false; const c = $('loading'); c.classList.add('gone'); setTimeout(() => c.remove(), 700); if (mode === 'title') $('go').focus(); }

/* ---------- loop ---------- */
let last = performance.now(), slow = [], work = 0;
function tick(dt) {
  if (mode === 'play') {
    clock(dt); band.pump();
    if (auto) for (const n of round.notes) if (!n.state && now >= n.t - .004) { press(n.lane); if (!n.len) setTimeout(flashKey, 90, n.lane, false); }
    if (lesson) { lesson.feed(now); const ev = round.advance(now); tell(ev); study(ev); band.mood(1); $('bar').style.transform = `scaleX(${lesson.endAt < Infinity ? 1 : lesson.got / lesson.now.need})`; wokLabel(); if (lesson.done) ready(); }
    else {
    tell(round.advance(now)); hud();
    const i = round.order, o = ORDERS[i], at = now / BAR - LEAD_IN, bar = Math.floor(at) - i * 8;
    if (o && bar !== tipAt) { tipAt = bar; if (o.tips[bar]) $('tip').textContent = o.tips[bar]; }
    if (now >= DARK[0] && now < DARK[0] + .4 && !round.darkSaid) { round.darkSaid = true; banner('Power cut!', 'Cook by the glow of the rings'); }
    if (round.strikes > 3.2 && round.playing.some(Boolean)) { if (!warned) { warned = true; banner('Losing them...', 'Steady now', true); } } else if (round.strikes < 2) warned = false;
    band.mood(round.mood); $('bar').style.transform = `scaleX(${o ? Math.max(0, Math.min(1, at / 8 - i)) : i < 0 ? 0 : 1})`;
    wokLabel();
    if (now > SONG_END) finish();
    }
  } else if (mode === 'title' || mode === 'over' || mode === 'ready' || mode === 'sync') { now += dt; if (mode === 'over' && band?.partying) band.pump(); }
  const was = mode === 'sync' ? sync?.back : mode, title = was === 'title' || was === 'ready', stopped = mode === 'pause' || mode === 'count';
  if (covered && !scene.ready && performance.now() - coverT0 < 30000) return; // nothing to see yet: leave the time to the loading
  scene.update(now, stopped ? 0 : dt, { notes: round.notes, held: round.held, crowd: title ? 3 : round.crowd, rain: mode === 'play' && !!ORDERS[round.order]?.rain, dark: (mode === 'play' || stopped) && !lesson && now >= DARK[0] && now < DARK[1], mood: title ? .5 : round.mood, live: mode === 'play' || stopped, party: was === 'over', playing: title ? TITLE_BAND : round.playing, order: title ? -1 : round.order, cooked: round.order >= 0 && round.order < ORDERS.length ? round.points(round.order) : 0 });
  if (covered && ++warm > 2) uncover(); // three frames drawn under the cover: shaders and pictures are on the card before anyone sees them
}
function wokLabel() {
  const soon = round.held[1] || round.notes.some(n => n.len && !n.state && n.t - now < BEAT * 2 && n.t > now - .1); put('wokKey', soon ? 'Hold' : 'Toss'); $('wokKey').parentElement.classList.toggle('hold', !!soon);
}
const TITLE_BAND = [true, true, true, true, true];
const phone = params.has('report') ? { gaps: [], sent: false } : null; // phone test over home Wi-Fi: send the frame times back to serve.mjs once the song ends
function report() {
  const s = [...phone.gaps].sort((x, y) => x - y), at = k => +s[Math.min(s.length - 1, Math.floor(s.length * k))].toFixed(1); phone.sent = true;
  const r = { frames: s.length, median: at(.5), p95: at(.95), p99: at(.99), worst: +s[s.length - 1].toFixed(1), slow: slow.slice(0, 40), screen: [innerWidth, innerHeight, devicePixelRatio], loaded: phone.loaded, agent: navigator.userAgent, sound: [band.ac.outputLatency, band.ac.baseLatency].map(x => Math.round((x || 0) * 1000)), timing: Math.round(offset * 1000) };
  if (/^(192\.168|10\.|localhost)/.test(location.hostname)) fetch('report', { method: 'POST', body: JSON.stringify(r) }).catch(() => {});
  // on the real site nothing can be sent back, so the numbers go on screen for a screenshot (tap to close)
  const box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;margin:0;padding:8px 10px;max-width:calc(100% - 16px);white-space:pre-wrap;font:12px/1.35 monospace;color:#fff;background:rgba(0,0,0,.82);border-radius:8px';
  box.textContent = `Test report (tap to close)\nloaded in ${r.loaded} s\nframes ${r.frames}, median ${r.median} ms, p95 ${r.p95}, p99 ${r.p99}, worst ${r.worst}\nslow frames: ${r.slow.length} ${r.slow.slice(0, 8).map(x => x[0] + 's ' + x[1] + 'ms').join(', ')}\nsound delay from browser: output ${r.sound[0]} ms, base ${r.sound[1]} ms; timing ${r.timing} ms\nscreen ${r.screen.join(' x ')}\n${r.agent}`;
  box.onclick = () => box.remove(); document.body.append(box);
}
requestAnimationFrame(function frame(t) { const gap = t - last, dt = Math.min(.05, Math.max(0, gap / 1000)); if (phone) { if (!phone.loaded && scene.loaded) phone.loaded = (performance.now() / 1000).toFixed(1); if (mode === 'play' && gap < 250) phone.gaps.push(gap); if (mode === 'over' && !phone.sent && phone.gaps.length > 100) report(); } if (gap > 40 && mode === 'play') slow.push([+now.toFixed(1), Math.round(gap), Math.round(work)]); last = t; if (mode === 'play' && gap < 250) scene.pace(gap); const t0 = performance.now(); tick(dt); work = performance.now() - t0; requestAnimationFrame(frame); });
if (params.has('debug')) window.SOI = { syncTap, get sync() { return sync; }, seek(t) { for (const n of round.notes) if (n.t < t) { n.state = 2; n.done = true; } band.t0 = band.ac.currentTime - t; band.next = Math.ceil(t / (BEAT / 4)); now = t; for (let i = 0; i < ORDERS.length; i++) tell(round.advance(Math.min(t, (LEAD_IN + i * 8) * BAR + .1))); }, press, release, get lesson() { return lesson; }, taps: () => taps, offset: () => offset, state: () => ({ mode, level: round.level, now, slow, score: round.score, combo: round.combo, maxCombo: round.maxCombo, counts: round.counts, crowd: round.crowd, order: round.order, stars: round.stars, mood: round.mood, errs: round.errs, playing: round.playing, strikes: round.strikes }), scene, get band() { return band; } };
