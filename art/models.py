"""The eight heads, the hands, the shoes and the hats, sculpted in code.   python art/models.py [names]   ->   models/*.js"""
import os, sys, time
import numpy as np
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
pi = np.pi
ang = lambda p: np.abs(np.arctan2(p[:, 0], p[:, 2]))                      # 0 = nose, 3.14 = back of the head
line = lambda f, b, a0=1.1, a1=1.75: (lambda a: lerp(f, b, smooth((a - a0) / (a1 - a0))))
above = lambda low, s: Clay(lambda p: (low(ang(p)) - p[:, 1]) * .8, s.lo, s.hi)
below = lambda top, s: Clay(lambda p: (p[:, 1] - top(ang(p))) * .8, s.lo, s.hi)
strands = lambda n=15, d=.016: (lambda p: d * np.sin(n * p[:, 0] + 2.5 * np.sin(3 * p[:, 2]) + 1.5 * p[:, 1]))
def cap(skull, low, r=.08, k=.07): s = skull.fat(r); return both(s, above(low, s), k)
def face(f, x, y):
    z = np.arange(2.2, -.3, -.004); d = f(np.c_[np.full(len(z), x), np.full(len(z), y), z]); i = np.argmax(d < 0); return float(z[i])
class Part:
    def __init__(s, name, mat, clay, tris=1500, res=60, keys=(0,), **meta): s.name, s.mat, s.clay, s.tris, s.res, s.keys, s.meta = name, mat, clay, tris, res, keys, meta
def eyes(skull, keys, e): # e(k) -> x, y, rx, ry
    out = []
    for k in keys: x, y, rx, ry = e(k); f = skull(k) if callable(skull) and not isinstance(skull, Clay) else skull; rz = .22; out.append([round(v, 4) for v in (x, y, face(f, x, y) - rz * .42, rx, ry, rz)])
    return out
def specs(E, shape='round', r=.05, ear=.95, dx=.075, dy=.075):
    x, y, z, rx, ry, rz = E; a = np.linspace(0, 2 * pi, 25)[:-1]; X, Y = rx + dx, ry + dy; pt = lambda t: [x + np.cos(t) * X * (1 if np.cos(t) > 0 else .96), y + np.sin(t) * Y + (.24 * max(0, np.cos(t - .75)) ** 6 if shape == 'cat' else 0), z + rz * .72 - .16 * max(0, np.cos(t)) ** 2]
    P = [pt(t) for t in a]; rim = melt(*[cone(P[i], P[i - 1], r, r) for i in range(len(P))], k=0); arm = hose([pt(.15), [ear * .98, y + .02, z * .55], [ear * 1.03, y - .02, -.05]], r * .85, n=4); bridge = cone([-.06, y + .04, z + rz * .85], [.06, y + .04, z + rz * .85], r, r)
    return melt(melt(rim, arm, k=.03).pair(), bridge, k=.04)
HEADS = {}
def head(fn): HEADS[fn.__name__] = fn; return fn

@head
def larry():
    core = melt(ell((0, .1, -.02), (.8, 1.05, .84)), ell((0, -.55, .1), (.62, .58, .7)), k=.35); sk = melt(core, ell((.8, -.08, -.04), (.12, .25, .17)).pair(), k=.1); E = eyes(core, (0,), lambda k: (.285, .3, .28, .4))
    sp = [hose([[x, .82, z], [x * 1.25 + dx * .5, 1.18, z - .05], [x * 1.4 + dx, 1.18 + h, z - .1]], [.27, .19, .015], n=4) for x, z, dx, h in [(-.42, .15, -.1, .34), (-.12, .25, .05, .55), (.22, .2, .22, .5), (.48, .05, .28, .26), (-.3, -.35, -.18, .3), (.12, -.4, .1, .42), (.45, -.35, .3, .2)]]
    hair = melt(cap(core, line(.66, -.62), .07), *sp, k=.12).bump(strands(17, .014))
    return dict(eyes=E, mouth=[[-.48, .5]], brow=[.84], parts=[Part('skin', 'skin', sk, 2600), Part('hair', 'hair', hair, 3200, 90, when='bare'), Part('flat', 'hair', cap(core, line(.66, -.62), .07).bump(strands(17, .014)), 1600, 70, when='hat'), Part('nose', 'nose', ell((0, -.1, face(core, 0, -.1) + .12), (.29, .2, .25)), 500, 36)])
