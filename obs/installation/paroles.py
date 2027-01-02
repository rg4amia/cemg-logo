#!/usr/bin/env python3
"""Paroles d'un chant pour la régie CEMG, lues sur YouTube, un chant à la fois et à la demande :
dans la description de la vidéo, ou à défaut dans ses sous-titres français (demande yt-dlp).
En dernier recours, ecoute.py écrit les paroles en écoutant le chant avec Whisper, sur ce Mac.
  --activer : installe le service (à faire une fois)    --activer-ecoute : ajoute Whisper (640 Mo)    --retirer : enlève tout    --essai VIDEO : montre ce qui est trouvé
Sans option : macOS lance ce fichier à chaque demande de la régie, puis il s'arrête. Rien ne tourne en permanence.
Rien n'est gardé ici : la régie remplit le champ Paroles, et c'est « Enregistrer ce chant » qui conserve le texte."""
import fcntl, hashlib, json, os, pathlib, plistlib, re, shutil, statistics, subprocess, sys, tempfile, threading, urllib.parse, urllib.request

NOM, PORT = "org.cemg.paroles", 28418
ICI = pathlib.Path(__file__).resolve().parent
# Copie hors de Documents : macOS interdit ce dossier aux services
DOSSIER = pathlib.Path.home() / "Library/Application Support/CEMG"
ECOUTE = DOSSIER / "ecoute"
PYTHON, MODELE = ECOUTE / "bin/python", ECOUTE / "modele.bin"
MODELE_URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin"
MODELE_SHA = "394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2"
CHEMIN = f"{ECOUTE}/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"   # yt-dlp a jour d'abord, puis deno ou node dont il se sert
AGENT = pathlib.Path.home() / f"Library/LaunchAgents/{NOM}.plist"

# « PAROLES : » seul sur une ligne annonce le texte
ANNONCE = re.compile(r"^\W*(?:les\s+)?(?:paroles|lyrics)(?:\s+(?:du chant|de la chanson|fran[çc]aises?|en fran[çc]ais))?\W*$", re.I)
# Jamais dans un chant : liens, droits, réseaux
HORS = re.compile(r"https?:|www\.|\.(?:com|fr|ca|org)\b|[@#©®℗►]|copyright|droits d.auteur|\babonne|facebook|instagram|twitter|itunes|spotify|deezer|youtube|"
                  r"public domain|domaine public|\bccli\b|provided to|auto-generated|contenu protégé|passage incluant|la vidéo utilise|aucun impact|aucune restriction|"
                  r"revenus générés|restons connect|suivez-nous|rejoignez|raynold|vid[ée]o.?clip|paroles et musique|tous droits|all rights", re.I)
# Générique : « Piano : ... », « Auteur - ... »
CREDIT = re.compile(r"^\W*(?:auteure?s?|compositeurs?|compositrices?|paroles|musique|album|titre|artistes?|interpr[èe]tes?|source|cha[îi]ne|version|traduction|adaptation|chant original|"
                    r"r[ée]f[ée]rence|cr[ée]dits?|piano|basse|bass|batterie|drums?|guitares?|claviers?|violon|instruments?|voix|ch[œo]e?urs?|choristes?|mix\w*|master\w*|arrang\w*|arr\.|"
                    r"r[ée]alis\w*|produ\w*|distribution|label|enregistr\w*|directeur|music|written|words|site|note|avec|by|from)\b[^:–—]{0,40}(?:\s[-–—]\s|[:–—])", re.I)

ROLE = re.compile(r"\((?!\s*(?:x?\s*\d+\s*x?|bis|ter)\s*(?:fois)?\s*\))[^)]+\)\s*$", re.I)
# « Couplet 1 (x2) : » devient « Couplet 1 », que la régie reconnaît comme repère
REPERE = re.compile(r"^\W*((?:pré-?\s?refrain|refrain|couplet|strophe|pont|intro|final|fin|chorus|verse|bridge)\s*\d*)\s*(?:\(?\s*(?:x\s*\d+|\d+\s*x|\d+\s*fois|bis|ter)\s*\)?)?\W*$", re.I)


