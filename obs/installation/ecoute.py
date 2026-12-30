"""Paroles écrites en écoutant le chant : Whisper, sur ce Mac (packages Python pywhispercpp et yt-dlp).
Lancé par paroles.py avec le Python du dossier « ecoute » :  python ecoute.py MODELE VIDEO
Le son est effacé dès que le texte est écrit."""
import json, pathlib, re, subprocess, sys, tempfile

DUREE_MAX = 15 * 60
# Ce que Whisper invente parfois pendant la musique
INVENTE = re.compile(r"sous-?titr|amara\.org|radio-canada|merci d'avoir (?:regardé|écouté)|abonnez-vous|^\W*(?:musique|applaudissements|rires)?\W*$", re.I)


def couper(ligne):
    """Une ligne trop longue pour l'écran est coupée près du milieu, à une virgule si possible"""
    if len(ligne) <= 48:
        return [ligne]
    places = [m.end() for m in re.finditer(r"[,;:.!?]?\s", ligne) if 12 <= m.end() <= len(ligne) - 8]
    if not places:
        return [ligne]
    p = min(places, key=lambda p: abs(p - len(ligne) / 2) - (12 if ligne[p - 2] in ",;:.!?" else 0))
    return couper(ligne[:p].strip()) + couper(ligne[p:].strip())


def en_paroles(textes):
    lignes = []
    for t in textes:
        t = re.sub(r"\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|[♪♫]", " ", t).replace("’", "'")
        t = re.sub(r"\s+", " ", t).strip(" -")
        if INVENTE.search(t) or lignes[-4:] == [t] * 4:   # la meme ligne en boucle : Whisper s'est perdu
            continue
        lignes.append(t)
    lignes = [c[0].upper() + c[1:] for t in lignes for c in couper(t)]
    return "\n\n".join("\n".join(lignes[i:i + 4]) for i in range(0, len(lignes), 4))


def ecouter(modele, video):
    from pywhispercpp.model import Model
    with tempfile.TemporaryDirectory() as d:
        son, wav = pathlib.Path(d) / "son.m4a", pathlib.Path(d) / "son.wav"
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "-q", "--ignore-config", "--no-playlist", "--socket-timeout", "15", "--match-filter", f"duration<={DUREE_MAX}",
                            "-f", "ba[ext=m4a]/b[ext=mp4]", "-o", str(son), "https://www.youtube.com/watch?v=" + video], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=120)
        if r.returncode:
            raise RuntimeError(r.stderr)
        if not son.exists():
            return ""   # trop long : une soirée entière, pas un chant
        subprocess.run(["/usr/bin/afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", str(son), str(wav)], check=True, capture_output=True, timeout=60)
        m = Model(modele, print_progress=False, print_realtime=False, redirect_whispercpp_logs_to=None)
        return en_paroles([s.text for s in m.transcribe(str(wav), language="fr")])


if __name__ == "__main__":
    texte = ecouter(sys.argv[1], sys.argv[2])
    print("\n" + json.dumps({"texte": texte if texte.count("\n") >= 5 else ""}))
