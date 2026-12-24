"""Digital clay. Shapes are distance functions that melt together smoothly, so nothing ever has a seam.
x = right, y = up, z = towards you. A head is about 1 big around 0,0,0."""
import base64, json
import numpy as np
from skimage.measure import marching_cubes

V = lambda *a: np.array(a, float)
lerp = lambda a, b, t: a + (b - a) * t
def smooth(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])

class Clay:
    """f = distance function on (N, 3) points, lo/hi = a box it surely fits in"""
    def __init__(s, f, lo, hi): s.f, s.lo, s.hi = f, np.array(lo, float), np.array(hi, float)
    def __call__(s, p): return s.f(p)
    def __or__(s, o): return melt(s, o, k=0)
    def warp(s, g, pad=.1): return Clay(lambda p: s.f(g(p)), s.lo - pad, s.hi + pad)
    def bump(s, g, pad=.05): return Clay(lambda p: s.f(p) + g(p), s.lo - pad, s.hi + pad)
    def fat(s, r): return Clay(lambda p: s.f(p) - r, s.lo - r, s.hi + r)
    def at(s, x=0, y=0, z=0, r=None, k=1.0):
        R, c = (np.eye(3) if r is None else r), V(x, y, z); q = np.array([[a, b, d] for a in (s.lo[0], s.hi[0]) for b in (s.lo[1], s.hi[1]) for d in (s.lo[2], s.hi[2])]) @ R.T * k + c
        return Clay(lambda p: s.f((p - c) @ R / k) * k, q.min(0), q.max(0))
    def pair(s): return Clay(lambda p: s.f(np.c_[np.abs(p[:, 0]), p[:, 1:]]), [-s.hi[0], *s.lo[1:]], s.hi)

def ell(c, r, m=None):
    c, r = V(*c), V(*(r if np.ndim(r) else (r, r, r))); R = np.eye(3) if m is None else m
    def f(p): q = (p - c) @ R; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / r ** 2, axis=1); return np.where(k1 < 1e-9, -r.min(), k0 * (k0 - 1) / np.maximum(k1, 1e-9))
    e = np.abs(R) @ r if m is not None else r; return Clay(f, c - e, c + e)
def cone(a, b, ra, rb):
    a, b = V(*a), V(*b); d = b - a; L = max(d @ d, 1e-9)
    def f(p): t = np.clip((p - a) @ d / L, 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) - lerp(ra, rb, t)
    r = max(ra, rb); return Clay(f, np.minimum(a, b) - r, np.maximum(a, b) + r)
def melt(*s, k=.1):
    s = [q for q in s if q is not None]
    def f(p):
        d = s[0](p)
        for q in s[1:]:
            e = q(p)
            if k: h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k / 4
            else: d = np.minimum(d, e)
        return d
    return Clay(f, np.min([q.lo for q in s], 0) - k / 4, np.max([q.hi for q in s], 0) + k / 4)
def both(a, b, k=.04):
    def f(p): d, e = a(p), b(p); h = np.maximum(k - np.abs(d - e), 0) / k; return np.maximum(d, e) + h * h * k / 4
    return Clay(f, a.lo, a.hi)
def cut(a, b, k=.04): return both(a, Clay(lambda p: -b(p), a.lo, a.hi), k)
def spline(pts, n=6):
    P = np.array(pts, float); out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for t in np.arange(n) / n: out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-1]])
def hose(pts, r, n=8, k=0):
    """a bent sausage through the points"""
    P = spline(pts, n); R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(r)), r) if np.ndim(r) else np.full(len(P), r); return melt(*[cone(P[i], P[i + 1], R[i], R[i + 1]) for i in range(len(P) - 1)], k=k)
def box(c, h, r=.05, m=None):
    c, h = V(*c), V(*h); R = np.eye(3) if m is None else m
    def f(p): q = np.abs((p - c) @ R) - h + r; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    e = np.abs(R) @ h; return Clay(f, c - e, c + e)
