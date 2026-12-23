/* Robot runners that test if the levels are fair.   node tools/bots.js [runs per level] [highest level] */
const fs = require("fs"), path = require("path"), vm = require("vm"), root = path.join(__dirname, ".."); global.window = global;
for (const f of ["config/balance.js", "config/theme.js", "src/util.js", "data/characters.js", "data/worlds.js", "src/levels.js", "src/run.js"]) vm.runInThisContext(fs.readFileSync(path.join(root, f), "utf8"), f);
/* smart = how often it picks the better gate, dodge = how well it steers around things, taps = taps per second at the boss */
const kinds = { toddler: { smart: .5, dodge: .25, taps: 2 }, kid: { smart: .75, dodge: .65, taps: 4.5 }, parent: { smart: .95, dodge: .93, taps: 7 } };
function play(level, who, skill, boost) {
  const r = GAME.createRun({ level, who, boost }), rand = Math.random, plans = new Map(); r.go(); let n = 0, tap = 0;
  while (!["won", "popped"].includes(r.phase) && n++ < 9000) {
    const q = r.map.items.find(q => !q.done && q.s > r.s && q.s < r.s + 13);
    if (q) {
      if (!plans.has(q)) { const p = { ok: rand() < skill.dodge, x: (rand() - .5) * 5 }; plans.set(q, p);
        if (q.type === "gates") { const need = r.next(), want = need && !r.fits(need) ? need.type : "", score = d => { const e = d.kind === "mystery" && !r.hero.perk.sees ? { kind: "tall", op: "+", n: 8 } : d, [t, w] = GAME.gateMath(e, r.tall, r.wide, r.hero.perk); return t + w + (want === "wall" ? (w - r.wide) * .8 : want === "pool" ? (t - r.tall) * .8 : 0); }; const best = [...q.doors].sort((a, b) => score(b) - score(a)); p.door = rand() < skill.smart ? best[0] : best[Math.floor(rand() * best.length)]; }
        if (q.type === "prickles") p.x = p.ok ? [-2.4, -1.8, -1.2, -.6, 0, .6, 1.2, 1.8, 2.4].sort((a, b) => Math.min(...q.xs.map(x => Math.abs(x - b))) - Math.min(...q.xs.map(x => Math.abs(x - a))))[0] : p.x; }
      const p = plans.get(q);
      if (q.type === "gates") r.steer(p.door.x + r.doorAt(q).off * (rand() < skill.dodge ? 1 : .6));
      else if (q.type === "hammer") { const later = (q.s - r.s) / r.map.speed, at = Math.sin((r.t + later) * q.fast + q.phase) * q.swing; r.steer(p.ok ? (at > 0 ? -2.3 : 2.3) : p.x); }
      else if (q.type === "spinner") r.steer(p.ok ? (q.x > 0 ? -2.9 : 2.9) : p.x); else if (q.type === "zapper") r.steer(p.ok ? q.gap : p.x); else r.steer(p.x);
    }
    if (r.phase === "boss" && (tap += skill.taps / 60) >= 1) { tap--; r.tap(); }
    r.update(1 / 60); if (!isFinite(r.x + r.tall + r.wide)) throw Error("bad number"); r.events.length = 0;
  }
  return r;
}
module.exports = { play, kinds };
if (require.main === module) {
  const N = +process.argv[2] || 24, top = +process.argv[3] || 30, who = Object.keys(GAME.characters), pc = x => Math.round(x * 100) + "%";
  for (const level of [1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 30, 40, 60].filter(n => n <= top)) { const m = GAME.makeLevel(level), out = [];
    for (const k in kinds) { let done = 0, x = 0, size = 0, gems = 0, need = 0, fit = 0, bumps = 0; for (let i = 0; i < N; i++) { const r = play(level, who[i % 8], kinds[k]); done += r.phase === "won"; x += r.times || 0; size += r.size(); gems += r.gems; bumps += r.bumps; } out.push(`${k}: finished ${pc(done / N)} x${(x / Math.max(1, done)).toFixed(1)} size ${Math.round(size / N)} bumps ${(bumps / N).toFixed(1)} gems ${Math.round(gems / N)}`); }
    console.log("level", String(level).padEnd(3), Math.round(m.end / m.speed) + "s", "par", m.par, "|", out.join(" | ")); }
  const line = []; for (const w of who) { let x = 0, g = 0, n = 0; for (const level of [2, 5, 8, 11, 14, 17]) for (let i = 0; i < N; i++) { const r = play(level, w, kinds.kid); x += r.times || 0; g += r.prize || 0; n++; } line.push(`${w} x${(x / n).toFixed(1)} prize ${Math.round(g / n)}`); } console.log("characters (kid):", line.join(", "));
}
