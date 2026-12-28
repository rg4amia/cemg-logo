"""Convertit les images rendues (PNG) en WebP legers pour le site : python3 convertir.py <dossier ordi> <dossier mobile>"""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'moisson')
def un(a):
    src, fmt, q = a; dest = os.path.join(SITE, fmt, os.path.basename(src)[:-4]+'.webp')
    Image.open(src).convert('RGB').save(dest, 'WEBP', quality=q, method=6); return os.path.getsize(dest)
for dossier, fmt, q in ((sys.argv[1], 'ordi', 68), (sys.argv[2], 'mobile', 62)):
    os.makedirs(os.path.join(SITE, fmt), exist_ok=True)
    with ThreadPoolExecutor(6) as ex: t = list(ex.map(un, [(f, fmt, q) for f in sorted(glob.glob(os.path.join(dossier, '*.png')))]))
    print(fmt, len(t), 'images', round(sum(t)/1e6, 2), 'Mo')
