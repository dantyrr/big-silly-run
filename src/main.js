/* THE GAME LOOP: buttons, fingers, keys, saving, and showing the right screen. */
{
  const $ = id => document.getElementById(id), { clamp } = GAME.util, B = GAME.balance, T = GAME.theme, A = GAME.audio, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, names = Object.keys(GAME.characters), body = document.body;
  /* ---------- saved on this device ---------- */
  const KEY = "silly-run.save", save = { gems: 0, top: 1, level: 1, who: "larry", who2: "betty", hat: "none", hats: ["none"], boost: { tall: 0, wide: 0 }, best: {}, mute: false };
  try { const old = JSON.parse(localStorage.getItem(KEY) || "{}"); for (const k in save) if (typeof old[k] === typeof save[k]) save[k] = old[k]; } catch {} if (!GAME.characters[save.who]) save.who = "larry"; if (!GAME.characters[save.who2]) save.who2 = "betty"; if (!GAME.hats[save.hat]) save.hat = "none";
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

  const canvas = $("game"); let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); } catch { body.innerHTML = "<p class='sorry'>This device can't draw 3D pictures in the browser. Try another browser or a newer device.</p>"; throw new Error("no 3D"); }
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = true; let sharp = Math.min(window.devicePixelRatio || 1, 2), W = 1, H = 1; R.setPixelRatio(sharp);
  const home = GAME.createHome(), huds = $("huds"); let mode = "home", seats = [], picking = 0, level = Math.min(save.level, save.top), last = 0, count = 0, overIn = 0, slowFrames = 0, frames = 0;
  const arrow = up => `<svg class="arrow${up ? "" : " flat"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l8 8h-5v6h5l-8 8-8-8h5V9H4z"/></svg>`, GEM = '<i class="gem"></i>', n = v => v.toLocaleString("en-US");

  function show(m) { mode = m; body.dataset.mode = m; for (const id of ["home", "shop", "paused", "over"]) $(id).hidden = id !== m && !(id === "home" && m === "shop"); huds.hidden = !["play", "paused", "over"].includes(m); $("pause").hidden = m !== "play"; layout(); }
  function layout() {
    W = innerWidth; H = innerHeight; R.setPixelRatio(sharp); R.setSize(W, H, false); const wide = W > H; body.classList.toggle("wide", wide);
    seats.forEach((p, i) => { p.box = seats.length === 1 ? [0, 0, W, H] : wide ? [i * W / 2, 0, W / 2, H] : [0, i * H / 2, W, H / 2]; p.view.resize(p.box[2] / p.box[3]); Object.assign(p.hud.style, { left: p.box[0] + "px", top: p.box[1] + "px", width: p.box[2] + "px", height: p.box[3] + "px" }); });
    if (mode === "home" || mode === "shop") { const p = $("home").querySelector(".panel").getBoundingClientRect(), t = $("home").querySelector("header").getBoundingClientRect(); if (wide) home.size(W, H, [p.left / W / 2, .54, .8, p.left / W * .92]); else { const a = t.bottom / H, b = p.top / H; home.size(W, H, [.5, (a + b) / 2 + .01, Math.max(.2, b - a)]); } }
  }
  addEventListener("resize", layout);

  /* ---------- home ---------- */
  const thumbs = {}; names.forEach(k => { const h = GAME.characters[k], b = document.createElement("button"); b.className = "runner"; b.innerHTML = `<canvas width="160" height="160"></canvas><span>${h.name}</span>`; b.setAttribute("aria-label", h.name); b.onclick = () => { A.start(); A.play("click"); pickRunner(k); }; $("runners").append(b); thumbs[k] = b; });
  function pickRunner(k) { if (picking === 2) save.who2 = k; else save.who = k; keep(); paintHome(); }
  const chosen = () => picking === 2 ? save.who2 : save.who;
  function paintHome() {
    const k = chosen(), h = GAME.characters[k], w = GAME.worldOf(level); home.set(k); home.hat = save.hat; home.world(w);
    names.forEach(q => { thumbs[q].classList.toggle("on", q === k); thumbs[q].setAttribute("aria-pressed", q === k); });
    $("about").innerHTML = `${h.text} <b>${h.power}.</b>`; $("levelName").textContent = "Level " + level; $("worldName").textContent = GAME.worlds[w].name + (save.best[level] ? " · best x" + save.best[level] : ""); $("down").disabled = level <= 1; $("up").disabled = level >= save.top;
    $("ask").textContent = picking ? `Player ${picking}, pick a runner` : ""; $("ask").hidden = !picking; body.classList.toggle("picking", !!picking); $("play").textContent = picking === 1 ? "Next" : picking === 2 ? "Race!" : "Play"; $("duo").hidden = $("extras").hidden = !!picking; $("levels").hidden = picking === 1; $("undo").hidden = !picking;
    $("purse").textContent = $("purse2").textContent = n(save.gems); for (const id of ["sound", "sound2"]) $(id).textContent = save.mute ? "Sound is off" : "Sound is on"; const w1 = GAME.worlds[w]; if (w1.color) body.style.setProperty("--sky", w1.fog);
  }
  function goHome() { clearSeats(); picking = 0; paintHome(); show("home"); A.music("home"); }
  $("down").onclick = () => { level = Math.max(1, level - 1); save.level = level; keep(); A.play("click"); paintHome(); }; $("up").onclick = () => { level = Math.min(save.top, level + 1); save.level = level; keep(); A.play("click"); paintHome(); };
  $("play").onclick = () => { A.start(); A.play("click"); if (picking === 1) { picking = 2; paintHome(); layout(); } else begin(picking === 2 ? 2 : 1); };
  $("duo").onclick = () => { A.start(); A.play("click"); picking = 1; paintHome(); layout(); }; $("undo").onclick = () => { A.play("click"); picking--; paintHome(); layout(); };
  for (const id of ["sound", "sound2"]) $(id).onclick = () => { A.start(); save.mute = !save.mute; A.mute(save.mute); keep(); paintHome(); A.play("click"); };

  /* ---------- shop ---------- */
  const hatButtons = {}; let hatsDrawn = false;
  function drawHats() { if (hatsDrawn) return; hatsDrawn = true; for (const [k, h] of Object.entries(GAME.hats)) { const b = document.createElement("button"); b.className = "hat"; b.innerHTML = `<canvas width="132" height="132"></canvas><span>${h.name}</span><em></em>`; b.onclick = () => buyHat(k); $("hats").append(b); hatButtons[k] = b; GAME.snap(R, b.firstChild, c => { c.ball(0, -.95, 0, 1, 1, 1, "#ffd0a6"); if (GAME.hatShapes[k]) GAME.hatShapes[k](c, .4); }, { back: "#d9f1ff", tall: k === "bunny" ? 4.4 : 3.7, y: k === "bunny" ? .3 : 0 }); } }
  function paintShop() {
    paintHome(); for (const [k, b] of Object.entries(hatButtons)) { const own = save.hats.includes(k), h = GAME.hats[k]; b.classList.toggle("on", save.hat === k); b.classList.toggle("poor", !own && save.gems < h.price); b.lastChild.innerHTML = save.hat === k ? "Wearing" : own ? "Wear" : GEM + n(h.price); }
    $("boosts").innerHTML = ""; for (const [k, q] of Object.entries(B.boosts)) { const have = save.boost[k], price = q.price * 2 ** have, full = have >= q.max, b = document.createElement("button"); b.className = "boost " + k + (full ? " full" : save.gems < price ? " poor" : ""); b.innerHTML = `${arrow(k === "tall")}<b>${q.name}</b><span>${have ? `now +${have * q.each}` : "not yet"}${full ? "" : `, next +${(have + 1) * q.each}`}</span><em>${full ? "All done!" : GEM + n(price)}</em>`; b.onclick = () => { if (full) return; if (save.gems < price) return no(b); save.gems -= price; save.boost[k]++; keep(); A.play("buy"); paintShop(); }; $("boosts").append(b); }
  }
  const no = b => { A.play("no"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); };
  function buyHat(k) { if (!save.hats.includes(k)) { if (save.gems < GAME.hats[k].price) return no(hatButtons[k]); save.gems -= GAME.hats[k].price; save.hats.push(k); A.play("buy"); } else A.play("click"); save.hat = k; keep(); paintShop(); }
  $("toShop").onclick = () => { A.start(); A.play("click"); show("shop"); drawHats(); paintShop(); }; $("shopDone").onclick = () => { A.play("click"); show("home"); };

  /* ---------- a run ---------- */
  function clearSeats() { seats.forEach(p => { p.view.dispose(); p.hud.remove(); }); seats = []; }
  function begin(players) {
    clearSeats(); const who = players === 2 ? [save.who, save.who2] : [save.who], boost = Object.fromEntries(Object.entries(B.boosts).map(([k, q]) => [k, save.boost[k] * q.each]));
    seats = who.map((k, i) => { const r = GAME.createRun({ level, who: k, boost }), hud = document.createElement("div"); hud.className = "hud"; hud.innerHTML = `<div class="top"><span class="chip tall">${arrow(true)}<b></b></span><span class="chip wide">${arrow(false)}<b></b></span><span class="chip gems">${GEM}<b></b></span></div><div class="way"><i></i><em></em></div><div class="next"></div><div class="big"></div><div class="meter"><i></i></div>`; huds.append(hud); const q = s => hud.querySelector(s); return { i, r, hud, view: GAME.createView(r, { hat: save.hat, calm, duo: players === 2 }), el: { tall: q(".tall b"), wide: q(".chip.wide b"), gems: q(".gems b"), way: q(".way i"), next: q(".next"), big: q(".big"), meter: q(".meter i"), box: q(".meter") }, was: {}, hold: null, keys: 0, done: false, out: 0 }; });
    count = players === 2 ? 3.99 : 0; overIn = 0; huds.classList.toggle("two", players === 2); show("play"); A.music(GAME.worlds[GAME.worldOf(level)].song); seats.forEach(p => { p.view.update(.016); });
  }
  const set = (p, k, v, how) => { if (p.was[k] === v) return; p.was[k] = v; how(v); }, bop = e => { e.classList.remove("bop"); void e.offsetWidth; e.classList.add("bop"); };
  function hud(p) {
    const { r, el } = p, boss = r.phase === "boss"; set(p, "tall", r.tall, v => { el.tall.textContent = v; bop(el.tall.parentNode); }); set(p, "wide", r.wide, v => { el.wide.textContent = v; bop(el.wide.parentNode); }); set(p, "gems", r.gems, v => { el.gems.textContent = v; });
    set(p, "way", Math.round(r.s / r.map.end * 200), v => { el.way.style.width = v / 2 + "%"; });
    const q = r.phase === "run" && !r.pool ? r.next() : null, ok = q && r.fits(q); set(p, "next", q && q.s - r.s < 75 ? q.type + q.need + ok : "", v => { el.next.className = "next" + (v ? " on" : "") + (ok ? " ok" : ""); if (v) el.next.innerHTML = `${q.type === "wall" ? "Wall" : "Pool"} ahead: ${q.type === "pool" && r.hero.perk.fly ? "fly over it!" : `${arrow(q.type === "pool")}<b>${q.type === "wall" ? Math.ceil(q.need / (r.hero.perk.smash || 1)) : q.need}</b>${ok ? "You fit!" : ""}`}`; });
    const text = count > 0 ? String(Math.ceil(count)) : r.phase === "ready" ? T.words.ready : boss ? T.words.tap : p.out > 0 && seats.length > 1 ? "" : ""; set(p, "big", text, v => { el.big.textContent = v; el.big.className = "big" + (v ? " on" : "") + (boss ? " tap" : "") + (count > 0 ? " num" : ""); }); set(p, "box", boss, v => el.box.classList.toggle("on", v)); if (boss) el.meter.style.width = r.charge * 100 + "%";
  }
  function heard(p, e) {
    p.view.react(e); const r = p.r;
    switch (e.type) {
      case "size": if (e.why === "food") break; if (e.tall * e.wide < 0) A.play("swap"); else if (e.tall + e.wide > 0) A.play("grow"); else if (e.tall + e.wide < 0) A.play("shrink"); break;
      case "food": A.play("munch"); break; case "gem": A.play("gem"); break; case "stage": if (e.up) A.play("stage"); break; case "bump": A.play("bonk"); break; case "saved": A.play("boing"); break; case "smash": A.play("smash"); break; case "crash": A.play("crash"); break;
      case "wade": A.play(e.fly ? "whee" : "splash"); break; case "glub": A.play("splash"); break; case "glubs": A.play("glub"); break; case "jump": A.play("boing"); A.play("whee"); break; case "land": A.play("land"); break; case "boss": A.play("boss"); break; case "tap": A.play("tap", r.charge); break; case "punch": A.play("wind"); break; case "pow": A.play("pow"); break; case "won": A.play("won"); break; case "popped": A.play("lose"); break;
    }
    if (navigator.vibrate && !save.mute && ["bump", "crash", "smash", "pow"].includes(e.type)) navigator.vibrate(e.type === "pow" ? 60 : 25);
  }
  function finish() {
    const two = seats.length > 1, rows = seats.map(p => { const r = p.r, won = r.phase === "won", prize = won ? r.prize : r.gems; return { p, r, won, prize }; }); let total = 0; rows.forEach(q => { total += q.prize; }); save.gems += total;
    const anyWon = rows.some(q => q.won), far = Math.max(0, ...rows.map(q => q.won ? q.r.times : 0)), record = anyWon && far > (save.best[level] || 0); if (anyWon) { if (record) save.best[level] = far; if (level === save.top) save.top = level + 1; } keep();
    const [a, b] = rows, receipt = (q, i) => `<dl${two ? ` class="p${i + 1}"` : ""}>${two ? `<dt class="who">Player ${i + 1}, ${q.r.hero.name}</dt>` : ""}<dt>Gems you picked up</dt><dd>${GEM}${q.r.gems}</dd>${q.won ? `<dt>The boss flew to</dt><dd class="x">x${q.r.times}</dd><dt class="sum">${q.r.gems} × ${q.r.times} =</dt><dd class="sum">${GEM}${n(q.prize)}</dd>` : `<dt class="sum">You keep them all</dt><dd class="sum">${GEM}${q.prize}</dd>`}</dl>`;
    if (two) { $("overTitle").textContent = a.prize === b.prize ? "It's a tie!" : `Player ${a.prize > b.prize ? 1 : 2} wins!`; $("overNote").textContent = "Most gems wins the race."; }
    else { $("overTitle").textContent = a.won ? T.words.win[level % T.words.win.length] : T.words.popped[0]; $("overNote").textContent = a.won ? `${a.r.stage() ? `You turned into ${a.r.hero.names[a.r.stage()]}!` : "Grow bigger and see what happens to " + a.r.hero.name.split(" ").pop() + "!"}${record && far < 10 ? " New best!" : far === 10 ? " Biggest punch possible!" : ""}` : "Blue and orange gates make you grow. Red ones shrink you."; }
    $("receipts").innerHTML = rows.map(receipt).join("") + `<p class="purse">Your gems: ${GEM}<b>${n(save.gems)}</b></p>`; $("next").textContent = anyWon ? "Next level" : "Try again"; $("again").hidden = !anyWon; body.classList.toggle("race", two); show("over");
  }
  $("next").onclick = () => { A.play("click"); if ($("next").textContent === "Next level") { level++; save.level = level; keep(); } begin(seats.length); }; $("again").onclick = $("retry").onclick = () => { A.play("click"); begin(seats.length); }; $("homeBtn").onclick = $("leave").onclick = () => { A.play("click"); goHome(); };
  const pause = on => { if (on && mode === "play") show("paused"); else if (!on && mode === "paused") { show("play"); } }; $("pause").onclick = () => { A.play("click"); pause(true); }; $("resume").onclick = () => { A.play("click"); pause(false); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); A.pause(document.hidden); last = 0; });

  /* ---------- fingers, mouse and keys ---------- */
  const start = p => { if (count <= 0 && p.r.phase === "ready") p.r.go(); }, seatAt = e => seats.find(p => e.clientX >= p.box[0] && e.clientX < p.box[0] + p.box[2] && e.clientY >= p.box[1] && e.clientY < p.box[1] + p.box[3]) || seats[0], span = p => Math.min(p.box[2], 560) * .74, fingers = new Map(); let stretch = null;
  canvas.addEventListener("pointerdown", e => {
    A.start(); if (mode === "home") { stretch = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch {} return; } if (mode !== "play") return; e.preventDefault(); const p = seatAt(e); try { canvas.setPointerCapture(e.pointerId); } catch {}
    fingers.set(e.pointerId, { p, x: e.clientX, goal: p.r.goal }); start(p); p.r.tap();
  });
  canvas.addEventListener("pointermove", e => {
    if (stretch?.id === e.pointerId && mode === "home") { const k = Math.min(W, H); home.drag((e.clientX - stretch.x) / k, (e.clientY - stretch.y) / k); stretch.x = e.clientX; stretch.y = e.clientY; A.play("stretch", (home.S.goT + home.S.goW) / 460); return; }
    if (mode !== "play") return; const f = fingers.get(e.pointerId); if (f) { const m = GAME.HALF; f.goal = clamp(f.goal + (e.clientX - f.x) / span(f.p) * m * 2, -m, m); f.x = e.clientX; f.p.r.steer(f.goal); } else if (e.pointerType === "mouse" && seats.length === 1) { const p = seats[0]; p.r.steer((e.clientX / W - .5) * 2 * GAME.HALF * Math.max(1, W / 620)); }
  });
  const up = e => { fingers.delete(e.pointerId); if (stretch?.id === e.pointerId) { stretch = null; home.drop(); } }; for (const t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, up); canvas.addEventListener("contextmenu", e => e.preventDefault()); document.addEventListener("gesturestart", e => e.preventDefault()); canvas.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  const held = new Set(); addEventListener("keydown", e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code; held.add(k); if (mode === "paused" && k === "Escape") return pause(false); if (mode !== "play") return; if (k === "Escape" || k === "KeyP") return pause(true); if (!/^(Arrow|Key[ADWS]|Space|Enter)/.test(k)) return; e.preventDefault(); A.start();
    const p = seats.length > 1 ? seats[/^(Arrow|Enter)/.test(k) ? 1 : 0] : seats[0]; start(p); p.r.tap();
  }); addEventListener("keyup", e => held.delete(e.code)); addEventListener("blur", () => { held.clear(); fingers.clear(); });
  function keys(p, dt) { const a = seats.length > 1, L = !a ? held.has("ArrowLeft") || held.has("KeyA") : held.has(p.i ? "ArrowLeft" : "KeyA"), Rt = !a ? held.has("ArrowRight") || held.has("KeyD") : held.has(p.i ? "ArrowRight" : "KeyD"); if (L !== Rt) p.r.steer(p.r.goal + (L ? -1 : 1) * 9.5 * dt); }

  /* ---------- every picture ---------- */
  function draw(scene, cam, box) { R.setScissorTest(true); R.setViewport(box[0], H - box[1] - box[3], box[2], box[3]); R.setScissor(box[0], H - box[1] - box[3], box[2], box[3]); R.render(scene, cam); }
  function step(dt) {
    if (count > 0) { const b = Math.ceil(count); count -= dt; if (Math.ceil(count) !== b) A.play(count > 0 ? "count" : "go"); if (count <= 0) seats.forEach(p => p.r.go()); }
    let open = 0; for (const p of seats) { keys(p, dt); p.r.update(dt); const list = p.r.events.splice(0); for (const e of list) heard(p, e); p.view.update(dt); hud(p); if (p.r.phase === "won" && p.r.clock > 2.3 || p.r.phase === "popped" && p.r.clock > 1.5) p.done = true; if (!p.done) open++; } if (!open && mode === "play") finish();
  }
  function frame(now) {
    requestAnimationFrame(frame); const raw = last ? (now - last) / 1000 : 1 / 60, dt = Math.min(1 / 20, raw); last = now; if (document.hidden) return;
    if (raw < .2 && ["play", "home"].includes(mode)) { frames++; if (raw > .027) slowFrames++; if (frames > 100) { if (slowFrames > 60 && sharp > 1) { sharp = Math.max(1, sharp - .35); layout(); } frames = slowFrames = 0; } }
    if (mode === "play") { const bits = Math.ceil(dt / .026); for (let i = 0; i < bits; i++) if (mode === "play") step(dt / bits); } else if (mode === "over") for (const p of seats) p.view.update(dt), p.r.clock += dt;
    if (mode === "home" || mode === "shop") { home.update(dt); const s = home.stage(), t = GAME.characters[home.S.who].names[s]; if ($("stageName").textContent !== t) { $("stageName").textContent = t; bop($("stageName")); } draw(home.scene, home.cam, [0, 0, W, H]); } else for (const p of seats) draw(p.view.scene, p.view.cam, p.box);
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && document.querySelector('link[rel="manifest"]')) navigator.serviceWorker.register("sw.js").catch(() => {});
  document.title = T.title; $("home").querySelector("h1").textContent = T.title; A.mute(save.mute); GAME.debug = { get seats() { return seats; }, save, home, begin(l, who, two) { level = l; if (who) save.who = who; begin(two ? 2 : 1); }, get mode() { return mode; }, R, step, freeze(v) { held.clear(); mode = v ? "still" : "play"; } };
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('800 16px "Nunito"')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve();
  fonts.then(() => { paintHome(); show("home"); A.music("home"); requestAnimationFrame(frame); let i = 0; const one = () => { const k = names[i++]; if (!k) return; const back = ["#ffe08a", "#ffc1dc", "#c8f0a8", "#e6c6ff", "#bfe6ff", "#ffd0a8", "#ffb9b0", "#b8f0e2"][i - 1]; GAME.snap(R, thumbs[k].firstChild, c => { const J = GAME.bodies[k](c, 26, 26, { run: 0, phase: 0, t: .4, wob: 0, hat: "none", happy: true, grab: [0, 0], lookX: .2 }); return Math.min(J.top || 9, GAME.height(26)) - .55; }, { back, tall: k === "mo" ? 2.9 : k === "bev" ? 2.9 : 2.1 }); layout(); requestAnimationFrame(one); }; requestAnimationFrame(one); });
}