@head
def betty():
    core = melt(ell((0, .05, 0), (.93, .98, .9)), ell((0, -.48, .1), (.7, .54, .74)), k=.35); sk = melt(core, ell((.93, -.08, -.04), (.12, .24, .17)).pair(), k=.1); E = eyes(core, (0,), lambda k: (.33, .16, .3, .4)); hair = melt(cap(core, line(.52, -.68), .08), ell((0, .72, -.72), (.34, .3, .3)), k=.18).bump(strands(13, .018))
    s = core.fat(.125); mid = lambda p: p[:, 1] - .63 - .06 * p[:, 2]; band = both(s, Clay(lambda p: np.abs(mid(p)) - .13, s.lo, s.hi), .05)
    return dict(eyes=E, mouth=[[-.5, .5]], brow=[.62], tail=[0, .8, -.95], parts=[Part('skin', 'skin', sk, 2600), Part('hair', 'hair', hair, 2600, 80), Part('band', 'pink', band, 1400, 70), Part('rings', 'gold', ring((0, 0, 0), .11, .038, rot(0, 0, pi / 2)).at(.98, -.42, -.02).pair(), 500, 90), Part('nose', 'nose', melt(ell((0, -.16, face(core, 0, -.16) + .05), (.17, .14, .16)), ell((.12, -.2, face(core, 0, -.16)), (.09, .08, .1)).pair(), k=.08), 500, 36)])
@head
def henry():
    ape = lambda s: smooth((s - .25) / .4); chimp = lambda s: smooth((s - .1) / .3); K = (0, .25, .5, .75, 1)
    def core(s):
        a, c = ape(s), smooth((s - .55) / .4)
        return melt(ell((0, .06, -.02), (.92 - .02 * s, .98, .9)), ell((0, -.5 - .1 * a, .1 + .1 * a), (.68 + .16 * a, .54 + .06 * a, .72 + .06 * a)), ell((0, .55 + .28 * c, -.16 * c), (.3 + .2 * c, .3 + .2 * c, .4 + .2 * c)), ell((0, lerp(-.35, -.52, a), lerp(.3, .52, a)), (lerp(.4, .66, a), lerp(.3, .44, a), lerp(.35, .56, a))), k=.3)
    brow = lambda s: hose([[-.62, .5, .5], [-.3, .62, .72 + .13 * ape(s)], [0, .54, .78 + .12 * ape(s)], [.3, .62, .72 + .13 * ape(s)], [.62, .5, .5]], .06 + .13 * ape(s), n=4, k=.08)
    ear = lambda s: melt(ell((.94 + .06 * chimp(s), .0, -.06), (.12, .25 * (1 + .55 * chimp(s) * (1 - .6 * smooth((s - .6) / .3))), .18 * (1 + .6 * chimp(s) * (1 - .6 * smooth((s - .6) / .3))))), k=0).pair(); skull = lambda s: melt(core(s), brow(s), k=.2)
    E = eyes(skull, K, lambda s: (.325 - .035 * s, .19 + .03 * s, .275 - .05 * s, .35 - .08 * s))
    def mask(s):
        a = ape(s); g = skull(s).fat(lerp(-.05, .035, smooth(a * 3))); return both(g, melt(ell((.3, .2, .8), (.36, .36, .9)).pair(), ell((0, -.55, .7), (.72 + .06 * a, .5, 1.0)), k=.25), .06)
    hair = lambda s: melt(cap(skull(s), line(.62, -.62), .07 - .03 * ape(s)), hose([[-.55, .78, .42], [0, .98 + .3 * smooth((s - .55) / .4), .55], [.5, .8, .5], [.78, .5, .42]], [.1, .2, .17, .03], n=4), k=.12).bump(strands(14, .016))
    nose = lambda s: melt(ell((0, -.12, face(skull(s), 0, -.12) + lerp(.08, .03, ape(s))), (lerp(.19, .27, ape(s)), lerp(.16, .13, ape(s)), .17)), k=0)
    return dict(eyes=E, mouth=[[lerp(-.5, -.66, ape(s)), lerp(.48, .5, ape(s))] for s in K], brow=[.6 + .02 * s for s in K], keys=K, parts=[Part('skin', 'fur', skull, 3000, 64, K), Part('ears', 'skin', ear, 700, 60, K), Part('mask', 'skin', mask, 2200, 64, K), Part('hair', 'hair', hair, 2400, 80, K), Part('nose', 'nose', nose, 500, 36, K), Part('specs', 'specs', lambda s: specs(E[int(round(s * 4))] if abs(s * 4 - round(s * 4)) < 1e-6 else [lerp(p, q, s * 4 % 1) for p, q in zip(E[int(s * 4)], E[min(4, int(s * 4) + 1)])], 'round', .042, .98 + .06 * s, .06, .06), 1700, 110, K)])
