"""Make the Chrome Web Store zip: only the files the extension runs, and no "key" in the manifest.

The key stays in the real manifest.json because it keeps the installed copy's ID, and with it your saved settings.
The store copy swaps in store/config.js (generic bookmarks) and store/wallpapers (original scenes),
so your own config and wallpapers never ship.
Run from the project folder: python tools/pack.py  ->  genkan-<version>.zip
"""
import json, pathlib, re, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
store = root / "store"
FILES = {f: root / f for f in ["index.html", "app.js", "undo.js", "menu.js", "style.css", "icon.svg", "firstrun.js", "sync.js", "welcome.js"]}
FILES["config.js"] = store / "config.js"
FOLDERS = {"icons": root / "icons", "fonts": root / "fonts", "wallpapers": store / "wallpapers"}

manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
manifest.pop("key", None)
desc = (store / "description.md").read_text(encoding="utf-8")
manifest["description"] = re.search(r"## Short description.*\n(.+)", desc).group(1).strip()
assert len(manifest["description"]) <= 132, "short description is over 132 characters"

out = root / f"genkan-{manifest['version']}.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("manifest.json", json.dumps(manifest, indent=2, ensure_ascii=False))
    for name, src in FILES.items():
        z.write(src, name)
    for name, src in FOLDERS.items():
        for p in sorted(src.rglob("*")):
            if p.is_file() and (p.name == "OFL.txt" or p.suffix.lower() not in (".txt", ".md")):  # the font's licence goes with it
                z.write(p, f"{name}/{p.relative_to(src).as_posix()}")
print(out.name, len(z.namelist()), "files")
