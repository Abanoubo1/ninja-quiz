"""Package the static site for upload to a regular web host."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "site-deploy" / "dist"
OUTPUT = ROOT / "output" / "ضربة-نينجا-للاستضافة.zip"
FILES = (
    "index.html",
    "question-bank.html",
    "game-upgrade.js",
    "game-polish.css",
    "rules.html",
    "rules.js",
    "rules.css",
    "assets/ninja-stage.png",
)

missing = [name for name in FILES if not (DIST / name).is_file()]
if missing:
    raise SystemExit(f"Missing hosted files: {missing}")

OUTPUT.parent.mkdir(exist_ok=True)
with ZipFile(OUTPUT, "w", ZIP_DEFLATED, compresslevel=6) as archive:
    for name in FILES:
        archive.write(DIST / name, arcname=name)

with ZipFile(OUTPUT) as archive:
    assert sorted(archive.namelist()) == sorted(FILES)
    assert archive.testzip() is None

print(f"Hosted bundle ready: {OUTPUT.stat().st_size:,} bytes, {len(FILES)} files")
