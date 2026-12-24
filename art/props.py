"""Every picture in the game that is not a runner: scenery, obstacles, bosses, walls, clouds and far away hills.
python art/props.py OUT [names]  (names are listed in JOBS)   then   python art/pack_pics.py OUT"""
from studio import *

# ---------------------------------------------------------------- scenery. Same sizes as in src/things.js
def lolly():
    add(cone((0, -.1, 0), (0, 3, 0), .12, .12), gloss(WHITE), 90); add(ell((0, 4.1, 0), (1.42, 1.42, .4)), gloss('#ff4f9c', sss=.2), 140); t = np.linspace(.6, 15, 60); z = lambda r: .4 * np.sqrt(np.maximum(0, 1 - (r / 1.42) ** 2)); r = t / 15 * 1.24
    add(hose(np.c_[np.cos(t) * r, 4.1 + np.sin(t) * r, z(r)], .1, n=1, k=.02), gloss(WHITE, sss=.2), 190); bow = melt(ell((.32, 0, 0), (.36, .24, .14), rot(0, 0, .25)).pair().bump(lambda p: .03 * np.sin(11 * p[:, 1])), k=0); add(bow.at(0, 2.75, .2), gloss('#2f9be8'), 80); add(ell((0, 2.75, .28), .14), gloss('#1f7fd0'), 40)
def cane():
    P = spline([[-.45, -.15, 0], [-.45, 1.6, 0], [-.45, 3.2, 0], [-.15, 4.25, 0], [.6, 4.45, 0], [1.02, 3.75, 0], [1.02, 3.2, 0]], 12); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    def paint(p): d = ((p[:, None] - P[None]) ** 2).sum(2); i = d.argmin(1); q = p - P[i]; T = np.gradient(P, axis=0)[i]; T /= np.linalg.norm(T, axis=1, keepdims=True); s = L[i] + (q * T).sum(1); side = np.c_[-T[:, 1], T[:, 0]]; a = np.arctan2(p[:, 2], (q[:, :2] * side).sum(1)); u = np.sin((s / .95 * 2 * pi) + a); return two('#ef2f45', WHITE, u * 9 + .5)
    add(hose(P, .34, n=1), M(rough=.2, coat=1, sss=.15, paint=True), 230, paint)
def donut():
    d = ring((0, 1.6, 0), 1.02, .56, rot(pi / 2)); add(d, soft('#dc9a4e', sheen=0, bump=.15, bs=9), 110); ice = both(d.fat(.07), Clay(lambda p: (.0 + .11 * np.sin(7 * np.arctan2(p[:, 1] - 1.6, p[:, 0])) + .06 * np.sin(11 * np.arctan2(p[:, 1] - 1.6, p[:, 0]) + 1) - p[:, 2]) * .8, [-3] * 3, [3] * 3), .09); add(ice, gloss('#ff6fb2', sss=.2), 130)
    scatter(d.fat(.08), cone((-.085, 0, 0), (.085, 0, 0), .036, .036), [gloss(c) for c in ('#ffd23f', '#2f9be8', WHITE, '#19a862', '#ff4b3e')], 60, where=lambda v, n: n[:, 2] > .45, seed=4)
def gumdrop():
    for x, z, w, h, c in ((-.45, -.1, 1.1, 2.15, '#12b5a4'), (1.2, .35, .66, 1.2, '#ffab1f'), (-1.35, .7, .5, .85, '#ff5fa2')):
        g = sit(ell((x, h * .32, z), (w, h * .7, w))); add(g, M(c, rough=.35, coat=.3, sss=.55, bump=.3, bs=26), 110); scatter(g, box((0, 0, 0), (.022, .022, .022), .004), [M('#ffffff', glow=.25)], int(330 * w * h / 1.5), (.6, 1.3), seed=5)
def palm():
    P = [[-.35, -.1, 0], [.0, 1.4, 0], [.12, 2.9, 0], [-.15, 4.2, 0]]; add(hose(P, [.38, .27, .22, .2], n=7).bump(lambda p: .045 * np.abs(np.sin(p[:, 1] * 6.4)) - .02), soft('#b9824c', sheen=0, bump=.25, bs=22), 170)
    for i in range(11): a = i * 2 * pi / 11 + .2; up = .55 if i % 2 else .1; add(leaf(2.05 if i % 2 == 0 else 1.75, .42, .38, .035, .5).at(-.15, 4.25, 0, rot(0, a, 0) @ rot(0, 0, up)), rubber('#38b04a' if i % 2 else '#239040', sss=.25), 130)
    for a in (.3, 2.2, 4.4): add(ell((-.15 + np.cos(a) * .26, 4.0, np.sin(a) * .26 + .1), .23), soft('#7a4a2a', bump=.3), 40)
def bush():
    b = sit(melt(ell((-1.0, .65, 0), (.85, .8, .8)), ell((1.05, .6, .1), (.85, .78, .8)), ell((0, 1.05, -.1), (1.1, 1.1, .95)), k=.3)); add(b, soft('#1f7a36'), 80); scatter(b, leaf(.34, .13, 0, .02, .3).at(-.1, .03, 0, rot(0, 0, .5)), [rubber(c, sss=.25) for c in ('#3fae4a', '#2f9a40', '#58c152')], 420, (.8, 1.3), res=60, seed=2)
    scatter(b.fat(.08), ell((0, 0, 0), .13), [gloss('#ee2f45')], 16, where=lambda v, n: (n[:, 2] > .2) & (v[:, 1] > .35), seed=9)
def shroom():
    add(sit(melt(cone((0, 0, 0), (0, 2.4, 0), .64, .52), ell((0, .2, 0), (.8, .45, .75)), k=.3)), soft('#fff0d2'), 100); cap = both(ell((0, 2.35, 0), (1.9, 2.0, 1.7)), Clay(lambda p: 2.35 - .22 * (1 - (p[:, 0] ** 2 + p[:, 2] ** 2) / 3) - p[:, 1], [-3] * 3, [3, 6, 3]), .25); add(cap, gloss('#ea2f3f', sss=.15), 130)
    for x, y, r in ((-1.1, 3.1, .34), (.0, 3.75, .36), (.98, 3.05, .3), (.08, 2.75, .23), (-1.6, 2.6, .17), (1.55, 2.65, .16), (-.6, 3.95, .2), (.7, 3.75, .18)): zz = face_z(cap, x, y); add(both(ell((x, y, zz), (r, r * .95, r)), cap.fat(.045), .03), soft(WHITE), 60)
    eyes(.23, 1.6, .5, .17, .23, look=(.2, 0)); add(hose([[-.2, 1.12, .57], [0, 1.03, .62], [.2, 1.12, .57]], .035, n=4), gloss('#5a1a24'), 40)
    for s in (-1, 1): add(ell((s * .42, 1.25, .46), (.11, .07, .06)), soft('#ffa394'), 30)
def face_z(c, x, y): z = np.arange(4, -2, -.01); d = c(np.c_[np.full(len(z), x), np.full(len(z), y), z]); return float(z[np.argmax(d < 0)])
def flower():
    add(hose([[0, -.1, 0], [.14, 1.2, .05], [0, 2.5, -.12]], .1, n=8), rubber('#36a848'), 100)
    for a, y, r in ((.4, .5, 0), (pi - .3, .85, 0)): add(leaf(1.15, .36, 0, .04, .35).at(.05, y, .05, rot(0, 0, 0) @ rot(0, -.3 if a < 1 else pi + .3, 0) @ rot(0, 0, .6)), rubber('#4fc058', sss=.25), 90)
    for i in range(8): a = i / 8 * 2 * pi + .2; add(ell((np.cos(a) * .7, 2.65 + np.sin(a) * .7, .02 * (i % 2)), (.46, .33, .13), rot(0, 0, a) @ rot(0, .25, 0)), soft('#ff5fa2' if i % 2 else '#ff7fb6', sss=.3), 60)
    c = ell((0, 2.65, .1), (.44, .44, .24)); add(c, soft('#ffc928'), 60); scatter(c, ell((0, 0, 0), .05), [soft('#ff9d1f'), soft('#ffdf60')], 90, where=lambda v, n: n[:, 2] > .1)