def extraire(description):
    """Le passage chanté de la description, ou '' : après « PAROLES : », sinon la plus longue suite de lignes courtes"""
    lignes = [re.sub(r"\s+", " ", l).strip() for l in description.replace("\r", "").split("\n")]
    suites, suite, annonce = [], [], False
    def finir():
        while suite and not suite[-1]: suite.pop()
        # Sans annonce, des noms suivis d'un rôle entre parenthèses sont une équipe, pas un chant
        equipe = not annonce and sum(bool(ROLE.search(l)) for l in suite) >= 3
        if sum(map(bool, suite)) >= 6 and not equipe: suites.append((annonce, sum(map(bool, suite)), "\n".join(suite)))
        suite.clear()
    for l in lignes:
        if ANNONCE.match(l):
            finir(); annonce = True
        elif HORS.search(l) or CREDIT.match(l) or len(l) > 100:
            finir(); annonce = annonce and not suites
        elif l or suite:
            suite.append(REPERE.sub(lambda m: m[1].strip(), l))
    finir()
    texte = max(suites, default=(0, 0, ""))[2]
    return re.sub(r"\n{3,}", "\n\n", texte)


def description(video):
    r = subprocess.run(["/usr/bin/curl", "-fsSL", "--compressed", "--max-time", "15", "-A", "Mozilla/5.0", "-H", "Accept-Language: fr", "-b", "SOCS=CAI",
                        "https://www.youtube.com/watch?v=" + video], stdin=subprocess.DEVNULL, capture_output=True, timeout=20)
    m = re.search(r'"shortDescription":("(?:[^"\\]|\\.)*")', r.stdout.decode("utf-8", "replace"))
    if r.returncode or not m:
        raise RuntimeError(r.stderr.decode("utf-8", "replace") or "description introuvable")
    return json.loads(m[1])


def decouper(evenements):
    """Sous-titres (json3 de YouTube) remis en lignes chantées, d'après la ponctuation et les silences ; quatre lignes par diapositive"""
    mots = []
    for e in evenements:
        for g in e.get("segs", []):
            t = re.sub(r"\[[^\]]*\]|\([^)]*\)|>>|[♪♫]", " ", g.get("utf8", ""))
            for m in t.split():
                if mots and re.fullmatch(r"[?!:;,.»]+", m):   # « tombés ? » : le signe reste avec son mot
                    mots[-1] = (mots[-1][0], mots[-1][1] + ("" if m[0] in ",." else " ") + m)
                else:
                    mots.append((e.get("tStartMs", 0) + g.get("tOffsetMs", 0), m))
    ecarts = [b[0] - a[0] for a, b in zip(mots, mots[1:]) if b[0] > a[0]]
    silence = max(1200, 2.5 * statistics.median(ecarts)) if ecarts else 1200
    blocs, bloc, ligne = [], [], ""
    for i, (t, m) in enumerate(mots):
        ligne = f"{ligne} {m}".strip()
        pause = mots[i + 1][0] - t if i + 1 < len(mots) else 10 ** 9
        if m[-1] in ".!?;" or (m[-1] == "," and len(ligne) >= 18) or (pause >= silence and len(ligne) >= 12) or pause >= 5000 or len(ligne) >= 42:
            bloc.append(ligne[0].upper() + ligne[1:]); ligne = ""
            if len(bloc) == 4 or pause >= 8000:
                blocs.append("\n".join(bloc)); bloc = []
    return "\n\n".join(blocs)


