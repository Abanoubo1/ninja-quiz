"""Start the packaged site and verify every page and asset loads locally."""

from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from zipfile import ZipFile
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
bundle = ROOT / "output" / "ضربة-نينجا-جاهزة.zip"

with TemporaryDirectory(prefix="ninja-smoke-") as temp:
    with ZipFile(bundle) as archive:
        archive.extractall(temp)
    game = Path(temp) / "ضربة-نينجا"
    process = subprocess.Popen(
        [sys.executable, "launch_game.py", "--port", "0", "--no-browser"],
        cwd=game,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
    )
    try:
        first_line = process.stdout.readline().strip()
        assert first_line.startswith("Ninja Team is ready: "), first_line
        base = first_line.removeprefix("Ninja Team is ready: ").removesuffix("question-bank.html")
        for name in (
            "question-bank.html",
            "rules.html",
            "game-upgrade.js",
            "game-polish.css",
            "rules.js",
            "rules.css",
            "assets/ninja-stage.png",
        ):
            with urlopen(base + name, timeout=5) as response:
                assert response.status == 200 and response.read(1), name
    finally:
        process.terminate()
        process.communicate(timeout=5)

print("Bundle smoke test passed: all 7 runtime files load from localhost")