def umbrella():
    add(cone((.0, -.1, 0), (0, 4.0, 0), .075, .075), gloss(WHITE), 90); R = rot(-.05, 0, -.18); ang = lambda p: np.arctan2(p[:, 0], p[:, 2]); dome = both(ell((0, 0, 0), (2.05, 1.5, 2.05)), ell((0, -.09, 0), (2.0, 1.45, 2.0)).fat(0), .01) if False else cut(ell((0, 0, 0), (2.05, 1.5, 2.05)), ell((0, -.08, 0), (2.0, 1.45, 2.0)), .02)
    dome = both(dome, Clay(lambda p: .0 + .16 * np.abs(np.cos(4 * ang(p))) - p[:, 1], [-3] * 3, [3] * 3), .03).bump(lambda p: .035 * np.abs(np.cos(4 * ang(p))) ** 8 * 0 - .04 * np.abs(np.sin(4 * ang(p))) + .02); add(dome.at(0, 2.55, 0, R), M(rough=.5, coat=.1, sss=.1, paint=True), 220, lambda p: two('#ee3345', WHITE, np.sin(4 * np.arctan2(*((p - [0, 2.55, 0]) @ R)[:, [0, 2]].T)) * 14 + .5)); add(ell((.27, 4.1, 0), .13), gloss('#ffd23f'), 40)
def castle():
    s = lambda c='#eec274': M(c, rough=.95, coat=0, bump=.55, bs=34); T = lambda x, z, r, h: tube([[r * 1.12, -.05], [r, h]], (x, 0, z), .04)
    for x, z, r, h in ((-1.35, .1, .56, 2.3), (1.35, .1, .56, 2.3), (0, -.2, .62, 3.1)): add(T(x, z, r, h), s(), 100); add(tube([[r * 1.15, h], [r * 1.12, h + .22]], (x, 0, z), .03), s('#e6b661'), 70)
    for x in (-1.35, 1.35): add(tube([[.72, 2.5], [.03, 3.5]], (x, 0, .1), .04), M('#ff8f2b', rough=.6, bump=.3, bs=30), 80)
    for i in range(6): a = i / 6 * 2 * pi; add(box((np.sin(a) * .55, 3.45, -.2 + np.cos(a) * .55), (.14, .17, .12), .03, rot(0, a, 0)), s(), 30)
    add(box((0, .75, .2), (1.2, .8, .22), .05), s('#e9bd6d'), 90); add(melt(box((0, .35, .56), (.32, .42, .06), .02), ell((0, .75, .56), (.32, .32, .07)), k=0), M('#6b4420', rough=1), 50); add(cone((0, 3.2, -.2), (0, 4.35, -.2), .03, .03), M('#8d5a34'), 50); add(slab([[0, 0], [.8, -.25], [0, -.5]], 0, .015, .015).warp(lambda p: np.c_[p[:, 0], p[:, 1], p[:, 2] - .06 * np.sin(5 * p[:, 0])], .1).at(.02, 4.35, -.2), soft('#2f9be8'), 60)
    for x, y, z in ((-1.35, 1.5, .62), (1.35, 1.5, .62), (0, 2.2, .37)): add(ell((x, y, z), (.12, .2, .07)), M('#6b4420', rough=1), 30)
    for x, z, r in ((-2.0, .6, .14), (.75, .85, .12), (2.0, .55, .16)): add(ell((x, .05, z), (r, r * .8, r)), gloss('#ff9ec7'), 30)
def ball():
    R = rot(.5, .3, .35); add(ell((0, 1.18, 0), 1.18), M(rough=.25, coat=.7, paint=True), 200, lambda p: many(['#ee3345', WHITE, '#ffc928', WHITE, '#2f8fe8', WHITE], np.floor((np.arctan2(*((p - [0, 1.18, 0]) @ R)[:, [0, 2]].T) + pi) / (pi / 3) + 1e-6))); add(both(ell((0, 1.18, 0), 1.2), ell(V(0, 1.18, 0) + R @ V(0, 1.18, 0), .24), .01), gloss(WHITE), 90)
def pine():
    add(cone((0, -.1, 0), (0, 1, 0), .28, .24), soft('#7d5031', bump=.3), 40); an = lambda p: np.arctan2(p[:, 0], p[:, 2])
    for y, w, h in ((.55, 1.6, 1.75), (1.65, 1.3, 1.65), (2.8, .98, 1.9)):
        t = tube([[w, y], [.05, y + h]], k=.07).bump(lambda p, y=y: .07 * np.sin(9 * an(p)) * smooth((y + .9 - p[:, 1])) - .03 * np.sin(17 * an(p) + 9 * p[:, 1])); add(t, soft('#1f8a62', bump=.3, bs=16), 120); add(both(t.fat(.07), Clay(lambda p, y=y, h=h: (y + h * .46 + .17 * np.sin(5 * an(p)) + .09 * np.sin(8 * an(p) + y) - p[:, 1]) * .8, [-3] * 3, [3, 9, 3]), .09), soft('#ffffff', sss=.3), 110)
def snowman():
    w = soft('#ffffff', sss=.35, bump=.12, bs=12); add(sit(ell((0, .85, 0), (1.05, .95, 1.0))), w, 90); add(ell((0, 2.08, 0), (.78, .74, .75)), w, 80); add(ell((0, 3.05, 0), (.6, .57, .58)), w, 70); [add(ell((0, y, z), .075), gloss('#241c2c'), 24) for y, z in ((1.85, .74), (2.2, .74), (1.05, .99))]
    for s in (-1, 1): add(melt(hose([[s * .65, 2.2, 0], [s * 1.1, 2.55, .1], [s * 1.55, 3.0, .1]], [.06, .05, .03], n=4), cone((s * 1.3, 2.75, .1), (s * 1.6, 2.7, .15), .03, .02), cone((s * 1.3, 2.75, .1), (s * 1.3, 3.1, .1), .03, .02), k=.02), soft('#6b4426'), 70)
    eyes(.2, 3.18, .47, .13, .17); add(cone((0, 3.02, .55), (.12, 2.96, 1.05), .1, .015), rubber('#ff8a1f'), 40); add(hose([[-.22, 2.8, .52], [0, 2.72, .58], [.22, 2.8, .52]], .03, n=4), gloss('#241c2c'), 40); add(ring((0, 2.58, 0), .56, .13, sy=.9), soft('#ee3345', bump=.4, bs=30), 90); add(melt(cone((.38, 2.5, .45), (.45, 1.95, .72), .12, .15), k=0), soft('#ee3345', bump=.4, bs=30), 50); add(tube([[.72, 3.44], [.72, 3.48]], k=.04), soft('#2b2433'), 70); add(tube([[.44, 3.5], [.5, 4.15]], k=.04), soft('#2b2433'), 60); add(tube([[.47, 3.56], [.48, 3.7]], k=.03), soft('#ffc928'), 60)
def igloo():
    def grooves(p): y = p[:, 1]; r = np.floor(y / .52); a = np.arctan2(p[:, 0], p[:, 2]); n = np.maximum(3, np.round(7.5 * np.cos(np.clip(y / 2.4, 0, 1.4)))) * 2; g = np.minimum(np.abs(y / .52 - np.round(y / .52)) * .52, np.abs(((a / 2 / pi * n + r * .5) % 1) - .5) * 2 * pi / n * 2.0); g2 = np.where(np.abs(g) < .07, (1 - g / .07), 0); return .05 * smooth(g2)
    d = sit(ell((0, 0, -.2), (2.1, 2.15, 2.0)), -.02); add(d.bump(grooves), M('#e3f3ff', rough=.4, coat=.3, sss=.4), 190); t = both(cut(tube([[.95, -.9], [.95, .9]], (0, .12, 1.5), .06, None, rot(pi / 2)), tube([[.62, -1.2], [.62, 1.2]], (0, .12, 1.6), .03, None, rot(pi / 2)), .05), Clay(lambda p: -p[:, 1], [-3] * 3, [3] * 3), .03); add(t, M('#cfe8fb', rough=.4, coat=.3, sss=.4), 120); add(box((0, .4, .9), (.66, .5, .02), .01), M('#16264a', rough=1), 30)
