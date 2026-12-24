"""The photo studio: turns clay (sdf.py) into Blender objects, lights them and takes the pictures. Same sun as in the game (up, left, in front)."""
import math, os, sys
import bpy, bmesh
import numpy as np
from skimage.measure import marching_cubes
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *
pi = np.pi
RNG = np.random.default_rng(3)
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5))
def hexmix(a, b, t): return '#' + ''.join(f'{round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t):02x}' for i in (1, 3, 5))
B = lambda p: np.c_[p[:, 0], -p[:, 2], p[:, 1]]     # game axes -> Blender axes

def reset(w, h, samples=48, threads=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = w, h; s.render.resolution_percentage = 100; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    if threads: s.render.threads_mode = 'FIXED'; s.render.threads = threads
    for v in ('Khronos PBR Neutral', 'Standard'):
        try: s.view_settings.view_transform = v; break
        except TypeError: pass
    MATS.clear(); return s
def light(world=.62, key=3.3, rim=1.3, sky='#cfe3ff', floor='#f3e6df', sun=(-.42, .78, .62), low=0):
    from mathutils import Vector
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); out = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], out.inputs[0]); bg.inputs[0].default_value = (*lin(sky), 1); bg.inputs[1].default_value = world
    def lamp(d, e, col, a): l = bpy.data.lights.new('l', 'SUN'); l.energy, l.color, l.angle = e, lin(col), math.radians(a); o = bpy.data.objects.new('l', l); o.rotation_euler = Vector((-d[0], d[2], -d[1])).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    lamp(sun, key, '#ffeacb', 12); lamp((.9, .35, .5), .7, '#cfe0ff', 50); lamp((.5, .5, -.9), rim, '#ffd9bf', 20)
    if floor: m = bpy.data.meshes.new('f'); z = -.01 + low; m.from_pydata([(-60, -60, z), (60, -60, z), (60, 60, z), (-60, 60, z)], [], [(0, 1, 2, 3)]); m.materials.append(M(floor, rough=1)); o = bpy.data.objects.new('f', m); s.collection.objects.link(o); o.visible_camera = False
def camera(w, h, x0, y0, tilt=.16):
    """a picture of w x h units whose bottom left corner is x0, y0 (y0 is measured on the ground line, z = 0)"""
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(w, h); c.clip_end = 400; o = bpy.data.objects.new('c', c); D = 120; cy = (y0 + h / 2) / math.cos(tilt); o.location = (x0 + w / 2, -D * math.cos(tilt), cy + D * math.sin(tilt)); o.rotation_euler = (math.pi / 2 - tilt, 0, 0); s.collection.objects.link(o); s.camera = o
def shoot(path): bpy.context.scene.render.filepath = str(path); bpy.ops.render.render(write_still=True)

MATS = {}
def M(col='#ffffff', rough=.42, coat=.25, sss=.0, sheen=0., metal=0., glow=0., glass=0., bump=0., bs=30., paint=False, alpha=1., ior=1.4):
    k = (col, rough, coat, sss, sheen, metal, glow, glass, bump, bs, paint, alpha)
    if k in MATS: return MATS[k]
    m = MATS[k] = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree; b = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b is None: b = t.nodes.new('ShaderNodeBsdfPrincipled'); o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(b.outputs[0], o.inputs[0])
    c = (*lin(col), 1)
    for n, v in {'Base Color': c, 'Roughness': rough, 'Metallic': metal, 'IOR': ior, 'Subsurface Weight': sss, 'Subsurface Radius': (1, .5, .35), 'Subsurface Scale': .15, 'Sheen Weight': sheen, 'Sheen Roughness': .4, 'Coat Weight': coat, 'Coat Roughness': .12, 'Transmission Weight': glass, 'Emission Color': c, 'Emission Strength': glow, 'Alpha': alpha}.items():
        if n in b.inputs: b.inputs[n].default_value = v
    if paint: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; t.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if bump: n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bs; n.inputs['Detail'].default_value = 4; q = t.nodes.new('ShaderNodeTexCoord'); t.links.new(q.outputs['Object'], n.inputs['Vector']); d = t.nodes.new('ShaderNodeBump'); d.inputs['Strength'].default_value = bump; d.inputs['Distance'].default_value = .05; t.links.new(n.outputs[0], d.inputs['Height']); t.links.new(d.outputs[0], b.inputs['Normal'])
    return m
gloss = lambda c, **k: M(c, **{**dict(rough=.22, coat=.8), **k})
soft = lambda c, **k: M(c, **{**dict(rough=.6, coat=0, sss=.15, sheen=.25), **k})
rubber = lambda c, **k: M(c, **{**dict(rough=.42, coat=.2, sss=.12), **k})
WHITE = '#fffaf0'