@head
def dana():
    K = (0, .5, 1)
    def core(s): return melt(ell((0, .08, 0), (.9, .97, .9)), ell((0, -.45, .1), (.66, .54, .72)), ell((0, lerp(-.35, -.44, s), lerp(.3, .72, s)), (lerp(.36, .55, s), lerp(.3, .36, s), lerp(.35, .62, s))), ell((.17, -.2, lerp(.6, 1.16, s)), (.13, .11, .14)).pair() if s > .02 else None, k=.26)
    ear = lambda s: hose([[.8, -.05, -.02], [.98 + .1 * s, .02 + .12 * s, -.06], [1.02 + .42 * s, .1 + .4 * s, -.14]], [.2, .17, .11 - .09 * s], n=4, k=.05).pair(); sk = lambda s: melt(core(s), ear(s), k=.12); E = eyes(core, K, lambda s: (.32, .22 + .04 * s, .3, .4)); hair = cap(core(0), line(.56, -.68), .09).bump(lambda p: .05 * np.exp(-(p[:, 0] / .05) ** 2) * (p[:, 1] > .3) + strands(11, .016)(p))
    z1 = lambda y: face(core(1), .27, y); fang = cone((.27, -.58, z1(-.58)), (.27, -.82, z1(-.58) + .05), .06, .01).pair(); go = lambda x, y0, y1: [[0, round(lerp(y0, y1, k) - y1, 4), round(face(core(k), x, lerp(y0, y1, k)) - face(core(1), x, y1), 4)] for k in K]
    return dict(eyes=E, mouth=[[lerp(-.5, -.58, k), lerp(.48, .45, k)] for k in K], brow=[.72] * 3, keys=K, tail=[.86, .38, -.12], parts=[Part('skin', 'skin', sk, 3000, 70, K), Part('hair', 'hair', hair, 2400, 76), Part('ties', 'gold', ring((0, 0, 0), .13, .06, rot(0, 0, 1.1)).at(.92, .4, -.12).pair(), 500, 80), Part('fangs', 'white', fang, 240, 60, when='grown', shift=go(.27, -.58, -.58)), Part('nostrils', 'dark', ell((.17, -.19, face(core(1), .17, -.19) - .01), (.045, .055, .035)).pair(), 200, 60, when='grown', shift=go(.17, -.2, -.19)), Part('nose', 'nose', ell((0, -.14, face(core(0), 0, -.14) + .05), (.15, .13, .15)), 400, 32, when='small')])
@head
def ned():
    core = melt(ell((0, .08, -.02), (1.0, .95, .95)), ell((0, -.42, .12), (.72, .58, .76)), k=.4); sk = melt(core, ell((1.0, -.1, -.05), (.12, .24, .17)).pair(), k=.1); E = eyes(core, (0,), lambda k: (.33, .12, .26, .32)); n = 170; i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = pi * (1 + 5 ** .5) * i; D = np.c_[np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)]; low = line(.6, -.42, 1.0, 1.7)
    q = settle(core, D * [1, .95, .95], 4); q = q[q[:, 1] > low(ang(q)) + .06]; curls = melt(cap(core, line(.58, -.5, 1.0, 1.7), .06), *[ell(p * 1.03, .125 + .035 * smooth(p[1])) for p in q], k=.05)
    bolt = [[.16, .52], [-.34, -.02], [-.02, .02], [-.2, -.44], [.36, .14], [.06, .12], [.34, .52]]; zap = slab([[x * .85, y * .85 + .12] for x, y in bolt], -1.0, .35, .015); hair = cut(cut(curls, zap, .02), ell((1.12, -.12, .0), (.36, .31, .23)).pair(), .07); s = core.fat(.045)
    return dict(eyes=E, mouth=[[-.5, .46]], brow=[.56], parts=[Part('skin', 'skin', sk, 2600), Part('hair', 'hair', hair, 6000, 100), Part('bolt', 'gold', both(s, zap.fat(-.004), .01), 500, 90), Part('specs', 'gold', specs(E[0], 'round', .05, 1.05, .075, .075), 1700, 110), Part('nose', 'nose', melt(ell((0, -.17, face(core, 0, -.17) + .05), (.15, .125, .15)), ell((.11, -.2, face(core, 0, -.2)), (.08, .07, .09)).pair(), k=.08), 500, 36)])
