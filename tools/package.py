"""Build the same release archive on Windows, macOS and Linux."""
from pathlib import Path
import json
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
src = root / "extension"
version = json.loads((src / "manifest.json").read_text(encoding="utf-8"))["version"]
out = root / "dist" / f"vidsola-{version}.zip"
out.parent.mkdir(exist_ok=True)
files = [p for p in src.iterdir() if p.suffix in {".js", ".css", ".png", ".html"}]
files.extend(src.glob("_locales/*/messages.json"))
files.extend([src / "manifest.json", src / "LICENSE"])
with ZipFile(out, "w") as archive:
    for path in sorted(files, key=lambda p: p.relative_to(src).as_posix()):
        name = path.relative_to(src).as_posix()
        if path.name.startswith(".") or not path.resolve().is_relative_to(src.resolve()):
            continue
        entry = ZipInfo(name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
print(out)

