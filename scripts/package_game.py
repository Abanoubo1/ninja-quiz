"""Build a small, self-contained Windows game bundle."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
FILES = [
    "Start-Ninja.cmd",
    "launch_game.py",
    "README-AR.md",
    "index.html",
    "question-bank.html",
    "game-upgrade.js",
    "game-polish.css",
    "rules.html",
    "rules.js",
    "rules.css",
    "assets/ninja-stage.png",
]
OUTPUT = ROOT / "output" / "ضربة-نينجا-جاهزة.zip"

missing = [name for name in FILES if not (ROOT / name).is_file()]
if missing:
    raise SystemExit(f"Missing files: {missing}")

OUTPUT.parent.mkdir(exist_ok=True)
with ZipFile(OUTPUT, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
    for name in FILES:
        archive.write(ROOT / name, arcname=f"ضربة-نينجا/{name}")

with ZipFile(OUTPUT) as archive:
    assert len(archive.namelist()) == len(FILES)
    assert archive.testzip() is None, "Corrupt bundle"

print(f"Bundle ready: {OUTPUT.stat().st_size:,} bytes, {len(FILES)} files")
