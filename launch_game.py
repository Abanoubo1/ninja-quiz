"""Open the local Ninja Team game on a stable localhost address."""

from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen
import hashlib
import socket
import webbrowser


ROOT = Path(__file__).resolve().parent
VERSION_FILES = ("question-bank.html", "game-upgrade.js", "game-polish.css", "rules.js")


class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = False

    def server_bind(self) -> None:
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def is_our_server(port: int) -> bool:
    try:
        for name in VERSION_FILES:
            with urlopen(f"http://127.0.0.1:{port}/{name}", timeout=2) as response:
                if response.status != 200:
                    return False
                remote = hashlib.sha256(response.read()).digest()
                local = hashlib.sha256((ROOT / name).read_bytes()).digest()
                if remote != local:
                    return False
        return True
    except (OSError, URLError):
        return False


def main() -> int:
    parser = ArgumentParser(description="Run the local Ninja Team competition")
    parser.add_argument("--port", type=int, default=8767)
    parser.add_argument("--no-browser", action="store_true", help="Test the server without opening a browser")
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error("port must be between 0 and 65535")

    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    try:
        server = LocalServer(("127.0.0.1", args.port), handler)
    except OSError as error:
        if args.port and is_our_server(args.port):
            url = f"http://127.0.0.1:{args.port}/question-bank.html"
            print(f"The game is already running: {url}")
            if not args.no_browser:
                webbrowser.open(url)
            return 0
        print(f"Cannot start the game on port {args.port}: {error}")
        return 1

    url = f"http://127.0.0.1:{server.server_port}/question-bank.html"
    print(f"Ninja Team is ready: {url}", flush=True)
    print("Keep this window open while playing. Press Ctrl+C to stop.", flush=True)
    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Game server stopped.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