def ring(c, R, r, m=None, sy=1.0, sz=1.0):
    """a doughnut lying flat, around the y axis"""
    c = V(*c); M = np.eye(3) if m is None else m
    def f(p): q = (p - c) @ M; h = np.maximum(np.hypot(q[:, 0], q[:, 2] / sz), 1e-6); g = np.hypot(q[:, 0], q[:, 2] / sz ** 2) / h; return (np.hypot((h - R) / np.maximum(g, .3), q[:, 1] / sy) - r) * min(1, sy)
    e = (R * max(1, sz) + r + .02); return Clay(f, c - e, c + e)
def tube(prof, c=(0, 0, 0), k=.03, wall=None, m=None, sx=1.0, sz=1.0):
    """turned on a potter's wheel: prof = [[radius, height], ...] from bottom to top"""
    c = V(*c); P = np.array(prof, float); M = np.eye(3) if m is None else m
    def f(p):
        q = (p - c) @ M; x = np.hypot(q[:, 0] / sx, q[:, 2] / sz); y = q[:, 1]; poly = np.vstack([[0, P[0, 1]], P, [0, P[-1, 1]]]); d = np.full(len(q), 1e9); s = np.ones(len(q))
        for i in range(len(poly)):
            a, b = poly[i], poly[i - 1]; e = b - a; wx, wy = x - a[0], y - a[1]; L = e @ e
            if L < 1e-12: continue
            if not (a[0] == 0 and b[0] == 0): t = np.clip((wx * e[0] + wy * e[1]) / L, 0, 1); d = np.minimum(d, np.hypot(wx - e[0] * t, wy - e[1] * t))
            c1, c2, c3 = y >= a[1], y < b[1], e[0] * wy > e[1] * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        d = d * s * min(1, sx, sz); return (np.abs(d) - wall if wall else d) - k
    r = P[:, 0].max() * max(sx, sz) + k + (wall or 0); e = np.array([r, 0, r]); lo, hi = np.array([-r, P[:, 1].min() - k, -r]), np.array([r, P[:, 1].max() + k, r])
    if m is not None: q = np.array([[a, b, d] for a in (lo[0], hi[0]) for b in (lo[1], hi[1]) for d in (lo[2], hi[2])]) @ M.T; lo, hi = q.min(0), q.max(0)
    return Clay(f, lo + c, hi + c)
def slab(poly, z, h, k=.02, m=None, c=(0, 0, 0)):
    """a flat cookie: poly = [[x, y], ...], z = the middle, h = half as thick"""
    P = np.array(poly, float); M = np.eye(3) if m is None else m; c = V(*c)
    def f(p):
        q = (p - c) @ M; x, y = q[:, 0], q[:, 1]; d = np.full(len(q), 1e9); s = np.ones(len(q))
        for i in range(len(P)):
            a, b = P[i], P[i - 1]; e = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); d = np.minimum(d, np.hypot(wx - e[0] * t, wy - e[1] * t))
            c1, c2, c3 = y >= a[1], y < b[1], e[0] * wy > e[1] * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        w = np.c_[d * s, np.abs(q[:, 2] - z) - h]; return np.linalg.norm(np.maximum(w, 0), axis=1) + np.minimum(w.max(1), 0) - k
    lo, hi = np.array([*P.min(0), z - h]) - k, np.array([*P.max(0), z + h]) + k
    if m is not None: q = np.array([[a, b, d] for a in (lo[0], hi[0]) for b in (lo[1], hi[1]) for d in (lo[2], hi[2])]) @ M.T; lo, hi = q.min(0), q.max(0)
    return Clay(f, lo + c, hi + c)
def star(r, r2, n=5, a0=np.pi / 2): return [[np.cos(a0 + i * np.pi / n) * (r2 if i % 2 else r), np.sin(a0 + i * np.pi / n) * (r2 if i % 2 else r)] for i in range(n * 2)]

# ---------------------------------------------------------------- clay -> mesh
def grad(f, p, e=2e-3):
    g = np.zeros_like(p)
    for k in ((1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)): k = np.array(k, float); g += k * f(p + k * e)[:, None]
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def settle(f, p, n=3, most=.08):
    for _ in range(n): p = p - np.clip(f(p), -most, most)[:, None] * grad(f, p)
    return p