@head
def bev():
    core = melt(ell((0, .05, 0), (.92, .97, .9)), ell((0, -.48, .1), (.68, .54, .74)), k=.35); E = eyes(core, (0,), lambda k: (.33, .0, .275, .35)); hair = melt(cap(core, line(.46, -.76, 1.15, 1.7), .12), hose([[.94, .3, .2], [1.0, -.3, .1], [.92, -.62, .22], [1.05, -.72, .36]], [.16, .15, .12, .05], n=4).pair(), k=.12).bump(lambda p: .025 * np.sin(13 * p[:, 1] + 5 * p[:, 0]))
    return dict(eyes=E, mouth=[[-.56, .42]], brow=[.42], parts=[Part('skin', 'skin', core, 2200), Part('hair', 'hair', hair, 3000, 84), Part('specs', 'specs', specs(E[0], 'cat', .05, .98), 1700, 110), Part('rings', 'gold', ell((.93, -.45, .22), .1).pair(), 300, 70), Part('nose', 'nose', ell((0, -.3, face(core, 0, -.3) + .05), (.13, .12, .14)), 400, 32)])
@head
def mo():
    core = melt(ell((0, .1, -.02), (.94, .97, .9)), ell((0, -.45, .1), (.78, .58, .78)), k=.4); sk = melt(core, ell((.95, -.02, -.04), (.13, .25, .18)).pair(), k=.1); E = eyes(core, (0,), lambda k: (.31, .32, .26, .35)); s = core.fat(.13); side = both(both(s, below(line(-.9, .32, .95, 1.5), s), .06), above(line(.0, -.66, .95, 1.5), s), .06).bump(strands(14, .02)); tip = hose([[-.05, .98, .1], [.02, 1.25, .12], [.2, 1.36, .14], [.3, 1.24, .15]], [.09, .075, .06, .015], n=5)
    return dict(eyes=E, mouth=[[-.62, .3]], brow=[.76], parts=[Part('skin', 'skin', sk, 2600), Part('hair', 'hair', side, 2200, 80), Part('tuft', 'hair', tip, 500, 50), Part('nose', 'nose', ell((0, -.06, face(core, 0, -.06) + .16), (.31, .27, .3)), 600, 36)])
@head
def gina():
    K = (0, .5, 1)
    def core(s): return melt(ell((0, .1, -.02), (.88, .95, .88)), ell((0, -.45, .1), (lerp(.66, .6, s), .54, .72)), ell((0, lerp(-.35, -.46, s), lerp(.3, .66, s)), (lerp(.36, .52, s), lerp(.3, .38, s), lerp(.35, .6, s))), k=.28)
    ear = lambda s: ell((lerp(.88, 1.12, s), lerp(-.05, .2, s), -.08), (lerp(.13, .36, s), lerp(.23, .16, s), lerp(.17, .1, s)), rot(0, .25 * s, .3 * s)).pair(); sk = lambda s: melt(core(s), ear(s), k=.12); E = eyes(core, K, lambda s: (.31, .24, .29, .39))
    muz = lambda s: both(core(s).fat(lerp(-.04, .025, smooth(s * 3))), ell((0, -.55, .8), (.62, .42, .85)), .06); hair = melt(cap(core(0), line(.66, -.6), .07), k=0).bump(strands(12, .014)); buns = melt(ell((.62, .82, -.12), (.4, .37, .36)), k=0).pair().bump(lambda p: .03 * np.sin(16 * np.hypot(np.abs(p[:, 0]) - .62, p[:, 1] - .82)))
    return dict(eyes=E, mouth=[[lerp(-.5, -.6, k), lerp(.44, .42, k)] for k in K], brow=[.74] * 3, keys=K, horns=[.3, .82, .12], parts=[Part('skin', 'skin', sk, 3000, 70, K), Part('muzzle', 'muzzle', muz, 1400, 50, K), Part('hair', 'hair', hair, 1800, 70), Part('buns', 'hair', buns, 1800, 80), Part('inner', 'pink', ell((1.16, .2, .0), (.24, .09, .06), rot(0, .25, .3)).pair(), 400, 70, when='grown'), Part('nostrils', 'dark', ell((.16, -.3, face(core(1), .16, -.3) - .01), (.045, .055, .035)).pair(), 200, 60, when='grown', shift=[[0, 0, round(face(core(k), .16, -.3) - face(core(1), .16, -.3), 4)] for k in K]), Part('nose', 'nose', ell((0, -.14, face(core(0), 0, -.14) + .05), (.15, .13, .15)), 400, 32, when='small')])