def sous_titres(video):
    outil = shutil.which("yt-dlp", path=CHEMIN)
    if not outil:
        raise FileNotFoundError("yt-dlp")
    r = subprocess.run([outil, "--ignore-config", "--no-warnings", "--skip-download", "--ignore-no-formats-error", "--socket-timeout", "10", "-J",
                        "https://www.youtube.com/watch?v=" + video], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=45, env={**os.environ, "PATH": CHEMIN})
    if r.returncode:
        raise RuntimeError(r.stderr)
    d = json.loads(r.stdout)
    ecrits, auto = d.get("subtitles") or {}, d.get("automatic_captions") or {}
    # « fr-orig » : ce qui est entendu. Les autres langues sont des traductions, inutilisables pour chanter
    pistes = next((ecrits[k] for k in ecrits if k.split("-")[0] == "fr"), None) or auto.get("fr-orig") or []
    url = next((p["url"] for p in pistes if p.get("ext") == "json3"), "")
    if not url:
        return ""
    r = subprocess.run(["/usr/bin/curl", "-fsSL", "--compressed", "--max-time", "15", "-A", "Mozilla/5.0", url], stdin=subprocess.DEVNULL, capture_output=True, timeout=20)
    if r.returncode:
        raise RuntimeError(r.stderr.decode("utf-8", "replace"))
    texte = decouper(json.loads(r.stdout).get("events", []))
    return texte if texte.count("\n") >= 5 else ""


def ecouter(video, sortie):
    """Rend l'avancement au fil de l'eau, une ligne JSON par étape ; si la régie abandonne, l'écoute s'arrête"""
    if not (PYTHON.exists() and MODELE.exists()):
        raise FileNotFoundError("ecoute")
    def dire(d):
        sortie.write(json.dumps(d, ensure_ascii=False).encode() + b"\n"); sortie.flush()
    sortie.write(ENTETE.format("200 OK", "application/x-ndjson", "").encode())
    dire({"pct": 0, "phase": "Préparation"})
    with open(ECOUTE / "verrou", "w") as v, tempfile.TemporaryDirectory() as d:
        fcntl.flock(v, fcntl.LOCK_EX)   # un seul chant a la fois
        p = subprocess.Popen(["/usr/bin/nice", "-n", "10", str(PYTHON), str(DOSSIER / "ecoute.py"), str(MODELE), video, d],
                             stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, text=True, env={**os.environ, "PATH": CHEMIN, "PYTHONIOENCODING": "utf-8"}, encoding="utf-8")
        garde = threading.Timer(300, p.kill); garde.start()
        fini = False
        try:
            for l in p.stdout:
                if l.startswith("{"):
                    e = json.loads(l); fini = "texte" in e; dire(e)
            if not fini:
                dire({"erreur": "L'écoute a échoué."})
        finally:
            garde.cancel(); p.kill(); p.wait()


ENTETE = ("HTTP/1.1 {}\r\nContent-Type: {}; charset=utf-8\r\n{}Access-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET\r\n"
          "Access-Control-Allow-Private-Network: true\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n")


def repondre(sortie, code, d):
    corps = json.dumps(d, ensure_ascii=False).encode()
    sortie.write(ENTETE.format(code, "application/json", f"Content-Length: {len(corps)}\r\n").encode() + corps)
    sortie.flush()


def servir(entree, sortie):
    ligne = entree.readline(4096).decode("latin-1").split()
    tetes = {}
    while (l := entree.readline(8192).decode("latin-1").strip()) and len(tetes) < 100:
        k, _, v = l.partition(":")
        tetes[k.lower()] = v.strip()
    if len(ligne) < 2 or tetes.get("host", "").split(":")[0] not in ("127.0.0.1", "localhost"):
        return repondre(sortie, "403 Forbidden", {"erreur": "refus"})
    demande = urllib.parse.parse_qs(urllib.parse.urlsplit(ligne[1]).query)
    video = demande.get("video", [""])[0]
    if ligne[0] != "GET" or not video:
        return repondre(sortie, "200 OK", {"app": "cemg-paroles"})
    if not re.fullmatch(r"[\w-]{11}", video, re.A):
        return repondre(sortie, "400 Bad Request", {"erreur": "vidéo inconnue"})
    try:
        if "ecoute" in demande:
            return ecouter(video, sortie)
        texte = sous_titres(video) if "soustitres" in demande else extraire(description(video))
        repondre(sortie, "200 OK", {"texte": texte})
    except BrokenPipeError:
        pass   # la régie est passée à un autre chant
    except FileNotFoundError as e:
        repondre(sortie, "501 Not Implemented", {"erreur": f"{e} manque"})
    except Exception as e:
        print(e, file=sys.stderr)
        repondre(sortie, "502 Bad Gateway", {"erreur": "YouTube ne répond pas."})


