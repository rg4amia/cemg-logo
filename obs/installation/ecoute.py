"""Paroles écrites en écoutant le chant : Whisper, sur ce Mac (packages Python pywhispercpp et yt-dlp).
Lancé par paroles.py avec le Python du dossier « ecoute » :  python ecoute.py MODELE VIDEO DOSSIER
Écrit une ligne JSON à chaque avancée, puis {"texte": ...}. Le dossier du son est effacé par paroles.py."""
import json, os, pathlib, re, subprocess, sys, wave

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


def avancer(pct, phase):
    print(json.dumps({"pct": round(min(pct, 99)), "phase": phase}), flush=True)


def telecharger(video, son):
    p = subprocess.Popen([sys.executable, "-m", "yt_dlp", "-q", "--progress", "--newline", "--progress-template", "download:%(progress._percent_str)s", "--ignore-config", "--no-playlist",
                          "--socket-timeout", "15", "--match-filter", f"duration<={DUREE_MAX}", "-f", "ba[ext=m4a]/b[ext=mp4]", "-o", str(son),
                          "https://www.youtube.com/watch?v=" + video], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, text=True)
    for l in p.stdout:
        if m := re.search(r"([\d.]+)%", l):
            avancer(5 + float(m[1]) * .1, "Téléchargement du son")
    if p.wait():
        raise RuntimeError("yt-dlp")


def ecouter(modele, video, dossier):
    from pywhispercpp.model import Model
    son, wav = pathlib.Path(dossier) / "son.m4a", pathlib.Path(dossier) / "son.wav"
    avancer(2, "Téléchargement du son")
    telecharger(video, son)
    if not son.exists():
        return ""   # trop long : une soirée entière, pas un chant
    subprocess.run(["/usr/bin/afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", str(son), str(wav)], check=True, capture_output=True, timeout=60)
    with wave.open(str(wav)) as w:
        duree = max(1, w.getnframes() / w.getframerate())
    avancer(17, "Préparation de l'écoute")
    m = Model(modele, print_progress=False, print_realtime=False, redirect_whispercpp_logs_to=None)
    avancer(25, "Écoute du chant")
    # s.t1 : centiemes de seconde deja ecoutes
    return en_paroles([s.text for s in m.transcribe(str(wav), language="fr", new_segment_callback=lambda s: avancer(25 + 75 * s.t1 / 100 / duree, "Écoute du chant"))])


if __name__ == "__main__":
    texte = ecouter(*sys.argv[1:4])
    print("\n" + json.dumps({"texte": texte if texte.count("\n") >= 5 else ""}), flush=True)
    os._exit(0)   # sans passer par la fermeture de Whisper, qui plante apres coup sur la carte graphique
