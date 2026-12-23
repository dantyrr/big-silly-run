/* SOUND. A small band and all the silly noises, made by the browser. No sound files needed. */
{
  let ac, master, musicBus, noise, song = null, step = 0, nextAt = 0, timer = 0, muted = false, combo = 0; const last = {}, files = {};
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function start() {
    if (ac) { if (ac.state !== "running") ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); ac.resume?.().catch(() => {});
    const squash = ac.createDynamicsCompressor(); squash.connect(ac.destination);
    master = ac.createGain(); master.gain.value = muted ? 0 : .8; master.connect(squash);
    musicBus = ac.createGain(); musicBus.gain.value = .3; musicBus.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const [k, src] of Object.entries(GAME.theme.sounds)) fetch(src).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { files[k] = b; }).catch(() => {});
  }
  function tone(at, f, len, { type = "square", vol = .2, to = f, out = master, soft = 0, wob = 0 } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len);
    if (wob) { const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = wob; vg.gain.value = f * .06; v.connect(vg).connect(o.frequency); v.start(at); v.stop(at + len); }
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); let end = o; if (soft) { const b = ac.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = soft; end = o.connect(b); } end.connect(g).connect(out); o.start(at); o.stop(at + len + .02);
  }
  function hiss(at, len, { type = "lowpass", f = 800, to = f, vol = .4, q = 1, out = master } = {}) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, at); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + len);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); s.connect(b).connect(g).connect(out); s.start(at, Math.random() * .5); s.stop(at + len + .02);
  }
  const tune = (t, notes, gap, o) => notes.forEach((n, i) => tone(t + i * gap, hz(n), gap * 1.8, o));
  const FX = {
    gem: [28, t => { combo = performance.now() - (last.gemRun || 0) < 700 ? Math.min(12, combo + 1) : 0; last.gemRun = performance.now(); const n = 83 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 24, 24][combo]; tone(t, hz(n), .12, { type: "triangle", vol: .13 }); tone(t + .04, hz(n + 7), .14, { type: "sine", vol: .1 }); }],
    grow: [40, t => { tone(t, 190, .32, { type: "sawtooth", to: 760, vol: .1, soft: 1800, wob: 9 }); tone(t, 380, .32, { type: "sine", to: 1520, vol: .14 }); }],
    shrink: [40, t => { tone(t, 620, .4, { type: "sawtooth", to: 110, vol: .1, soft: 1500, wob: 11 }); }],
    swap: [0, t => { tone(t, 300, .22, { type: "triangle", to: 900, vol: .2, wob: 12 }); tone(t + .2, 900, .24, { type: "triangle", to: 260, vol: .2, wob: 12 }); }],
    munch: [50, t => { for (const d of [0, .07]) hiss(t + d, .05, { type: "bandpass", f: 1400 - d * 5000, vol: .3 }); tone(t + .1, 520, .1, { type: "sine", to: 880, vol: .14 }); }],
    stage: [0, t => { tune(t, [67, 72, 76, 79, 84], .07, { type: "square", vol: .1, soft: 2600 }); tune(t, [55, 60, 64, 67, 72], .07, { type: "triangle", vol: .16 }); }],
    bonk: [60, t => { tone(t, 420, .16, { type: "sine", to: 120, vol: .4 }); hiss(t, .06, { type: "bandpass", f: 900, vol: .35 }); tone(t + .06, 240, .14, { type: "triangle", to: 90, vol: .2 }); }],
    boing: [70, t => { tone(t, 150, .4, { type: "triangle", to: 520, vol: .28, wob: 16 }); }],
    smash: [60, t => { hiss(t, .6, { f: 1500, to: 60, vol: .6 }); tone(t, 130, .4, { type: "sine", to: 30, vol: .5 }); for (let i = 0; i < 6; i++) hiss(t + .1 + i * .07 + Math.random() * .03, .1, { f: 900 - i * 90, to: 100, vol: .24 }); }],
    crash: [60, t => { tone(t, 200, .3, { type: "triangle", to: 50, vol: .45 }); hiss(t, .25, { f: 700, to: 80, vol: .45 }); tune(t + .2, [58, 57, 56], .1, { type: "square", vol: .07, soft: 1200 }); }],
    splash: [90, t => { hiss(t, .6, { type: "bandpass", f: 1900, to: 400, q: .7, vol: .45 }); }],
    glub: [90, t => { const f = 220 + Math.random() * 160; tone(t, f, .13, { type: "sine", to: f * 2.6, vol: .24 }); }],
    whee: [0, t => { tone(t, 420, .7, { type: "sine", to: 1250, vol: .16, wob: 7 }); hiss(t, .7, { type: "bandpass", f: 700, to: 2200, q: .8, vol: .16 }); }],
    land: [0, t => { tone(t, 140, .16, { type: "sine", to: 46, vol: .4 }); hiss(t, .12, { f: 600, to: 120, vol: .3 }); }],
    tap: [30, (t, a = 0) => { tone(t, 180 + a * 420, .09, { type: "square", to: 240 + a * 560, vol: .09, soft: 2400 }); tone(t, 120, .06, { type: "sine", vol: .25 }); }],
    wind: [0, t => hiss(t, .42, { type: "bandpass", f: 300, to: 2400, q: 1.2, vol: .4 })],
    pow: [0, t => { hiss(t, .9, { f: 1800, to: 50, vol: .8 }); tone(t, 170, .6, { type: "sine", to: 26, vol: .7 }); tone(t + .12, 1500, 1.5, { type: "sine", to: 300, vol: .1, wob: 8 }); }],
    boss: [0, t => tune(t, [48, 47, 46, 41], .13, { type: "sawtooth", vol: .13, soft: 1400 })],
    won: [0, t => { tune(t, [72, 72, 72, 76, 79, 79, 76, 79, 84], .11, { type: "square", vol: .1, soft: 3000 }); tune(t, [60, 60, 60, 64, 67, 67, 64, 67, 72], .11, { type: "triangle", vol: .2 }); }],
    lose: [0, t => { tune(t, [67, 66, 65], .18, { type: "triangle", vol: .22 }); tone(t + .54, hz(64), .8, { type: "triangle", to: hz(59), vol: .22, wob: 6 }); }],
    count: [0, t => tone(t, 523, .16, { type: "triangle", vol: .26 })],
    go: [0, t => tone(t, 1046, .4, { type: "triangle", vol: .26 })],
    click: [30, t => tone(t, 480, .08, { type: "sine", to: 900, vol: .16 })],
    buy: [0, t => tune(t, [67, 72, 76, 84], .07, { type: "triangle", vol: .22 })],
    no: [0, t => tune(t, [55, 52], .1, { type: "triangle", vol: .2 })],
    stretch: [70, (t, a = 0) => tone(t, 150 + a * 500, .07, { type: "triangle", vol: .07 })]
  };
  function tick() {
    if (!song || !ac || ac.state !== "running") return; const s = GAME.music[song], beat = 30 / s.bpm, out = musicBus, at = (list, bar, i) => list[bar % list.length]?.[i];
    if (nextAt < ac.currentTime) nextAt = ac.currentTime + .05;
    while (nextAt < ac.currentTime + .18) {
      const i = step % 16, bar = Math.floor(step / 16), t = nextAt, b = at(s.bass, bar, i), c = at(s.chords, bar, i), l = bar % 8 < 2 && bar < 2 ? null : at(s.lead, bar, i);
      if (b) tone(t, hz(b), beat * 1.3, { type: "triangle", vol: .7, out }); if (c) for (const n of c) tone(t, hz(n), beat * 1.1, { type: "square", vol: .1, out, soft: 1700 });
      if (l) { tone(t, hz(l), beat * 1.7, { type: s.voice, vol: s.voice === "triangle" ? .36 : .15, out, soft: 2600 }); tone(t, hz(l) * 1.004, beat * 1.6, { type: "triangle", vol: .16, out }); }
      if (s.kick[i] === "x") tone(t, 150, .15, { type: "sine", to: 42, vol: .8, out });
      if (s.snare[i] === "x") { hiss(t, .12, { type: "bandpass", f: 2100, q: .6, vol: .45, out }); tone(t, 220, .07, { type: "triangle", vol: .2, out }); }
      if (s.hat[i] === "x") hiss(t, .03, { type: "highpass", f: 8000, vol: .14, out });
      nextAt += beat; step++;
    }
  }
  GAME.audio = {
    start,
    play(name, arg) {
      if (!ac || muted || ac.state !== "running") return; const [gap, make] = FX[name], now = performance.now(); if (now - (last[name] || -1e9) < gap) return; last[name] = now;
      if (files[name]) { const s = ac.createBufferSource(); s.buffer = files[name]; s.connect(master); s.start(); } else make(ac.currentTime, arg);
    },
    music(name) { if (song === name) return; song = name; step = 0; nextAt = 0; clearInterval(timer); if (name) timer = setInterval(tick, 40); },
    mute(on) { muted = on; if (master) master.gain.value = on ? 0 : .8; },
    pause(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); },
    names: Object.keys(FX), state: () => ac?.state
  };
}