def service():
    return {"Label": NOM, "ProgramArguments": ["/usr/bin/python3", str(DOSSIER / "paroles.py")], "inetdCompatibility": {"Wait": False},
            "Sockets": {"Listeners": {"SockNodeName": "127.0.0.1", "SockServiceName": str(PORT), "SockFamily": "IPv4"}}, "StandardErrorPath": "/dev/null"}


def launchctl(*a):
    return subprocess.run(["launchctl", *a], capture_output=True, text=True)


def activer():
    DOSSIER.mkdir(parents=True, exist_ok=True)
    AGENT.parent.mkdir(parents=True, exist_ok=True)
    for f in ("paroles.py", "ecoute.py"):
        shutil.copy2(ICI / f, DOSSIER / f)
    AGENT.write_bytes(plistlib.dumps(service()))
    launchctl("bootout", f"gui/{os.getuid()}/{NOM}")
    r = launchctl("bootstrap", f"gui/{os.getuid()}", str(AGENT))
    try:
        ok = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/", timeout=15)).get("app") == "cemg-paroles"
    except Exception:
        ok = False
    print("Paroles YouTube activées. Dans la régie, onglet Louange, choisissez un chant marqué YouTube." if ok
          else f"Les paroles YouTube n'ont pas pu être activées. {r.stderr.strip()}")
    return ok


def activer_ecoute():
    """Relancer cette activation met aussi yt-dlp a jour, utile quand YouTube change"""
    if sys.version_info < (3, 10):
        print("L'écoute demande Python 3.10 ou plus récent : installez-le depuis python.org, puis recommencez."); return False
    if not MODELE.exists() and shutil.disk_usage(pathlib.Path.home()).free < 2 * 10 ** 9:
        print("Il faut 2 Go libres sur le disque pour installer l'écoute."); return False
    print("Installation des packages Python…", flush=True)
    if not PYTHON.exists():
        subprocess.run([sys.executable, "-m", "venv", str(ECOUTE)], check=True)
    subprocess.run([str(PYTHON), "-m", "pip", "install", "-q", "--disable-pip-version-check", "-U", "pywhispercpp", "yt-dlp[default]"], check=True)
    if not MODELE.exists():
        print("Téléchargement du modèle Whisper (574 Mo)…", flush=True)
        part = MODELE.with_suffix(".part")
        subprocess.run(["/usr/bin/curl", "-fL", "--progress-bar", "-o", str(part), MODELE_URL], check=True)
        with open(part, "rb") as f:
            h = hashlib.sha256()
            while b := f.read(1 << 20): h.update(b)
        if h.hexdigest() != MODELE_SHA:
            part.unlink(); print("Le modèle reçu est abîmé. Recommencez."); return False
        part.rename(MODELE)
    if not activer(): return False
    print("Écoute des chants activée : un chant sans paroles sur YouTube est écouté, en 30 secondes environ.")
    return True


def retirer():
    launchctl("bootout", f"gui/{os.getuid()}/{NOM}")
    AGENT.unlink(missing_ok=True)
    for f in ("paroles.py", "ecoute.py"):
        (DOSSIER / f).unlink(missing_ok=True)
    shutil.rmtree(ECOUTE, ignore_errors=True)
    print("Paroles YouTube retirées.")


if __name__ == "__main__":
    if "--activer-ecoute" in sys.argv:
        sys.exit(not activer_ecoute())
    elif "--activer" in sys.argv:
        sys.exit(not activer())
    elif "--retirer" in sys.argv:
        retirer()
    elif "--essai" in sys.argv:
        print(extraire(description(sys.argv[-1])) or sous_titres(sys.argv[-1]) or "Ni paroles dans la description, ni sous-titres français.")
    else:
        servir(sys.stdin.buffer, sys.stdout.buffer)
