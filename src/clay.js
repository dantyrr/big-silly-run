/* CLAY. A little sculpting tool: balls, tubes and boxes go into one 3D shape. The runners are sculpted again for every picture, so they can grow and change in any way. */
{
  const cache = {}, tint = hex => cache[hex] || (cache[hex] = (() => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; })());
  const wrap = {}; const circle = n => wrap[n] || (wrap[n] = Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI * 2), Math.sin(i / n * Math.PI * 2)]));
  const parse = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  /* mix two colors. Rounded to 24 steps so the color list stays short */
  GAME.mix = (a, b, t) => { t = Math.round(Math.max(0, Math.min(1, t)) * 24) / 24; if (t === 0) return a; if (t === 1) return b; const p = parse(a), q = parse(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  GAME.Clay = class {
    constructor(max = 16000) {
      this.max = max; this.pos = new Float32Array(max * 3); this.nor = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.out = new Float32Array(max * 3); this.idx = new Uint32Array(max * 6); this.clear();
    }
    clear() { this.n = this.m = 0; this.plain = false; this.M = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; this.N = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.stack = []; return this; }
    /* Move, turn and scale everything until pop(). s is one number or [x, y, z] */
    push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
      this.stack.push([this.M, this.N]); const m = this.M, [sx, sy, sz] = s.length ? s : [s, s, s], cx = Math.cos(rx), nx = Math.sin(rx), cy = Math.cos(ry), ny = Math.sin(ry), cz = Math.cos(rz), nz = Math.sin(rz);
      const r = [cy * cz + ny * nx * nz, -cy * nz + ny * nx * cz, ny * cx, cx * nz, cx * cz, -nx, -ny * cz + cy * nx * nz, ny * nz + cy * nx * cz, cy * cx], q = [r[0] * sx, r[1] * sy, r[2] * sz, r[3] * sx, r[4] * sy, r[5] * sz, r[6] * sx, r[7] * sy, r[8] * sz], o = new Array(12);
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) o[i * 3 + j] = m[i * 3] * q[j] + m[i * 3 + 1] * q[3 + j] + m[i * 3 + 2] * q[6 + j]; o[9 + i] = m[i * 3] * x + m[i * 3 + 1] * y + m[i * 3 + 2] * z + m[9 + i]; }
      this.M = o; this.N = [o[4] * o[8] - o[5] * o[7], o[5] * o[6] - o[3] * o[8], o[3] * o[7] - o[4] * o[6], o[2] * o[7] - o[1] * o[8], o[0] * o[8] - o[2] * o[6], o[1] * o[6] - o[0] * o[7], o[1] * o[5] - o[2] * o[4], o[2] * o[3] - o[0] * o[5], o[0] * o[4] - o[1] * o[3]]; return this;
    }
    pop() { [this.M, this.N] = this.stack.pop(); return this; }
    /* where a point ends up */
    spot(x, y, z) { const m = this.M; return [m[0] * x + m[1] * y + m[2] * z + m[9], m[3] * x + m[4] * y + m[5] * z + m[10], m[6] * x + m[7] * y + m[8] * z + m[11]]; }
    v(x, y, z, a, b, c, col, ox = a, oy = b, oz = c) {
      if (this.n >= this.max) return this.n - 1; const i = this.n * 3, m = this.M, q = this.N; this.pos[i] = m[0] * x + m[1] * y + m[2] * z + m[9]; this.pos[i + 1] = m[3] * x + m[4] * y + m[5] * z + m[10]; this.pos[i + 2] = m[6] * x + m[7] * y + m[8] * z + m[11];
      let nx = q[0] * a + q[1] * b + q[2] * c, ny = q[3] * a + q[4] * b + q[5] * c, nz = q[6] * a + q[7] * b + q[8] * c, l = 1 / (Math.hypot(nx, ny, nz) || 1); this.nor[i] = nx * l; this.nor[i + 1] = ny * l; this.nor[i + 2] = nz * l;
      if (ox !== a || oy !== b || oz !== c) { nx = q[0] * ox + q[1] * oy + q[2] * oz; ny = q[3] * ox + q[4] * oy + q[5] * oz; nz = q[6] * ox + q[7] * oy + q[8] * oz; l = 1 / (Math.hypot(nx, ny, nz) || 1); } if (this.plain) l = 0; this.out[i] = nx * l; this.out[i + 1] = ny * l; this.out[i + 2] = nz * l;   // plain = no ink line
      this.col[i] = col[0]; this.col[i + 1] = col[1]; this.col[i + 2] = col[2]; return this.n++;
    }
    tri(a, b, c) { const i = this.m; if (i + 3 > this.idx.length) return; this.idx[i] = a; this.idx[i + 1] = b; this.idx[i + 2] = c; this.m += 3; }
    /* An egg shape. o.w, o.h = smoothness, o.from/o.to = only a slice from the top (0) to the bottom (1) */
    ball(x, y, z, rx, ry = rx, rz = rx, color = "#ffffff", o = {}) {
      const w = o.w || 14, h = o.h || 10, c = tint(color), ring = circle(w), from = o.from || 0, to = o.to ?? 1, base = this.n;
      for (let j = 0; j <= h; j++) { const a = (from + (to - from) * j / h) * Math.PI, y1 = Math.cos(a), s = Math.sin(a); for (let i = 0; i <= w; i++) { const X = ring[i][0] * s, Z = ring[i][1] * s; this.v(x + X * rx, y + y1 * ry, z + Z * rz, X / rx, y1 / ry, Z / rz, c); } }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = base + j * (w + 1) + i, b = a + w + 1; this.tri(a, a + 1, b); this.tri(b, a + 1, b + 1); } return this;
    }
    /* A tube along points. rad = one size per point (or [side, front]), cols = one color per point. o.flat = flat ends, o.open = only the first end flat (a skirt) */
    tube(pts, rad, cols, o = {}) {
      const w = o.w || 12, ring = circle(w), L = pts.length, front = o.front || [0, 0, 1], one = typeof cols === "string", cutA = o.flat || o.open, P = [], base = this.n; let side = [1, 0, 0], fr = front, t = [0, 1, 0];
      const add = (p, a, b, col, tilt, push = 0) => P.push([p[0] + t[0] * push, p[1] + t[1] * push, p[2] + t[2] * push, a, b, side, fr, t, tilt, col]);
      for (let i = 0; i < L; i++) {
        let i0 = Math.max(0, i - 1), i1 = Math.min(L - 1, i + 1), d; const len = () => Math.hypot(pts[i1][0] - pts[i0][0], pts[i1][1] - pts[i0][1], pts[i1][2] - pts[i0][2]); d = len(); if (d < 1e-5) { i0 = Math.max(0, i0 - 1); i1 = Math.min(L - 1, i1 + 1); d = len() || 1; }
        t = [(pts[i1][0] - pts[i0][0]) / d, (pts[i1][1] - pts[i0][1]) / d, (pts[i1][2] - pts[i0][2]) / d]; let f = front; if (Math.abs(t[0] * f[0] + t[1] * f[1] + t[2] * f[2]) > .97) f = o.spare || [0, 1, 0];
        side = [t[1] * f[2] - t[2] * f[1], t[2] * f[0] - t[0] * f[2], t[0] * f[1] - t[1] * f[0]]; const l = 1 / Math.hypot(...side); side = side.map(v => v * l); fr = [side[1] * t[2] - side[2] * t[1], side[2] * t[0] - side[0] * t[2], side[0] * t[1] - side[1] * t[0]];
        const g = k => { const r = typeof rad === "number" ? rad : rad[k]; return r.length ? r : [r, r]; }, [a, b] = g(i), slope = (g(i1)[0] - g(i0)[0]) / d, c = one ? cols : cols[i];
        if (i === 0) { if (cutA) add(pts[0], a, b, c, "start"); else for (const q of [1.5, .95, .45]) add(pts[0], a * Math.cos(q), b * Math.cos(q), c, -Math.tan(q), -Math.min(a, b) * Math.sin(q)); }
        add(pts[i], a, b, c, -slope); if (i === L - 1) { if (o.flat) add(pts[i], a, b, c, "end"); else for (const q of [.45, .95, 1.5]) add(pts[i], a * Math.cos(q), b * Math.cos(q), c, Math.tan(q), Math.min(a, b) * Math.sin(q)); }
      }
      for (const [x, y, z, a, b, S, F, T, tilt, col] of P) for (let i = 0; i <= w; i++) {
        const C = ring[i][0], N = ring[i][1], ea = C / (a || 1e-4), eb = N / (b || 1e-4), l = 1 / (Math.hypot(ea, eb) || 1); let nx = (S[0] * ea + F[0] * eb) * l, ny = (S[1] * ea + F[1] * eb) * l, nz = (S[2] * ea + F[2] * eb) * l; const ox = nx, oy = ny, oz = nz;
        if (typeof tilt === "number") { nx += T[0] * tilt; ny += T[1] * tilt; nz += T[2] * tilt; } else { const q = tilt === "end" ? 1 : -1; nx = T[0] * q; ny = T[1] * q; nz = T[2] * q; }
        const c = tint(typeof col === "function" ? col(i / w) : col); if (typeof tilt === "number") this.v(x + S[0] * C * a + F[0] * N * b, y + S[1] * C * a + F[1] * N * b, z + S[2] * C * a + F[2] * N * b, nx, ny, nz, c); else this.v(x + S[0] * C * a + F[0] * N * b, y + S[1] * C * a + F[1] * N * b, z + S[2] * C * a + F[2] * N * b, nx, ny, nz, c, ox + nx, oy + ny, oz + nz);
      }
      const rows = P.length, W = w + 1, lo = cutA ? 1 : 0, hi = o.flat ? rows - 2 : rows - 1; for (let j = lo; j < hi; j++) for (let i = 0; i < w; i++) { const a = base + j * W + i, b = a + W; this.tri(a, b, a + 1); this.tri(b, b + 1, a + 1); }
      if (cutA) for (let i = 1; i < w - 1; i++) this.tri(base, base + i, base + i + 1); if (o.flat) { const e = base + (rows - 1) * W; for (let i = 1; i < w - 1; i++) this.tri(e, e + i + 1, e + i); } return this;
    }
    /* A bendy arm or leg from A through K (elbow, knee) to C. prof = [[0..1, size], ...], parts = [[until, color, extra size], ...] */
    limb(A, K, C, prof, parts, o = {}) {
      const n = o.n || 11, q = [0, 1, 2].map(i => 2 * K[i] - (A[i] + C[i]) / 2), pts = [], rad = [], cols = [], at = t => [0, 1, 2].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * q[i] + t * t * C[i]);
      const size = t => { let i = 0; while (i < prof.length - 2 && t > prof[i + 1][0]) i++; const [a, x] = prof[i], [b, y] = prof[i + 1]; return GAME.util.lerp(x, y, GAME.util.smooth((t - a) / (b - a))); };
      let p = 0; const add = (t, k) => { pts.push(at(t)); rad.push(size(t) + (parts[k][2] || 0)); cols.push(parts[k][1]); };
      for (let i = 0; i <= n; i++) { const t = i / n; while (p < parts.length - 1 && t >= parts[p][0]) { add(parts[p][0], p); p++; add(parts[p - 1][0], p); } add(t, p); } return this.tube(pts, rad, cols, o);
    }
    /* A smooth tube through a few points */
    curve(K, R, color, o = {}) {
      const pts = [], rad = [], cols = [], n = o.n || 4, N = K.length; for (let i = 0; i < N - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, A = K[Math.max(0, i - 1)], B = K[i], C = K[i + 1], E = K[Math.min(N - 1, i + 2)], f = d => .5 * (2 * B[d] + (C[d] - A[d]) * t + (2 * A[d] - 5 * B[d] + 4 * C[d] - E[d]) * t * t + (3 * B[d] - A[d] - 3 * C[d] + E[d]) * t ** 3); pts.push([f(0), f(1), f(2)]); rad.push(R[i].length ? R[i].map((v, d) => v + (R[i + 1][d] - v) * t) : R[i] + (R[i + 1] - R[i]) * t); }
      pts.push(K[N - 1]); rad.push(R[N - 1]); if (typeof color === "function") { pts.forEach((_, i) => cols.push(color(i))); color = cols; } return this.tube(pts, rad, color, o);
    }
    cone(x, y, z, r, h, color, o = {}) { return this.tube([[x, y, z], [x, y + h * .5, z], [x, y + h, z]], [r, r * .5 + (o.top || 0) * .5, o.top || .001], color, { flat: true, w: 10, ...o }); }
    can(x, y, z, r, h, color, o = {}) { return this.tube([[x, y, z], [x, y + h, z]], [r, o.top ?? r], color, { flat: true, w: 16, ...o }); }
    ring(x, y, z, R, r, color, o = {}) { const n = o.n || 22, pts = [], from = o.from || 0, to = o.to ?? 1; for (let i = 0; i <= n; i++) { const a = (from + (to - from) * i / n) * Math.PI * 2; pts.push(o.up ? [x + Math.cos(a) * R, y + Math.sin(a) * R, z] : [x + Math.cos(a) * R, y, z + Math.sin(a) * R]); } return this.tube(pts, pts.map(() => r), color, { w: 8, front: o.up ? [0, 0, 1] : [0, 1, 0], ...o }); }
    box(x, y, z, w, h, d, color, o = {}) {
      const c = tint(color), top = o.top ? tint(o.top) : c, X = w / 2, Y = h / 2, Z = d / 2; for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) {
        const b = this.n; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = n[0] + u[0] * i + v[0] * j, e = n[1] + u[1] * i + v[1] * j, f = n[2] + u[2] * i + v[2] * j; this.v(x + a * X, y + e * Y, z + f * Z, ...n, n[1] > 0 ? top : c, a, e, f); } this.tri(b, b + 1, b + 2); this.tri(b, b + 2, b + 3);
      } return this;
    }
    /* A flat sheet seen from both sides */
    sheet(pts, color) { const c = tint(color), u = pts[1].map((v, i) => v - pts[0][i]), w = pts[2].map((v, i) => v - pts[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const k of [1, -1]) { const b = this.n; for (const p of pts) this.v(p[0], p[1], p[2], n[0] * k, n[1] * k, n[2] * k, c); for (let i = 1; i < pts.length - 1; i++) k > 0 ? this.tri(b, b + i, b + i + 1) : this.tri(b, b + i + 1, b + i); } return this; }
    /* Turn it into a finished shape that never changes */
    bake() { const g = new THREE.BufferGeometry(), a = (n, v) => g.setAttribute(n, new THREE.BufferAttribute(v.slice(0, this.n * 3), 3)); a("position", this.pos); a("normal", this.nor); a("color", this.col); a("outward", this.out); g.setIndex(new THREE.BufferAttribute(this.idx.slice(0, this.m), 1)); return g; }
    /* A shape that can be sculpted again and again: call show() after each time */
    live() { const g = this.g = new THREE.BufferGeometry(); for (const [n, v] of [["position", this.pos], ["normal", this.nor], ["color", this.col], ["outward", this.out]]) g.setAttribute(n, new THREE.BufferAttribute(v, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(this.idx, 1).setUsage(THREE.DynamicDrawUsage)); return g; }
    show() { for (const n of ["position", "normal", "color", "outward"]) { const a = this.g.attributes[n]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 3); a.needsUpdate = true; } const i = this.g.index; i.clearUpdateRanges(); i.addUpdateRange(0, this.m); i.needsUpdate = true; this.g.setDrawRange(0, this.m); }
  };
  GAME.sculpt = (fn, ...a) => { const c = sculptor.clear(); fn(c, ...a); return c.bake(); }; const sculptor = new GAME.Clay(30000);
}
