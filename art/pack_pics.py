"""python art/pack_pics.py OUT   turns the rendered pictures into small webp files in pics/ and writes the list the game reads (pics/list.js)"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props import JOBS
src, dst = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pics'); os.makedirs(dst, exist_ok=True); L = {}; total = 0
for n, (_, w, h, px, pad, tilt) in JOBS.items():
    f = n.replace(' ', '_'); p = os.path.join(src, f + '.png'); q = os.path.join(dst, f + '.webp')
    if os.path.exists(p): im = Image.open(p); im.save(q, quality=84 if n.startswith('far') else 88, method=6, alpha_quality=92)
    if os.path.exists(q): W = Image.open(q).size[0]; L[n] = [round(w + pad * 2, 3), round(h + pad * 2, 3), pad, round(W / (w + pad * 2), 1)]; total += os.path.getsize(q)
    else: print('missing', n)
open(os.path.join(dst, 'list.js'), 'w').write('/* Made by art/pack_pics.py. name: [how wide, how tall, empty space around it, pixels for one unit] */\nGAME.pics = ' + json.dumps(L, separators=(',', ':')).replace('],', '],\n  ') + ';\n'); print(len(L), 'pictures,', total // 1024, 'KB')