def hexprism(x, z, r, h, tilt, col):
    v = []; f = []; R = rot(.12, 0, tilt)
    for y, k in ((.02, .85), (h * .7, 1.)): v += [[np.cos(i * pi / 3 + .3) * r * k, y, np.sin(i * pi / 3 + .3) * r * k] for i in range(6)]
    v.append([0, h, 0]); f += [[i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i] for i in range(6)] + [[6 + i, 6 + (i + 1) % 6, 12] for i in range(6)]; o = mesh(np.array(v) @ R.T + [x, 0, z], f, M(col, rough=.12, coat=1, sss=.3, glow=.22), False); b = o.modifiers.new('b', 'BEVEL'); b.width = .035; b.segments = 2
def crystal():
    for a in ((-.85, .1, .46, 2.15, .32, '#15cbbd'), (.95, .1, .5, 2.6, -.28, '#6f80ff'), (0, -.3, .68, 3.8, .04, '#dd55cc'), (.35, .6, .3, 1.25, -.12, '#ff8fd0'), (-.45, .7, .26, 1.0, .2, '#8ce8ff')): hexprism(*a)
    add(ell((0, -.1, .1), (1.65, .5, 1.05)).bump(lambda p: .06 * noise(p, 3)), soft('#7a5cc8'), 80)
def rocket():
    body = tube([[.5, .62], [.76, 1.3], [.86, 2.2], [.78, 3.0], [.58, 3.8], [.3, 4.6], [.02, 5.0]], k=.05); add(body, gloss(WHITE), 150); add(both(body.fat(.02), Clay(lambda p: 3.75 - p[:, 1], [-9] * 3, [9] * 3), .02), gloss('#ee3345'), 130); add(both(body.fat(.025), Clay(lambda p: np.abs(p[:, 1] - 1.35) - .13, [-9] * 3, [9] * 3), .02), gloss('#ee3345'), 130)
    for a in (pi / 2, -pi / 2, 0): add(slab([[.5, 1.75], [1.0, 1.25], [1.42, .1], [1.05, .3], [.5, .75]], 0, .06, .07).at(0, 0, 0, rot(0, a - pi / 2 + (.0 if a else 0), 0)), gloss('#ee3345'), 80)
    add(ring((0, 2.75, .82), .36, .09, rot(pi / 2 - .02)), gloss('#ffc928', metal=.3), 70); add(ell((0, 2.75, .8), (.34, .34, .12)), gloss('#6fcdff', rough=.08), 60); add(tube([[.42, .42], [.36, .62]], k=.05), gloss('#8d969c', metal=.6), 50); add(melt(cone((0, .4, 0), (0, -.1, 0), .3, .05), k=0), M('#ff9a1f', glow=2.2), 50); add(cone((0, .4, .1), (0, .08, .1), .18, .03), M('#fff0a0', glow=3.), 40)
def planet():
    R = rot(.2, 0, .3); q = lambda p: (p - [0, 2.45, 0]) @ R; s = ell((0, 2.45, 0), 1.45)
    for a, b, r in ((-.4, .5, .34), (.5, .25, .24), (.1, -.6, .28), (.75, .8, .18), (-.85, -.2, .2)): c = V(a, b, np.sqrt(max(0, 1 - (a * a + b * b) / 2.1)) * 1.45); s = cut(s, ell(V(0, 2.45, 0) + c * 1.05, r), .12)
    add(s, M(rough=.6, coat=.1, sss=.15, paint=True), 180, lambda p: two('#ff8a48', '#ffb566', .5 + 2.5 * np.sin(q(p)[:, 1] * 6 + .35 * np.sin(q(p)[:, 0] * 4)))); add(ring((0, 2.45, 0), 2.1, .22, R, sy=.18), gloss('#ffe08a'), 150); add(ring((0, 2.45, 0), 1.72, .07, R, sy=.4), gloss('#ff9ec7'), 150)
def ufo():
    d = melt(ell((0, 2.45, 0), (2.05, .3, 2.0)), ell((0, 2.5, 0), (1.1, .5, 1.1)), k=.25); add(d, M('#b7c3d0', rough=.25, metal=.75, coat=.5), 130); add(ring((0, 2.45, 0), 1.98, .1), gloss('#8a5cff'), 130); add(ell((0, 2.88, 0), (.56, .62, .5)), rubber('#5fd148'), 60); eyes(.2, 3.1, .42, .17, .23, look=(.2, 0)); add(hose([[-.2, 2.82, .5], [0, 2.75, .53], [.2, 2.82, .5]], .035, n=4), gloss('#17401a'), 40)
    for s in (-1, 1): add(cone((s * .2, 3.4, 0), (s * .3, 3.62, 0), .03, .03), rubber('#5fd148'), 24); add(ell((s * .3, 3.64, 0), .07), gloss('#ff4fa0'), 24)
    g = cut(both(ell((0, 2.75, 0), (1.0, 1.1, 1.0)), Clay(lambda p: 2.7 - p[:, 1], [-3] * 3, [3, 9, 3]), .02), ell((0, 2.75, 0), (.96, 1.06, .96)), .01); add(g, M('#c8fff4', rough=.02, coat=1, alpha=.22), 150)
    for i in range(12): a = i / 12 * 2 * pi + .2; add(ell((np.sin(a) * 1.6, 2.44 - .13, np.cos(a) * 1.6), .12), M(['#ffd23f', '#ff4fa0', '#39e0c8'][i % 3], glow=1.6), 24)
    add(both(tube([[1.75, 0], [.75, 2.2]], k=.01), Clay(lambda p: -p[:, 1], [-3] * 3, [3] * 3), .01), M('#fff48f', glow=.9, alpha=.2, coat=0), 60)

# ---------------------------------------------------------------- things on the track
def gem():
    n = 8; v = []; r0, r1 = .24, .42
    for k, (r, y, o) in enumerate(((r0, .84, 0), (r1, .6, .5), (r1 * .98, .54, .5))): v += [[np.sin((i + o) / n * 2 * pi) * r, y, np.cos((i + o) / n * 2 * pi) * r] for i in range(n)]
    v.append([0, .06, 0]); f = [list(range(n))]
    for i in range(n): j = (i + 1) % n; f += [[i, 8 + i, j], [8 + i, 8 + j, j], [8 + i, 16 + i, 16 + j, 8 + j], [16 + i, 24, 16 + j]]
    o = mesh(np.array(v) @ rot(.16, .12).T, f, M('#ff3f9c', rough=.08, coat=1, sss=.2, glow=.28), False); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2
def carrot():
    R = rot(0, .3, -.14); add(tube([[.02, 0], [.11, .28], [.2, .58], [.245, .82], [.12, .93]], k=.02).bump(lambda p: .016 * np.sin(24 * p[:, 1] + 2 * np.sin(4 * np.arctan2(p[:, 0], p[:, 2])))).at(0, .05, 0, R), rubber('#ff8420', sss=.2), 110)
    for a, b in ((-.5, .0), (.0, .25), (.45, -.1), (.2, -.5), (-.25, .5)): add(hose([[0, .92, 0], [np.sin(a) * .14, 1.12, b * .14], [np.sin(a) * .36, 1.38, b * .3]], [.035, .075, .012], n=5).at(0, .05, 0, R), rubber('#36b04c', sss=.3), 60)
def cupcake():
    an = lambda p: np.arctan2(p[:, 0], p[:, 2]); add(tube([[.27, .03], [.39, .46]], k=.015).bump(lambda p: .02 * np.sin(18 * an(p))), rubber('#2f8fe8'), 110); fr = melt(*[ell((0, y, 0), (r, h, r)) for y, r, h in ((.55, .48, .17), (.74, .36, .16), (.92, .23, .14), (1.05, .1, .12))], k=.06).bump(lambda p: .03 * np.sin(5 * an(p) + 11 * p[:, 1])); add(fr, soft('#ff86ba', sss=.3), 110); scatter(fr.fat(.005), cone((-.035, 0, 0), (.035, 0, 0), .014, .014), [gloss(c) for c in ('#ffd23f', '#2f9be8', WHITE, '#19c37d')], 46, seed=3); add(ell((0, 1.19, 0), .115), gloss('#ee2f45'), 40); add(hose([[0, 1.28, 0], [.03, 1.38, 0], [.1, 1.44, 0]], .014, n=4), rubber('#36a848'), 30)
