// The van radio: 4 stations, 20 instrumental tracks. "Coastal Cruise" is a recording, the other 19 are played live by the synth below.
const STATIONS = [
  { f: '98.6', n: 'Sunset FM', t: [
    { n: 'Coastal Cruise', file: 'coastal-cruise.mp3' },
    { n: 'Salt on the Dash', b: 152, k: 57, s: 'min', A: [1, 1, 6, 7], B: [4, 1, 5, 5], kit: 'surf', l: ['gtr', 'organ'], q: 11 },
    { n: 'Woodie Wagon', b: 164, k: 52, s: 'mix', A: [1, 7, 4, 1], B: [4, 4, 1, 5], kit: 'surf', l: ['gtr', 'gtr'], q: 23 },
    { n: 'Pier to Pier', b: 138, k: 50, s: 'maj', A: [1, 6, 4, 5], B: [2, 5, 1, 6], kit: 'twist', l: ['gtr', 'organ'], q: 35 },
    { n: 'Nine Foot Six', b: 170, k: 55, s: 'min', A: [1, 7, 6, 5], B: [6, 7, 1, 1], kit: 'surf', l: ['organ', 'gtr'], q: 47 }] },
  { f: '91.4', n: 'Tropical FM', t: [
    { n: 'Mango Stand', b: 146, k: 48, s: 'maj', A: [1, 1, 4, 5], B: [6, 4, 1, 5], kit: 'reggae', l: ['pan', 'gtr'], q: 5 },
    { n: 'Hammock Science', b: 132, k: 53, s: 'mix', A: [1, 7, 1, 7], B: [4, 1, 7, 1], kit: 'reggae', l: ['flute', 'pan'], q: 17 },
    { n: 'Barefoot Bassline', b: 196, k: 50, s: 'dor', A: [1, 4, 1, 4], B: [7, 4, 7, 1], kit: 'funk', l: ['ep', 'flute'], q: 29 },
    { n: 'Goat on the Road', b: 156, k: 55, s: 'min', A: [1, 4, 7, 1], B: [6, 7, 5, 1], kit: 'reggae', l: ['organ', 'pan'], q: 41 },
    { n: 'Flip-Flop Funk', b: 204, k: 52, s: 'dor', A: [1, 1, 4, 4], B: [6, 7, 1, 1], kit: 'funk', l: ['gtr', 'ep'], q: 53 }] },
  { f: '107.2', n: 'Golden Hour', t: [
    { n: 'Low Sun, Long Shadow', b: 104, k: 53, s: 'maj', A: [1, 3, 6, 4], B: [2, 4, 1, 5], kit: 'amb', l: ['gtr', 'flute'], q: 7 },
    { n: 'Warm Sand', b: 92, k: 50, s: 'maj', A: [4, 1, 5, 6], B: [4, 3, 2, 1], kit: 'amb', l: ['ep', 'gtr'], q: 19 },
    { n: 'Last Swim', b: 98, k: 57, s: 'min', A: [1, 6, 3, 7], B: [4, 6, 1, 7], kit: 'amb', l: ['flute', 'ep'], q: 31 },
    { n: 'Postcard Never Sent', b: 88, k: 48, s: 'maj', A: [1, 5, 6, 3], B: [4, 1, 2, 5], kit: 'amb', l: ['gtr', 'gtr'], q: 43 },
    { n: 'Amber Coastline', b: 110, k: 52, s: 'dor', A: [1, 4, 7, 3], B: [6, 4, 1, 1], kit: 'amb', l: ['pan', 'flute'], q: 59 }] },
  { f: '88.5', n: 'Midnight Drive', t: [
    { n: 'Neon Motel', b: 176, k: 50, s: 'dor', A: [1, 4, 7, 3], B: [2, 5, 1, 1], kit: 'jazz', l: ['sax', 'ep'], q: 13 },
    { n: 'Tail Lights', b: 160, k: 53, s: 'maj', A: [2, 5, 1, 6], B: [4, 3, 2, 5], kit: 'jazz', l: ['ep', 'sax'], q: 25 },
    { n: 'Empty Boardwalk', b: 144, k: 55, s: 'min', A: [1, 6, 2, 5], B: [4, 7, 3, 5], kit: 'jazz', l: ['sax', 'flute'], q: 37 },
    { n: 'Moon Over Mile 88', b: 168, k: 48, s: 'dor', A: [1, 1, 4, 4], B: [6, 5, 4, 7], kit: 'jazz', l: ['flute', 'sax'], q: 49 },
    { n: 'Diner at 3 AM', b: 152, k: 52, s: 'min', A: [1, 4, 7, 6], B: [2, 5, 1, 5], kit: 'jazz', l: ['ep', 'ep'], q: 61 }] }
];
const Snd = (() => {
  let ac, master, comp, mus, fx, echo, room, nb, next = 0, step = 0, st = -1, tr = [0, 0, 0, 0], song = null, tape = null, tapeG, muted = false, eng = null, windG, waveG, open = 0, cb = () => {}, rec = null; const plucks = {};
  const hz = m => 440 * 2 ** ((m - 69) / 12), SC = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10] };
  const RH = ['x..x..x.x.x.x...', 'x.xxx.x...x.x...', 'x...x.xxx..x....', '..x.x.x.x..xx...', 'x..x..x...xxx...', 'xx.x.x..x.x.....', 'x.....x.x...x...', '..xxx...x.xxx...'], SLOW = ['x.....x.x.......', 'x...x...x.....x.', '..x...x.x.......', 'x.......x.x.x...'];
  function compose(t) { // motif, repeated and re-harmonised over a 16-bar A A B A form
    let s = t.q * 7919; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, S = SC[t.s], note = i => t.k + S[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7), bars = [...t.A, ...t.A, ...t.B, ...t.A], lib = t.kit === 'amb' ? SLOW : RH;
    const mk = () => { const h = lib[Math.floor(r() * lib.length)], o = []; let p = Math.floor(r() * 3) * 2; for (let i = 0; i < 16; i++) { if (h[i] === 'x') { o.push(p); p += [1, -1, -1, 2, -2, 1, 3, -3][Math.floor(r() * 8)]; p = Math.max(-3, Math.min(7, p)); } else o.push(null); } return o; }, mA = mk(), mB = mk(), lead = [];
    let last = 9; for (let b = 0; b < 16; b++) { const deg = bars[b] - 1, m = b >= 8 && b < 12 ? mB : mA, half = (b % 2) * 8; for (let i = 0; i < 8; i++) { let v = m[half + i]; if (b % 4 === 3 && i > 3) v = i === 4 ? 0 : null; if (v === null) { lead.push(null); continue; } let x = 7 + v + (b % 4 > 1 ? 1 : 0) + (b >= 8 && b < 12 ? 2 : 0); if (i % 4 === 0) { let best = x, bd = 99; for (let c = -7; c < 21; c++) if ([0, 2, 4].includes((((c - deg) % 7) + 7) % 7) && Math.abs(c - x) < bd) { bd = Math.abs(c - x); best = c; } x = best; } if (Math.abs(x - last) > 6) x -= 7 * Math.sign(x - last); last = x; lead.push(note(x)); } }
    return { t, bars, lead, note, ch: d => [0, 2, 4, 6].map(i => note(d - 1 + i)) };
  }
  function pluck(m) { if (plucks[m]) return plucks[m]; const sr = ac.sampleRate, n = Math.round(sr / hz(m)), b = ac.createBuffer(1, sr * 1.3, sr), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (i < n * .18 ? 1 : -.22) * .7 + (Math.random() - .5) * .5; for (let i = n; i < d.length; i++) d[i] = d[i - n] * .52 + d[i - n + 1] * .476; return plucks[m] = b; }
  function str(m, t, g, dst, len = 1.2) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = pluck(m); v.gain.setValueAtTime(g, t); v.gain.setTargetAtTime(0, t + len * .6, len * .15); s.connect(v).connect(dst); s.start(t); s.stop(t + 1.3); }
  function osc(type, f0, f1, t, dur, g, dst, att = 0) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); if (att) { v.gain.setValueAtTime(.0008, t); v.gain.linearRampToValueAtTime(g, t + att); } else v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(v).connect(dst); o.start(t); o.stop(t + dur + .02); return o; }
  function hiss(t, dur, g, f, dst, type = 'highpass') { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = nb; q.type = type; q.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(q).connect(v).connect(dst); s.start(t, Math.random()); s.stop(t + dur + .02); }
  const kick = (t, g = .7) => osc('sine', 125, 42, t, .19, g, mus);
  const VOICE = {
    gtr: (m, t, l) => { str(m + 12, t, .42, echo, l); str(m + 12, t, .28, mus, l); },
    organ: (m, t, l) => { [[1, .1], [2, .07], [3, .03]].forEach(([h, g]) => osc('sine', hz(m + 12) * h, hz(m + 12) * h, t, l * 1.1, g, room, .012)); },
    ep: (m, t, l) => { const f = hz(m + 12); osc('sine', f, f, t, l * 1.8 + .25, .2, room, .004); osc('sine', f * 4, f * 4, t, .16, .035, room); osc('triangle', f, f, t, l + .1, .05, room); },
    pan: (m, t, l) => { const f = hz(m + 12); osc('sine', f, f * .998, t, .55, .2, room); osc('sine', f * 2.01, f * 2, t, .35, .1, room); osc('sine', f * 3.02, f * 3, t, .12, .05, room); },
    flute: (m, t, l) => { const f = hz(m + 12), o = osc('triangle', f, f, t, l * 1.3 + .1, .15, room, .05), v = ac.createOscillator(), g = ac.createGain(); v.frequency.value = 5; g.gain.value = f * .007; v.connect(g).connect(o.frequency); v.start(t + .15); v.stop(t + l * 1.3 + .2); hiss(t, .09, .02, 3000, room); },
    sax: (m, t, l) => { const f = hz(m), q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(500, t); q.frequency.linearRampToValueAtTime(1700, t + .07); q.frequency.linearRampToValueAtTime(900, t + l + .2); q.Q.value = 2; q.connect(room); const o = osc('sawtooth', f * .985, f, t, l * 1.4 + .12, .13, q, .035), v = ac.createOscillator(), g = ac.createGain(); v.frequency.value = 5.2; g.gain.value = f * .009; v.connect(g).connect(o.frequency); v.start(t + .12); v.stop(t + l * 1.4 + .2); }
  };
  function tick() {
    if (!ac || ac.state !== 'running' || st < 0 || !song) return; const T0 = song.t, dt = 30 / T0.b; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      const i = step % 128, pass = Math.floor(step / 128), bar = i >> 3, b = i % 8, deg = song.bars[bar], C = song.ch(deg), root = C[0] - (C[0] > 55 ? 24 : 12), t = next, K = T0.kit, fill = bar % 8 === 7 && b > 4;
      if (pass >= 4) { api.track(1); return; }
      const n = song.lead[i]; if (n && !(pass === 2 && bar < 8)) { let l = 1; while (l < 5 && !song.lead[(i + l) % 128]) l++; VOICE[T0.l[pass % 2]](n, t, l * dt * .95); }
      if (K === 'surf' || K === 'twist') { str(root + 12 + [0, 0, 7, 0, 12, 0, 7, 5][b] - (b === 7 ? 5 : 0), t, .5, mus, .45); if (b % 2) C.slice(0, 3).forEach(c => str(c + 12, t, .11, mus, .2)); if (b === 0 || (K === 'surf' ? b === 5 : b === 4)) kick(t); if (b === 2 || b === 6 || (K === 'surf' && b === 3)) hiss(t, .13, b === 3 ? .11 : .27, 1600, mus); hiss(t, .04, .08, 7000, mus); if (fill) osc('sine', 270 - b * 22, 85, t, .16, .4, mus); }
      if (K === 'reggae') { if ([0, 3, 4, 6].includes(b)) str(root + 12 + [0, 0, 0, 7, 7, 0, 12][b], t, .72, mus, .6); if (b === 2 || b === 6) C.slice(0, 3).forEach(c => { str(c + 12, t, .17, echo, .16); osc('square', hz(c + 12), hz(c + 12), t, .07, .018, mus); }); if (b === 4) { kick(t); hiss(t, .09, .22, 2500, mus); } if (b % 2 === 0) hiss(t, .05, .08, 8000, mus); if (fill) osc('sine', 420, 300, t, .08, .2, room); }
      if (K === 'funk') { if ('x.xx.x.x'[b] === 'x') str(root + 12 + [0, 0, 0, 12, 0, 10, 0, 7][b], t, .62, mus, .28); if ('..x.x..x'[b] === 'x') C.forEach(c => str(c + 12, t, .1, mus, .1)); if (b === 0 || b === 3 || (b === 6 && bar % 2)) kick(t, .6); if (b === 4) hiss(t, .12, .24, 1800, mus); hiss(t, b % 4 === 2 ? .1 : .035, .06, 8000, mus); if (b === 5 || b === 1) osc('sine', b === 1 ? 330 : 240, 200, t, .09, .13, room); }
      if (K === 'amb') { if (b === 0) { str(root + 12, t, .6, mus, 1.1); C.slice(0, 3).forEach(c => { osc('triangle', hz(c + 12) * 1.003, hz(c + 12) * 1.003, t, dt * 9, .035, room, dt * 2); osc('triangle', hz(c), hz(c), t, dt * 9, .035, room, dt * 2); }); if (pass) kick(t, .42); } str(C[[0, 1, 2, 3, 2, 1, 2, 3][b]] + 12, t, .13, echo, 1); if (pass && b === 4) hiss(t, .18, .07, 3500, mus); hiss(t, .03, b % 2 ? .035 : .015, 9000, mus); }
      if (K === 'jazz') { if (b % 2 === 0) str(root + 12 + [0, 0, song.ch(deg)[1] - C[0], 0, 7, 0, bar % 2 ? 10 : 6, 0][b], t, .6, mus, .5); if ((bar % 2 ? [3, 6] : [0, 5]).includes(b)) C.slice(1).forEach(c => VOICE.ep(c - 12 + (c < 55 ? 12 : 0), t, dt * .8)); if (b === 0 || b === 2 || b === 3 || b === 4 || b === 6 || b === 7) hiss(t, .16, b % 4 === 2 ? .05 : .028, 7500, mus); if (b === 2 || b === 6) hiss(t, .1, .06, 2500, mus, 'bandpass'); if (b === 0) kick(t, .3); }
      const sw = { reggae: .14, jazz: .3, twist: .2 }[K] || 0; next += dt * (step % 2 ? 1 - sw : 1 + sw); step++;
    }
  }
  function load() { // put the current track of the current station on air
    if (!ac) { cb(); return; } song = null; step = 0; next = ac.currentTime + .25; mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(st < 0 ? 0 : st === 2 ? .75 : .5, ac.currentTime + .05); if (tape) tape.pause();
    if (st >= 0) { hiss(ac.currentTime, .32, .16, 1500, fx, 'bandpass'); osc('sine', 900, 2600, ac.currentTime, .2, .03, fx); const t = STATIONS[st].t[tr[st]]; if (t.file) { if (!tape) { tape = new Audio(t.file); tape.preload = 'auto'; tape.onended = () => { if (st >= 0 && STATIONS[st].t[tr[st]].file) api.track(1); }; tape.onerror = () => { t.dead = 1; if (st >= 0 && STATIONS[st].t[tr[st]].file) api.track(1); }; ac.createMediaElementSource(tape).connect(tapeG); } if (t.dead) return api.track(1); try { tape.currentTime = 0; } catch {} tape.play().catch(() => {}); } else song = compose(t); } cb();
  }
  const api = {
    start() {
      if (ac) { ac.resume(); return; } ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); comp = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = muted ? 0 : .8; master.connect(comp).connect(ac.destination);
      mus = ac.createGain(); mus.gain.value = .5; mus.connect(master); fx = ac.createGain(); fx.gain.value = .6; fx.connect(master); tapeG = ac.createGain(); tapeG.gain.value = .8; tapeG.connect(master);
      echo = ac.createGain(); const trem = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(); lfo.frequency.value = 7; lg.gain.value = .3; trem.gain.value = .7; lfo.connect(lg).connect(trem.gain); lfo.start(); dl.delayTime.value = .13; fb.gain.value = .42; echo.connect(trem).connect(mus); trem.connect(dl).connect(fb).connect(dl); fb.connect(mus);
      room = ac.createGain(); const d2 = ac.createDelay(1), f2 = ac.createGain(), lp = ac.createBiquadFilter(); lp.frequency.value = 1800; d2.delayTime.value = .27; f2.gain.value = .32; room.connect(mus); room.connect(d2).connect(lp).connect(f2).connect(d2); f2.connect(mus);
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      { const o = ac.createOscillator(), o2 = ac.createOscillator(), ef = ac.createBiquadFilter(), g = ac.createGain(), am = ac.createOscillator(), ag = ac.createGain(), v = ac.createGain(), s = ac.createBufferSource(), sf = ac.createBiquadFilter(), sg = ac.createGain(); o.type = 'sawtooth'; o2.type = 'square'; ef.frequency.value = 210; v.gain.value = .75; am.frequency.value = 12; ag.gain.value = .35; am.connect(ag).connect(v.gain); g.gain.value = 0; sg.gain.value = .35; s.buffer = nb; s.loop = true; sf.type = 'bandpass'; sf.frequency.value = 420; o.connect(ef); o2.connect(ef); s.connect(sf).connect(sg).connect(v); ef.connect(v).connect(g).connect(fx); [o, o2, am, s].forEach(x => x.start()); eng = { o, o2, am, g, ef }; }
      const loop = f => { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .6; g.gain.value = 0; s.connect(q).connect(g).connect(fx); s.start(); return g; }; windG = loop(620); waveG = loop(300); setInterval(tick, 50); load();
    },
    on(f) { cb = f; }, now() { if (st < 0) return null; const S = STATIONS[st]; return { f: S.f, n: S.n, t: S.t[tr[st]].n, i: st }; },
    station(i) { st = i; load(); }, tune(d) { st = st + d; if (st > 3) st = -1; if (st < -1) st = 3; load(); return st; }, track(d) { if (st < 0) return; tr[st] = (tr[st] + d + 5) % 5; load(); }, get st() { return st; },
    mute(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .05); }, sleep(b) { if (ac) b ? ac.suspend() : ac.resume(); if (tape && st >= 0 && STATIONS[st].t[tr[st]].file) b ? tape.pause() : tape.play().catch(() => {}); },
    window(o) { open = o; }, stream() { if (!ac) return null; rec ||= ac.createMediaStreamDestination(); comp.connect(rec); return rec.stream; },
    crank(ok = 1) { if (!ac) return; const t = ac.currentTime; for (let i = 0; i < (ok ? 6 : 9); i++) { osc('sawtooth', 95 + (i % 2) * 22, 62, t + i * .13, .11, .3, fx); hiss(t + i * .13, .09, .16, 500, fx, 'lowpass'); } if (!ok) { hiss(t + 1.2, .3, .3, 260, fx, 'lowpass'); return; } osc('sawtooth', 45, 95, t + .82, .5, .4, fx); hiss(t + .8, .4, .35, 380, fx, 'lowpass'); },
    engine(v, wind = 0, sea = 0, g = 1) { if (!ac) return; const t = ac.currentTime, gear = v < 6 ? v / 6 : v < 13 ? .35 + (v - 6) / 12 : .4 + (v - 13) / 28, f = 27 + gear * 34; eng.o.frequency.setTargetAtTime(f, t, .08); eng.o2.frequency.setTargetAtTime(f * .502, t, .08); eng.am.frequency.setTargetAtTime(f / 2.6, t, .1); eng.ef.frequency.setTargetAtTime(170 + gear * 260, t, .1); eng.g.gain.setTargetAtTime(v > -.5 && g ? .15 + gear * .07 : 0, t, .15); windG.gain.setTargetAtTime(wind * .3 + open * Math.max(0, v) * .011, t, .3); waveG.gain.setTargetAtTime(sea * (1 + open * .8), t, .4); },
    play(n, k = 0) {
      if (!ac) return; const t = ac.currentTime;
      if (n === 'shell') { const f = hz(81 + [0, 2, 4, 7, 9, 12, 14, 16][k % 8]); osc('sine', f, f, t, .22, .2, fx); osc('sine', f * 2, f * 2, t, .1, .08, fx); }
      if (n === 'yum') [72, 76, 79, 84].forEach((m, i) => osc('triangle', hz(m), hz(m), t + i * .06, .2, .22, fx));
      if (n === 'hit') { osc('triangle', 170, 45, t, .3, .7, fx); hiss(t, .2, .4, 700, fx, 'lowpass'); }
      if (n === 'horn') for (const m of [64, 68]) { osc('square', hz(m), hz(m), t, .16, .12, fx); osc('square', hz(m), hz(m), t + .2, .3, .12, fx); }
      if (n === 'good') [67, 71, 74, 79].forEach((m, i) => str(m, t + i * .07, .5, fx, 1));
      if (n === 'bad') [67, 66, 65, 60].forEach((m, i) => osc('triangle', hz(m - 7), hz(m - 7.4), t + i * .13, .22, .3, fx));
      if (n === 'boing') osc('sine', 180, 620, t, .3, .35, fx); if (n === 'ding') { osc('sine', 1760, 1760, t, .6, .18, fx); osc('sine', 2640, 2640, t, .3, .08, fx); } if (n === 'click') hiss(t, .03, .3, 2500, fx); if (n === 'shutter') { hiss(t, .03, .4, 3000, fx); hiss(t + .09, .04, .35, 2000, fx); }
      if (n === 'splash') { hiss(t, .9, .6, 900, fx, 'lowpass'); hiss(t, .5, .25, 2500, fx); } if (n === 'whoosh') hiss(t, .35, .3, 1200, fx, 'bandpass'); if (n === 'cough') for (let i = 0; i < 3; i++) hiss(t + i * .16, .1, .5, 260, fx, 'lowpass');
      if (n === 'gull') for (let i = 0; i < 3; i++) osc('triangle', 1500 + Math.random() * 200, 850, t + i * .27, .22, .05, room, .03);
      if (n === 'door') { for (let i = 0; i < 26; i++) { hiss(t + i * .15 + Math.random() * .04, .07, .13, 420, fx, 'bandpass'); if (i % 3 === 0) osc('square', 210 + Math.random() * 60, 170, t + i * .15, .09, .012, fx); } }
      if (n === 'slide') { hiss(t, .62, .3, 420, fx, 'bandpass'); hiss(t + .05, .5, .12, 1800, fx, 'bandpass'); osc('triangle', 95, 70, t + .56, .12, .35, fx); }
      if (n === 'thunk') { hiss(t, .4, .26, 480, fx, 'bandpass'); osc('triangle', 130, 48, t + .36, .22, .75, fx); hiss(t + .36, .09, .4, 900, fx, 'lowpass'); }
      if (n === 'cloth') hiss(t, 1.1, .35, 900, fx, 'bandpass'); if (n === 'bubble') for (let i = 0; i < 4; i++) osc('sine', 300 + Math.random() * 300, 900, t + i * .06, .08, .09, fx); if (n === 'pearl') { const f = hz(76 + [0, 3, 5, 7, 10, 12, 15, 17][k % 8]); osc('sine', f, f, t, .35, .16, fx); osc('sine', f * 3, f * 3, t, .1, .04, fx); } if (n === 'key') [2600, 3100, 2800].forEach((f, i) => osc('sine', f, f, t + i * .07, .25, .05, fx));
      if (n === 'bleat') { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 390; l.frequency.value = 11; lg.gain.value = 45; f.type = 'bandpass'; f.frequency.value = 1100; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(f).connect(g).connect(fx); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); }
    }, _compose: compose
  };
  return api;
})();
