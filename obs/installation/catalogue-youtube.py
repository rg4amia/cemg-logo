#!/usr/bin/env python3
"""Catalogue des chants d'une chaine YouTube pour la regie : titre, artiste, identifiant de la video.
Les paroles ne sont pas recopiees : la plupart de ces chants sont proteges.

  python3 catalogue-youtube.py                  relit la chaine (demande yt-dlp et Internet)
  python3 catalogue-youtube.py --json f.json    part d'un export « yt-dlp --flat-playlist -J »
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path

CHAINE = 'https://www.youtube.com/@boudreaurj/videos'
RACINE = Path(__file__).resolve().parents[2]
# La regie du CEMG, et Regie Culte (relancer ensuite regie-culte/fabriquer.py)
SORTIES = [d / 'chants-youtube.js' for d in (RACINE / 'obs/assets', RACINE / 'regie-culte/produit/assets') if d.is_dir()]

# Ce qui n'est pas un chant isole
ECARTER = re.compile(r"compilation|\bminutes\b|\bmedley\b|\btuto|louanges? (au )?centre|louange (culte|pri[eè]re)|sortie en mer|"
    r"homardier|bateaux|retour (au|de la|le)\b|phine \d|danie retour|chri lu|baptiste [àa] ben|mijojo|patrice iii|vicky c|pompiers|"
    r"t[ée]moignage|[ée]mission|pr[ée]dication de|mon[ée]tisation|youtube|rediffusion|lancement album|faux proph|ralliement|"
    r"une audience|audience particuli|pri[eè]re et exhortation|artistes chr[ée]tiens|église hors murs|instrumental|louanges adoration|"
    r"guitare acoustique|apprendre à jouer|100 églises|^\d+$", re.I)
# Morceaux du titre qui ne sont pas un artiste
NOTE = re.compile(r"^(inspir|th[èe]me musical$|version|cover$|reprise|avec |paroles|lyrics?$|live$|chant du|auteur|musique |spontan|"
    r"cuando|vol\b|\d|(janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre)\b)", re.I)
NOMS = {m.lower(): m for m in ("Dieu Jésus Jesus Christ Jésus-Christ Seigneur Saint-Esprit Éternel Emmanuel Hosanna Yeshoua Yeshua Hamashiah "
    "Abba Golgotha Sion Jérusalem Israël Juda David Zachée Shaddaï Shaddai Adonaï Yahweh Yahvé Marie Moïse Abraham Bethléem Sauveur "
    "Père Agneau Messie Lord God Jehovah Jéhovah Rédempteur Très-Haut Tout-Puissant I").split()}

def casse(t):
    """TITRE EN CAPITALES -> Titre en capitales, noms propres gardes"""
    if any(c.islower() for c in re.sub(r"\(.*?\)", '', t)): return t
    t = re.sub(r"[^\W\d_]+(?:-[^\W\d_]+)*", lambda m: NOMS.get(m[0].lower(), m[0].lower()), t).replace('saint esprit', 'Saint Esprit')
    i = next((i for i, c in enumerate(t) if c.isalpha()), 0)
    return t[:i] + t[i].upper() + t[i+1:]

def net(t): return re.sub(r'\s+', ' ', t).strip(' -–—\\/|,.:"')

def lire(v):
    brut = re.sub(r'\s+', ' ', unicodedata.normalize('NFC', v['title'] or '')).strip()
    if not 60 <= (v.get('duration') or 0) <= 900 or ECARTER.search(brut): return None
    m = re.match(r'\[(.+?)\]\s*(.+)', brut)            # [KORYS] Titre
    parts = [m[2], m[1]] if m else re.split(r'\s+[-–—]+\s*|\s*[-–—]+\s+', brut)
    titre = net(re.split(r'\s[\\/]\s?', parts[0])[0])  # la traduction anglaise apres la barre
    artiste = ''
    for p in parts[1:]:
        a = net(re.sub(r'[(\[]?\b(cover|reprise)\b.*', '', re.sub(r'\([^)]*\)', '', p), flags=re.I).strip('[]( '))
        if a and not NOTE.match(a): artiste = re.sub(r'^th[èe]me musical (de )?', '', a, flags=re.I); break
    return [v['id'], casse(titre), artiste] if titre else None

def main():
    if '--json' in sys.argv: brut = Path(sys.argv[sys.argv.index('--json') + 1]).read_text()
    else: brut = subprocess.run(['yt-dlp', '--flat-playlist', '-J', CHAINE], check=True, stdout=subprocess.PIPE, text=True).stdout
    d = json.loads(brut); videos = []
    def suivre(e):
        for x in e.get('entries') or []: suivre(x) if x.get('entries') is not None else videos.append(x)
    suivre(d)
    base, vus = [], set()
    for c in filter(None, map(lire, videos)):
        cle = (c[1].lower(), c[2].lower())
        if cle not in vus: vus.add(cle); base.append(c)   # la video la plus recente d'abord
    if len(base) < 100: sys.exit(f'Seulement {len(base)} chants lus : le catalogue actuel est gardé.')
    cle = lambda c: unicodedata.normalize('NFD', c[1]).encode('ascii', 'ignore').lower()
    base.sort(key=cle)
    lignes = ',\n'.join(json.dumps(c, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') for c in base)
    texte = ('/* Catalogue de la chaine YouTube Raynold Boudreau : [video, titre, artiste], sans les paroles (protegees).\n'
        '   Fichier fabrique par catalogue-youtube.py : ne pas corriger a la main. */\n'
        f'window.CHANTS_YOUTUBE=[\n{lignes}\n];\n')
    for s in SORTIES: s.write_text(texte, encoding='utf-8')
    print(f'{len(base)} chants gardés sur {len(videos)} vidéos -> ' + ', '.join(str(s.relative_to(RACINE)) for s in SORTIES))

if __name__ == '__main__': main()
