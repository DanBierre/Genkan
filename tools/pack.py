"""Make the Chrome Web Store zip: only the files the extension runs, and no "key" in the manifest.

The key stays in the real manifest.json because it keeps the installed copy's ID, and with it your saved settings.
Run from the project folder: python tools/pack.py  ->  genkan-<version>.zip
"""
import json, pathlib, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
FILES = ["index.html", "app.js", "menu.js", "config.js", "style.css", "icon.svg"]
FOLDERS = ["icons", "fonts", "wallpapers"]

manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
manifest.pop("key", None)
out = root / f"genkan-{manifest['version']}.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("manifest.json", json.dumps(manifest, indent=2))
    for f in FILES:
        z.write(root / f, f)
    for d in FOLDERS:
        for p in sorted((root / d).rglob("*")):
            if p.is_file() and p.suffix.lower() not in (".txt", ".md"):
                z.write(p, p.relative_to(root).as_posix())
print(out.name, len(z.namelist()), "files")