def prickle():
    c = V(0, .62, 0); add(ell(c, .45), rubber('#7a3ff0'), 80); n = 46; i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = pi * (1 + 5 ** .5) * i; D = np.c_[np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)]; ok = ~((np.abs(D[:, 0]) < .62) & (np.abs(D[:, 1] - .02) < .52) & (D[:, 2] > 0)); add(melt(*[cone(c + d * .38, c + d * .74, .115, .012) for d in D[ok]], k=.02), gloss('#ffc928'), 120); eyes(.165, .72, .36, .145, .17, brow='#2b1838', bw=.034); add(hose([[-.15, .42, .4], [0, .49, .44], [.15, .42, .4]], .028, n=4), gloss('#24082f'), 40)
def hammer():
    add(tube([[.72, -1.02], [.76, 0], [.72, 1.02]], (0, .8, 0), .05, None, rot(0, 0, pi / 2)), gloss('#ea2f42'), 120)
    for s in (-1, 1): add(tube([[.8, -.16], [.8, .16]], (s * 1.05, .8, 0), .05, None, rot(0, 0, pi / 2)), gloss('#ffc928'), 90)
    eyes(.29, .98, .7, .22, .27, brow='#5a0f1c', bw=.055); grin(0, .47, .77, .8, .27, n=5)
def cloud():
    c = melt(*[ell((x, y, z), (r, r * .85, r * .8)) for x, y, z, r in ((-1.15, .82, 0, .72), (1.15, .82, 0, .72), (-.42, 1.28, -.05, .82), (.58, 1.22, -.05, .74), (0, .72, .15, .85), (-1.7, .62, 0, .38), (1.7, .62, 0, .38))], k=.14); add(c, soft('#ffffff', sss=.4), 130); eyes(.36, 1.12, .78, .25, .31, brow='#4a5b78', bw=.06); add(hose([[-.34, .56, .88], [0, .7, .95], [.34, .56, .88]], .05, n=4), gloss('#46566e'), 50)
def post():
    add(tube([[.56, .02], [.46, .2]], k=.05), gloss('#8d969c', metal=.4), 80); add(cone((0, .1, 0), (0, 1, 0), .26, .26), gloss('#ffc928'), 60); add(ell((0, 1.28, 0), .44), gloss('#ea2f42'), 80); eyes(.17, 1.36, .33, .14, .17); add(hose([[-.14, 1.1, .4], [0, 1.15, .43], [.14, 1.1, .4]], .026, n=4), gloss('#4a0a1c'), 40)
def zapPost():
    add(tube([[.33, .02], [.25, .16]], k=.05), gloss('#5b6470'), 60); add(cone((0, .1, 0), (0, 2.2, 0), .11, .1), gloss('#b9c3cc', metal=.6), 70); [add(tube([[.24, y - .06], [.24, y + .06]], k=.05), gloss('#ea2f42'), 50) for y in (.5, 1.15, 1.8)]; add(ell((0, 2.38, 0), .25), M('#ffcf2e', rough=.1, coat=1, glow=.7), 50)
def glove(): add(melt(ell((0, .44, 0), (.42, .4, .36)), ell((-.26, .62, .16), (.18, .15, .16)), k=.08), gloss('#ea2f42', sss=.1), 70); add(ell((.4, .44, 0), (.1, .27, .25)), gloss(WHITE), 50)
def puff(): add(melt(ell((-.2, .3, 0), .21), ell((.18, .32, .05), .23), ell((0, .5, 0), .21), k=.08), soft('#ffffff', sss=.4), 60)
def tramp(edge):
    for s in (-1, 1):
        for x, z in ((.95, .75), (2.25, .3), (.95, -.8), (2.25, -.35)): t = np.linspace(0, 1, 26); add(hose(np.c_[s * x + np.cos(t * 26) * .1, t * .62, z + np.sin(t * 26) * .1], .03, n=1, k=0), gloss('#9aa5b0', metal=.7), 60)
    add(ring((0, .66, 0), 2.68, .24, sz=.42), gloss(edge), 170); add(ell((0, .66, 0), (2.62, .06, 1.05)), rubber('#33244c', coat=.4), 130); z = slab([[-.5, -.25], [0, .45], [.5, -.25], [.17, -.2], [.14, -.5], [-.14, -.5], [-.17, -.2]], 0, .02, .02, rot(-pi / 2))
    for x in (-1.3, 0, 1.3): add(z.at(x, .74, 0), M('#ffd23f', glow=.25), 60)
def frame():
    P = lambda a, b, r: add(hose([a, (V(*a) + V(*b)) / 2 + V(.03, 0, 0), b], r, n=6).bump(lambda p: .02 * noise(p, 5)), soft('#c98a4c', bump=.35, bs=14), 170)
    for s in (-1, 1): P((s * 3.5, -.1, 0), (s * 3.45, 4.85, 0), .16); add(ell((s * 3.45, 4.95, 0), .22), gloss('#ffc928'), 40)
    P((-3.72, 4.5, .12), (3.72, 4.5, .12), .15)
    for s in (-1, 1): add(ring((s * 3.46, 4.5, .06), .2, .055, sy=1.2), soft('#f2e2bd', bump=.4, bs=40), 50)
def tub():
    an = lambda p: np.arctan2(p[:, 0], p[:, 2]); add(both(tube([[2.42, -1.02], [2.66, -.48]], k=.05, sz=.55), Clay(lambda p: p[:, 1] + .44, [-9] * 3, [9] * 3), .02), gloss('#ff4fa0'), 190); add(ring((0, -.46, 0), 2.6, .1, sz=.55), gloss(WHITE), 190); add(tube([[1.84, -.42], [1.98, .0]], k=.07, sz=.5), M(rough=.25, coat=.8, paint=True), 220, lambda p: two('#ffc31f', '#fff3c9', np.sin(14 * np.arctan2(p[:, 0], p[:, 2] / .5)) * 9 + .5)); add(ring((0, .02, 0), 1.97, .09, sz=.5), gloss('#ff4fa0'), 170); add(tube([[1.9, .0], [1.84, .09]], k=.03, sz=.5), rubber('#ffe58a', coat=0), 150)
    for i in range(24): a = i / 24 * 2 * pi + .13; add(ell((np.sin(a) * 2.6, -.76, np.cos(a) * 2.6 * .55), .1), M('#fff6cf', glow=.9), 24)
    for i in (-2, -1, 0, 1, 2): a = i * .42; add(slab(star(.2, .09), 0, .03, .02).at(np.sin(a) * 2.63, -.76, np.cos(a) * 2.63 * .55, rot(0, a, 0)) if False else ell((0, -9, 0), .01), gloss('#ffc928'), 24)
def wall(world):
    c1, c2 = dict(candy=('#e8a04c', '#d98a36'), jungle=('#a9b0b4', '#8d969c'), shore=('#f2cf83', '#e2b862'), frost=('#a8ddf7', '#82c6ec'), space=('#b9a3e6', '#9a80d4'))[world]; mt = dict(candy=lambda c: soft(c, sheen=0, bump=.3, bs=10), jungle=lambda c: M(c, rough=.9, coat=0, bump=.7, bs=7), shore=lambda c: M(c, rough=.95, coat=0, bump=.55, bs=34), frost=lambda c: M(c, rough=.12, coat=1, sss=.4), space=lambda c: gloss(c, metal=.25))[world]; R = np.random.default_rng(5); X = 3.2; w = X * 2 / 5.5
    for j in range(-1, 4):
        for i in range(7):
            o = .5 if j % 2 else 0; a, b = max(-X, -X + (i - o) * w), min(X, -X + (i + 1 - o) * w); jj = j % 2
            if b - a > .15: q = np.random.default_rng(i * 7 + jj); t = q.random() * .16; add(box(((a + b) / 2, .55 * j + .275, 0), ((b - a) / 2 - .022, .253, .3 + q.random() * .04), .09).bump(lambda p, i=i, jj=jj: .012 * noise(p, 4, i + jj * 9) if world in ('jungle', 'shore') else 0 * p[:, 0]), mt(hexmix([c1, c2][(i + jj) % 2], '#ffffff' if q.random() < .5 else '#2b1838', t)), 60)
    add(box((0, .8, -.12), (X, 2.4, .1), .02), M(hexmix(c2, '#2b1838', .55), rough=1), 60)
