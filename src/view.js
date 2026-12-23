/* THE VIEW: turns a run (src/run.js) into 3D pictures. In 2 player games there are two of these side by side. */
{
  const { clamp, lerp, smooth, rng, pick } = GAME.util, C = GAME.theme.colors, W = GAME.theme.words, { sin, cos, PI, abs, max, min, random } = Math, HX = GAME.HALF, LOW = -6;
  const shapes = {}, shape = (name, fn) => shapes[name] || (shapes[name] = GAME.sculpt(fn));
  const thing = (geo, o = {}) => { const g = new THREE.Group(), a = new THREE.Mesh(geo, GAME.look.toon); a.castShadow = o.shadow !== false; a.receiveShadow = !!o.receive; g.add(a); if (o.ink !== false) g.add(new THREE.Mesh(geo, GAME.look.ink)); return g; };

  /* ---------- pictures with words on them (gates, signs, the numbers that pop up) ---------- */
  const labels = new Map(), flat = new THREE.PlaneGeometry(1, 1);
  function label(key, w, h, draw) { if (labels.has(key)) return labels.get(key); if (labels.size > 260) { for (const [k, t] of [...labels].slice(0, 90)) { t.dispose(); labels.delete(k); } } const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; labels.set(key, t); return t; }
  const ink = GAME.theme.ink, font = px => `${px}px "Lilita One", "Arial Black", sans-serif`;
  function words(x, str, cx, cy, px, fill = "#fff", line = px * .24, wide = 1e9) { x.font = font(px); const k = x.measureText(str).width; if (k > wide) { px *= wide / k; x.font = font(px); line *= wide / k; } x.lineWidth = line; x.strokeStyle = ink; x.strokeText(str, cx, cy); x.fillStyle = fill; x.fillText(str, cx, cy); }
  function arrows(x, cx, cy, r, up, fill = "#fff") { x.save(); x.translate(cx, cy); if (!up) x.rotate(PI / 2); x.beginPath(); for (const [a, b] of [[0, -1], [.62, -.36], [.24, -.36], [.24, .36], [.62, .36], [0, 1], [-.62, .36], [-.24, .36], [-.24, -.36], [-.62, -.36]]) x.lineTo(a * r, b * r); x.closePath(); x.lineWidth = r * .3; x.strokeStyle = ink; x.stroke(); x.fillStyle = fill; x.fill(); x.restore(); }
  const amount = d => d.op === "x" ? "x" + d.n : d.op + d.n;
  const gateLook = (d, sees) => { const q = d.kind === "mystery" && sees ? d.inside : d; return { color: q.op === "-" ? C.bad : C[q.kind] || C.swap, key: [d.kind, q.kind, q.op, q.n, sees].join(), q }; };
  const gateLabel = (d, sees) => { const { key, q } = gateLook(d, sees); return label("gate " + key, 256, 256, x => {
    if (q.kind === "mystery") { words(x, "?", 128, 134, 200); return; }
    if (q.kind === "squish" || q.kind === "stretch") { const up = q.kind === "stretch"; arrows(x, 74, 92, 52, !up, "#ffffff"); x.fillStyle = "#fff"; words(x, "›", 128, 84, 80); arrows(x, 186, 92, 52, up, "#ffe14d"); words(x, up ? "STRETCH" : "SQUISH", 128, 188, 56, "#fff", 13, 236); return; }
    arrows(x, 128, 76, 58, q.kind === "tall"); words(x, amount(q), 128, 184, 104, "#fff", 22, 236); if (sees && d.kind === "mystery") words(x, "?", 222, 40, 60, "#d9c2ff"); }); };
  const needLabel = (q, ok) => label(`need ${q.type} ${q.need} ${ok}`, 256, 160, x => { x.lineWidth = 12; x.strokeStyle = ink; x.fillStyle = ok ? "#19c37d" : C.bad; x.beginPath(); x.roundRect(10, 10, 236, 140, 40); x.fill(); x.stroke(); arrows(x, 70, 80, 42, q.type === "pool"); words(x, String(q.need), 166, 84, 88, "#fff", 18, 130); });
  const sign = (tex, w, h, o = {}) => { const m = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: !o.front, fog: false, opacity: o.a ?? 1 })); m.scale.set(w, h, 1); m.renderOrder = o.order || 3; return m; };
  const glass = (color, a) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide, fog: false });

  /* ---------- the sky, painted once per world ---------- */
  const skies = {};
  function sky(i, wide) {
    const key = i + (wide ? "wide" : ""); if (skies[key]) return skies[key]; const w = GAME.worlds[i], c = document.createElement("canvas"), R = rng(i + 5), CW = wide ? 1024 : 512, CH = wide ? 512 : 1024, z = wide ? .62 : 1; c.width = CW; c.height = CH; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, wide ? 300 : 440); g.addColorStop(0, w.sky[0]); g.addColorStop(.6, w.sky[1]); g.addColorStop(1, w.fog); x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    if (w.stars) for (let k = 0; k < 150; k++) { x.fillStyle = `rgba(255,255,255,${.3 + R() * .7})`; const s = 1 + R() * 2.4; x.fillRect(R() * CW, R() * CH * .4, s, s); }
    else for (let k = 0; k < 9; k++) { const cx = (k + R()) / 9 * CW, cy = (30 + R() * 300) * z, s = (12 + R() * 20) * (wide ? .8 : 1); x.fillStyle = "rgba(255,255,255,.75)"; for (const [a, b, r] of [[0, 0, 1], [1, .2, .75], [-1, .2, .75], [.5, -.4, .75], [-.5, -.3, .65]]) { x.beginPath(); x.ellipse(cx + a * s, cy + b * s, r * s, r * s * .8, 0, 0, PI * 2); x.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return skies[key] = t;
  }
  const ripples = () => shapes.ripples || (shapes.ripples = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 5; x.lineCap = "round"; for (const [a, b] of [[20, 24], [84, 54], [30, 88], [96, 112]]) { x.beginPath(); x.moveTo(a - 14, b); x.quadraticCurveTo(a - 5, b - 9, a + 4, b); x.quadraticCurveTo(a + 12, b + 8, a + 22, b); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.repeat.set(2, 3); return t; })());

  GAME.createView = (r, { hat = "none", calm = false, duo = false } = {}) => {
    const map = r.map, world = GAME.worlds[map.world], scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(56, 1, .3, 170), R = rng(r.level + 99), trash = [], keep = m => { trash.push(m); return m; }; scene.fog = new THREE.Fog(world.fog, 42, 92); GAME.look.ink.uniforms.fogColor.value.set(world.fog);
    const sun = GAME.look.lights(scene); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -9, near: 1, far: 46 }); sun.shadow.bias = -.0015; sun.shadow.normalBias = .03;
    const at = (o, x, y, s) => { o.position.set(x, y, -s); scene.add(o); return o; }, movers = [], t0 = random() * 9; let time = t0;

    /* ----- the track, with holes for pools and jumps ----- */
    const holes = map.items.filter(q => q.type === "pool" || q.type === "jump").map(q => q.type === "pool" ? [q.s, q.s + q.long, q] : [q.s + 1.1, q.s + q.long - .6, q]), END = map.end, AWAY = END + 11, TILE = 5, last = AWAY + TILE * 10;
    const slab = keep(GAME.sculpt(c => {
      const strip = (a, b) => { if (b <= a) return; for (let z = a; z < b - .01;) { const n = min(b, (Math.floor(z / 4 + .001) + 1) * 4), k = Math.floor(z / 4 + .001) % 2; c.box(0, -.4, -(z + n) / 2, HX * 2 + .5, .8, n - z, world.edge, { top: world.track[abs(k)] }); for (const s of [-1, 1]) c.box(s * (HX + .42), -.2, -(z + n) / 2, .38, .95, n - z, k ? "#ffffff" : world.edge); z = n; } };
      let from = -8; for (const [a, b] of holes) { strip(from, a); from = b; } strip(from, END - 5); c.can(0, -.83, -(END + 2.5), 9, .8, world.edge, { w: 40 }); c.can(0, 0, -(END + 2.5), 8.6, .02, world.track[0], { w: 40 });
      for (const [a, b, q] of holes) if (q.type === "pool") { const d = GAME.height(q.need) * .74, m = -(a + b) / 2, L = b - a; c.box(0, -d - .3, m, HX * 2 + 1, .5, L, GAME.mix(world.pool, "#000000", .25)); for (const s of [-1, 1]) c.box(s * (HX + .42), (-d + .28) / 2, m, .38, d + .28 + .4, L, world.edge); for (const z of [a - .12, b + .12]) c.box(0, -d / 2 - .4, -z, HX * 2 + 1, d + .1, .3, GAME.mix(world.pool, "#ffffff", .25)); }
      for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) c.box(-HX + .27 + i * .535, .02, -(END - 8 + j * .55), .535, .04, .55, (i + j) % 2 ? "#2b1838" : "#ffffff");
    })); { const m = new THREE.Mesh(slab, GAME.look.toon); m.receiveShadow = true; scene.add(m, new THREE.Mesh(slab, GAME.look.ink)); }
    /* the rainbow runway where the boss lands */
    const rainbow = ["#ff4b5c", "#ff8a1f", "#ffcf2e", "#8bd943", "#19c37d", "#19c3c9", "#1ea7ff", "#5f7bff", "#9b5cff", "#ff4fa0"], tiles = rainbow.map((k, i) => { const g = new THREE.Mesh(shape("tile" + i, c => c.box(0, -.4, 0, 9, .8, TILE - .12, k)), GAME.look.toon); g.receiveShadow = true; at(g, 0, 0, AWAY + TILE * (i + .5)); const l = sign(label("times" + (i + 1), 256, 128, x => words(x, "x" + (i + 1), 128, 68, 108)), 5, 2.5); l.rotation.x = -PI / 2; l.position.y = .03; l.renderOrder = 1; g.add(l); return g; });
    const floor = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ color: world.ground })); floor.scale.set(400, 400, 1); floor.rotation.x = -PI / 2; floor.position.y = LOW; scene.add(floor);
    for (const [a, b, q] of holes) if (q.type === "pool") { const w = new THREE.Mesh(flat, glass(world.pool, .62)), v = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ map: ripples(), transparent: true, opacity: .55, depthWrite: false })); for (const [m, y] of [[w, -.2], [v, -.17]]) { m.rotation.x = -PI / 2; m.scale.set(HX * 2 + .5, b - a, 1); m.renderOrder = 2; at(m, 0, y, (a + b) / 2); } }

    /* ----- scenery: a few things that keep jumping ahead of you ----- */
    const LOOP = 112, props = world.props.map((name, k) => { const geo = shape("scenery " + name, GAME.scenery[name]), n = 7, a = new THREE.InstancedMesh(geo, GAME.look.toon, n), b = new THREE.InstancedMesh(geo, GAME.look.ink, n); a.frustumCulled = b.frustumCulled = false; b.instanceMatrix = a.instanceMatrix; scene.add(a, b); return { a, list: Array.from({ length: n }, (_, i) => ({ x: (R() < .5 ? -1 : 1) * (8 + R() * R() * 22), s: (i + (k + R()) / 4) * LOOP / n - 6, size: 1.1 + R() * 1.1, turn: R() * 1.4 - .7 })) }; });
    const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Z = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), place = (mesh, i, x, y, z, ry, s) => { Q.setFromAxisAngle(Y, ry); M.compose(V.set(x, y, z), Q, Z.set(s, s, s)); mesh.setMatrixAt(i, M); };
    function scenery(s) { for (const p of props) { let moved = !p.done; p.list.forEach((q, i) => { while (q.s < s - 22) { q.s += LOOP; moved = true; } if (moved) place(p.a, i, q.x, LOW, -q.s, q.turn, q.size * (abs(q.x) > 18 ? 1.5 : 1)); }); if (moved) { p.a.instanceMatrix.needsUpdate = true; p.done = true; } } }

    /* ----- gems ----- */
    const gemMesh = new THREE.InstancedMesh(shape("gem", GAME.things.gem), GAME.look.toon, max(1, map.gems.length)), gemInk = new THREE.InstancedMesh(shape("gem"), GAME.look.ink, max(1, map.gems.length)); gemInk.instanceMatrix = gemMesh.instanceMatrix; gemMesh.frustumCulled = gemInk.frustumCulled = false; scene.add(gemMesh, gemInk);

    /* ----- everything you can meet on the way ----- */
    const add = (q, o, fn, near = 86) => { movers.push({ q, o, fn, near }); return o; };
    for (const q of map.items) {
      if (q.type === "gates") {
        const g = at(new THREE.Group(), 0, 0, q.s), H = 3.5; q.doors.forEach(d => { const { color } = gateLook(d, r.hero.perk.sees), o = new THREE.Group(); o.position.x = d.x; const pane = new THREE.Mesh(flat, glass(color, .5)); pane.scale.set(d.w - .24, H, 1); pane.position.y = H / 2; pane.renderOrder = 2; const l = sign(gateLabel(d, r.hero.perk.sees), min(2.6, d.w * .98), min(2.6, d.w * .98)); l.position.set(0, H * .52, .06);
          const frame = thing(shape(`frame ${color} ${d.w.toFixed(2)}`, c => { for (const s of [-1, 1]) { c.can(s * (d.w / 2 - .1), 0, 0, .1, H, color, { w: 10 }); c.ball(s * (d.w / 2 - .1), H + .06, 0, .16, .16, .16, "#ffffff", { w: 10, h: 8 }); } c.tube([[-d.w / 2 + .1, H, 0], [d.w / 2 - .1, H, 0]], .1, color, { w: 10, front: [0, 0, 1] }); })); o.add(pane, l, frame); g.add(o); d.o = o; d.pane = pane; d.l = l; });
        add(q, g, () => { if (!q.done) { g.position.x = q.moves ? r.doorAt(q).off : 0; return; } q.age = (q.age || 0) + dtNow; const u = min(1, q.age * 3.2); for (const d of q.doors) { if (d === q.took) d.o.scale.setScalar(1 + u * .35); d.pane.material.opacity = .5 * (1 - u); d.l.material.opacity = 1 - u; d.o.children[2].visible = u < .4; } if (u >= 1) g.visible = false; });
      }
      if (q.type === "food") { const o = at(thing(shape(q.kind === "tall" ? "carrot" : "cupcake", GAME.things[q.kind === "tall" ? "carrot" : "cupcake"])), q.x, .8, q.s); o.scale.setScalar(1.15); add(q, o, () => { o.visible = !q.done; o.rotation.y = time * 2 + q.s; o.position.y = .8 + sin(time * 3 + q.s) * .1; }); }
      if (q.type === "prickles") { const g = at(new THREE.Group(), 0, 0, q.s); for (const x of q.xs) { const o = thing(shape("prickle", GAME.things.prickle)); o.position.x = x; g.add(o); } add(q, g, () => g.children.forEach((o, i) => { o.scale.setScalar(1 + sin(time * 5 + i * 2 + q.s) * .06); o.rotation.y = sin(time * 2 + i) * .3; })); }
      if (q.type === "hammer") { const g = at(new THREE.Group(), 0, 8.2, q.s), h = thing(shape("hammer", GAME.things.hammer)), c = thing(shape("cloud", GAME.things.cloud), { shadow: false }); g.add(h, c); add(q, g, () => { h.rotation.z = Math.atan(r.hammerX(q) / 7.3); }); }
      if (q.type === "spinner") { const g = at(new THREE.Group(), q.x, 0, q.s), b = thing(shape("bar", GAME.things.bar)); g.add(thing(shape("post", GAME.things.post)), b); add(q, g, () => { b.rotation.y = r.spin(q); }); }
      if (q.type === "zapper") {
        const g = at(new THREE.Group(), 0, 0, q.s), beams = []; for (const [a, b] of [[-HX, q.gap - q.room / 2], [q.gap + q.room / 2, HX]]) { if (b - a < .4) continue; for (const x of [a + .1, b - .1]) { const p = thing(shape("zapPost", GAME.things.zapPost)); p.position.x = x; g.add(p); } for (const y of [.5, 1.15, 1.8]) { const m = new THREE.Mesh(shape("beam", c => c.tube([[-.5, 0, 0], [.5, 0, 0]], 1, "#ffffff", { w: 8, front: [0, 1, 0] })), glass("#ff3d8b", .9)); m.scale.set(b - a - .3, .07, .07); m.position.set((a + b) / 2, y, 0); g.add(m); beams.push(m); } }
        add(q, g, () => beams.forEach((m, i) => { const k = .06 + abs(sin(time * 21 + i * 2)) * .05; m.scale.y = m.scale.z = k; }));
      }
      if (q.type === "wall") {
        const H = 2.5 + GAME.girth(q.need) * 1.6, o = at(thing(keep(GAME.sculpt(c => { const rows = Math.round(H / .55), h = H / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < 6; i++) { const w = HX * 2 / 5.5, x0 = max(-HX, -HX + (i - (j % 2 ? .5 : 0)) * w), x1 = min(HX, -HX + (i + 1 - (j % 2 ? .5 : 0)) * w); if (x1 - x0 > .1) c.box((x0 + x1) / 2, h * (j + .5), 0, x1 - x0 - .06, h - .05, .75, world.wall[(i + j) % 2]); } })), { receive: true }), 0, 0, q.s), l = sign(needLabel(q, false), 2.9, 1.8); l.position.set(0, H * .55, .5); o.add(l); add(q, o, () => { o.visible = !q.done; const ok = r.fits(q); if (ok !== q.was) { q.was = ok; l.material.map = needLabel(q, ok); } });
      }
      if (q.type === "pool") { const l = sign(needLabel(q, false), 2.2, 1.38), o = at(new THREE.Group(), 0, 0, q.s - .4), p = thing(shape("signpost", c => { for (const s of [-1, 1]) c.can(s * 3.4, 0, 0, .1, 4.4, "#c98a4c", { w: 8 }); c.tube([[-3.4, 4.3, 0], [3.4, 4.3, 0]], .09, "#c98a4c", { w: 8, front: [0, 0, 1] }); })); l.position.set(0, 4.2, .15); l.scale.multiplyScalar(1.15); o.add(p, l); add(q, o, () => { o.visible = !q.done; const ok = r.fits(q); if (ok !== q.was) { q.was = ok; l.material.map = needLabel(q, ok); } }); }
      if (q.type === "jump") { const o = at(thing(shape("tramp", GAME.things.tramp), { receive: true }), 0, 0, q.s); add(q, o, () => { q.squash = max(0, (q.squash || 0) - dtNow * 3); o.scale.y = 1 - q.squash * .7; }); }
    }
    /* ----- the boss ----- */
    const boss = thing(shape("boss " + world.boss, GAME.bosses[world.boss]), { receive: false }); at(boss, 0, 0, END + 5); const B = { size: 1, y: 0, s: END + 5, spin: 0, hit: 0 };

    /* ----- the runner ----- */
    const clay = new GAME.Clay(13000), body = clay.live(), me = new THREE.Mesh(body, GAME.look.toon), line = new THREE.Mesh(body, GAME.look.ink), root = new THREE.Group(); me.castShadow = true; me.frustumCulled = line.frustumCulled = false; root.add(me, line); root.rotation.y = PI; scene.add(root);
    const S = { tall: r.tall, wide: r.wide, vt: 0, vw: 0, wob: 0, vwob: 0, phase: 0, y: 0, squash: 0, vsq: 0, punch: 0, grab: [0, 0], wow: 0, turn: PI, blink: 0, happy: 0 }, pose = { run: 0, phase: 0, t: 0, wob: 0, hat, grab: S.grab };
    const bubble = r.hero.perk.shield ? new THREE.Mesh(shape("bubble", c => c.ball(0, 0, 0, 1, 1, 1, "#ffffff", { w: 20, h: 14 })), glass("#bfefff", .2)) : null; if (bubble) scene.add(bubble);

    /* ----- confetti, crumbs and splashes ----- */
    const BITS = 170, bits = new THREE.InstancedMesh(shape("bit", c => c.box(0, 0, 0, 1, 1, 1, "#ffffff")), GAME.look.toon, BITS), flying = []; bits.frustumCulled = false; const paint = new THREE.Color(); for (let i = 0; i < BITS; i++) { M.makeScale(0, 0, 0); bits.setMatrixAt(i, M); bits.setColorAt(i, paint.set("#ffffff")); } scene.add(bits); let nextBit = 0;
    function burst(n, x, y, s, cols, o = {}) { if (calm) n = n / 3; for (let i = 0; i < n; i++) { const a = random() * PI * 2, v = (o.v || 5) * (.4 + random() * .8), k = nextBit++ % BITS; bits.setColorAt(k, paint.set(pick(cols, random))); flying[k] = { x: x + (random() - .5) * (o.w || .6), y: y + (random() - .5) * (o.h || .6), z: -s + (random() - .5) * .5, vx: cos(a) * v * (o.vx || 1), vy: v * (.5 + random()) * (o.up || 1), vz: sin(a) * v * .6 - (o.fwd || 0), r: random() * 6, w: (random() - .5) * 14, size: (o.size || .2) * (.6 + random() * .8), life: o.life || 1.1, t: 0, g: o.g ?? 14 }; } bits.instanceColor.needsUpdate = true; }
    const pops = []; function say(str, color, o = {}) { const key = "say " + str + color + (o.kind || ""), tex = label(key, 512, 160, x => { let cx = 256; if (o.kind) { x.font = font(110); const w = x.measureText(str).width; cx = 256 + 50; arrows(x, cx - w / 2 - 66, 82, 50, o.kind === "tall", color); } words(x, str, cx, 84, 110, color, 26, 470); }), m = sign(tex, 1, 1, { front: true, order: 9 }); scene.add(m); if (pops.length > 7) { scene.remove(pops[0].m); pops.shift(); } pops.push({ m, t: 0, x: o.x ?? r.x, y: o.y ?? r.height() + r.y, s: o.s ?? r.s, big: o.big || 1, life: o.life || 1, stay: o.stay, dx: o.dx || 0 }); }

    let dtNow = 0, shake = 0, aspect = 1; const eye = new THREE.Vector3(), aim = new THREE.Vector3(), toEye = new THREE.Vector3(), toAim = new THREE.Vector3(); let set = false;
    const api = {
      scene, cam, S, boss: B, resize(a) { aspect = a; scene.background = sky(map.world, a > 1); cam.aspect = a; cam.updateProjectionMatrix(); }, snap() { set = false; }, say, burst, get look() { return look; },
      react(e) {
        const top = r.height() + r.y;
        switch (e.type) {
          case "size": { const kind = abs(e.tall) >= abs(e.wide) ? "tall" : "wide", n = e[kind]; if (!n || e.why === "food" && random() < .5) break; if (e.tall && e.wide && e.tall * e.wide < 0) { say((e.wide > 0 ? "SQUISH!" : "STRETCH!"), "#8dffcd", { big: 1.2 }); break; } say((n > 0 ? "+" : "") + n, n > 0 ? (kind === "tall" ? "#7fd4ff" : "#ffc078") : "#ff8093", { kind, big: n > 0 ? 1 : 1.1, dx: e.why === "food" ? r.x > 0 ? .8 : -.8 : 0 }); if (n > 0) { S.vsq += .8; S.happy = .7; } else { S.vsq -= 1.2; burst(12, r.x, top * .7, r.s, ["#ff9ec7", "#8fd3ff", "#ffffff", "#ffd23f"], { v: 4 }); } break; }
          case "gate": burst(e.good ? 16 : 6, r.x, 1.6, r.s, e.good ? ["#ffffff", C[e.d.kind] || C.swap, "#ffe14d"] : [C.bad, "#ffffff"], { v: 5, w: 2, h: 2 }); break;
          case "stage": if (e.up) { say(e.name, "#ffe14d", { big: 1.7, life: 1.7, dx: 0, y: top + .9 }); burst(26, r.x, top * .6, r.s, ["#ffe14d", "#ff4fa0", "#39c6ff", "#19c37d"], { v: 6 }); S.vsq += 1.4; } break;
          case "gem": burst(3, e.q.x, e.q.y + .7, e.q.s, ["#ff86c2", "#ffffff"], { v: 2.6, size: .1, life: .5 }); if (r.hero.perk.reach) { const k = e.q.x > r.x ? 0 : 1; if (abs(e.q.x - r.x) > .7) S.grab[k] = 1; } break;
          case "food": burst(5, e.at, 1, r.s, e.kind === "tall" ? ["#ff8a1f", "#3fae4e"] : ["#ff9ec7", "#39c6ff"], { v: 3, size: .12, life: .6 }); break;
          case "bump": shake = .35; S.wow = .6; S.vsq -= 2; say(pick(W.ouch, random), "#ffffff", { y: top + .7, big: .9 }); break;
          case "saved": say(W.saved, "#bfefff", { big: 1.2, life: 1.3 }); burst(14, r.x, top * .5, r.s, ["#bfefff", "#ffffff"], { v: 5 }); break;
          case "smash": shake = .4; say(pick(W.smash, random), "#ffe14d", { big: 1.6, y: 3.2, s: r.s + 1 }); say("+" + e.n + " gems", "#ff9ed0", { y: 1.6, big: .9, life: 1.3 }); burst(46, r.x, 1.4, e.q.s, world.wall, { w: 5.5, h: 2.6, v: 8, size: .42, fwd: 9, life: 1.5 }); S.happy = 1; break;
          case "crash": shake = .5; say(W.crash, "#ffffff", { big: 1.2, y: top + .8, life: 1.4 }); burst(26, r.x, 1.2, e.q.s, world.wall, { w: 3, h: 2, v: 5, size: .4, life: 1.2 }); S.vsq -= 4; S.wow = .9; break;
          case "wade": say(e.fly ? "Wheee!" : pick(W.wade, random), "#ffe14d", { big: 1.3 }); say("+" + e.n + " gems", "#ff9ed0", { y: 1.4, big: .9, life: 1.3 }); if (!e.fly) burst(22, r.x, .2, r.s + .6, [world.pool, "#ffffff"], { v: 6, up: 1.3 }); S.happy = 1; break;
          case "glub": say(W.glub, "#ffffff", { big: 1.2, y: 2.6, life: 1.5, stay: false }); burst(26, r.x, .2, r.s + .6, [world.pool, "#ffffff"], { v: 6, up: 1.3 }); S.wow = 1; break;
          case "glubs": burst(6, r.x, 0, r.s, ["#ffffff", GAME.mix(world.pool, "#ffffff", .5)], { v: 2.4, g: 5, size: .16 }); break;
          case "out": burst(14, r.x, .3, r.s, [world.pool, "#ffffff"], { v: 4 }); break;
          case "jump": { const q = map.items.find(q => q.type === "jump" && q.done && abs(q.s - r.s) < 2); if (q) q.squash = 1; S.vsq += 2.4; say("Boing!", "#ffe14d", { big: 1.1 }); break; }
          case "land": S.vsq -= 2.2; shake = .15; burst(10, r.x, .1, r.s, ["#ffffff", world.edge], { v: 3.4 }); break;
          case "tap": S.vsq += .25; shake = max(shake, .06); break;
          case "pow": shake = .8; B.fly = 0; B.far = e.far; say("KAPOW!", "#ffe14d", { big: 1.7, s: END + 3, x: 0, y: r.height() * .7 + 2, life: 1, stay: true }); burst(50, 0, B.size * 1.8, END + 3.5, ["#ffe14d", "#ff8a1f", "#ffffff", "#ff4fa0"], { v: 9, size: .3, life: 1.3 }); break;
          case "won": { const k = e.times - 1; tiles[k].glow = 1; shake = .5; say("x" + e.times + "!", "#ffe14d", { x: 0, y: 3.6, s: AWAY + TILE * (k + .5), big: 2.6, life: 1.6, stay: true }); burst(60, 0, 1, AWAY + TILE * (k + .5), rainbow, { v: 9, w: 4, size: .26, life: 1.7 }); break; }
          case "popped": burst(40, r.x, .8, r.s, ["#ffffff", "#ffd23f", "#8fd3ff", "#ff9ec7"], { v: 6 }); say(W.popped[0], "#ffffff", { big: 1.4, y: 2.4, life: 2 }); break;
        }
      },
      update(dt) {
        dtNow = dt; time += dt; const playing = r.phase === "run", H = GAME.height(S.tall);
        /* growing is springy */
        for (const [k, v] of [["tall", "vt"], ["wide", "vw"]]) { S[v] += ((r[k] - S[k]) * 95 - S[v] * 11) * dt; S[k] = max(0, S[k] + S[v] * dt); }
        S.vsq += (-S.squash * 190 - S.vsq * 12) * dt; S.squash = clamp(S.squash + S.vsq * dt, -.35, .35); const lean = clamp(r.slide / 13, -1, 1); S.vwob += ((lean - S.wob) * 60 - S.vwob * 5) * dt; S.wob += S.vwob * dt;
        for (const k of ["wow", "happy"]) S[k] = max(0, S[k] - dt); for (const i of [0, 1]) S.grab[i] = max(0, S.grab[i] - dt * 3.4); S.blink -= dt; if (S.blink < -2.5 - random() * 2) S.blink = .12;
        const won = r.phase === "won", legs = r.hero.shortLegs ? .62 : max(.5, H * .36), speed = playing ? map.speed * (r.slow > 0 ? .55 : 1) : 0; S.phase += min(17, speed * 1.5 / legs) * dt; pose.run += ((playing ? 1 : 0) - pose.run) * min(1, dt * 9);
        pose.phase = S.phase; pose.t = time; pose.wob = S.wob + (won ? sin(time * 9) * .3 : 0); pose.air = !!r.air; pose.fly = playing && r.y > .3 && !r.air; if (pose.fly) pose.run *= .7; pose.blink = S.blink > 0; pose.wow = S.wow > 0 || pose.air; pose.happy = S.happy > 0 || won; pose.cheer = won && r.clock > 1.0; pose.charge = r.phase === "boss" ? .35 + r.charge * .65 : 0; pose.fierce = !!pose.charge; pose.lookX = clamp(-lean, -1, 1);
        S.punch = r.phase === "punch" ? min(1, r.clock / .42) : r.phase === "fly" ? max(0, 1 - max(0, r.clock - .3) * 2.5) : 0; pose.punch = S.punch;
        clay.clear(); look = GAME.bodies[r.who](clay, S.tall, S.wide, pose); clay.show();
        root.position.set(r.x, r.y, -(r.s + S.punch * 1.1)); root.rotation.set(0, S.turn - lean * .22, 0); const sq = S.squash; root.scale.set(1 - sq * .55, 1 + sq, 1 - sq * .55); root.rotation.z = -lean * .1 * (r.hero.shortLegs ? .4 : 1); root.visible = r.phase !== "popped";
        if (bubble) { bubble.visible = r.shield > 0 && r.phase !== "won"; bubble.position.set(r.x, r.y + H * .5, -r.s); bubble.scale.set(r.half() + .75, H * .62, r.half() + .75); bubble.material.opacity = .1 + .09 * r.shield + sin(time * 5) * .02; }
        /* things on the track */
        for (const m of movers) { const d = m.q.s - r.s, on = d < m.near && d > -16; m.o.visible = on; if (on) m.fn(); }
        map.gems.forEach((q, i) => { const d = q.s - r.s; if (q.got || d < -3 || d > 84) { if (!q.off) { q.off = true; M.makeScale(0, 0, 0); gemMesh.setMatrixAt(i, M); } } else { q.off = false; place(gemMesh, i, q.x, q.y + .75 + sin(time * 3 + q.s) * .08, -q.s, time * 2.4 + q.s, q.high ? 1.35 : 1.1); } }); gemMesh.instanceMatrix.needsUpdate = true;
        scenery(r.phase === "fly" || won ? max(r.s, B.s) : r.s); floor.position.z = -r.s - 60; ripples().offset.y = time * .06;
        /* the boss */
        const big = clamp(H * .33, .9, 2.5); B.size += (big - B.size) * min(1, dt * 3); const gap = 2.6 + B.size * 1.5 + H * .12; if (B.fly == null) { B.s = END + gap + (r.phase === "boss" ? sin(time * 30) * .03 * r.charge : 0); B.y = abs(sin(time * 4)) * .12 * B.size; boss.rotation.set(sin(time * 4) * .05, sin(time * 2) * .12, 0); }
        else { B.fly += dt; const T = r.flight, u = min(1, B.fly / T), from = END + gap, to = AWAY + min(B.far - 1 + (B.far >= 10 ? .5 : 0), 9.5) * TILE + .2; B.s = lerp(from, to, u); B.y = 4 * (2.4 + B.far * .55) * u * (1 - u); boss.rotation.x = -u * PI * 2 * Math.round(1 + B.far * .4); if (u >= 1) { const v = B.fly - T; boss.rotation.x = -.0; B.y = abs(sin(v * 7)) * max(0, .8 - v) * 1.6; boss.rotation.z = sin(v * 5) * max(0, .5 - v * .3); } }
        boss.position.set(0, B.y, -B.s); boss.scale.setScalar(B.size); boss.visible = END - r.s < 100; tiles.forEach(t => { if (t.glow) { t.glow += dt; t.position.y = abs(sin(t.glow * 8)) * max(0, .5 - t.glow * .2); } });
        /* bits */
        for (let i = 0; i < BITS; i++) { const b = flying[i]; if (!b) continue; b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.w * dt; if (b.y < .1 && b.vy < 0 && abs(b.x) < HX) { b.y = .1; b.vy *= -.4; b.vx *= .7; b.vz *= .7; } const s = b.t > b.life ? 0 : b.size * min(1, (b.life - b.t) * 4); if (!s) flying[i] = null; E.set(b.r, b.r * .7, 0); Q.setFromEuler(E); M.compose(V.set(b.x, b.y, b.z), Q, Z.set(s, s, s * .5)); bits.setMatrixAt(i, M); } bits.instanceMatrix.needsUpdate = true;

        /* ----- the camera ----- */
        const v = cam.fov * PI / 360, fit = a => a / (2 * Math.tan(v) * aspect), slim = aspect < 1; let dist = max(5.6 + H * 1.05, fit(6.7)), hi = 1.5 + H * .74 + dist * .27 + (r.hero.up || 0) * GAME.girth(S.wide); const s = r.s, dip = r.pool && !r.hero.perk.fly ? r.y * .35 : r.y * .5;
        if (r.phase === "ready") { toEye.set(r.x * .4 + 2.2, hi * .8, -s + dist * .82); toAim.set(r.x * .3, H * .5, -s - 3); }
        else if (playing || r.phase === "popped") { toEye.set(r.x * .5, hi + dip, -s + dist); toAim.set(r.x * .42, H * .5 + .3 + dip, -s - 8 - H * .5); }
        else if (r.phase === "boss" || r.phase === "punch") { const d = max(6.5 + H * 1.35 + B.size * 2, fit(7.5 + H * .9)); toEye.set(d * .52, H * .55 + d * .24, -END + d * .62); toAim.set(0, H * .42, -END - gap * .5); }
        else if (r.phase === "fly" || r.clock < 1.05) { const d = max(11, fit(10)); toEye.set(3.5, B.y * .6 + 5.5 + d * .22, -B.s + d); toAim.set(0, B.y * .7 + .8, -B.s - 2); }
        else { const d = max(4.6 + H * 1.5, fit(3.2 + H * .72 + r.half() * (r.hero.perk.fly ? 2.6 : 1.2))); if (r.clock < 1.1) set = false; toEye.set(1.2, H * .62 + .6, -END - d); toAim.set(0, H * (slim ? .02 : .36) - (slim ? 1.1 : 0), -END); if (!slim && !duo) { toEye.x += d * .1; toAim.x = -d * .2; } }
        if (!set) { eye.copy(toEye); aim.copy(toAim); set = true; } else { const k = 1 - Math.exp(-dt * (r.phase === "fly" ? 7 : playing ? 9 : 5)), kz = playing ? 1 : k; eye.x += (toEye.x - eye.x) * k; eye.y += (toEye.y - eye.y) * k * .7; eye.z += (toEye.z - eye.z) * (playing ? 1 - Math.exp(-dt * 14) : kz); aim.x += (toAim.x - aim.x) * k; aim.y += (toAim.y - aim.y) * k; aim.z += (toAim.z - aim.z) * (playing ? 1 - Math.exp(-dt * 14) : kz); }
        shake = max(0, shake - dt); const j = calm ? 0 : shake * .35; cam.position.set(eye.x + (random() - .5) * j, eye.y + (random() - .5) * j, eye.z); cam.lookAt(aim); sun.position.set(cam.position.x * .2 - 5, 13, -s + 7); sun.target.position.set(0, 1, -s - 2); if (r.phase === "fly") { sun.position.z = -B.s + 7; sun.target.position.z = -B.s - 2; }
        for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const u = p.t / p.life, d = cam.position.distanceTo(V.set(p.x, p.y, -(p.stay ? p.s : p.s + (r.s - p.s)))), k = d * .115 * p.big * (slim ? .8 : .9) * (u < .15 ? .5 + u / .3 : 1); p.m.position.set((p.stay ? p.x : lerp(p.x, r.x, .5)) + p.dx, p.y + .5 + u * 1.1, -(p.stay ? p.s : r.s)); p.m.quaternion.copy(cam.quaternion); p.m.scale.set(k * 2.2, k * .69, 1); p.m.material.opacity = u > .7 ? (1 - u) / .3 : 1; if (u >= 1) { scene.remove(p.m); p.m.material.dispose(); pops.splice(i, 1); } }
        if (r.phase === "boss" && look?.fire && random() < .3 + r.charge) burst(1, r.x, H * .85, r.s + .8, ["#ff8a1f", "#ffd23f"], { v: 2, fwd: 5, size: .16, life: .5, g: -2 });
      },
      dispose() { trash.forEach(g => g.dispose()); body.dispose(); bits.dispose(); gemMesh.dispose(); props.forEach(p => p.a.dispose()); sun.shadow.map?.dispose(); }
    }; let look = null; scenery(0); return api;
  };
  GAME.tidyView = { label, words, arrows, thing, shape, sky };
}
