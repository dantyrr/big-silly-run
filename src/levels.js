/* LEVELS. Every level is built from its number, so level 7 is always the same level 7.
   s = how far along the track, x = left or right (the track goes from -3.2 to 3.2). */
GAME.HALF = 3.2;
{
  const { rng, lerp, pick, shuffle, clamp } = GAME.util, B = GAME.balance;
  GAME.height = tall => B.body.low + B.body.grow * (1 - Math.exp(-Math.max(0, tall) / B.body.tallEase));
  GAME.girth = wide => 1 - Math.exp(-Math.max(0, wide) / B.body.wideEase);        // 0 = skinny, 1 = as wide as it gets
  GAME.worldOf = level => Math.floor((level - 1) / B.levelsPerWorld) % GAME.worlds.length;
  /* What a gate does to you. Returns [tall, wide]. */
  GAME.gateMath = (d, tall, wide, perk = {}) => {
    const kind = d.kind === "mystery" ? d.inside.kind : d.kind, op = d.kind === "mystery" ? d.inside.op : d.op, n = d.kind === "mystery" ? d.inside.n : d.n;
    if (kind === "squish") { const k = Math.min(n, tall); return [tall - k, wide + k]; }
    if (kind === "stretch") { const k = Math.min(n, wide); return [tall + k, wide - k]; }
    if (kind === "switch") return [wide, tall];
    const f = v => op === "x" ? v * n : op === "-" ? Math.max(0, v - n) : v + n, was = kind === "tall" ? tall : wide; let now = f(was);
    if (kind === "tall" && now > was) now = was + Math.round((now - was) * (perk.tallGain || 1));
    return kind === "tall" ? [now, wide] : [tall, now];
  };
  GAME.makeLevel = (level, salt = 0) => {
    const R = rng(level * 7919 + 13 + salt), items = [], gems = [], hx = GAME.HALF, world = GAME.worldOf(level), v = Math.min(B.gate.growMax, 1 + (level - 1) * B.gate.growPerLevel);
    const bump = Math.min(B.bump.max, Math.round(B.bump.base + level * B.bump.perLevel)), chunks = level === 1 ? 2 : Math.min(5, 3 + Math.floor((level - 1) / 6)), later = n => level >= n;
    let s = 16, big = [B.start.tall, B.start.wide], tallMost = B.start.tall, wideMost = B.start.wide, tallLeast = B.start.tall, wideLeast = B.start.wide, last = "", lastNeed = "";
    const num = k => Math.max(2, Math.round((B.gate.low + R() * (B.gate.high - B.gate.low)) * v * k)), gem = (x, at, y = 0, more) => gems.push({ x: clamp(x, -hx + .5, hx - .5), s: at, y, ...more });
    const rowOfGems = (x, at, n) => { const swing = R() < .5 ? R() * 1.6 : 0; for (let i = 0; i < n; i++) gem(x + Math.sin(i * .9) * swing, at + i * 1.3); };

    /* which pairs of gates get a SWITCH. Never the first pair, and never two in a row */
    const switches = new Set(), S = rng(level * 104729 + 5 + salt); let gateCount = 0; for (let i = 0, n = later(6) ? B.switchGates : later(2) ? Math.min(1, B.switchGates) : 0; i < 40 && switches.size < n; i++) { const g = 1 + Math.floor(S() * (chunks * 2 - 1)); if (!switches.has(g - 1) && !switches.has(g + 1)) switches.add(g); }
    function gates(k) {
      const good = (kind, f = 1) => ({ kind, op: "+", n: num(k * f) }), bad = kind => ({ kind, op: "-", n: num(k * .8) }), any = () => R() < .5 ? "tall" : "wide"; let doors, moves = 0, roll = R();
      if (switches.has(gateCount++)) doors = [{ kind: "switch", op: "", n: 0 }, R() < .4 ? bad(any()) : good(any(), .7)];   // tall and wide trade places
      else if (later(5) && roll < .16) { const w = any(); doors = [bad(w), good(any(), 1.5), bad(w)]; moves = .7 + R() * .5; }
      else if (later(3) && roll < .3) doors = [{ kind: R() < .5 ? "squish" : "stretch", op: "", n: num(k * 1.1) }, good(any(), .8)];
      else if (later(4) && roll < .46) { const w = any(); doors = [{ kind: "mystery", inside: R() < B.mysteryGood ? { kind: w, op: "+", n: num(k * 1.9) } : { kind: w, op: "-", n: num(k * .7) } }, good(any(), .7)]; }
      else if (later(5) && roll < .56) { const w = any(); doors = [{ kind: w, op: "x", n: R() < .75 ? 1.5 : 2 }, good(w === "tall" ? "wide" : "tall", 1.2)]; }
      else if (roll < .72) doors = [good(any()), bad(any())];
      else doors = [good("tall"), good("wide")];
      if (doors.length === 2) shuffle(doors, R);
      const w = hx * 2 / doors.length; doors.forEach((d, i) => { d.x = -hx + w * (i + .5); d.w = w; });
      items.push({ type: "gates", s, doors, moves, phase: R() * 6 });
      /* follow a perfect player, one who only wants tall, and one who only wants wide */
      const best = (T, W, f) => doors.map(d => GAME.gateMath(d, T, W)).sort((a, b) => f(b) - f(a))[0];
      big = best(big[0], big[1], q => q[0] + q[1]); const t = best(tallMost, wideLeast, q => q[0] + q[1] * .01), z = best(tallLeast, wideMost, q => q[1] + q[0] * .01); [tallMost, wideLeast] = t; [tallLeast, wideMost] = z; s += 14;
    }
    function hazard() {
      const kinds = ["prickles"]; if (later(2)) kinds.push("hammer", "hammer"); if (later(3)) kinds.push("spinner", "spinner"); if (later(5)) kinds.push("zapper", "zapper"); let k = pick(kinds, R); if (k === last && kinds.length > 1) k = pick(kinds, R); last = k;
      if (k === "prickles") { let gap = (R() - .5) * 3; for (let row = 0; row < 3; row++) { gap = clamp(gap + (R() - .5) * 3.4, -2, 2); const xs = [-2.6, -1.3, 0, 1.3, 2.6].filter(x => Math.abs(x - gap) > 1.25).filter(() => R() < .8); items.push({ type: "prickles", s: s + row * 4.4, xs, lose: bump }); gem(gap, s + row * 4.4); } s += 8.8; }
      if (k === "hammer") { const twice = later(6) && R() < .5; for (let i = 0; i <= +twice; i++) { items.push({ type: "hammer", s, swing: 2.5, fast: Math.min(3.4, 1.9 + level * .05) * (R() < .5 ? 1 : -1), phase: R() * 6, lose: bump }); s += twice && !i ? 6 : 0; } }
      if (k === "spinner") items.push({ type: "spinner", s, x: later(4) ? pick([-1.5, 0, 1.5], R) : 0, arm: 2.3, fast: Math.min(2.6, 1.3 + level * .05) * (R() < .5 ? 1 : -1), phase: R() * 6, lose: bump });
      if (k === "zapper") { let g = (R() - .5) * 4; for (let i = 0; i < 2; i++) { items.push({ type: "zapper", s, gap: g, room: 2.3, lose: bump }); g = clamp(g + (R() < .5 ? -1 : 1) * (1.6 + R()), -2.1, 2.1); s += i ? 0 : 7; } }
      s += 13;
    }
    function snacks() {   // carrots on one side, cupcakes on the other
      const flip = R() < .5 ? 1 : -1; for (let i = 0; i < 4; i++) { items.push({ type: "food", kind: "tall", x: -1.7 * flip, s: s + i * 1.7 }, { type: "food", kind: "wide", x: 1.7 * flip, s: s + i * 1.7 }); } gem(0, s + 2.5); tallMost += 4 * B.food; wideMost += 4 * B.food; big[0] += 4 * B.food; s += 15;
    }
    function sweets() { const r = R(); if (r < .4) rowOfGems((R() - .5) * 4, s, 8); else if (r < .7) { for (let i = 0; i < 5; i++) { gem(-1.8, s + i * 1.4); gem(1.8, s + i * 1.4); } } else { const top = GAME.height(lerp(tallLeast, tallMost, .5)) * .95 + .3; rowOfGems(0, s, 4); for (let i = 0; i < 6; i++) gem((i % 2 ? .7 : -.7), s + 4 + i * 1.2, top, { high: true }); } s += 14; }
    function jump() { const long = 13; items.push({ type: "jump", s, long, high: 3.2 }); const bend = (R() - .5) * 4; for (let i = 1; i < 9; i++) { const u = i / 9; gem(Math.sin(u * Math.PI) * bend, s + u * long, 12.8 * u * (1 - u), { air: true }); } s += long + 11; }
    function need() {
      const wall = !later(2) || (lastNeed === "pool" ? R() < .75 : R() < .3), k = B.wallAt; lastNeed = wall ? "wall" : "pool"; const n = Math.max(12, Math.round(wall ? lerp(wideLeast, wideMost, k) : lerp(tallLeast, tallMost, k)));
      if (wall) { items.push({ type: "wall", s, need: n }); s += 13; } else { items.push({ type: "pool", s, need: n, long: 9 }); s += 22; }
    }
    sweets();
    for (let c = 0; c < chunks; c++) { const k = 1 + c * .22; gates(k); (R() < .5 ? snacks : hazard)(); gates(k); if (level > 1) hazard(); if (R() < .5) sweets(); need(); if (c < chunks - 1 && (later(3) ? R() < .6 : c === 0 && level > 1)) jump(); else if (R() < .5) sweets(); }
    s += 4; items.sort((a, b) => a.s - b.s); gems.sort((a, b) => a.s - b.s);
    return { level, world, items, gems, end: s, par: Math.max(30, big[0] + big[1]), speed: Math.min(B.speedMax, B.speed + (level - 1) * B.speedPerLevel) };
  };
}