def wallface(ok):
    for s in (-1, 1): eye(s * .55, 0, 0, .43, .52, (0, .08 if ok else -.18), pupil=.3 if ok else .5)
    for s in (-1, 1): add(hose([[s * 1.15, .5, .2], [s * .6, .82, .28], [s * .12, .92, .28]] if ok else [[s * 1.2, .86, .2], [s * .6, .55, .3], [s * .06, .25, .33]], [.07, .11, .08], n=5), soft('#3a2440'), 70)

# ---------------------------------------------------------------- the bosses, about 4 tall
def gumball(hit):
    r = gloss('#e62c3f'); add(tube([[1.2, .03], [1.05, .3]], k=.06), gloss('#a81c2e'), 110); add(tube([[.82, .3], [1.0, 1.35]], k=.08), r, 110); c = V(0, 2.45, 0); R = np.random.default_rng(4); pts = []
    for y in np.arange(-1.0, .75, .27):
        q = np.sqrt(max(0, 1.02 - y * y)); n = max(1, int(2 * pi * q / .33)); pts += [(np.sin(i / n * 2 * pi + y * 9) * q, y, np.cos(i / n * 2 * pi + y * 9) * q) for i in range(n)]
    cols = ['#ff4fa0', '#ffd23f', '#2f9be8', '#19a862', '#ff8a1f', '#8a5cff']; objs = [add(ell((0, 0, 0), .165), gloss(k), 40, bit=True) for k in cols]
    for o in objs: o.hide_render = True
    for i, p in enumerate(pts): o = bpy.data.objects.new('g', objs[int(R.integers(6))].data); o.location = B(np.array([c + p]))[0]; bpy.context.scene.collection.objects.link(o)
    add(cut(ell(c, 1.26), ell(c, 1.22), .01), M('#e6f8ff', rough=.02, coat=1, alpha=.16), 200); add(tube([[.62, 3.5], [.56, 3.72]], k=.07), r, 80); add(ell((0, 3.88, 0), .17), gloss('#ffc928'), 40); eyes(.42, 2.72, 1.12, .33, .4, hit, brow='#5a0f1c', bw=.09, z2=1.36); grin(0, 2.02 if not hit else 1.95, 1.17, 1.05, .34, hit, curve=-.12)
    add(box((0, .82, .98), (.42, .3, .1), .06), gloss('#ffc928'), 50); add(box((0, .74, 1.06), (.26, .15, .06), .04), M('#4a0a1c', rough=.6), 40); add(ell((0, 1.24, 1.05), (.16, .16, .08)), gloss('#c4ced6', metal=.8), 40)
    for s in (-1, 1): P = [[s * .92, 1.15, .1], [s * 1.6, 1.35, .3], [s * 1.88, 2.25, .4]] if hit else [[s * .92, 1.1, .1], [s * 1.72, .72, .4], [s * 1.72, 1.55, .75]]; add(hose(P, .1, n=8), rubber('#3a2348'), 90); g = V(*P[-1]) + V(0, .22, 0); add(melt(ell(g, .4), ell(g + V(-s * .3, .02, .16), .17), k=.08), gloss('#ffffff'), 60); add(ring(g - V(0, .3, 0), .24, .08), gloss('#ffc928'), 40)
def snake(hit):
    g = '#3dba50'; a = lambda p: np.arctan2(p[:, 0], p[:, 2]); pt = lambda p: two(g, '#1c7a38', np.sin(a(p) * 9 + p[:, 1] * 2) * 6 - 2); m = M(rough=.32, coat=.5, sss=.12, paint=True); add(ring((0, .5, 0), 1.2, .47, sz=.85), m, 170, pt); add(ring((.05, 1.12, 0), .82, .4, sz=.85), m, 150, lambda p: pt(p * [1.4, 1, 1.4] + [0, .7, 0])); add(hose([[1.35, .35, .3], [1.95, .45, .35], [2.15, 1.05, .3]], [.3, .17, .02], n=7), M(rough=.32, coat=.5, sss=.12, paint=True), 80, lambda p: two(g, '#1c7a38', np.sin(p[:, 0] * 14 + p[:, 1] * 10) * 6 - 2)); N = [[.55, 1.2, 0], [.25, 1.75, .15], [-.2, 2.15, .15], [0, 2.8, .1]]
    add(hose(N, [.45, .41, .4, .44], n=8), m, 130, lambda p: two(g, '#1c7a38', np.sin(p[:, 1] * 9) * 6 - 2)); add(hose([V(*p) + [0, 0, .2] for p in N], [.32, .29, .28, .32], n=8), rubber('#ffe08a'), 110); hd = melt(ell((0, 3.15, .2), (.95, .6, .8)), ell((0, 2.85, .62), (.72, .4, .62)), ell((0, 3.5, 0), (.62, .4, .55)), k=.3); add(hd, gloss(g, coat=.5, rough=.3), 120); add(both(hd.fat(.02), Clay(lambda p: p[:, 1] - 2.82 - .06 * p[:, 0] ** 2, [-9] * 3, [9] * 3), .04), rubber('#ffe08a'), 110)
    eyes(.42, 3.55, .62, .29, .35, hit, brow='#12481f', bw=.085); [add(ell((s * .16, 3.12, 1.2), (.05, .035, .03)), M('#12481f'), 20) for s in (-1, 1)]
    if hit: add(ell((0, 2.75, 1.08), (.24, .2, .18)), gloss('#4a0a1c'), 50); add(hose([[0, 2.68, 1.15], [.2, 2.5, 1.45], [.5, 2.15, 1.4]], [.09, .08, .05], n=6), rubber('#ff5a6e'), 60)
    else:
        add(hose([[-.66, 2.9, .78], [-.3, 2.8, 1.14], [0, 2.78, 1.22], [.3, 2.8, 1.14], [.66, 2.9, .78]], .035, n=6), M('#0f3d1a'), 90); [add(cone((s * .33, 2.8, 1.12), (s * .33, 2.5, 1.17), .085, .008), gloss('#fffdf2'), 40) for s in (-1, 1)]; t = rubber('#ea2f42'); add(melt(hose([[0, 2.76, 1.2], [.03, 2.6, 1.5], [.02, 2.35, 1.62]], .05, n=5), cone((.02, 2.35, 1.62), (-.14, 2.15, 1.7), .045, .012), cone((.02, 2.35, 1.62), (.2, 2.17, 1.7), .045, .012), k=.03), t, 60)
    add(tube([[.6, 3.86], [.62, 3.88]], (0, 0, .05), .03), soft('#2b2433'), 60); add(tube([[.36, 3.88], [.38, 4.4]], (0, 0, .05), .04), soft('#2b2433'), 60); add(tube([[.38, 3.94], [.385, 4.06]], (0, 0, .05), .03), soft('#ea2f42'), 60); add(ring((.42, 3.55, .82), .33, .03, rot(pi / 2)), gloss('#ffc928', metal=.5), 70)
