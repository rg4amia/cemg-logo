#!/usr/bin/env python3
"""Fabrique le zip a livrer aux eglises, d'apres vente.json (version, serveur).   python3 fabriquer.py"""
import json, pathlib, re, shutil, zipfile
ICI = pathlib.Path(__file__).resolve().parent
v = json.loads((ICI / "vente.json").read_text(encoding="utf-8"))
for k in ("version", "serveur"):
    assert "'" not in v[k] and "\n" not in v[k], f"{k} : apostrophe interdite"
assert not v["serveur"] or v["serveur"].startswith("https://"), "serveur : adresse en https:// obligatoire"
f = ICI / "produit/assets/version.js"
f.write_text(re.sub(r"window\.REGIE_VERSION=.*", lambda m: f"window.REGIE_VERSION={{version:'{v['version']}',serveur:'{v['serveur']}'}};", f.read_text(encoding="utf-8")), encoding="utf-8")
sortie = ICI / "a-livrer"; sortie.mkdir(exist_ok=True)
z = sortie / f"Regie-Culte-{v['version']}.zip"
IGNORE = {".DS_Store", "code-abonne.txt", "__pycache__"}
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as a:
    for p in sorted((ICI / "produit").rglob("*")):
        if p.is_dir() or IGNORE & set(p.parts): continue
        i = zipfile.ZipInfo.from_file(p, "Regie-Culte/" + p.relative_to(ICI / "produit").as_posix())
        i.compress_type = zipfile.ZIP_DEFLATED
        i.create_system = 3; i.external_attr = (0o100755 if p.suffix in (".command", ".sh") else 0o100644) << 16   # les .command doivent rester executables sur Mac
        a.writestr(i, p.read_bytes())
shutil.copy2(z, ICI / "serveur/versions" / z.name)
(ICI / "serveur/versions/version.json").write_text(json.dumps({"version": v["version"], "nouveautes": v["nouveautes"], "fichier": z.name}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"{z.relative_to(ICI)} : {z.stat().st_size / 1e6:.1f} Mo\nCopie pour les abonnés : serveur/versions/{z.name}")
