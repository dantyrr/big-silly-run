/* THE PEN: draws like a brush and a bottle of ink. Every shape gets a flat color and an ink line that is thin on one side and fat on the other.
   y goes UP, 0 is the ground. Shapes are lists of [x, y] points joined by smooth curves; [x, y, 1] makes a sharp corner. */
{
  const { sin, cos, PI, hypot, max, min, atan2, round } = Math;
  const hash = (i, s) => { const v = sin(i * 127.1 + s * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  GAME.mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return "#" + A.map((v, i) => round(v + (B[i] - v) * max(0, min(1, t))).toString(16).padStart(2, "0")).join(""); };
  GAME.Pen = class {
    /* lw = how fat the ink line is, in pixels */
    constructor(ctx, x, y, scale, lw = 4, o = {}) { this.c = ctx; this.m = [scale, 0, 0, -scale, x, y]; this.lw = lw; this.ink = o.ink || GAME.theme.ink; this.wob = o.wob ?? 0; this.seed = o.seed || 0; this.n = 0; this.stack = []; this.batch = null; }
    get k() { return hypot(this.m[0], this.m[1]); }
    push(x = 0, y = 0, rot = 0, sx = 1, sy = sx) { const [a, b, c, d, e, f] = this.m, C = cos(rot), S = sin(rot); this.stack.push(this.m); this.m = [(a * C + c * S) * sx, (b * C + d * S) * sx, (c * C - a * S) * sy, (d * C - b * S) * sy, a * x + c * y + e, b * x + d * y + f]; return this; }
    pop() { this.m = this.stack.pop(); return this; }
    at(x, y, rot, s, fn) { if (Array.isArray(s)) this.push(x, y, rot, s[0], s[1]); else this.push(x, y, rot, s); fn(this); return this.pop(); }
    X(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
    P(p) { const q = this.X(p[0], p[1]); if (this.wob) { const w = this.wob * this.lw, i = this.n++; q[0] += hash(i, this.seed) * w; q[1] += hash(i + 57, this.seed) * w; } q[2] = p[2]; return q; }
    /* a smooth path through points that are already in pixels */
    curve(P, closed) {
      const h = new Path2D(), n = P.length, at = i => closed ? P[(i + n) % n] : P[max(0, min(n - 1, i))]; h.moveTo(P[0][0], P[0][1]);
      for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), s = b[2] ? 0 : 1 / 6, t = c[2] ? 0 : 1 / 6; h.bezierCurveTo(b[0] + (c[0] - a[0]) * s, b[1] + (c[1] - a[1]) * s, c[0] - (d[0] - b[0]) * t, c[1] - (d[1] - b[1]) * t, c[0], c[1]); }
      if (closed) h.closePath(); return h;
    }
    /* ink first, then the color laid on a little off, so the line gets fat and thin */
    lay(path, fill, o = {}) { const job = { path, fill, w: (o.w ?? 1) * this.lw, parts: o.parts, seams: o.seams, hatch: o.hatch }; if (this.batch) this.batch.push(job); else { this.inkIt(job); this.fillIt(job); } return this; }
    inkIt(j) { if (!j.w) return; const c = this.c; c.lineJoin = c.lineCap = "round"; c.strokeStyle = c.fillStyle = this.ink; c.lineWidth = j.w * 1.5; c.stroke(j.path); c.fill(j.path); }
    fillIt(j) {
      const c = this.c, o = j.w * .24; c.save(); c.translate(-o, -o); if (j.parts) for (const q of j.parts) { c.fillStyle = q.fill; c.fill(q.path); } else if (j.fill) { c.fillStyle = j.fill; c.fill(j.path); }
      if (j.seams) { c.strokeStyle = this.ink; c.lineWidth = j.w * .6; c.stroke(j.seams); }
      if (j.hatch) { c.clip(j.path); const [x0, y0, x1, y1] = j.hatch; c.strokeStyle = this.ink; c.lineWidth = max(1, this.lw * .3); c.globalAlpha = .55; c.beginPath(); const L = hypot(x1 - x0, y1 - y0), n = max(4, round(L / (this.lw * 1.7))); for (let i = 0; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, r = this.lw * (3 + 3 * hash(i, 3)) * 1.6; c.moveTo(x + r, y - r); c.lineTo(x - r * .9, y + r * .9); } c.stroke(); } c.restore();
    }
    /* everything drawn inside melts together into one shape with one ink line around it */
    group(fn) { const old = this.batch; this.batch = []; fn(this); const jobs = this.batch; this.batch = old; if (old) { old.push(...jobs); return this; } for (const j of jobs) this.inkIt(j); for (const j of jobs) this.fillIt(j); return this; }
    shape(pts, fill, o = {}) { const P = pts.map(p => this.P(p)), path = this.curve(P, true); if (o.hatch) o = { ...o, hatch: [...this.X(o.hatch[0], o.hatch[1]), ...this.X(o.hatch[2], o.hatch[3])] }; return this.lay(path, fill, o); }
    ell(x, y, rx, ry = rx, fill, o = {}) { const n = 8, pts = [], r = o.rot || 0; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, u = cos(a) * rx * 1.0, v = sin(a) * ry; pts.push([x + u * cos(r) - v * sin(r), y + u * sin(r) + v * cos(r)]); } return this.shape(pts, fill, o); }
    box(x, y, w, h, fill, o = {}) { return this.shape([[x - w / 2, y - h / 2, 1], [x + w / 2, y - h / 2, 1], [x + w / 2, y + h / 2, 1], [x - w / 2, y + h / 2, 1]], fill, o); }
    /* the middle line of an arm or leg, in small steps */
    spine(pts, n = 7) { const out = [], N = pts.length, at = i => pts[max(0, min(N - 1, i))]; for (let i = 0; i < N - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([f(0), f(1)]); } out.push(pts[N - 1]); return out; }
    /* a rubber hose: r = one fatness, or one for every point. fill = one color, or [[how far, color], ...] */
    limb(pts, r, fill, o = {}) {
      const s = this.spine(pts, o.n || 7), N = s.length, bend = [], k = this.k, R = i => { if (typeof r === "number") return r; const u = i / (N - 1) * (r.length - 1), a = Math.floor(u), t = u - a, v = t * t * (3 - 2 * t); return r[a] + ((r[a + 1] ?? r[a]) - r[a]) * v; }, Q = s.map(p => this.X(p[0], p[1])), A = [], B = [];
      if (this.wob) { const w = this.wob * this.lw * .7; Q.forEach((q, i) => { if (i % 4 === 2) { q[0] += hash(this.n++, this.seed) * w; q[1] += hash(this.n + 57, this.seed) * w; } }); }
      for (let i = 0; i < N; i++) { const a = Q[max(0, i - 1)], b = Q[min(N - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, v = R(i) * k; const nx = -(b[1] - a[1]) / l * v, ny = (b[0] - a[0]) / l * v; A.push([Q[i][0] + nx, Q[i][1] + ny]); B.push([Q[i][0] - nx, Q[i][1] - ny]); const p = Q[max(0, i - 1)], n = Q[min(N - 1, i + 1)]; let t = atan2(n[1] - Q[i][1], n[0] - Q[i][0]) - atan2(Q[i][1] - p[1], Q[i][0] - p[0]); t = Math.abs(t); bend.push(i && i < N - 1 ? min(t, PI * 2 - t) : 0); }
      const piece = (i0, i1, capA, capB) => { const h = new Path2D(); h.moveTo(...A[i0]); for (let i = i0 + 1; i <= i1; i++) h.lineTo(...A[i]); if (capB && R(i1) * k > .6) { const a = atan2(A[i1][1] - Q[i1][1], A[i1][0] - Q[i1][0]); h.arc(Q[i1][0], Q[i1][1], R(i1) * k, a, a - PI, true); } for (let i = i1; i >= i0; i--) h.lineTo(...B[i]); if (capA && R(i0) * k > .6) { const a = atan2(B[i0][1] - Q[i0][1], B[i0][0] - Q[i0][0]); h.arc(Q[i0][0], Q[i0][1], R(i0) * k, a, a - PI, true); } h.closePath(); for (let i = i0 + 1; i < i1; i++) if (bend[i] > .16) { const v = R(i) * k; h.moveTo(Q[i][0] + v, Q[i][1]); h.arc(Q[i][0], Q[i][1], v, 0, PI * 2, true); } return h; }, round = !o.flat;
      const path = piece(0, N - 1, round, round); if (!Array.isArray(fill)) return this.lay(path, fill, o);
      const parts = [], seams = new Path2D(); let from = 0; for (const [t, color] of fill) { const to = min(N - 1, Math.round(t * (N - 1))); if (to > from) parts.push({ fill: color, path: piece(from, to, round && from === 0, round && to === N - 1) }); if (to > 0 && to < N - 1) { seams.moveTo(...A[to]); seams.lineTo(...B[to]); } from = to; } return this.lay(path, null, { ...o, parts, seams });
    }
    /* a brush line: fat in the middle, thin at the ends. w = 1 is the normal ink line */
    line(pts, w = 1, o = {}) { const v = this.lw * w / 2 / this.k, a = o.a ?? .15, b = o.b ?? .15; this.limb(pts, pts.length < 3 ? [v * a, v, v * b] : pts.map((_, i) => i === 0 ? v * a : i === pts.length - 1 ? v * b : v), o.color || this.ink, { w: 0, n: o.n || 6 }); return this; }
    dot(x, y, r, color, ry = r) { return this.ell(x, y, r, ry, color || this.ink, { w: 0 }); }
    /* draw only inside a shape */
    inside(pts, fn) { const c = this.c, w = this.wob; this.wob = 0; const path = this.curve(pts.map(p => this.P(p)), true); this.wob = w; c.save(); c.clip(path); fn(this); c.restore(); return this; }
  };
}