def crab(hit):
    r = gloss('#ff5430', sss=.1); u = .5 if hit else 0
    for s in (-1, 1):
        for i in range(3): add(hose([[s * .95, .95 - i * .06, .2 - i * .25], [s * (1.85 - i * .2), 1.15 - i * .1, .35 - i * .4], [s * (2.05 - i * .3), .02, .45 - i * .5]], [.17, .13, .04], n=6), gloss('#d63c1c'), 80)
        add(hose([[s * 1.2, 1.45, .3], [s * 1.95, 1.65 + u, .4], [s * 1.8, 2.5 + u, .4]], [.19, .16, .18], n=6), r, 80); w = melt(ell((0, .3, 0), (.52, .5, .32)), cone((-.3, .5, 0), (-.16, 1.12, .05), .24, .05), cone((.32, .5, 0), (.2, 1.08, .05), .24, .05), k=.18); w = cut(w, cone((.0, .52, 0), (.02, 1.3, 0), .05, .19), .06); add(w.at(s * 1.85, 2.6 + u, .4, rot(0, 0, s * (-.35 if hit else .12))), r, 90)
    b = melt(ell((0, 1.28, 0), (1.6, .92, 1.05)), ell((0, 1.1, .3), (1.2, .7, .85)), k=.3); add(b, r, 140); add(both(b.fat(.025), ell((0, .95, .9), (.98, .52, .6)), .08), rubber('#ffbd8f'), 110); [add(ell((x, y, face_z(b, x, y) - .01), (q, q * .8, .05)), gloss('#ff8a5c'), 24) for x, y, q in ((-.95, 1.7, .13), (-.7, 1.9, .09), (.95, 1.72, .12), (.72, 1.92, .08), (1.15, 1.5, .07))]
    for s in (-1, 1): add(cone((s * .4, 1.95, .35), (s * .42, 2.6, .45), .12, .1), r, 50)
    eyes(.43, 2.85, .5, .36, .43, hit, brow='#7a1c0c', bw=.085); grin(0, 1.1 if not hit else 1.12, 1.22, 1.0, .32, hit, n=6, curve=-.1)
    hat = melt(slab([[-1.0, 0], [-.8, .42], [-.35, .62], [0, .8], [.35, .62], [.8, .42], [1.0, 0], [.4, -.1], [-.4, -.1]], 0, .08, .08).warp(lambda p: np.c_[p[:, 0], p[:, 1], p[:, 2] + .25 * p[:, 0] ** 2], .3), k=0); add(hat.at(0, 3.32, .35, rot(-.1, 0, .06)), soft('#2b2433'), 110); add(melt(ell((0, .38, .2), (.16, .15, .06)), box((0, .24, .2), (.08, .07, .045), .03), k=.04).at(0, 3.32, .35, rot(-.1, 0, .06)), gloss(WHITE), 50); [add(ell((x, .39, .26), (.042, .05, .03)).at(0, 3.32, .35, rot(-.1, 0, .06)), M('#1c1024'), 20) for x in (-.06, .06)]
def yeti(hit):
    w = '#f4f9ff'; blue = rubber('#63bdf0'); add_f = lambda c, res=90, n=5000, l=.2: fur(add(c, soft(w), res), l, n, 14, w, .016); add_f(melt(ell((0, 1.7, 0), (1.35, 1.25, 1.05)), *[cone((s * .6, 1.0, 0), (s * .65, .62, .05), .45, .4) for s in (-1, 1)], k=.3), 100, 7000); hd = ell((0, 3.0, .1), (1.05, .98, .9)); add_f(hd, 90, 5000)
    for s in (-1, 1): add(melt(ell((s * .68, .16, .3), (.5, .22, .62)), *[ell((s * .68 + x, .16, .85), (.16, .15, .16)) for x in (-.3, 0, .3)], k=.1), blue, 80); P = [[s * 1.05, 2.25, 0], [s * 1.8, 2.75, .2], [s * 1.72, 3.5, .3]] if hit else [[s * 1.05, 2.25, 0], [s * 1.85, 1.85, .25], [s * 1.82, 1.05, .55]]; add_f(hose(P, [.38, .4, .34], n=6), 80, 3200); d = 1 if hit else -1; h = V(*P[-1]) + V(0, .28 * d, .05); add(melt(ell(h, (.36, .34, .28)), *[ell(h + V(x, .3 * d, .06), (.12, .16, .13)) for x in (-.22, 0, .22)], k=.1), blue, 60); add(hose([[s * .62, 3.65, .1], [s * 1.12, 3.75, .1], [s * 1.28, 4.35, .15]], [.2, .17, .02], n=7).bump(lambda p: .015 * np.sin(22 * p[:, 1] + 10 * p[:, 0])), gloss('#ffe9b8'), 80)
    f = melt(ell((0, 3.1, .84), (.8, .56, .42)), ell((0, 2.68, .92), (.68, .46, .4)), k=.2); add(f, blue, 90); add(ell((0, 1.65, .98), (.74, .74, .3)), blue, 60); eyes(.33, 3.22, 1.16, .27, .33, hit, brow='#ffffff', bw=.11, z2=1.42); add(ell((0, 2.96, 1.32), (.15, .1, .1)), gloss('#2c4a86'), 40); grin(0, 2.6, 1.3, .9, .32, hit, n=5, curve=-.1)
    if not hit: [add(cone((s * .3, 2.5, 1.34), (s * .3, 2.84, 1.46), .08, .01), gloss('#fffdf2'), 40) for s in (-1, 1)]
def blob(hit):
    j = M('#58d03f', rough=.12, coat=1, sss=.5, glow=.05); b = sit(melt(ell((0, .25, 0), (2.0, .5, 1.5)), cone((0, .6, 0), (0, 2.5, 0), 1.18, .92), ell((-1.3, .2, .8), (.5, .32, .4)), ell((1.2, .2, .9), (.6, .3, .4)), k=.5), -.02).bump(lambda p: .03 * noise(p, 2)); add(b, j, 150)
    for s in (-1, 1): P = [[s * .9, 2, .1], [s * 1.8, 2.45, .3], [s * 1.7, 3.3, .3]] if hit else [[s * .95, 1.8, .1], [s * 1.75, 1.55, .3], [s * 1.8, 2.4, .4]]; add(melt(hose(P, [.28, .18, .26], n=7), *[ell(V(*P[-1]) + V(x, .24, .02), (.1, .16, .1)) for x in (-.18, 0, .18)], k=.08), j, 90); add(hose([[s * .35, 3.2, 0], [s * .55, 3.75, 0], [s * .92, 3.95, .05]], .07, n=6), j, 60); add(ell((s * .97, 4.0, .05), .21), gloss('#ff4fa0'), 40)
    [add(ell((x, y, face_z(b, x, y) - .03), (r, r, .07)), gloss('#a6f28a'), 30) for x, y, r in ((-.9, .75, .2), (.86, 1.7, .14), (-.78, 1.65, .12), (.6, .5, .13), (.95, .95, .09), (-.5, .45, .1))]; eye(0, 2.38, .85, .66, .7, (0, -.08), hit, .5); add(hose([[-.62, 3.02, 1.05], [0, 3.05 if hit else 2.86, 1.32], [.62, 3.02, 1.05]] if hit else [[-.72, 2.98, 1.0], [-.2, 2.93, 1.3], [.25, 2.8, 1.3], [.7, 2.9, 1.0]], .13, n=7), rubber('#3da82a'), 70); grin(0, 1.35, 1.13, 1.05, .34, hit, n=5, curve=.1)
    if hit: add(hose([[.0, 1.1, 1.2], [.25, .85, 1.35], [.3, .55, 1.38]], [.14, .15, .08], n=6), rubber('#ff7a86'), 50)

# ---------------------------------------------------------------- the sky and the far away hills (a strip 24 wide)
def skycloud(k):
    L = [[(-1.75, .5, .42), (-1.05, .8, .66), (-.1, 1.0, .82), (.85, .78, .7), (1.6, .52, .48), (.4, .5, .6), (-.6, .5, .62)], [(-1.6, .55, .5), (-.75, .95, .78), (.3, .75, .68), (1.05, .62, .56), (1.75, .42, .38), (-.2, .48, .6)], [(-1.8, .42, .38), (-1.1, .62, .56), (-.25, .72, .66), (.65, 1.0, .8), (1.55, .6, .54), (0, .46, .56)]][k]
    add(melt(*[ell((x, y, .12 * np.sin(5 * x)), (r, r * .92, r * .8)) for x, y, r in L], k=.07), soft('#ffffff', sss=.6), 150)
def sunny():
    add(ell((0, 1.5, 0), (.95, .95, .5)), M('#ffd23f', rough=.4, glow=.55, sss=.2), 100); [add(melt(cone((np.cos(a) * 1.12, 1.5 + np.sin(a) * 1.12, 0), (np.cos(a) * 1.42, 1.5 + np.sin(a) * 1.42, 0), .12, .05), k=0), M('#ffb51f', glow=.5), 40) for a in np.arange(12) * pi / 6 + .1]; eyes(.28, 1.62, .42, .13, .18); add(hose([[-.28, 1.3, .45], [0, 1.17, .5], [.28, 1.3, .45]], .04, n=5), gloss('#a8461a'), 40); [add(ell((s * .55, 1.33, .38), (.13, .09, .06)), soft('#ff9a5c'), 24) for s in (-1, 1)]
