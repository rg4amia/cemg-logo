#!/usr/bin/env python3
"""Paroles d'un chant pour la régie CEMG, lues dans la description de sa vidéo YouTube, un chant à la fois et à la demande.
  --activer : installe le service (à faire une fois)    --retirer : l'enlève    --essai VIDEO : montre ce qui est trouvé
Sans option : macOS lance ce fichier à chaque demande de la régie, puis il s'arrête. Rien ne tourne en permanence.
Rien n'est gardé ici : la régie remplit le champ Paroles, et c'est « Enregistrer ce chant » qui conserve le texte."""
import json, os, pathlib, plistlib, re, shutil, subprocess, sys, urllib.parse, urllib.request

NOM, PORT = "org.cemg.paroles", 28418
ICI = pathlib.Path(__file__).resolve().parent
# Copie hors de Documents : macOS interdit ce dossier aux services
DOSSIER = pathlib.Path.home() / "Library/Application Support/CEMG"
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


def repondre(sortie, code, d):
    corps = json.dumps(d, ensure_ascii=False).encode()
    sortie.write(f"HTTP/1.1 {code}\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: {len(corps)}\r\nAccess-Control-Allow-Origin: *\r\n"
                 "Access-Control-Allow-Methods: GET\r\nAccess-Control-Allow-Private-Network: true\r\nConnection: close\r\n\r\n".encode() + corps)
    sortie.flush()


def servir(entree, sortie):
    ligne = entree.readline(4096).decode("latin-1").split()
    tetes = {}
    while (l := entree.readline(8192).decode("latin-1").strip()) and len(tetes) < 100:
        k, _, v = l.partition(":")
        tetes[k.lower()] = v.strip()
    if len(ligne) < 2 or tetes.get("host", "").split(":")[0] not in ("127.0.0.1", "localhost"):
        return repondre(sortie, "403 Forbidden", {"erreur": "refus"})
    video = urllib.parse.parse_qs(urllib.parse.urlsplit(ligne[1]).query).get("video", [""])[0]
    if ligne[0] != "GET" or not video:
        return repondre(sortie, "200 OK", {"app": "cemg-paroles"})
    if not re.fullmatch(r"[\w-]{11}", video, re.A):
        return repondre(sortie, "400 Bad Request", {"erreur": "vidéo inconnue"})
    try:
        repondre(sortie, "200 OK", {"texte": extraire(description(video))})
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
    shutil.copy2(ICI / "paroles.py", DOSSIER / "paroles.py")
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


def retirer():
    launchctl("bootout", f"gui/{os.getuid()}/{NOM}")
    AGENT.unlink(missing_ok=True)
    (DOSSIER / "paroles.py").unlink(missing_ok=True)
    print("Paroles YouTube retirées.")


if __name__ == "__main__":
    if "--activer" in sys.argv:
        sys.exit(not activer())
    elif "--retirer" in sys.argv:
        retirer()
    elif "--essai" in sys.argv:
        print(extraire(description(sys.argv[-1])) or "Pas de paroles dans la description.")
    else:
        servir(sys.stdin.buffer, sys.stdout.buffer)