# ---------------------------------------------------------------- hands and feet. The wrist is at the top, z = where the thumb points (hands) or the toes (feet)
def common():
    fist = melt(ell((0, -.05, 0), (.62, .72, .8)), *[hose([[.3, -.5, z], [.02, -.86 - (.05 if abs(z) < .2 else 0), z], [-.42, -.66, z], [-.5, -.3, z]], .24, n=3) for z in (-.5, 0, .5)], k=.1); fist = melt(fist, hose([[.1, .1, .7], [-.2, -.25, .92], [-.5, -.48, .72]], [.22, .23, .19], n=4), cone((0, .5, 0), (0, .85, 0), .42, .36), k=.12)
    palm = melt(ell((0, -.1, 0), (.72, .72, .34)), *[hose([[x, -.5, 0], [x * 1.5, -1.05, .05], [x * 1.95, -1.55, .14]], [.27, .25, .21], n=3) for x in (-.42, 0, .42)], hose([[.45, .05, .05], [.95, -.2, .15], [1.2, -.6, .2]], [.26, .25, .2], n=3), cone((0, .4, 0), (0, .85, 0), .4, .36), k=.16)
    foot = melt(ell((0, .5, .42), (.56, .46, 1.0)), ell((0, .62, -.12), (.5, .56, .52)), cone((0, .7, -.12), (0, 1.12, -.14), .44, .4), k=.25); flat = Clay(lambda p: .2 - p[:, 1], [-2] * 3, [2] * 3); upper = both(foot, flat, .04); sole = both(both(foot.fat(.1), Clay(lambda p: p[:, 1] - .27, [-2] * 3, [2] * 3), .08), Clay(lambda p: -p[:, 1], [-2] * 3, [2] * 3), .08)
    toe = both(both(foot.fat(.035), Clay(lambda p: 1.0 - p[:, 2] + .3 * (p[:, 1] - .3), [-2] * 3, [2] * 3), .05), flat, .04); lace = melt(*[hose([[-.26, y, z], [0, y + .06, z + .03], [.26, y, z]], .055, n=3) for y, z in ((.98, .22), (.93, .45), (.85, .68))], k=0); collar = ring((0, 1.08, -.14), .36, .1, sy=.9)
    paw = melt(ell((0, .42, .2), (.62, .42, .95)), *[ell((x, .3, z), (.24, .27, .34)) for x, z in ((-.5, .98), (-.14, 1.18), (.24, 1.16), (.56, .92))], cone((0, .5, -.15), (0, 1.0, -.15), .46, .4), k=.14); claws = melt(*[cone((x, .3, z), (x, .18, z + .34), .1, .01) for x, z in ((-.5, 1.1), (-.14, 1.32), (.24, 1.3), (.56, 1.05))], k=0)
    horn = hose([[0, -.1, 0], [.12, .35, -.03], [.02, .8, -.02], [-.12, 1.1, .1]], [.22, .18, .1, .015], n=5).bump(lambda p: .014 * np.sin(26 * p[:, 1])); knob = melt(cone((0, -.1, 0), (0, .5, 0), .12, .1), k=0); ball = ell((0, .6, 0), .17)
    n = lambda *a, **k: Part(*a, **k); bow = melt(ell((.24, 0, 0), (.24, .17, .1), rot(0, 0, .15)).pair().bump(lambda p: .02 * np.sin(14 * p[:, 1])), ell((0, 0, .04), (.09, .1, .1)), k=.03)
    swirl = ell((0, 0, 0), (1, .5, 1)).bump(lambda p: .045 * np.sin(3 * np.arctan2(p[:, 0], p[:, 2]) + 15 * p[:, 1]) * smooth(2.4 * np.hypot(p[:, 0], p[:, 2]))); nest = cut(ell((0, .02, 0), (.24, .15, .24)), ell((0, .16, 0), (.17, .13, .17)), .03).bump(lambda p: .012 * np.sin(40 * p[:, 1] + 25 * p[:, 0])); bird = melt(ell((0, .2, 0), (.13, .12, .17)), ell((0, .34, .1), .095), k=.05); beak = cone((0, .33, .18), (0, .31, .29), .035, .005); petals = melt(*[ell((np.cos(a) * .1, np.sin(a) * .1, 0), (.075, .075, .045)) for a in np.arange(5) * 1.257], k=.02)
    return [n('fist', 'hand', fist, 1500, 56), n('palm', 'hand', palm, 1700, 64), n('shoe', 'shoe', upper, 1200, 50), n('toecap', 'sole', toe, 500, 60), n('sole', 'sole', sole, 700, 56), n('lace', 'sole', lace, 400, 70), n('collar', 'shoe2', collar, 400, 46), n('paw', 'paw', paw, 1500, 56), n('claws', 'claw', claws, 240, 70), n('horn', 'horn', horn, 800, 60), n('knob', 'skin', knob, 240, 36), n('ball', 'knob', ball, 300, 26), n('bow', 'bow', bow, 900, 60), n('swirl', 'hair', swirl, 1800, 64), n('nest', 'nest', nest, 700, 50), n('bird', 'bird', bird, 500, 44), n('beak', 'beak', beak, 80, 24), n('petals', 'white', petals, 500, 44), n('dot', 'gold', ell((0, 0, 0), 1), 500, 30), n('eye', 'eye', ell((0, 0, 0), 1), 900, 40)]