def hill(xs, base, r, z, col, res=170, f=None, **k): c = melt(*[ell((x, base, z), (w, h, d)) for x, w, h, d in xs], k=.5); c = both(c, Clay(lambda p: -.3 - p[:, 1], [-99] * 3, [99] * 3), .02); add(c if f is None else c.bump(f), soft(col, **k), res)
def far_candy(F):
    f = lambda c, t: hexmix(c, F, t); hill([(-10, 4, 2.6, 2), (-3.5, 4.5, 3.4, 2), (3.5, 4, 2.7, 2), (10, 4.5, 3.5, 2)], -.2, 0, -5, f('#ff9ccb', .45)); hill([(-7, 4, 1.8, 2), (0, 5, 1.5, 2), (7, 4, 2.0, 2), (12, 3, 1.6, 2)], -.2, 0, -2, f('#ff8abf', .2)); R = np.random.default_rng(2)
    for i, x in enumerate((-11, -8.6, -5.4, -1.6, 1.9, 5.6, 8.4, 11.2)):
        s = .75 + .45 * R.random(); z = -1 - i % 2 * 2.5; y = 2.6 * s + .4; c = f(['#ff4f9c', '#12b5a4', '#ffab1f', '#8a5cff'][i % 4], .12 + .1 * (i % 2)); add(cone((x, 0, z), (x, y, z), .08, .08), gloss(f(WHITE, .1)), 50); add(ell((x, y + .6 * s, z), (.85 * s, .85 * s, .28 * s)), gloss(c), 70); t = np.linspace(.6, 12, 34); r = t / 12 * .72 * s; add(hose(np.c_[x + np.cos(t) * r, y + .6 * s + np.sin(t) * r, z + .28 * s * np.sqrt(1 - (r / .86 / s) ** 2)], .07 * s, n=1, k=.01), gloss(f(WHITE, .1)), 90)
    for x, c in ((-9.9, '#ffab1f'), (-3.4, '#12b5a4'), (3.8, '#ff5fa2'), (7.0, '#ffab1f'), (9.8, '#12b5a4'), (.2, '#8a5cff')): add(sit(ell((x, .3, .2), (.75, 1.05, .7))), M(f(c, .1), rough=.35, sss=.5, bump=.3), 60)
def far_jungle(F):
    f = lambda c, t: hexmix(c, F, t); lf = lambda p: .16 * noise(p, 3.1) + .05 * noise(p, 7.3, 2); hill([(-11, 3.5, 5, 2), (-5.5, 3, 4.2, 2), (0, 3.4, 5.2, 2), (5.8, 3, 4.4, 2), (11, 3.6, 5.2, 2)], -.2, 0, -7, f('#2f9a5a', .55), 200, lf); hill([(-8.5, 2.6, 3.2, 2), (-3, 2.4, 2.6, 2), (3, 2.6, 3.4, 2), (8.8, 2.6, 2.8, 2)], -.2, 0, -3.5, f('#2a9450', .25), 200, lf); R = np.random.default_rng(6)
    for i, x in enumerate((-10.6, -6.4, -1.2, 4.6, 8.0, 11.4)):
        z = -1.4 - (i % 2); h = 3.6 + R.random() * 1.5; q = f('#a8743f', .1); add(hose([[x, -.1, z], [x + .3, h * .5, z], [x + .1, h, z]], [.24, .17, .13], n=5), soft(q), 90)
        for j in range(9): a = j * 2 * pi / 9 + i; add(leaf(1.7, .33, .3, .03, .5).at(x + .1, h, z, rot(0, a, 0) @ rot(0, 0, .5 if j % 2 else .1)), rubber(f('#38b04a' if j % 2 else '#239040', .08)), 70)
    hill([(-12, 2, .9, 1), (-8, 2, 1.1, 1), (-4, 1.7, .8, 1), (0, 2, 1.1, 1), (4, 1.9, .9, 1), (8, 2, 1.2, 1), (12, 2, .9, 1)], -.1, 0, .3, '#3aa648', 240, lf)
def far_shore(F):
    f = lambda c, t: hexmix(c, F, t); add(box((0, -.1, -6), (14, .5, 5), .02), M(f('#1f9fd0', .15), rough=.25, coat=.6, bump=.5, bs=3), 60)
    for x, w, h, z, t in ((-8.5, 3.2, 1.9, -7, .35), (8.8, 3.6, 2.3, -7, .35), (1.2, 2.2, 1.2, -9, .5)): add(sit(ell((x, 0, z), (w, h, 1.6))).bump(lambda p: .12 * noise(p, 3.5)), soft(f('#5cb858', t)), 100); add(sit(ell((x, .2, z + .5), (w * 1.12, .35, 1.7))), soft(f('#f6dc9a', t)), 70)
    for x, z, s in ((-3.2, -4, 1.15), (4.6, -5, .85)): add(both(ell((x, .55 * s, z), (1.15 * s, .6 * s, .5 * s)), Clay(lambda p, s=s: p[:, 1] - .62 * s, [-99] * 3, [99] * 3), .02), gloss('#ee3345'), 60); add(cone((x, .5 * s, z), (x, 3.0 * s, z), .05, .05), gloss(WHITE), 40); add(slab([[.12, .3], [1.15, .35], [.12, 2.3]], 0, .02, .02).warp(lambda p: np.c_[p[:, 0], p[:, 1], p[:, 2] - .15 * np.sin(p[:, 0] * 2)], .3).at(x, .6 * s, z, None, s), soft('#ffffff'), 60); add(slab([[-.12, .3], [-.8, .4], [-.12, 1.9]], 0, .02, .02).at(x, .6 * s, z, None, s), soft('#ffb02e'), 60)
    for i, x in enumerate((-10.8, -7.4, 7.2, 10.6)):
        z = -5.5; h = 3.0 + (i % 2) * .7; add(hose([[x, 0, z], [x + (.5 if x < 0 else -.5), h * .5, z], [x + (.7 if x < 0 else -.7), h, z]], [.2, .15, .12], n=5), soft(f('#b9824c', .1)), 80)
        for j in range(9): a = j * 2 * pi / 9 + i; add(leaf(1.4, .3, .3, .03, .5).at(x + (.7 if x < 0 else -.7), h, z, rot(0, a, 0) @ rot(0, 0, .5 if j % 2 else .1)), rubber(f('#38b04a' if j % 2 else '#239040', .12)), 60)
def far_frost(F):
    f = lambda c, t: hexmix(c, F, t); an = lambda p, x, z: np.arctan2(p[:, 0] - x, p[:, 2] - z)
    for x, w, h, z, t in ((-9.5, 3.6, 4.6, -8, .5), (-3.6, 3.8, 5.6, -8, .5), (3.4, 3.6, 4.7, -8, .5), (9.4, 4, 5.8, -8, .5), (-6.6, 3, 3.3, -5, .28), (.3, 3, 3.0, -5, .28), (6.5, 3.1, 3.4, -5, .28), (12, 3, 3, -5, .28)):
        c = tube([[w, -.3], [w * .5, h * .5], [.12, h]], (x, 0, z), .1, None, None, 1, .5).bump(lambda p, x=x, z=z, h=h: .2 * noise(p, 1.6, x) + .1 * np.abs(np.sin(5 * an(p, x, z))) * smooth((h - p[:, 1]) / h * 2.5 - .25)); add(c, soft(f('#6f8fe0', t), bump=.2, bs=5), 110); add(both(c.fat(.07), Clay(lambda p, x=x, h=h: (h * .52 + .4 * np.sin(2.3 * (p[:, 0] - x)) + .2 * np.sin(5 * p[:, 0]) - p[:, 1]) * .8, [-99] * 3, [99] * 3), .1), soft(f('#ffffff', t * .4), sss=.3), 110)
    for i, x in enumerate((-11.4, -9.8, -5.2, -4.0, 2.2, 4.8, 8.6, 10.4, 11.8)):
        s = .5 + .22 * (i * 7 % 3) / 2; z = -1.5 - i % 2
        for y, w, h in ((.35, 1.35, 1.7), (1.4, 1.08, 1.6), (2.5, .8, 1.8)):
            tr = tube([[w * s, y * s], [.04, (y + h) * s]], (x, 0, z), .05).bump(lambda p, x=x, z=z, s=s: .035 * np.sin(9 * an(p, x, z))); add(tr, soft(f('#2f9a78', .12)), 70); add(both(tr.fat(.045), Clay(lambda p, x=x, z=z, s=s, y=y, h=h: ((y + h * .48 + .14 * np.sin(5 * an(p, x, z) + y)) * s - p[:, 1]) * .8, [-99] * 3, [99] * 3), .06), soft('#ffffff', sss=.3), 70)
    hill([(-11, 4, .7, 2), (-4, 4.5, .55, 2), (3, 4, .75, 2), (10, 4.5, .6, 2)], -.05, 0, 0, '#ffffff', 170, sss=.4)
