#!/usr/bin/env python3
"""Installe l'habillage CEMG dans OBS : collection de scenes « CEMG » + dock « Régie CEMG ».
   --fichier : ecrit seulement CEMG-scenes-obs.json, a importer a la main (OBS peut rester ouvert).
   --config DOSSIER : autre dossier de configuration OBS (essais)."""
import argparse, copy, json, pathlib, re, shutil, subprocess, sys, time, uuid

OBS = pathlib.Path(__file__).resolve().parent.parent
PAGES = {"CEMG Intro": "scene-intro.html", "CEMG Caméra": "scene-1-camera-habillage.html", "CEMG Louange": "scene-louange.html", "CEMG Verset": "scene-2-camera-habillage-verset.html", "CEMG Infos": "scene-info.html", "CEMG Nouvel An": "scene-nouvel-an.html", "CEMG Pause": "scene-pause.html", "CEMG Fin": "scene-fin.html"}
AVEC_CAMERA = ("CEMG Intro", "CEMG Caméra", "CEMG Louange", "CEMG Verset", "CEMG Nouvel An")
CAMERAS = ("macos-avcapture", "macos-avcapture-fast", "av_capture_input", "av_capture_input_v2", "dshow_input", "v4l2_input")
uid = lambda n: str(uuid.uuid5(uuid.NAMESPACE_URL, "cemg-obs/" + n))
url = lambda f: (OBS / f).as_uri()
nom_page = lambda scene: "Page " + scene.replace("CEMG ", "")

def source(nom, genre, reglages, **plus):
    return {"prev_ver": 0, "name": nom, "uuid": uid(nom), "id": genre, "versioned_id": genre, "settings": reglages, "mixers": 0, "sync": 0, "flags": 0, "volume": 1.0, "balance": 0.5,
            "enabled": True, "muted": False, "push-to-mute": False, "push-to-mute-delay": 0, "push-to-talk": False, "push-to-talk-delay": 0, "hotkeys": {}, "deinterlace_mode": 0,
            "deinterlace_field_order": 0, "monitoring_type": 0, "private_settings": {}, **plus}

def element(i, src, camera):
    v = lambda x, y: {"x": float(x), "y": float(y)}
    return {"name": src["name"], "source_uuid": src["uuid"], "visible": True, "locked": True, "rot": 0.0, "scale_ref": v(1920, 1080), "align": 5, "bounds_type": 3 if camera else 0, "bounds_align": 0,
            "bounds_crop": camera, "crop_left": 0, "crop_top": 0, "crop_right": 0, "crop_bottom": 0, "id": i, "group_item_backup": False, "pos": v(0, 0), "pos_rel": v(-16 / 9, -1), "scale": v(1, 1),
            "scale_rel": v(1, 1), "bounds": v(1920, 1080) if camera else v(0, 0), "bounds_rel": v(32 / 9, 2) if camera else v(0, 0), "scale_filter": "disable", "blend_method": "default",
            "blend_type": "normal", "show_transition": {"duration": 0}, "hide_transition": {"duration": 0}, "private_settings": {}}

def lire_json(f):
    try: return json.loads(f.read_text(encoding="utf-8"))
    except (OSError, ValueError): return {}

def virtuelle(s): return "obs virtual camera" in str(s.get("settings", {}).get("device_name", "")).lower()

def modele(config):
    """Reprend camera et audio de la collection active, sinon de la premiere qui en a une."""
    ini = (config / "user.ini").read_text(encoding="utf-8-sig") if (config / "user.ini").exists() else ""
    m = re.search(r"^SceneCollectionFile=(.+)$", ini, re.M); dossier = config / "basic/scenes"
    active = dossier / (m[1].strip().removesuffix(".json") + ".json") if m else None
    fichiers = ([active] if active and active.exists() else []) + [f for f in sorted(dossier.glob("*.json")) if f != active and f.name != "CEMG.json"]
    cols = [lire_json(f) for f in fichiers]
    cam = next((s for c in cols for s in c.get("sources", []) if s.get("id") in CAMERAS and s.get("settings") and not virtuelle(s)), None)
    audio = {k: v for k, v in (cols[0] if cols else {}).items() if re.fullmatch(r"(Desktop|Aux)AudioDevice\d", k)}
    return copy.deepcopy(cam), copy.deepcopy(audio)

def collection(config):
    cam, audio = modele(config)
    if not cam: cam = source("Caméra", "macos-avcapture" if sys.platform == "darwin" else "dshow_input" if sys.platform == "win32" else "v4l2_input", {}, mixers=255)
    sources, scenes = [cam], []
    for nom, page in PAGES.items():
        p = source(nom_page(nom), "browser_source", {"is_local_file": False, "url": url(page), "width": 1920, "height": 1080, "fps_custom": False, "shutdown": False,
                   "restart_when_active": False, "css": "", "reroute_audio": False, "webpage_control_level": 4})
        items = ([cam] if nom in AVEC_CAMERA else []) + [p]; sources.append(p)
        scenes.append(source(nom, "scene", {"custom_size": False, "id_counter": len(items), "items": [element(i + 1, s, s is cam) for i, s in enumerate(items)]}))
    c = {"name": "CEMG", **audio, "sources": sources + scenes, "groups": [], "scene_order": [{"name": n} for n in PAGES], "current_scene": "CEMG Intro", "current_program_scene": "CEMG Intro",
         "transitions": [], "current_transition": "Fondu", "transition_duration": 400, "quick_transitions": [], "saved_projectors": [], "preview_locked": False, "scaling_enabled": False, "scaling_level": 0,
         "scaling_off_x": 0.0, "scaling_off_y": 0.0, "modules": {}, "resolution": {"x": 1920, "y": 1080}, "version": 2}
    return c, cam["settings"].get("device_name") or "à choisir dans la source caméra"

