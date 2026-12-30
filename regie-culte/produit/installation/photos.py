#!/usr/bin/env python3
"""Lecture des photos de versets pour la Régie Culte, sur ce Mac et sans Internet.
  --activer : installe le service (à faire une fois)    --retirer : l'enlève
Sans option : macOS lance ce fichier à chaque photo déposée dans la régie, puis il s'arrête. Rien ne tourne en permanence."""
import json, os, pathlib, plistlib, shutil, subprocess, sys, tempfile, urllib.parse, urllib.request

NOM, PORT, MAX = "org.regieculte.photos", 28418, 40 * 1024 * 1024
ICI = pathlib.Path(__file__).resolve().parent
# Copie hors de Documents : macOS interdit ce dossier aux services
DOSSIER = pathlib.Path.home() / "Library/Application Support/Regie-Culte"
AGENT = pathlib.Path.home() / f"Library/LaunchAgents/{NOM}.plist"


def repondre(sortie, code, d):
    corps = json.dumps(d, ensure_ascii=False).encode()
    sortie.write(f"HTTP/1.1 {code}\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: {len(corps)}\r\nAccess-Control-Allow-Origin: *\r\n"
                 "Access-Control-Allow-Methods: GET, POST\r\nAccess-Control-Allow-Private-Network: true\r\nConnection: close\r\n\r\n".encode() + corps)
    sortie.flush()


def lire(photo):
    with tempfile.TemporaryDirectory() as d:
        f = pathlib.Path(d) / "photo"
        f.write_bytes(photo)
        r = subprocess.run(["/usr/bin/osascript", "-l", "JavaScript", str(ICI / "lire-photo.js"), str(f)], capture_output=True, text=True, timeout=90)
    if r.returncode:
        raise RuntimeError(r.stderr)
    return json.loads(r.stdout)


def servir(entree, sortie):
    ligne = entree.readline(4096).decode("latin-1").split()
    tetes = {}
    while (l := entree.readline(8192).decode("latin-1").strip()) and len(tetes) < 100:
        k, _, v = l.partition(":")
        tetes[k.lower()] = v.strip()
    if len(ligne) < 2 or tetes.get("host", "").split(":")[0] not in ("127.0.0.1", "localhost"):
        return repondre(sortie, "403 Forbidden", {"erreur": "refus"})
    if ligne[0] != "POST":
        return repondre(sortie, "200 OK", {"app": "regie-culte-photos"})
    n = tetes.get("content-length", "")
    if not n.isdigit() or not 0 < int(n) <= MAX:
        return repondre(sortie, "413 Payload Too Large", {"erreur": "Cette photo est trop lourde."})
    try:
        repondre(sortie, "200 OK", lire(entree.read(int(n))))
    except Exception as e:
        print(e, file=sys.stderr)
        repondre(sortie, "500 Internal Server Error", {"erreur": "La lecture de cette photo a échoué."})


def service(dossier=DOSSIER, nom=NOM, port=PORT):
    return {"Label": nom, "ProgramArguments": ["/usr/bin/python3", str(dossier / "photos.py")], "inetdCompatibility": {"Wait": False},
            "Sockets": {"Listeners": {"SockNodeName": "127.0.0.1", "SockServiceName": str(port), "SockFamily": "IPv4"}}, "StandardErrorPath": "/dev/null"}


def launchctl(*a):
    return subprocess.run(["launchctl", *a], capture_output=True, text=True)


def activer():
    # Sans les outils Apple, /usr/bin/python3 ne marche pas : macOS propose alors de les installer
    DOSSIER.mkdir(parents=True, exist_ok=True)
    AGENT.parent.mkdir(parents=True, exist_ok=True)
    for f in ("photos.py", "lire-photo.js"):
        shutil.copy2(ICI / f, DOSSIER / f)
    AGENT.write_bytes(plistlib.dumps(service()))
    launchctl("bootout", f"gui/{os.getuid()}/{NOM}")
    r = launchctl("bootstrap", f"gui/{os.getuid()}", str(AGENT))
    try:
        ok = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/", timeout=15)).get("app") == "regie-culte-photos"
    except Exception:
        ok = False
    print("Lecture des photos activée. Dans la régie, onglet Verset, déposez la photo du pasteur." if ok
          else f"La lecture des photos n'a pas pu être activée. {r.stderr.strip()}")
    return ok


def retirer():
    launchctl("bootout", f"gui/{os.getuid()}/{NOM}")
    AGENT.unlink(missing_ok=True)
    for f in ("photos.py", "lire-photo.js"):
        (DOSSIER / f).unlink(missing_ok=True)
    print("Lecture des photos retirée.")


if __name__ == "__main__":
    if "--activer" in sys.argv:
        sys.exit(not activer())
    elif "--retirer" in sys.argv:
        retirer()
    else:
        servir(sys.stdin.buffer, sys.stdout.buffer)