# ---------------------------------------------------------------- hats. 0 = where the hat sits on the head
def hats():
    H = {}; P = lambda mat, clay, tris=700, res=60, **k: (mat, clay, tris, res, k); up = Clay(lambda p: -.1 - p[:, 1], [-3] * 3, [3] * 3); a = lambda n: np.arange(n) * 2 * pi / n
    dome = lambda r=.86, h=.66: both(ell((0, -.12, 0), (r, h, r)), up, .04)
    spiral = hose([[np.cos(t) * (.56 - .5 * t / 15), -.02 + 1.2 * t / 15, np.sin(t) * (.56 - .5 * t / 15)] for t in np.linspace(0, 14, 30)], .045, n=2, k=0)
    H['party'] = [P('pink', tube([[.54, -.06], [.03, 1.22]]), 500, 50), P('gold', spiral, 1200, 90), P('white', ell((0, 1.28, 0), .18).bump(lambda p: .02 * np.sin(30 * p[:, 0]) * np.sin(30 * p[:, 1]) * np.sin(30 * p[:, 2])), 700, 40, fur=.5)]
    wedge = lambda k: both(dome(.9, .7), Clay(lambda p: (np.abs(((np.arctan2(p[:, 0], p[:, 2]) + pi / 4) % (pi / 2 * 2)) - pi / 2) - pi / 4) * .5, [-1] * 3, [1] * 3), .01)
    H['propeller'] = [P('red', dome(), 900), P('gold', wedge(0), 900, 70), P('blue', both(ell((0, -.1, .72), (.66, .09, .72)), ell((0, -.1, .9), (.8, .3, .75)), .02), 500, 60), P('steel', cone((0, .5, 0), (0, .84, 0), .045, .045), 80, 30), P('green', melt(ell((.36, .86, 0), (.36, .035, .13), rot(.35)), ell((-.36, .86, 0), (.36, .035, .13), rot(-.35)), ell((0, .86, 0), .08), k=.03), 700, 70, spin=1)]
    H['chef'] = [P('white', tube([[.66, -.12], [.7, .4]], k=.06), 700), P('white', melt(*[ell((np.cos(t) * .5, .66, np.sin(t) * .5), (.42, .36, .42)) for t in a(6)], ell((0, .86, 0), (.55, .4, .55)), k=.08), 2000, 70)]
    brim = ell((0, 0, 0), (1.35, .09, 1.1)).warp(lambda p: np.c_[p[:, 0], p[:, 1] - .3 * p[:, 0] ** 2 / 1.5 + .06 * p[:, 2] ** 2, p[:, 2]], .4)
    H['cowboy'] = [P('leather', melt(brim, cut(tube([[.62, 0], [.56, .55], [.42, .74]], k=.08), ell((0, .92, 0), (.2, .24, .55)), .15), k=.12), 2200, 90), P('red', tube([[.67, .1], [.64, .26]], k=.03), 600)]
    H['bunny'] = [P('white', hose([[.32, .0, 0], [.4, .7, 0], [.5, 1.35, .04], [.72, 1.72, .2]], [.17, .27, .23, .07], n=5).pair().warp(lambda p: p * [1, 1, 1.9], 0), 1800, 90), P('pink', hose([[.34, .25, .085], [.41, .75, .12], [.5, 1.3, .13]], [.05, .14, .06], n=5).pair().warp(lambda p: np.c_[p[:, 0], p[:, 1], (p[:, 2] - .1) * 1.6 + .1], 0), 700, 80), P('pink2', hose([[-.98, -.7, 0], [-.8, -.12, 0], [0, .14, 0], [.8, -.12, 0], [.98, -.7, 0]], .06, n=6), 700, 80)]
    H['viking'] = [P('steel', dome(.92, .78), 900), P('gold', melt(ring((0, -.1, 0), .9, .085), hose([[0, -.1, .92], [0, .42, .66], [0, .67, 0], [0, .42, -.66], [0, -.1, -.92]], .07, n=6), k=.03), 1500, 80), P('cream', hose([[.78, .06, 0], [1.2, .08, 0], [1.46, .5, .03], [1.32, 1.05, .05]], [.24, .2, .13, .015], n=6).pair(), 1300, 90), P('gold', melt(*[ell((np.cos(t) * .84, .16, np.sin(t) * .84), .055) for t in a(8) + .4], k=0), 500, 90)]
    edge = [[-1.32, .02], [-1.02, .5], [-.5, .78], [0, 1.05], [.5, .78], [1.02, .5], [1.32, .02], [.6, -.14], [0, -.18], [-.6, -.14]]; bend = lambda p: np.c_[p[:, 0], p[:, 1], p[:, 2] + .28 * p[:, 0] ** 2]
    H['pirate'] = [P('black', melt(slab(spline(edge + edge[:1], 4)[:-1], .42, .05, .06).warp(bend, .6), slab(spline(edge + edge[:1], 4)[:-1] * [1, .85], -.42, .05, .06).warp(lambda p: np.c_[p[:, 0], p[:, 1], p[:, 2] - .28 * p[:, 0] ** 2], .6), dome(.8, .72), k=.12), 2400, 90), P('gold', hose([[x, y * .97, .54 - .28 * x * x] for x, y in edge[:7]], .05, n=5), 900, 100), P('white', melt(ell((0, .42, .53), (.23, .21, .08)), box((0, .23, .53), (.11, .1, .06), .04), k=.05), 500, 40), P('black', ell((.09, .42, .6), (.06, .07, .04)).pair(), 160, 40)]
    cone_ = hose([[0, 0, 0], [0, .55, 0], [.04, 1.05, -.05], [.3, 1.42, -.1], [.6, 1.42, -.1]], [.72, .5, .27, .13, .02], n=6, k=.08); st = slab(star(.15, .065), 0, .025, .012)
    H['wizard'] = [P('purple', melt(ell((0, -.05, 0), (1.32, .07, 1.32)), both(cone_, up, .02), k=.14), 2200, 90), P('gold', tube([[.73, .04], [.68, .16]], k=.03), 600), P('gold', melt(st.at(-.18, .5, .56, rot(-.35, -.35)), st.at(.2, .78, .43, rot(-.4, .5)), st.at(.0, 1.06, .25, rot(-.3)), st.at(-.4, .42, -.42, rot(.35, 2.5 + pi / 2 + .8)), st.at(.2, .62, -.44, rot(.4, pi)), k=0), 900, 90)]
    H['duck'] = [P('gold', melt(ell((0, .22, -.08), (.6, .42, .78)), ell((0, .4, -.74), (.2, .2, .28), rot(.7)), ell((0, .86, .36), .4), k=.16), 1800, 70), P('orange', melt(ell((0, .8, .78), (.22, .07, .24)), k=0), 300, 36), P('gold2', ell((.56, .26, -.12), (.12, .22, .4), rot(-.2)).pair(), 500, 60), P('black', ell((.17, .98, .68), (.05, .08, .05)).pair(), 200, 50)]
    drip = melt(tube([[.8, .3], [.8, .4]], k=.05), *[cone((np.cos(t) * .82, .34, np.sin(t) * .82), (np.cos(t) * .84, .16 - .1 * (i % 3) / 2, np.sin(t) * .84), .11, .09) for i, t in enumerate(a(12))], k=.06)
    H['cake'] = [P('pink2', tube([[.78, -.08], [.78, .32]], k=.04), 600), P('white', drip, 1800, 80), P('cream', tube([[.47, .42], [.47, .72]], k=.04), 500), P('pink', tube([[.48, .7], [.46, .78]], k=.03), 400), *[P(c, cone((x, .74, z), (x, 1.06, z), .05, .05), 120, 30) for x, z, c in ((-.26, .08, 'blue'), (.05, -.2, 'red'), (.24, .16, 'green'))], P('flame', melt(*[melt(ell((x, 1.18, z), .07), cone((x, 1.18, z), (x, 1.36, z), .055, .005), k=.03) for x, z in ((-.26, .08), (.05, -.2), (.24, .16))], k=0), 400, 60)]
    wall = tube([[.74, -.1], [.86, .8]], wall=.035, k=.02); tips = Clay(lambda p: (p[:, 1] - .42 - .3 * np.cos(5 * np.arctan2(p[:, 0], p[:, 2]))) * .55, [-2] * 3, [2] * 3); T = a(5)
    H['crown'] = [P('gold', melt(both(wall, tips, .04), ring((0, -.08, 0), .76, .07), k=.05), 2200, 80), P('red', melt(*[ell((np.sin(t) * .86, .76, np.cos(t) * .86), .1) for t in T], k=0), 600, 80), P('blue', melt(*[ell((np.sin(t) * .83, .14, np.cos(t) * .83), (.1, .12, .1)) for t in T], k=0), 500, 80), P('green', melt(*[ell((np.sin(t) * .82, .1, np.cos(t) * .82), .08) for t in T + pi / 5], k=0), 400, 80)]
    return H