def far_space(F):
    f = lambda c, t: hexmix(c, F, t); hill([(-10, 3.6, 2.2, 2), (-4, 3.4, 1.5, 2), (2.6, 3.8, 2.3, 2), (9.6, 4, 1.8, 2)], -.2, 0, -5, f('#7a55d0', .4), 170, lambda p: .1 * noise(p, 2.4)); hill([(-12, 3, 1.0, 2), (-7, 3.5, 1.2, 2), (0, 4, .8, 2), (6.5, 3.5, 1.2, 2), (12, 3.2, .9, 2)], -.1, 0, -1.5, f('#6a48bf', .12), 190, lambda p: .07 * noise(p, 3))
    for a in ((-9.6, -2.6, .42, 2.8, .16, '#15cbbd'), (-8.8, -2.4, .3, 1.9, -.25, '#8ce8ff'), (-2.4, -2.8, .5, 3.3, -.1, '#dd55cc'), (-1.6, -2.5, .32, 2.0, -.35, '#ff8fd0'), (4.3, -2.8, .4, 2.6, .2, '#6f80ff'), (10.2, -2.6, .5, 3.2, -.08, '#15cbbd'), (11.0, -2.4, .3, 2.0, -.3, '#ffd23f')): hexprism(*a)
    for x, y, z, r in ((7.4, .9, .2, .5), (-5.4, .7, .4, .42), (1.2, .55, .5, .36)): add(cut(ell((x, y * .2, z), (r * 2, r * .9, r * 1.3)), ell((x, y * .2 + r * .85, z), (r * 1.2, r * .55, r * .9)), .1), soft(f('#8a66dc', .1)), 60)

def bits(k):   # little things lying on the ground
    if k == 0: [add(cone((x - np.cos(a) * .2, .1, z - np.sin(a) * .2), (x + np.cos(a) * .2, .1, z + np.sin(a) * .2), .09, .09), gloss(c, sss=.2), 50) for x, z, a, c in ((-.45, 0, .5, '#ff4f9c'), (.1, .35, -.4, '#ffd23f'), (.5, -.1, 1.0, '#2f9be8'), (-.1, -.35, .2, '#12b5a4'))]
    if k == 1:
        R = np.random.default_rng(3)
        for i in range(17): a = R.random() * 2 * pi; r = R.random() * .4; x, z = np.cos(a) * r, np.sin(a) * r * .6; h = .35 + .4 * R.random(); add(hose([[x, 0, z], [x * 1.3, h * .6, z], [x * 2.1, h, z + .05]], [.05, .045, .004], n=5), rubber(['#36a144', '#4fbd52', '#2a8c3c'][i % 3], sss=.3), 50)
    if k == 2: [add(hose([[x + np.cos(t) * r, .02 + .05 * np.sin(t), z + np.sin(t) * r * .4] for t in np.linspace(.2, pi - .2, 9)], [.01, .05, .07, .05, .01], n=4), soft('#ffffff', sss=.4), 70) for x, z, r in ((-.25, 0, .42), (.4, .25, .3))]
    if k == 3: add(melt(ell((-.1, 0, 0), (.6, .2, .4)), ell((.4, 0, .1), (.35, .13, .28)), k=.2), soft('#ffffff', sss=.5), 70)
    if k == 4: add(cut(ell((0, 0, 0), (.62, .17, .46)), ell((0, .14, 0), (.4, .14, .28)), .06), soft('#8f6be0'), 70); add(ell((.62, .03, .25), (.1, .08, .1)), soft('#7a55d0'), 30)
S = lambda f, *a: (lambda: f(*a))
SC = dict(lolly=(3.4, 5.6), cane=(3, 5.2), donut=(3.6, 3.4), gumdrop=(4, 2.6), palm=(5, 5.6), bush=(4, 2.5), shroom=(4, 4.6), flower=(2.6, 3.8), umbrella=(4.4, 4.4), castle=(4.8, 4.6), ball=(2.6, 2.5), pine=(3.6, 5), snowman=(3.4, 4.4), igloo=(4.6, 2.6), crystal=(3.6, 4), rocket=(3.2, 5.4), planet=(5, 4.6), ufo=(4.4, 4))
TH = dict(gem=(.9, .95), carrot=(1, 1.5), cupcake=(1.2, 1.4), prickle=(1.5, 1.4), hammer=(2.8, 1.8), cloud=(4.3, 2.4), post=(1.4, 1.9), zapPost=(.9, 2.7), puff=(1, .9), glove=(1.1, .9))
FOG = dict(candy='#ffd9ee', jungle='#cdf3b4', shore='#c8ecff', frost='#e4efff', space='#6a37a4'); EDGE = dict(candy='#ff5fa2', jungle='#2f8f3c', shore='#ff9d2e', frost='#4d7be8', space='#19d3c5'); WORLDS = list(FOG)
# name: [draw, wide, tall, pixels for one unit, space around it, how much we look down]
JOBS = {**{'scenery ' + k: (globals()[k], *v, 124, .34, .14) for k, v in SC.items()}, **{'things ' + k: (globals()[k], *v, 200 if v[0] < 2 else 150, .16, .14) for k, v in TH.items()},
        **{f'boss {k} {str(h).lower()}': (S(globals()[k], h), 5.2, 5, 150, .3, .1) for k in ('gumball', 'snake', 'crab', 'yeti', 'blob') for h in (False, True)},
        **{f'tramp {i}': (S(tramp, EDGE[w]), 6.4, 1.3, 120, .3, .3) for i, w in enumerate(WORLDS)}, **{f'bricks {i}': (S(wall, w), 6.4, 1.1, 124, 0, 0) for i, w in enumerate(WORLDS)}, 'face 0': (S(wallface, False), 3, 2.2, 150, .1, 0), 'face 1': (S(wallface, True), 3, 2.2, 150, .1, 0), 'frame': (frame, 7.8, 5.4, 100, .14, .14), 'tub': (tub, 5.8, 1.3, 160, .2, .1),
        **{f'cloud {k}': (S(skycloud, k), 5, 1.9, 110, .1, 0) for k in range(3)}, **{f'bits {k}': (S(bits, k), 1.7, .8, 120, .3, .35) for k in range(5)}, 'sunny': (sunny, 3.2, 3.2, 120, .1, 0), **{f'far {i}': (S(globals()['far_' + w], FOG[w]), 24, 6.2, 80, 0, .0) for i, w in enumerate(WORLDS)}}
if __name__ == '__main__':
    import time
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); draft = 'draft' in sys.argv; want = [a.replace('_', ' ') for a in sys.argv[2:] if a != 'draft'] or list(JOBS)
    for n in [k for k in JOBS if any(k == w or k.startswith(w + ' ') or k.split(' ')[1:2] == [w] for w in want)]:
        t = time.time(); GROUND[0] = n.split(' ')[0] in ('scenery', 'things', 'boss', 'tramp', 'bits'); f, w, h, px, pad, tilt = JOBS[n]; W, H = w + pad * 2, h + pad * 2; q = .5 if draft else 1; reset(round(W * px * q), round(H * px * q), 16 if draft else 56, int(os.environ.get('THREADS', 0)))
        far = n.startswith('far'); space = n == 'far 4'; light(.7 if not space else .55, 3.1 if not space else 2.6, sky='#cfe3ff' if not space else '#b79cff', floor=None if n.split(' ')[0] in ('bricks', 'face', 'cloud', 'sunny') else '#f3e6df', sun=(-.42, .78, .62), low=-1.1 if n == 'tub' else 0)
        y0 = -pad if not n.startswith('face') else -1.0 - pad
        if n == 'tub': y0 = -1.12 - pad
        try: f(); camera(W, H, -W / 2, y0, tilt); shoot(os.path.join(out, n.replace(' ', '_') + '.png')); print(n, f'{time.time() - t:.0f}s', flush=True)
        except Exception as e: import traceback; traceback.print_exc(); print(n, 'FAILED', e, flush=True)