def sonoriser(c):
    """Fait passer la musique du Nouvel An par le mixeur d'OBS : direct et retour casque. Ne touche plus a rien une fois fait."""
    for s in c["sources"]:
        if s["name"] == nom_page("CEMG Nouvel An") and not s["settings"].get("reroute_audio"):
            s["settings"]["reroute_audio"] = True; s["mixers"] = 255; s["monitoring_type"] = 2; return True

def completer(c):
    """Ajoute a une collection deja installee les scenes apparues depuis, avec sa camera actuelle."""
    noms = {s["name"] for s in c["sources"]}
    cam = next((s for s in c["sources"] if s.get("id") in CAMERAS), None)
    ajouts = []
    for nom, page in PAGES.items():
        if nom in noms or nom_page(nom) in noms: continue
        p = source(nom_page(nom), "browser_source", {"is_local_file": False, "url": url(page), "width": 1920, "height": 1080, "fps_custom": False, "shutdown": False,
            "restart_when_active": False, "css": "", "reroute_audio": False, "webpage_control_level": 4})
        items = ([cam] if cam and nom in AVEC_CAMERA else []) + [p]
        c["sources"] += [p, source(nom, "scene", {"custom_size": False, "id_counter": len(items), "items": [element(i + 1, s, s is cam) for i, s in enumerate(items)]})]
        ordre = c.setdefault("scene_order", []); avant = list(PAGES)[:list(PAGES).index(nom)]
        rang = max((i + 1 for i, s in enumerate(ordre) if s["name"] in avant), default=len(ordre))
        ordre.insert(rang, {"name": nom}); ajouts.append(nom)
    return ajouts

def ecrire(f, d): f.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
def sauver(f): shutil.copy2(f, f.with_name(f.name + time.strftime(".avant-cemg-%Y%m%d-%H%M%S")))

def poser_dock(ini):
    """Ajoute la regie aux docks de navigateur sans toucher aux autres reglages."""
    t = ini.read_text(encoding="utf-8"); m = re.search(r"^ExtraBrowserDocks=(.*)$", t, re.M)
    docks = json.loads(m[1]) if m and m[1].strip() else []
    d = next((d for d in docks if d.get("title") == "Régie CEMG"), None)
    if d and d["url"] == url("regie.html"): return
    if d: d["url"] = url("regie.html")
    else: docks.append({"title": "Régie CEMG", "url": url("regie.html"), "uuid": uid("dock").replace("-", "")})
    ligne = "ExtraBrowserDocks=" + json.dumps(docks, ensure_ascii=False)
    if m: t = t[:m.start()] + ligne + t[m.end():]
    elif "[BasicWindow]" in t: t = t.replace("[BasicWindow]", "[BasicWindow]\n" + ligne, 1)
    else: t = t.rstrip("\n") + "\n\n[BasicWindow]\n" + ligne + "\n"
    sauver(ini); ini.write_text(t, encoding="utf-8")

def main():
    a = argparse.ArgumentParser(); a.add_argument("--fichier", action="store_true"); a.add_argument("--config", type=pathlib.Path, default=pathlib.Path.home() / "Library/Application Support/obs-studio"); a = a.parse_args()
    if a.fichier:
        c, cam = collection(a.config); sonoriser(c); ecrire(OBS / "installation/CEMG-scenes-obs.json", c); print("Fichier à importer : installation/CEMG-scenes-obs.json\nCaméra :", cam); return
    if not (a.config / "user.ini").exists(): sys.exit("OBS n’a pas encore été ouvert sur cet ordinateur. Ouvrez-le une fois, quittez-le, puis relancez.")
    if subprocess.run(["pgrep", "-x", "OBS"], capture_output=True).returncode == 0 and a.config.name == "obs-studio":
        sys.exit("OBS est ouvert. Quittez-le (Cmd+Q) puis relancez l’installation. Rien n’a été modifié.")
    dest = a.config / "basic/scenes/CEMG.json"
    if dest.exists():
        # Deja installe : on garde vos reglages et on remet seulement les bonnes adresses
        c = lire_json(dest); par_nom = {nom_page(n): p for n, p in PAGES.items()}
        for s in c.get("sources", []):
            if s.get("id") == "browser_source" and s["name"] in par_nom: s["settings"].update(url=url(par_nom[s["name"]]), webpage_control_level=4)
        ajouts = completer(c); son = sonoriser(c)
        sauver(dest); ecrire(dest, c); print("Collection « CEMG » mise à jour. Vos réglages sont conservés.", *(f"\nScène ajoutée : {n}" for n in ajouts), *(["\nMusique du Nouvel An reliée au mixeur d’OBS"] if son else []))
    else:
        c, cam = collection(a.config); sonoriser(c); dest.parent.mkdir(parents=True, exist_ok=True); ecrire(dest, c); print("Collection « CEMG » créée. Caméra :", cam)
    if any(s.get("id") in CAMERAS and virtuelle(s) for s in c["sources"]): print("\nATTENTION : la caméra est réglée sur « OBS Virtual Camera », qui ne montre pas votre caméra.\nDans OBS, double-cliquez sur la source caméra et choisissez votre appareil.\n")
    poser_dock(a.config / "user.ini")
    if sys.platform == "darwin" and a.config.name == "obs-studio":
        sys.dont_write_bytecode = True; import photos
        photos.activer()
    print("Dock « Régie CEMG » ajouté.\n\nOuvrez OBS, puis :\n  1. menu Collection de scènes > CEMG\n  2. menu Docks > Régie CEMG")

if __name__ == "__main__": main()