def build(name, info, parts):
    t = time.time(); done = []
    for q in parts: P_, N, F = sculpt(q.clay, q.keys, q.tris, q.res); done.append((P_, N, F))
    K = max(len(d[0]) for d in done); solo = name == 'common'; A = [[] for _ in parts]
    for k in range(K):
        res = [shade([d], 0, 40)[0] for d in done] if solo else shade(done, k)
        for i, r in enumerate(res):
            if k < len(done[i][0]): A[i].append(r)
    out = [dict(name=q.name, mat=q.mat, **q.meta, P=d[0], N=d[1], F=d[2], A=a) for q, d, a in zip(parts, done, A)]
    kb = save(os.path.join(OUT, name + '.js'), name, out, info); print(f'{name}: {sum(len(d[0][0]) for d in done)} points, {sum(len(d[2]) for d in done)} triangles, {kb} KB, {time.time() - t:.0f}s', flush=True)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); want = sys.argv[1:] or [*HEADS, 'common', 'hats']
    for w in want:
        if w == 'common': build('common', {}, common())
        elif w == 'hats':
            parts = []
            for h, L in hats().items(): parts += [Part(h, m, c, t, r, hat=h, **k) for m, c, t, r, k in L]
            done = [sculpt(q.clay, q.keys, q.tris, q.res) for q in parts]; A = [None] * len(parts)
            for h in {q.name for q in parts}:
                ix = [i for i, q in enumerate(parts) if q.name == h]
                for i, r in zip(ix, shade([done[i] for i in ix], 0)): A[i] = [r]
            print('hats', save(os.path.join(OUT, 'hats.js'), 'hats', [dict(name=q.name, mat=q.mat, **q.meta, P=d[0], N=d[1], F=d[2], A=a) for q, d, a in zip(parts, done, A)]), 'KB', flush=True)
        else: d = HEADS[w](); parts = d.pop('parts'); build(w, d, parts)
