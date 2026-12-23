// Timing, judging, score and the on-screen text.
import { Band, buildChart, useSong, song, ORDERS, STARTS, BAR, BEAT, SONG_END, DARK, SOLO } from './song.js';
import { NAME, PARTY, OPENING, TASTE, SALTY, TO_THE_FAIR, ENDINGS } from './story.js';
import { FAIR } from './models.js';
import { Round, bias } from './rules.js';
import { Lesson, LESSONS } from './learn.js';
import { Scene, LANE_COLORS } from './scene.js';

const $ = id => document.getElementById(id), params = new URLSearchParams(location.search);
const auto = params.has('auto'); // plays itself, for recording and tests
const kept = {}, store = { get(k) { try { return localStorage.getItem('soi.' + k) ?? kept[k] ?? null; } catch { return kept[k] ?? null; } }, set(k, v) { kept[k] = String(v); try { localStorage.setItem('soi.' + k, v); } catch { /* storage is blocked in some embeds and private windows: kept in memory for this visit */ } } };
const shown = {}, put = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } }; // touching the page costs time even when nothing changes
const PRAISE = ['Aroi!', 'Saep!', 'Perfect'];

const scene = new Scene($('c'));
let band = null, mode = 'title', now = -2, offset = +(store.get('offset') || 0) / 1000;
let round = new Round([]), sizzle = null, warned = false, count = 0;
let stage = (params.get('stage') ?? store.get('stage')) === '1' ? 1 : 0; // 0 the soi, 1 the temple fair. The song only changes when a night starts, because the score card still talks about the last one
let lesson = null, level = store.get('level') === 'easy' ? 'easy' : 'normal', taps = [], offered = false; // taps = how far off each hit was since the timing was last set
const touch = matchMedia('(pointer: coarse)').matches;
const view = name => { document.body.className = name + (lesson ? ' learn' : '') + (name === 'play' && reel ? ' tale' : ''); };

function reset(fresh) {
  round = fresh; quiet(); warned = offered = false; fingers.clear(); band.playing = round.playing;
  scene.clear(); reel = null; speak(); for (const id of ['ticket', 'banner', 'fixToast']) $(id).classList.remove('in'); clearTimeout(bt); $('count').textContent = ''; hud();
}
// The band is made once. When a phone takes the sound away in the middle of a song (a call, an alarm), the clock of the music stops too: pause, so there is a button to go on with.
function tuned() { if (!band) { band = new Band(); band.ac.addEventListener('statechange', () => { if (mode === 'play' && band.ac.state !== 'running') pause(); }); } return band; }
async function begin(fresh, practice) {
  uncover(); clearInterval(count); await tuned().ac.resume(); reset(fresh); band.start(practice); now = -.25; mode = 'play';
  scene.film('cook', 1.8); view('play'); $('c').focus();
}
// The first visit: the story, then the practice. After that the title goes straight to the night that is picked.
async function open() {
  if (auto || store.get('learned')) return start(); if (busy) return; busy = true; wake(); useSong(0); scene.setStage(0); // it begins in the soi, whichever night is picked
  if (!store.get('story0')) await film(OPENING, 'story0'); busy = false; return practice();
}
let busy = false; const wake = () => tuned().ac.resume(); // called right in the click: phones only let sound start there
async function start() {
  if (busy) return; busy = true; wake(); if (mode === 'play') { quiet(); mode = 'wait'; } lesson = null; store.set('learned', 1); clearInterval(count); // skipping the practice: its beat stops here, the fair may still have to load
  if (stage && !scene.fairReady) { cover('Setting up the temple fair'); await scene.loadFair((k, n) => { $('loadBar').style.transform = `scaleX(${.04 + .92 * k / n})`; }); }
  useSong(stage); scene.setStage(stage); if (covered) { await frames(3); uncover(); }
  const key = 'story' + stage; if (auto || !store.get(key)) await film(stage ? TO_THE_FAIR : OPENING, key);
  busy = false; return begin(new Round(buildChart(level === 'easy'), level), false);
}
const frames = n => new Promise(ok => { const f = () => n-- ? requestAnimationFrame(f) : ok(); f(); });
async function practice() { if (busy) return; wake(); useSong(0); scene.setStage(0); const r = new Round([], 'practice'); lesson = new Lesson(r); await begin(r, true); lessonTicket(); }