def fine(s, res):
    """marching cubes that only looks near the skin, so it can be very fine"""
    lo, hi = s.lo - .04, s.hi + .04; h = (hi - lo).max() / res; q = 5; H = h * q; n = np.ceil((hi - lo) / H).astype(int) + 1; ax = [lo[i] + H * (np.arange(n[i]) + .5) for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = s(P).reshape(n); near = np.abs(D) < H * 1.7
    full = np.repeat(np.repeat(np.repeat(D, q, 0), q, 1), q, 2).astype(np.float32); I = np.argwhere(near); off = np.stack(np.meshgrid(*[np.arange(q)] * 3, indexing='ij'), -1).reshape(-1, 3); G = (I[:, None] * q + off[None]).reshape(-1, 3); pts = lo + (G + .5) * h; v = np.concatenate([s(pts[i:i + 300000]) for i in range(0, len(pts), 300000)]) if len(pts) else np.zeros(0); full[G[:, 0], G[:, 1], G[:, 2]] = v
    if full.min() >= 0: raise ValueError('nothing there')
    full = np.pad(full, 1, constant_values=1.); a, f, _, _ = marching_cubes(full, 0, spacing=(h, h, h)); return a + lo - h * .5, f
def mesh(v, f, mat, smooth=True, cols=None):
    m = bpy.data.meshes.new('m'); m.from_pydata(B(v).tolist(), [], np.asarray(f).tolist() if not isinstance(f, list) else f); m.materials.append(mat); m.polygons.foreach_set('use_smooth', [smooth] * len(m.polygons))
    if cols is not None: a = m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[cols, np.ones(len(cols))].astype(np.float32).ravel())
    b = bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o); return o
GROUND = [False]
def add(clay, mat, res=110, paint=None, bit=False):
    """paint(points) gives each point a color (linear rgb rows)"""
    if GROUND[0] and not bit and clay.lo[1] < 0: clay = both(clay, Clay(lambda p: -p[:, 1], clay.lo, clay.hi), .02)
    v, f = fine(clay, res); return mesh(v, f, mat, cols=paint(v) if paint else None)
def two(a, b, t): t = np.clip(t, 0, 1)[:, None]; return np.array(lin(a)) * (1 - t) + np.array(lin(b)) * t
def many(cols, i): C = np.array([lin(c) for c in cols]); return C[np.asarray(i).astype(int) % len(cols)]
def scatter(clay, bit, mats, n, size=(.8, 1.2), res=40, where=None, sink=0., seed=1, flat=True):
    """sprinkles, leaves: many copies of a small thing all over the skin of a big one. bit's y points outwards"""
    from mathutils import Matrix
    R = np.random.default_rng(seed); v, f = fine(clay, res); N = grad(clay, v); ok = np.ones(len(v), bool) if where is None else where(v, N); idx = np.flatnonzero(ok); pick = []; gap = math.sqrt(4 * pi * 1.2 / max(n, 1)) * .2; R.shuffle(idx); area = max(1e-6, len(idx)) ; dist = 0.
    P = v[idx]; keep = []; d2 = np.full(len(P), 1e9)
    for _ in range(min(n, len(P))): j = int(np.argmax(np.minimum(d2, 1e8) * (.55 + .45 * R.random(len(P))))) if keep else 0; keep.append(j); d2 = np.minimum(d2, ((P - P[j]) ** 2).sum(1))
    objs = [add(bit, m, 40, bit=True) for m in mats]
    for o in objs: o.hide_render = True
    for q, j in enumerate(keep):
        p, nn = P[j] - N[idx[j]] * sink, N[idx[j]]; a = R.random() * 2 * pi; t = np.cross(nn, [np.cos(a), .3, np.sin(a)]); t /= np.linalg.norm(t) + 1e-9; b = np.cross(t, nn); s = R.uniform(*size); X, Y, Z = (B(np.array([u]))[0] for u in (t, nn, b)); src = objs[q % len(objs)]; o = bpy.data.objects.new('i', src.data); L = B(np.array([p]))[0]
        o.matrix_world = Matrix([[X[0] * s, -Z[0] * s, Y[0] * s, L[0]], [X[1] * s, -Z[1] * s, Y[1] * s, L[1]], [X[2] * s, -Z[2] * s, Y[2] * s, L[2]], [0, 0, 0, 1]]); bpy.context.scene.collection.objects.link(o)
def fur(o, length=.16, count=5000, kids=12, col='#ffffff', thick=.012, clump=.4, comb=-.25):
    bpy.context.view_layer.objects.active = o; m = o.modifiers.new('h', 'PARTICLE_SYSTEM'); s = m.particle_system.settings; s.type = 'HAIR'; s.count = count; s.hair_length = length; s.hair_step = 4; s.child_type = 'INTERPOLATED'; s.rendered_child_count = kids; s.child_percent = 2; s.clump_factor = clump; s.roughness_2 = .04; s.tangent_factor = 0; s.object_align_factor = (0, 0, comb * length); s.root_radius = thick; s.tip_radius = thick * .2; s.radius_scale = 1; o.data.materials.append(M(col, rough=.7, coat=0, sheen=.4, glow=.04)); s.material = len(o.data.materials)

