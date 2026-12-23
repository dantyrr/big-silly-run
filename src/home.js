/* THE PODIUM on the home screen: shows the runner you picked, growing and shrinking. Drag to stretch. Also makes the little pictures on the buttons. */
{
  const { clamp } = GAME.util, { sin, PI, max, min, tan } = Math;
  const podium = c => { c.can(0, -.4, 0, 1.7, .4, "#ffd23f", { w: 36, top: 1.58 }); c.can(0, -.9, 0, 2.1, .5, "#ff4fa0", { w: 40, top: 2.0 }); c.plain = true; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; c.ball(Math.cos(a) * 2.05, -.65, sin(a) * 2.05, .12, .12, .12, "#ffffff", { w: 8, h: 6 }); } c.plain = false; };
  const model = (scene, clay) => { const g = clay.live(), root = new THREE.Group(), a = new THREE.Mesh(g, GAME.look.toon), b = new THREE.Mesh(g, GAME.look.ink); a.castShadow = true; a.frustumCulled = b.frustumCulled = false; root.add(a, b); scene.add(root); return root; };
  GAME.createHome = () => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .3, 120), clay = new GAME.Clay(13000), sun = GAME.look.lights(scene), root = model(scene, clay), base = GAME.tidyView.thing(GAME.tidyView.shape("podium", podium), { receive: true }); scene.add(base); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 10, bottom: -4, near: 1, far: 40 }); sun.shadow.bias = -.0015; sun.shadow.normalBias = .03; sun.position.set(-5, 13, 9); sun.target.position.set(0, 1, 0); scene.add(sun.target);
    const S = { who: "larry", tall: 10, wide: 10, vt: 0, vw: 0, t: 0, demo: 0, held: false, hold: 0, goT: 10, goW: 10, wob: 0, turn: 0, blink: 1, hop: 0, d: 14, h: 3 }; let W = 1, H = 1, off = [0, 0, 1];
    return {
      scene, cam, S, hat: "none",
      set(who) { if (S.who === who) return; S.who = who; S.demo = 0; S.hold = 0; S.hop = 1; S.vt += 30; S.goT = S.goW = 10; S.tall = S.wide = 10; },
      world(i) { S.world = i; scene.background = GAME.tidyView.sky(i, W > H); },
      /* free = where on the screen the runner may stand: middle x, middle y (0 to 1) and how much of the height */
      size(w, h, free) { W = w; H = h; off = free; scene.background = GAME.tidyView.sky(S.world || 0, w > h); cam.aspect = w / h; cam.setViewOffset(w, h, (.5 - free[0]) * w, (.5 - free[1]) * h, w, h); cam.updateProjectionMatrix(); },
      drag(dx, dy) { S.held = true; S.hold = 4; S.goT = clamp(S.goT - dy * 260, 0, 230); S.goW = clamp(S.goW + dx * 260, 0, 230); }, drop() { S.held = false; },
      stage() { const n = S.tall + S.wide; let k = 0; GAME.nameAt.forEach((v, i) => { if (n >= v) k = i; }); return k; },
      update(dt) {
        S.t += dt; if (!S.held) { S.hold -= dt; if (S.hold <= 0) { S.demo += dt; const u = (1 - Math.cos(S.demo * .55)) / 2, v = 10 + 105 * u ** 1.4; S.goT += (v - S.goT) * min(1, dt * 3); S.goW += (v - S.goW) * min(1, dt * 3); } }
        for (const [k, v, g] of [["tall", "vt", "goT"], ["wide", "vw", "goW"]]) { S[v] += ((S[g] - S[k]) * 90 - S[v] * 9) * dt; S[k] = max(0, S[k] + S[v] * dt); }
        S.hop = max(0, S.hop - dt * 2); S.blink -= dt; if (S.blink < -.12) S.blink = 2 + Math.random() * 3; const y = S.hop * (1 - S.hop) * 3;
        clay.clear(); GAME.bodies[S.who](clay, S.tall, S.wide, { run: 0, phase: 0, t: S.t, wob: sin(S.t * 1.7) * .06, hat: this.hat, happy: S.held || S.hop > 0, wow: false, lookX: sin(S.t * .8) * .7, blink: S.blink < 0, grab: [0, 0], cheer: S.hop > 0 }); clay.show();
        root.position.y = y; root.rotation.y = sin(S.t * .5) * .45; base.rotation.y = S.t * .2;
        const h = GAME.height(S.tall) * (["ned", "bev", "gina"].includes(S.who) ? 1.12 : 1.04) + 1.3, half = max(2.2, GAME.girth(S.wide) * 2.2 + 1.6), v = tan(cam.fov * PI / 360), want = max(h / 2 / v / off[2], half / v / cam.aspect / (off[3] || .94)) + 1.5; S.d += (want - S.d) * min(1, dt * 4); S.h += (h - S.h) * min(1, dt * 4);
        const my = S.h / 2 - .85; cam.position.set(0, my + S.d * .1, S.d); cam.lookAt(0, my, 0);
      }
    };
  };
  /* Little pictures: a scene drawn onto a button */
  GAME.snap = (renderer, canvas, fill, { back = "#bfe6ff", tall = 2, y = 0, turn = .35 } = {}) => {
    const w = canvas.width, h = canvas.height, scene = new THREE.Scene(); scene.background = new THREE.Color(back); GAME.look.lights(scene); const clay = new GAME.Clay(13000), root = model(scene, clay); clay.clear(); const at = fill(clay); clay.show(); root.rotation.y = turn;
    const cam = new THREE.PerspectiveCamera(26, w / h, .1, 100), d = tall / 2 / tan(13 * PI / 180), yy = at ?? y; cam.position.set(0, yy + tall * .06, d); cam.lookAt(0, yy, 0); const pr = renderer.getPixelRatio(), full = new THREE.Vector3(); full.x = renderer.domElement.width; full.y = renderer.domElement.height;
    renderer.setScissorTest(true); renderer.setViewport(0, 0, w / pr, h / pr); renderer.setScissor(0, 0, w / pr, h / pr); renderer.render(scene, cam); canvas.getContext("2d").drawImage(renderer.domElement, 0, full.y - h, w, h, 0, 0, w, h); root.children[0].geometry.dispose();
  };
}