/* ---------- the short scenes (story.js) ---------- */
let reel = null, set = PARTY; // the scene being played and what the street looks like in it
function roll(cues, done) { reel = { cues, i: 0, t: 0, done, at: performance.now() }; }
function turn(t) {
  const r = reel; r.t = t; while (r.i < r.cues.length && r.cues[r.i][0] <= t) { act(r.cues[r.i++][1]); if (reel !== r) return; }
  if (r.i >= r.cues.length) { reel = null; r.done?.(); }
}
function act(c) {
  if (c.set) set = { ...set, ...c.set }; if (c.shot) scene.film(c.shot, c.secs); if (c.sound) band[c.sound](c.arg); if (c.fire) { scene.firework(c.fire); band.firework(); } if ('say' in c) speak(...(c.say || []));
}
function speak(who, words) {
  const el = $('tale'); el.classList.toggle('in', !!words); if (!words) return; $('taleWho').textContent = NAME[who] || ''; $('taleSay').textContent = words; if (who) band.talk(who, words);
}
function film(cues, key) { return new Promise(done => { set = PARTY; mode = 'story'; scene.clear(); roll(cues, () => { store.set(key, 1); speak(); done(); }); view('story'); $('skipTale').focus({ preventScroll: true }); }); }
function skipTale() { if (!reel || mode === 'play' || performance.now() - reel.at < 500) return; const r = reel; reel = null; speak(); r.done?.(); }
function lessonTicket() {
  const l = lesson.now; $('num').textContent = `Grandpa's lesson ${lesson.i + 1} of ${LESSONS.length}`; $('dish').textContent = l.name; $('tip').textContent = touch ? l.touch : l.keys; $('ticket').classList.add('in');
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
function setStage(k) { stage = k; store.set('stage', String(k)); document.querySelectorAll('.stage input').forEach(i => { i.checked = +i.value === k; }); $('go').textContent = $('readyGo').textContent = k ? 'Go to the fair' : 'Open the cart'; const b = +(store.get(bestKey(k, level)) || 0); $('bestLine').textContent = b ? `Best ${b.toLocaleString('en-US')}` : ''; $('about').textContent = ABOUT[k]; if (k) prefetch(); preview(); }
const ABOUT = ['Grandpa\u2019s old cart on an empty street. Cook on the beat. Every dish you serve wins a neighbour, and every neighbour brings a sound.', 'The next night, across town. A faster song, five new dishes, and a Ferris wheel that lights up as the band grows.'];
// The picked place stands behind the title as soon as it is there.
async function preview() { if (mode !== 'title' || busy || !scene.ready) return; if (stage) { await scene.loadFair(); if (mode !== 'title' || busy) return; } scene.setStage(stage); }
const bestKey = (k, l) => [['best2', 'bestEasy'], ['fair', 'fairEasy']][k][l === 'easy' ? 1 : 0];
let fetched = false; function prefetch() { if (fetched || scene.fairReady) return; fetched = true; for (const n of FAIR) fetch(`models/${n}.glb`, { priority: 'low' }).catch(() => {}); } // the fair's models come while the player is still choosing or reading the score
function setLevel(l) { level = l; store.set('level', l); document.querySelectorAll('.level input').forEach(i => { i.checked = i.value === l; }); setStage(stage); }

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
  if (mode !== 'play' || (reel && now > SOLO[0] && now < SOLO[1] - 1)) return; // tapping along while the two talk costs nothing
  const r = round.press(lane, moment(stamp));
  if (r.type !== 'hit') { scene.hit(lane, null, 0); band.dud(lane); if (r.type === 'stray') { taps.length = Math.max(0, taps.length - 2); tell(r.more); } hud(); return; } // wild tapping says nothing about timing
  const { n, q, d } = r; if (!auto) { taps.push(d); if (taps.length > 40) taps.shift(); if (taps.length % 5 === 0) showFix(); } band.play(lane, n.f, q); scene.hit(lane, n, q);
  if (n.len) { quiet(); sizzle = band.sustain(n.f, n.t + n.len - now); }
  if (!n.pair || lane === 0) say(n.pair ? 1 : lane, n.pair ? 'Together!' : n.len ? 'Hold' : q === 2 ? PRAISE[round.combo % 3] : d < 0 ? 'Early' : 'Late', q === 2 ? LANE_COLORS[lane] : '#fff6e0');
  if (round.combo % 25 === 0) { band.cheer(.4); if (!$('banner').classList.contains('in')) banner(round.combo + ' in a row!', ''); }
  if (n.final) band.cheer(1); if (song.fair && n.pair && lane === 0 && round.order >= ORDERS.length - 1) { scene.firework(.8); band.firework(); }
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
    if (e.type === 'served') {
      const o = ORDERS[e.i], rest = song.rest?.after === e.i, stars = '\u2605'.repeat(e.stars) + '\u2606'.repeat(3 - e.stars); scene.serve(e, !rest); band.cheer(e.stars / 4);
      if (rest) { roll(e.stars ? TASTE : SALTY, () => { speak(); if (mode === 'play') view('play'); }); view('play'); $('banner').classList.remove('in'); } // the talk in the dark takes over from the score
      else if (e.joins) { banner(o.joins, stars + (o.says ? ' \u201c' + o.says + '\u201d' : ''), false, 2800); if (o.says) band.talk(['iceman', 'auntie', 'rider', 'grandpa', 'dog'][e.n], o.says, band.ac.currentTime + .7, 1, .6); }
      else banner('They sent it back', stars, true);
    }
    if (e.type === 'gather' && e.back.length) { banner('They all come running back', ''); band.cheer(.6); }
    if (e.type === 'order') ticket(e.i);
  }
}
const NAMES = ['The ice-cream man', 'The noodle auntie', 'The motorbike', 'Grandpa', 'The soi dog'], winHint = () => round.k.winBack + ' in a row wins them back';
let tipAt = -1;
function ticket(i) {
  tipAt = -1; const o = ORDERS[i]; scene.setDish(o ? i : -1); if (round.order === ORDERS.length - 1 && song.fair) scene.firework(1.2);
  $('dish').textContent = o ? o.dish : 'Encore'; $('num').textContent = o ? `Order ${i + 1} of ${ORDERS.length}, for ${o.who}` : 'One more time'; $('ticket').classList.add('in'); if (!o) $('tip').textContent = 'Everybody play';
}
function finish() {
  mode = 'over'; quiet(); const r = round, total = r.notes.length, acc = r.accuracy(), s = Math.round(r.score), bk = bestKey(song.fair ? 1 : 0, r.level), best = +(store.get(bk) || 0), band5 = r.playing.filter(Boolean).length;
  if (s > best && !auto) store.set(bk, s);
  $('endTitle').textContent = (song.fair ? ['A quiet night', 'A duet at the fair', 'The fair is waking up', 'A proper temple fair', 'The fair has a band', 'The whole fair is playing'] : ['A quiet night', 'A duet in the soi', 'Word is getting around', 'A proper street party', 'The soi has a band', 'The whole soi is playing'])[band5];
  $('endScore').textContent = s.toLocaleString('en-US'); $('endBest').textContent = s > best ? 'New best' : best ? 'Best ' + best.toLocaleString('en-US') : '';
  $('endAcc').textContent = Math.round(acc * 100) + '%'; $('endCombo').textContent = r.maxCombo; $('endCrowd').textContent = band5 + ' of 5';
  $('endList').replaceChildren(...ORDERS.map((o, i) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'), st = r.stars[i] || 0; a.textContent = o.dish; b.textContent = '\u2605'.repeat(st) + '\u2606'.repeat(3 - st); b.setAttribute('aria-label', st + ' of 3 stars'); li.append(a, b); return li; }));
  $('again').textContent = song.fair ? 'Cook again' : 'Next night: the temple fair'; $('other').textContent = song.fair ? 'Back to the soi' : 'Cook this night again'; if (!song.fair) prefetch();
  // Everyone gets the party, however the cooking went: all five play, the street dances, Grandpa has the last word. The card after it keeps the real result.
  band.playing = PARTY.playing; band.party(); band.cheer(1); banner(song.fair ? 'The whole fair is dancing!' : 'The whole soi is dancing!', '', false, 2400); roll(ENDINGS[song.fair ? 1 : 0], endCard); view('party');
}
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
function endCard() { if (mode !== 'over' || document.body.classList.contains('over')) return; speak(); band.fade(); view('over'); showFix(); $('again').focus(); }
function nextNight() { setStage(1); return start(); }
function otherNight() { setStage(0); return start(); }

/* ---------- text on screen ---------- */
let scored = -1; function hud() { const s = Math.round(round.score); if (s !== scored) { scored = s; put('score', s.toLocaleString('en-US')); } put('combo', round.combo >= 5 ? round.combo + ' combo' : ''); }
function say(lane, s, col) { const [px, y] = scene.point(lane), edge = innerWidth < 620 ? 78 : 100, x = Math.max(edge, Math.min(innerWidth - edge, px)), e = document.createElement('div'); e.className = 'say'; e.textContent = s; e.style.cssText = `left:${x}px;top:${y}px;color:${col}`; $('says').append(e); setTimeout(() => e.remove(), 700); }
var bt; function banner(a, b, bad, ms = 1700) { $('banner').classList.toggle('bad', !!bad); $('bannerA').textContent = a; $('bannerB').textContent = b; $('banner').classList.add('in'); clearTimeout(bt); bt = setTimeout(() => $('banner').classList.remove('in'), ms); }
function flashKey(l, on) { document.querySelectorAll('.key')[l].classList.toggle('on', on); }

/* ---------- input ---------- */
const KEYS = { ArrowLeft: 0, KeyA: 0, KeyD: 0, ArrowDown: 1, ArrowUp: 1, KeyF: 1, KeyS: 1, Space: 1, ArrowRight: 2, KeyJ: 2, KeyK: 2, KeyL: 2 };
addEventListener('keydown', e => {
  if (mode === 'sync') { if (e.code === 'Escape') syncClose(); else if (sync?.on && !e.repeat && e.code !== 'Tab') { e.preventDefault(); syncTap(e.timeStamp); } return; }
  if (mode === 'story' || document.body.classList.contains('party')) { if (e.code === 'Escape' || (e.code === 'Enter' && !e.repeat)) { e.preventDefault(); skipTale(); } return; } // not on the cooking keys: many are still tapping when the song ends
  if (e.code === 'Escape') { if (mode === 'play' || mode === 'count') pause(); else if (mode === 'pause') resume(); return; }
  if (e.target.matches?.('input') || (mode !== 'play' && (e.code === 'Enter' || e.code === 'Space'))) return; // let buttons work
  if (e.code === 'KeyT' && $('fixToast').classList.contains('in')) { fix(); return; }
  if (e.code in KEYS) { e.preventDefault(); if (!e.repeat) press(KEYS[e.code], e.timeStamp); }
});
addEventListener('keyup', e => { if (e.code in KEYS) release(KEYS[e.code], e.timeStamp); });
const fingers = new Map(); // which finger is on which station
$('c').addEventListener('pointerdown', e => { e.preventDefault(); if (mode !== 'play') return; const l = Math.min(2, Math.floor(e.clientX / innerWidth * 3)); fingers.set(e.pointerId, l); press(l, e.timeStamp); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (fingers.has(e.pointerId)) { release(fingers.get(e.pointerId), e.timeStamp); fingers.delete(e.pointerId); } });
$('c').addEventListener('contextmenu', e => e.preventDefault());
$('photo').onclick = () => { photo().catch(() => {}); }; $('go').onclick = open; $('readyGo').onclick = $('skip').onclick = start; $('again').onclick = nextNight; $('other').onclick = otherNight; $('skipTale').onclick = skipTale; $('practice').onclick = $('practice2').onclick = practice; $('resume').onclick = resume; $('restart').onclick = () => lesson ? practice() : start();
document.querySelectorAll('.stage input').forEach(i => { i.onchange = () => setStage(+i.value); }); document.querySelectorAll('.level input').forEach(i => { i.onchange = () => setLevel(i.value); }); setLevel(level); document.querySelectorAll('.fix').forEach(b => { b.onclick = fix; }); $('pauseBtn').onclick = pause;
function showOffset() { $('offVal').textContent = (offset > 0 ? '+' : '') + Math.round(offset * 1000) + ' ms'; $('off').value = Math.round(offset * 1000); }
$('off').oninput = e => { offset = e.target.value / 1000; taps = []; showFix(); store.set('offset', e.target.value); showOffset(); }; showOffset();

/* ---------- sound check ---------- */
// Phones (and wireless headphones) play sound later than the browser says. The player taps on clicks they can only hear,
// and the median delay moves the rings and the judging onto the music they actually hear. Taps on the rings can't find this.
const SYNC = { gap: .75, clicks: 12, skip: 2 }; let sync = null; // 80 a minute, so a tap belongs to one click even with a slow headset
function syncOpen() { sync = { back: mode }; mode = 'sync'; view('sync'); $('syncTip').hidden = false; $('syncDots').textContent = ''; $('syncSays').textContent = ''; $('syncGo').textContent = 'Start'; $('syncGo').hidden = false; $('syncBack').textContent = 'Back'; $('syncGo').focus(); }
async function syncStart() {
  await tuned().ac.resume(); const ac = band.ac; if (mode !== 'sync') return;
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
let stopped = 0; // the music's clock when the song was paused
function pause() {
  if (mode !== 'play' && mode !== 'count') return; if (mode === 'play') stopped = band.ac.currentTime; clearInterval(count); mode = 'pause'; fingers.clear(); band.ac.suspend().catch(() => {}); $('count').textContent = '';
  for (const n of round.held) if (n) { round.held[n.lane] = null; n.done = true; } quiet(); // a hold cut short by the pause is forgiven
  view('pause'); showFix(); $('resume').focus();
}
// Three beats to get your hands back before the music moves.
function resume() {
  if (mode !== 'pause') return; mode = 'count'; view('play'); $('c').focus(); let left = 3; $('count').textContent = left;
  count = setInterval(async () => { if (--left) { $('count').textContent = left; return; } clearInterval(count); $('count').textContent = ''; await band.ac.resume(); if (mode !== 'count') return; const ran = band.ac.currentTime - stopped; if (ran > .3) band.t0 += ran; /* a phone may start the clock again by itself when you come back to the page: the song still goes on from where it stopped */ mode = 'play'; }, BEAT * 1000);
}
// Build the instruments while the title is up, so the first press starts at once. The browser keeps them silent until then.
(window.requestIdleCallback || setTimeout)(() => { try { tuned(); } catch { /* begin() tries again */ } });
addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('resize', () => scene.resize());

/* ---------- first visit ---------- */
// The street stays under a cover until every model is in and its dances are recorded, then it is drawn a few times out of sight,
// so the first thing seen is the finished soi, not stand-in shapes that jump and stutter while 50 models arrive.
let covered = true, warm = 0; const coverT0 = performance.now();
scene.onStep = (k, n) => { if (k < 0) { $('loadSays').textContent = 'The neighbours are learning their dances'; $('loadBar').style.transform = 'scaleX(.96)'; } else $('loadBar').style.transform = `scaleX(${.04 + .86 * k / n})`; };
function uncover() { if (!covered) return; covered = false; $('loading').classList.add('gone'); if (mode === 'title') { $('go').focus(); preview(); } $('reload').hidden = !(scene.loaded?.missing > 6); }
// Every kind of lettering and the LIVE frame, drawn once over the cover far too faint to see. The browser builds its drawing programs the first time it meets
// thick outlined letters or a soft shadow, and without this the picture froze for up to 90 ms when the first neighbour joined.
async function dryRun() {
  const d = document.createElement('div'); d.id = 'dry'; d.setAttribute('aria-hidden', 'true');
  const add = (id, cls, ...text) => { const e = $(id).cloneNode(true); e.className = cls; e.querySelectorAll('strong,b,p,span,small').forEach((x, i) => { if (text[i]) x.textContent = text[i]; }); if (!e.children.length) e.textContent = text[0]; d.append(e); };
  add('hud', '', 'Order 1 of 5, for the ice-cream man', 'Som Tam', 'Ring the bell to serve'); add('banner', 'in', 'The ice-cream man rings in', '\u2605\u2605\u2605 \u201cSmells like the old days.\u201d'); add('banner', 'in bad', 'Losing them...', '\u2605\u2606 Steady now'); add('tale', 'in', 'Grandpa', 'Who taught you my tom yum?'); add('count', '', '3'); add('pip', 'in', 'LIVE'); add('keys', '');
  d.querySelector('#ticket').className = 'in'; Object.assign(d.querySelector('#pip').style, { left: '40%', top: '30%', width: '260px', height: '170px' }); ['Perfect', 'Saep!', 'Early', 'Dropped it'].forEach((t, i) => { const e = document.createElement('div'); e.className = 'say'; e.textContent = t; e.style.cssText = `left:${20 + i * 20}%;top:80%;color:${['#ffc93c', '#ff9a7a', '#fff', '#ff9aa8'][i]}`; d.append(e); });
  for (const y of ['0', '80%']) { const e = document.createElement('div'); e.style.cssText = `position:fixed;left:0;right:0;top:${y};height:11vh;background:#0b0a1c`; d.append(e); } // the film bars
  document.body.append(d); try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); await frames(8); } finally { d.remove(); }
}
function cover(says) { covered = true; $('loadSays').textContent = says; $('loadBar').style.transform = 'scaleX(.04)'; $('loading').classList.remove('gone'); }
$('reload').onclick = () => location.reload(); // shown when many models never arrived, even after three more tries each

/* ---------- loop ---------- */
let last = performance.now(), slow = [], work = 0;
function tick(dt) {
  if (mode === 'play') {
    clock(dt); band.pump();
    if (auto) for (const n of round.notes) if (!n.state && now >= n.t - .004) { press(n.lane); if (!n.len) setTimeout(flashKey, 90, n.lane, false); }
    if (lesson) { lesson.feed(now); const ev = round.advance(now); tell(ev); study(ev); band.mood(1); $('bar').style.transform = `scaleX(${lesson.endAt < Infinity ? 1 : lesson.got / lesson.now.need})`; wokLabel(); if (lesson.done) ready(); }
    else {
    tell(round.advance(now)); hud();
    if (reel && now >= SOLO[0]) turn(now - SOLO[0]);
    const i = round.order, o = ORDERS[i], at = i < 0 ? 0 : now / BAR - STARTS[i], bar = Math.floor(at);
    if (o && bar !== tipAt) { tipAt = bar; if (o.tips[bar]) $('tip').textContent = o.tips[bar]; }
    if (now >= DARK[0] && now < DARK[0] + .4 && !round.darkSaid) { round.darkSaid = true; banner('Power cut!', 'Cook by the glow of the rings'); }
    if (round.strikes > 3.2 && round.playing.some(Boolean)) { if (!warned) { warned = true; banner('Losing them...', 'Steady now', true); } } else if (round.strikes < 2) warned = false;
    band.mood(round.mood); $('bar').style.transform = `scaleX(${o ? Math.max(0, Math.min(1, at / 8)) : i < 0 ? 0 : 1})`;
    wokLabel();
    if (now > SONG_END) finish();
    }
  } else if (mode === 'title' || mode === 'over' || mode === 'ready' || mode === 'sync' || mode === 'story') {
    if (band?.partying && (mode === 'over' || mode === 'story')) { clock(dt); band.pump(); } else now += dt; if (reel) turn(reel.t + dt);
    if (mode === 'over' && round.playing.every(Boolean) && document.body.classList.contains('party') && Math.floor(now / BEAT / 2) !== boom) { boom = Math.floor(now / BEAT / 2); scene.firework(); if (boom % 2) band.firework(); }
  }
  const was = mode === 'sync' ? sync?.back : mode, stopped = mode === 'pause' || mode === 'count';
  if (covered && !scene.ready && performance.now() - coverT0 < 30000) return; // nothing to see yet: leave the time to the loading
  const show = was === 'title' ? PARTY : was === 'story' ? set : null, over = was === 'over', live = mode === 'play' || stopped, solo = live && !lesson && now >= SOLO[0] && now < SOLO[1] ? now - SOLO[0] : -1, hot = live && song.fair && round.order > 0 && round.mood > .62;
  scene.update(now, stopped ? 0 : dt, { notes: round.notes, held: round.held, rain: live && !lesson && !!ORDERS[round.order]?.rain, dark: live && !lesson && now >= DARK[0] && now < DARK[1], solo, live, party: over, dance: over || hot, crowd: over ? Math.max(14, round.crowd) : round.crowd, mood: round.mood, playing: over ? PARTY.playing : round.playing, order: round.order, cooked: round.order >= 0 && round.order < ORDERS.length ? round.points(round.order) : 0, ...(show && { ...show, order: -1 }) });
  if (covered && warm < 3 && ++warm > 2) dryRun().then(uncover); // three frames drawn under the cover: shaders and pictures are on the card before anyone sees them
}
function wokLabel() {
  const soon = round.held[1] || round.notes.some(n => n.len && !n.state && n.t - now < BEAT * 2 && n.t > now - .1); put('wokKey', soon ? 'Hold' : 'Toss'); $('wokKey').parentElement.classList.toggle('hold', !!soon);
}
let boom = -1;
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
requestAnimationFrame(function frame(t) { const gap = t - last, dt = Math.min(.05, Math.max(0, gap / 1000)); if (phone) { if (!phone.loaded && scene.loaded) phone.loaded = (performance.now() / 1000).toFixed(1); if (mode === 'play' && gap < 250) phone.gaps.push(gap); if (mode === 'over' && !phone.sent && phone.gaps.length > 100) report(); } if (gap > 40 && mode === 'play') slow.push([+now.toFixed(1), Math.round(gap), Math.round(work)]); last = t; if ((mode === 'play' || mode === 'title' || mode === 'story') && !covered && gap < 250) scene.pace(gap, mode === 'play'); const t0 = performance.now(); tick(dt); work = performance.now() - t0; requestAnimationFrame(frame); });
if (params.has('debug')) window.SOI = { syncTap, get sync() { return sync; }, seek(t) { for (const n of round.notes) if (n.t < t) { n.state = 2; n.done = true; } band.t0 = band.ac.currentTime - t; band.next = Math.ceil(t / (BEAT / 4)); now = t; for (const b of STARTS) tell(round.advance(Math.min(t, b * BAR + .1))); tell(round.advance(t)); }, act, film, get reel() { return reel; }, set mode(m) { mode = m; }, press, release, get lesson() { return lesson; }, taps: () => taps, offset: () => offset, state: () => ({ mode, level: round.level, now, slow, score: round.score, combo: round.combo, maxCombo: round.maxCombo, counts: round.counts, crowd: round.crowd, order: round.order, stars: round.stars, mood: round.mood, errs: round.errs, playing: round.playing, strikes: round.strikes }), scene, get band() { return band; } };