# ---------------------------------------------------------------- faces
def eye(x, y, z, r, ry=None, look=(0, -.1), hit=False, pupil=.5, white=WHITE):
    ry = ry or r * 1.2; add(ell((x, y, z), (r, ry, r * .55)), gloss(white, rough=.15, coat=1), 60)
    if hit:
        for s in (-1, 1): add(hose([[x - r * .5, y - s * ry * .42, z + r * .48], [x, y, z + r * .58], [x + r * .5, y + s * ry * .42, z + r * .48]], r * .11, n=3), gloss('#1c1024'), 40)
    else:
        px, py, pr = x + look[0] * r * .4, y + look[1] * ry, r * pupil; add(ell((px, py, z + r * .36), (pr, pr * 1.2, r * .24)), gloss('#120a18', rough=.12, coat=1), 50); add(ell((px + pr * .32, py + pr * .45, z + r * .57), (pr * .3, pr * .36, r * .06)), M('#ffffff', glow=1.2), 30)
def eyes(x, y, z, r, ry=None, hit=False, brow=None, bw=.07, look=(0, -.1), angry=1., z2=None):
    ry = ry or r * 1.2
    for s in (-1, 1):
        eye(s * x, y, z, r, ry, (look[0] - s * .12, look[1]), hit)
        if brow: a = -.25 if hit else angry; b = z + r * .62 if z2 is None else z2; add(hose([[s * (x - r * 1.05), y + ry * (.95 - .42 * a), b], [s * x, y + ry * 1.05, b + .02], [s * (x + r * 1.1), y + ry * (.98 + .5 * a), b - r * .2]], [bw * .8, bw * 1.15, bw * .6], n=4), soft(brow), 50)
def grin(x, y, z, w, h, hit=False, n=6, curve=.25):
    """an angry grin with teeth, or a round "ooh" """
    if hit: add(ell((x, y, z), (w * .26, h * .9, .1)), gloss('#4a0a1c'), 50); add(ell((x, y - h * .45, z + .05), (w * .17, h * .32, .08)), soft('#ff7a86'), 40); return
    P = lambda t, k: [x + t * w / 2, y + curve * h * (1 - t * t) * (1 if curve > 0 else 1) * 1.6 - k * h * .5 * (1 - abs(t) ** 3), z - .22 * w * t * t]
    add(hose([P(t, 0) for t in np.linspace(-1, 1, 7)], [h * .22, h * .42, h * .5, h * .42, h * .22], n=4, k=.02), gloss('#3a0716'), 90)
    for i in range(n): t = (i + .5) / n * 1.7 - .85; q = P(t, 0); hh = h * .36 * (1 - .35 * t * t); add(box((q[0], q[1], q[2] + h * .36), (w * .85 / n * .5, hh, .05), .035), gloss('#fffdf2'), 40)
def bend_y(c, k): return c.warp(lambda p: np.c_[p[:, 0], p[:, 1] + k * p[:, 0] ** 2, p[:, 2]], .8)
sit = lambda c, y=0.: both(c, Clay(lambda p: y - p[:, 1], c.lo, c.hi), .05)
def leaf(L, w, notch=0, th=.03, bend=.3):
    n = 9; top = [[L * t, w * np.sin(pi * t ** .8) * (1 - (notch if i % 2 else 0))] for i, t in enumerate(np.linspace(0, 1, n * 2 + 1))]; poly = top + [[a, -b] for a, b in top[-2:0:-1]]
    f = slab(poly, 0, th * .4, th * .6, rot(pi / 2)); g = f.bump(lambda p: .35 * th * np.exp(-(p[:, 2] / (w * .1)) ** 2) - .15 * th * np.sin(30 * p[:, 0] / L + 8 * np.abs(p[:, 2]) / w)); return Clay(lambda p: g(np.c_[p[:, 0], p[:, 1] + bend * p[:, 0] ** 2 / L - .35 * np.abs(p[:, 2]), p[:, 2]]) * .7, [-.1, -bend * L * 1.1 - .2, -w - .1], [L + .1, .25 + w * .4, w + .1])
def noise(p, f=3., seed=0): return (np.sin(p[:, 0] * f * 1.7 + seed) * np.sin(p[:, 1] * f * 1.3 + 1.7 + seed) * np.sin(p[:, 2] * f * 1.5 + .6) + .5 * np.sin(p[:, 0] * f * 3.7 + 2 * p[:, 2]) * np.sin(p[:, 1] * f * 3.1 + 3 * p[:, 0])) / 1.5
