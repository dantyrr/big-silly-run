/* THE HOME SCREEN: the runner you picked stands on a tub, growing and shrinking. Drag to stretch. Also makes the little pictures on the buttons. */
{
  const { clamp } = GAME.util, { sin, cos, PI, max, min } = Math, mix = GAME.mix, WHITE = "#fffdf4";
  const tub = p => { p.shape([[-2.5, -1.05, 1], [2.5, -1.05, 1], [2.75, -.45, 1], [-2.75, -.45, 1]], "#ff4fa0", { hatch: [1.2, -.95, 2.4, -.6] }); for (const s of [-1, 1]) for (const v of [2.28, 1.86]) p.ell(s * v, -.75, .11, .11, WHITE, { w: .7 }); p.shape([[-1.85, -.45, 1], [1.85, -.45, 1], [2.05, 0], [1.9, .1], [0, .18], [-1.9, .1], [-2.05, 0]], "#ffd23f"); p.ell(0, .1, 1.9, .2, "#ffe58a", { w: .8 }); };
  GAME.createHome = () => {
    const S = { who: "larry", tall: 10, wide: 10, vt: 0, vw: 0, t: 0, demo: 0, held: false, hold: 0, goT: 10, goW: 10, blink: 1, hop: 0, dt: 0, k: 40, world: 0, look: { top: 2, half: 1 } }; let W = 1, H = 1, off = [.5, .5, .5, .9], set = false;
    return {
      S, hat: "none", calm: false,
      set(who) { if (S.who === who) return; S.who = who; S.demo = 0; S.hold = 0; S.hop = 1; S.vt += 30; S.goT = S.goW = 10; S.tall = S.wide = 10; }, world(i) { S.world = i; const w = GAME.worlds[i]; this.light = { ground: mix(w.ground, "#ffffff", .4), sky: mix(w.sky[1], "#ffffff", .4) }; },
      /* free = where on the screen the runner may stand: middle x, middle y, how much of the height and how much of the width (0 to 1) */
      size(w, h, free) { W = w; H = h; off = free; },
      drag(dx, dy) { S.held = true; S.hold = 4; S.goT = clamp(S.goT - dy * 260, 0, 230); S.goW = clamp(S.goW + dx * 260, 0, 230); }, drop() { S.held = false; },
      stage() { const n = S.tall + S.wide; let k = 0; GAME.nameAt.forEach((v, i) => { if (n >= v) k = i; }); return k; },
      update(dt) {
        S.t += dt; S.dt += dt; if (!S.held) { S.hold -= dt; if (S.hold <= 0) { S.demo += dt; const u = (1 - cos(S.demo * .55)) / 2, v = 6 + 135 * u ** 1.4; S.goT += (v - S.goT) * min(1, dt * 3); S.goW += (v - S.goW) * min(1, dt * 3); } }
        for (const [k, v, g] of [["tall", "vt", "goT"], ["wide", "vw", "goW"]]) { S[v] += ((S[g] - S[k]) * 110 - S[v] * 8) * dt; S[k] = max(0, S[k] + S[v] * dt); } S.hop = max(0, S.hop - dt * 2); S.blink -= dt; if (S.blink < -.12) S.blink = 2 + Math.random() * 3;
      },
      draw(x) {
        const fh = off[2] * H, fw = (off[3] || .94) * W, feet = (off[1] + off[2] / 2) * H, hy = clamp(feet - fh * .1, H * .2, H * .8); GAME.backdrop(S.world, W, H, hy).draw(x, sin(S.t * .3) * 6, hy);
        /* a small runner looks small and a giant fills the space */
        const top = S.look.top * 1.05 + (this.hat === "none" ? .1 : .5) + 1.05, k = min(fh / max(top, 5.4), fw / max(S.look.half * 2 + .3, 5.6)); S.k += (k - S.k) * (set ? 1 - Math.exp(-S.dt * (k < S.k ? 14 : 5)) : 1); S.dt = 0; set = true; const u = off[0] * W, v = feet - S.k * 1.05, lw = clamp(1.6 + S.look.top * S.k * .009, 2, 4.8); x.globalAlpha = .5; x.drawImage(GAME.softRound(), u - S.k * 3.6, v + S.k * .55, S.k * 7.2, S.k * 1.3); x.globalAlpha = 1;
        const o = { wob: this.calm ? 0 : .3, seed: Math.floor(S.t * 8) % 5 }; { const s = GAME.photo("tub"); if (s) GAME.blit(x, s, u, v + S.k * 1.12, S.k); else tub(new GAME.Pen(x, u, v, S.k, lw, o)); } const y = S.hop * (1 - S.hop) * 3, p = new GAME.Pen(x, u, v - y * S.k, S.k, lw, o), q = clamp((S.vt - S.vw * .5) * .002, -.12, .12); p.push(0, 0, 0, 1 - q * .6, 1 + q);
        S.look = GAME.runners[S.who](p, S.tall, S.wide, { yaw: sin(S.t * .9) * .55, run: 0, phase: 0, t: S.t, lean: 0, wob: sin(S.t * 1.7) * .1, hat: this.hat, happy: S.held || S.hop > 0 || sin(S.t * .7) > .2, wow: S.held && S.tall + S.wide > 300, lookX: sin(S.t * .8) * .7, blink: S.blink < 0, grab: [0, 0], cheer: S.hop > 0, light: this.light });
      }
    };
  };
  /* Little pictures on the buttons. y = which height is in the middle, tall = how much height fits */
  GAME.snap = (canvas, back, tall, y, fill) => { const x = canvas.getContext("2d"), w = canvas.width, h = canvas.height, k = h / tall; { const g = x.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, w * .75); g.addColorStop(0, mix(back, "#ffffff", .75)); g.addColorStop(1, back); x.fillStyle = g; } x.fillRect(0, 0, w, h); x.fillStyle = "#ffffff50"; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + cos(a) * w, h / 2 + sin(a) * w); x.lineTo(w / 2 + cos(a + .39) * w, h / 2 + sin(a + .39) * w); x.fill(); } fill(new GAME.Pen(x, w / 2, h / 2 + y * k, k, 4.2)); };
}