def march(s, res=64):
    lo, hi = s.lo - .03, s.hi + .03; h = (hi - lo).max() / res; n = np.ceil((hi - lo) / h).astype(int) + 2; ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = np.concatenate([s(P[i:i + 400000]) for i in range(0, len(P), 400000)]).reshape(n)
    v, f, _, _ = marching_cubes(D, 0, spacing=(h, h, h)); return v + lo, f[:, ::-1]
def thin(v, f, tris):
    """fewer triangles, same shape (Blender does this)"""
    import bpy
    if len(f) <= tris: return v, f
    m = bpy.data.meshes.new('m'); m.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('m', m); bpy.context.scene.collection.objects.link(o)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(f); d.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); v2 = np.array([x.co for x in e.vertices]); f2 = np.array([t.vertices for t in e.loop_triangles]); bpy.data.objects.remove(o); return v2, f2
def sculpt(part, keys=(0,), tris=2500, res=64, steps=10):
    """part = Clay, or a function key -> Clay for things that change shape. Gives verts and normals for every key, and one set of triangles."""
    F = part if not isinstance(part, Clay) else (lambda s: part); a = F(keys[0]); v, f = thin(*march(a, res), tris); v = settle(a, v); Vs, Ns = [v], [grad(a, v)]
    for k0, k1 in zip(keys, keys[1:]):
        for i in range(steps): c = F(lerp(k0, k1, (i + 1) / steps)); v = settle(c, v, 2)
        Vs.append(v); Ns.append(grad(c, v))
    t = v[f] if len(Vs) == 1 else Vs[0][f]; out = (np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]) * Ns[0][f].mean(1)).sum(1)
    if np.median(out) < 0: f = f[:, ::-1]
    return Vs, Ns, f
def shade(parts, key, n=48):
    """how much sky every point can see, so creases are darker"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    vs, fs, o = [], [], 0
    for P, N, F in parts: v = P[min(key, len(P) - 1)]; vs += v.tolist(); fs += (F + o).tolist(); o += len(v)
    tree = BVHTree.FromPolygons(vs, fs); i = np.arange(n) + .5; ph = np.arccos(1 - i / n * .98); th = np.pi * (1 + 5 ** .5) * i; D = np.c_[np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)]; w = D[:, 2]; res = []
    for P, N, F in parts:
        v, nn = P[min(key, len(P) - 1)], N[min(key, len(N) - 1)]; ao = np.zeros(len(v)); up = np.where(np.abs(nn[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); t = np.cross(up, nn); t /= np.linalg.norm(t, axis=1, keepdims=True); b = np.cross(nn, t)
        for j in range(len(v)):
            d = D[:, :1] * t[j] + D[:, 1:2] * b[j] + D[:, 2:] * nn[j]; p = v[j] + nn[j] * .015; hit = 0
            for q in range(n):
                h = tree.ray_cast(Vector(p), Vector(d[q]), .9)
                if h[0] is not None: hit += w[q] * (1 - h[3] / .9) ** .5
            ao[j] = 1 - hit / w.sum()
        res.append(ao)
    return res
def pack(parts):
    """parts: [{name, mat, P, N, F, A}] -> small binary for the game"""
    head, blob = [], bytearray()
    def add(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    for q in parts:
        s = float(np.abs(np.array(q['P'])).max()); n, K = len(q['P'][0]), len(q['P'])
        buf = np.zeros((K, n), dtype=[('p', '<i2', 3), ('a', '<u2'), ('n', 'i1', 4)])
        for k in range(K): buf[k]['p'] = np.round(q['P'][k] / s * 32767); buf[k]['a'] = np.round(np.clip(q['A'][k], 0, 1) * 65535); buf[k]['n'][:, :3] = np.round(q['N'][k] * 127)
        head.append({**{k: v for k, v in q.items() if k not in 'PNFA'}, 'n': n, 'keys': K, 's': round(s, 5), 'v': add(buf), 'i': add(q['F'].astype('<u2')), 't': int(q['F'].size)})
    return head, base64.b64encode(bytes(blob)).decode()
def save(path, name, parts, extra=None):
    head, data = pack(parts); open(path, 'w').write(f'GAME.clay = GAME.clay || {{}}; GAME.clay.{name} = {json.dumps({**(extra or {}), "parts": head}, separators=(",", ":"))}; GAME.clay.{name}.data = "{data}";\n'); return len(data) // 1024
