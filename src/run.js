/* THE RULES of one run. No pictures here: it only keeps track of things and tells the rest of the game what happened (events). */
{
  const { clamp, lerp, pick } = GAME.util, B = GAME.balance;
  GAME.createRun = ({ level = 1, who = "larry", boost = {} }) => {
    const hero = GAME.characters[who], perk = hero.perk, map = GAME.makeLevel(level), r = { level, who, hero, map, s: 0, x: 0, goal: 0, y: 0, slide: 0, t: 0, gems: 0, phase: "ready", events: [], shield: perk.shield || 0, bumps: 0, slow: 0, hop: 0, charge: 0, clock: 0,
      tall: B.start.tall + hero.tall + (boost.tall || 0), wide: B.start.wide + hero.wide + (boost.wide || 0), item: 0, gem: 0, pool: null, air: null };
    const emit = (type, o = {}) => r.events.push({ type, x: r.x, s: r.s, ...o }); r.size = () => r.tall + r.wide; r.biggest = r.size();
    r.half = () => .38 + .72 * GAME.girth(r.wide); r.height = () => GAME.height(r.tall); r.stage = () => { let k = 0; GAME.nameAt.forEach((n, i) => { if (r.size() >= n) k = i; }); return k; }; let stage = r.stage();
    r.next = () => map.items.find(q => (q.type === "wall" || q.type === "pool") && !q.done && q.s > r.s - 1);   // the next wall or pool
    r.fits = q => q.type === "wall" ? Math.floor(r.wide * (perk.smash || 1)) >= q.need : perk.fly || r.tall >= q.need;
    r.doorAt = q => { const off = q.moves ? Math.sin(r.t * q.moves + q.phase) * 2.1 : 0; return { off, d: q.doors.reduce((a, b) => Math.abs(b.x + off - r.x) < Math.abs(a.x + off - r.x) ? b : a) }; };
    r.hammerX = q => Math.sin(r.t * q.fast + q.phase) * q.swing; r.spin = q => r.t * q.fast + q.phase;

    function set(tall, wide, why, kind) {
      tall = Math.max(0, Math.round(tall)); wide = Math.max(0, Math.round(wide)); const dt = tall - r.tall, dw = wide - r.wide; r.tall = tall; r.wide = wide; r.biggest = Math.max(r.biggest, r.size());
      emit("size", { tall: dt, wide: dw, why, kind }); const k = r.stage(); if (k !== stage) { emit("stage", { up: k > stage, stage: k, name: hero.names[k] }); stage = k; }
      if (r.size() <= 0) { r.phase = "popped"; r.clock = 0; emit("popped"); }
    }
    function lose(n, why) { if (r.tall >= r.wide) { const a = Math.min(r.tall, n); set(r.tall - a, r.wide - Math.min(r.wide, n - a), why); } else { const a = Math.min(r.wide, n); set(r.tall - Math.min(r.tall, n - a), r.wide - a, why); } }
    function bump(q, x) {
      q.done = true; if (r.shield > 0) { r.shield--; emit("saved", { at: x }); return; }
      r.bumps++; r.slow = .35; emit("bump", { what: q.type, at: x }); lose(Math.max(1, Math.round(q.lose * (perk.soft || 1))), "bump");
    }
    function meet(q) {   // the runner has just reached this thing
      if (q.type === "gates") { const { d, off } = r.doorAt(q); q.done = true; q.took = d; q.off = off; const [t, w] = GAME.gateMath(d, r.tall, r.wide, perk), good = t + w >= r.size(); emit("gate", { d, good }); set(t, w, "gate", d.kind); }
      if (q.type === "wall") { q.done = true; if (r.fits(q)) { r.gems += B.wallGems; emit("smash", { q, n: B.wallGems }); } else { const n = Math.max(3, Math.round(Math.min((q.need - r.wide) * .5, r.size() * .3))); r.slow = .8; r.bumps++; emit("crash", { q }); lose(n, "wall"); } }
      if (q.type === "pool") { q.done = true; r.pool = { q, ok: r.fits(q), deep: GAME.height(q.need) * .74, glub: 0 }; if (r.pool.ok) { r.gems += B.wallGems; emit("wade", { q, n: B.wallGems, fly: !!perk.fly }); } else { r.bumps++; emit("glub", { q }); r.pool.cost = Math.max(3, Math.round(Math.min((q.need - r.tall) * .5, r.size() * .3))); } }
      if (q.type === "jump") { q.done = true; r.air = q; emit("jump"); }
    }
    const strength = () => { r.body = Math.round(r.size() * (perk.punch || 1)); r.taps = Math.round(r.body * B.boss.tapBonus * r.charge); r.power = r.body + r.taps; r.top = Math.round(map.par * B.boss.topAt); return 1 + 9 * clamp(r.power / r.top, 0, 1) ** B.boss.curve; };
    r.guess = () => clamp(Math.floor(strength() + .001), 1, 10);   // how far the boss would fly right now
    r.go = () => { if (r.phase === "ready") { r.phase = "run"; emit("go"); } };
    r.tap = () => { if (r.phase === "boss") { r.charge = Math.min(1, r.charge + B.boss.perTap); emit("tap"); } };
    r.steer = x => { const m = GAME.HALF - r.half() * .55; r.goal = clamp(x, -m, m); };
    r.update = dt => {
      r.t += dt; r.clock += dt;
      if (r.phase === "run") {
        r.slow = Math.max(0, r.slow - dt); r.steer(r.goal); const before = r.x, step = 15 * dt; r.x += clamp((r.goal - r.x) * Math.min(1, dt * 14), -step, step); r.slide = lerp(r.slide, (r.x - before) / dt, Math.min(1, dt * 12));
        const speed = map.speed * (r.slow > 0 ? .55 : 1) * (r.pool && !r.pool.ok ? .7 : 1); r.s += speed * dt;
        while (r.item < map.items.length && map.items[r.item].s < r.s - 4) r.item++;
        for (let i = r.item; i < map.items.length && map.items[i].s <= r.s + 1.5; i++) {
          const q = map.items[i]; if (q.done) continue; const d = q.s - r.s, half = r.half(), near = Math.abs(d) < .55;
          if (["gates", "wall", "pool", "jump"].includes(q.type)) { if (d <= 0) meet(q); }
          else if (q.type === "food") { if (near && Math.abs(q.x - r.x) < half + .6) { q.done = true; emit("food", { kind: q.kind, at: q.x }); set(r.tall + (q.kind === "tall" ? B.food : 0), r.wide + (q.kind === "wide" ? B.food : 0), "food"); } }
          else if (r.air) continue;
          else if (q.type === "hammer") { if (near && Math.abs(r.hammerX(q) - r.x) < half * .8 + .55) bump(q, r.hammerX(q)); }
          else if (q.type === "prickles") { if (near) for (const x of q.xs) if (Math.abs(x - r.x) < half * .75 + .3) { bump(q, x); break; } }
          else if (q.type === "zapper") { if (near && Math.abs(r.x - q.gap) > Math.max(.45, q.room / 2 - half * .5 + .25)) bump(q, r.x); }
          else if (q.type === "spinner") { const a = r.spin(q), dx = r.x - q.x, dz = r.s - q.s, u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a); if (Math.abs(u) < q.arm + half * .4 && Math.abs(v) < half * .6 + .22) bump(q, r.x); }
          if (r.phase !== "run") return;
        }
        if (r.air) { const u = (r.s - r.air.s) / r.air.long; if (u >= 1) { r.air = null; r.y = 0; emit("land"); } else r.y = 4 * r.air.high * u * (1 - u); }
        if (r.pool) { const p = r.pool, u = (r.s - p.q.s) / p.q.long; if (u >= 1) { r.pool = null; r.y = 0; emit("out", { ok: p.ok }); } else { const dip = Math.min(1, u * 6, (1 - u) * 6); r.y = perk.fly ? dip * .9 : -p.deep * dip; if (!p.ok) { p.glub -= dt; if (p.glub <= 0) { p.glub = .24; const n = Math.max(1, Math.round(p.cost / 4)); emit("glubs"); lose(n, "pool"); if (r.phase !== "run") return; } } } }
        const reach = (.62 + r.half() * .5) * (perk.reach || 1), top = r.height();
        while (r.gem < map.gems.length && map.gems[r.gem].s < r.s - 2) r.gem++;
        for (let i = r.gem; i < map.gems.length && map.gems[i].s < r.s + 1; i++) { const q = map.gems[i]; if (q.got || Math.abs(q.s - r.s) > .7 || Math.abs(q.x - r.x) > reach) continue; if (q.y > r.y + top + .5 || q.y + 1.2 < r.y) continue; q.got = true; r.gems++; emit("gem", { q }); }
        if (r.s >= map.end) { r.s = map.end; r.phase = "boss"; r.clock = 0; r.y = 0; r.air = r.pool = null; emit("boss"); }
      } else if (r.phase === "boss") {
        r.x = lerp(r.x, 0, Math.min(1, dt * 5)); r.slide = 0; r.charge = Math.max(0, r.charge - (B.boss.leak + B.boss.leakHigh * r.charge) * dt);   // the fuller it is, the faster it leaks
        if (r.clock > B.boss.seconds) {
          r.phase = "punch"; r.clock = 0; r.far = strength(); r.times = clamp(Math.floor(r.far + .001), 1, 10); r.prize = r.gems * r.times; emit("punch");
        }
      } else if (r.phase === "punch") { if (r.clock > .42) { r.phase = "fly"; r.clock = 0; r.flight = 1.1 + r.far * .17; emit("pow", { far: r.far }); } }
      else if (r.phase === "fly") { if (r.clock > r.flight) { r.phase = "won"; r.clock = 0; emit("won", { times: r.times, prize: r.prize }); } }
    };
    return r;
  };
}
