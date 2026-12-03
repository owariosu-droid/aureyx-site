"""Small authenticated conversion worker. Deploy separately from the Next.js site."""
import hmac
import json
import os
import re
import subprocess
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SLOTS = threading.BoundedSemaphore(2)
LOCK = threading.Lock()
ATTEMPTS = []
VIDEO_ID = re.compile(r"[A-Za-z0-9_-]{11}\Z")


def valid_id(value):
    return isinstance(value, str) and VIDEO_ID.fullmatch(value) is not None


def take_turn():
    with LOCK:
        now = time.monotonic()
        ATTEMPTS[:] = [stamp for stamp in ATTEMPTS if now - stamp < 3600]
        if len(ATTEMPTS) >= int(os.environ.get("HOURLY_LIMIT", "20")):
            return False
        ATTEMPTS.append(now)
        return True


class Handler(BaseHTTPRequestHandler):
    server_version = "AureyxConverter"
    sys_version = ""

    def log_message(self, *_args):
        pass  # No video URLs, tokens, or visitor addresses in access logs.

    def fail(self, code):
        self.send_response(code)
        self.send_header("Content-Length", "0")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()

    def do_GET(self):
        if self.path != "/health":
            self.fail(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"ok")

    def do_POST(self):
        token = os.environ.get("MEDIA_SERVICE_TOKEN", "")
        if len(token) < 32 or not hmac.compare_digest(self.headers.get("Authorization", ""), "Bearer " + token):
            self.fail(401)
            return
        if self.path != "/convert":
            self.fail(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 256:
                self.fail(413)
                return
            payload = json.loads(self.rfile.read(length))
            video_id = payload.get("id") if isinstance(payload, dict) else None
            if not valid_id(video_id):
                self.fail(400)
                return
        except (ValueError, TypeError):
            self.fail(400)
            return
        if not SLOTS.acquire(blocking=False):
            self.fail(429)
            return
        try:
            if not take_turn():
                self.fail(429)
                return
            with tempfile.TemporaryDirectory(prefix="aureyx-") as directory:
                # Only a validated ID reaches this fixed YouTube URL. No shell,
                # arbitrary URLs, playlists, cookies, or visitor-supplied options.
                command = [
                    "yt-dlp", "--ignore-config", "--no-playlist", "--no-progress",
                    "--no-cache-dir", "--socket-timeout", "15", "--retries", "1",
                    "--js-runtimes", "node", "--max-filesize", "50M",
                    "--match-filter", "!is_live & duration <= 600",
                    "--format", "bestaudio/best", "--extract-audio", "--audio-format", "mp3",
                    "--audio-quality", "192K", "--output", str(Path(directory) / "audio.%(ext)s"),
                    "https://www.youtube.com/watch?v=" + video_id,
                ]
                completed = subprocess.run(command, timeout=100, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
                output = Path(directory) / "audio.mp3"
                if completed.returncode or not output.exists() or not 0 < output.stat().st_size <= 20 * 1024 * 1024:
                    self.fail(502)
                    return
                self.send_response(200)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Content-Length", str(output.stat().st_size))
                self.send_header("Cache-Control", "no-store")
                self.send_header("X-Content-Type-Options", "nosniff")
                self.end_headers()
                with output.open("rb") as audio:
                    while chunk := audio.read(64 * 1024):
                        self.wfile.write(chunk)
        except (subprocess.TimeoutExpired, OSError):
            self.fail(502)
        finally:
            SLOTS.release()

    def setup(self):
        super().setup()
        self.connection.settimeout(120)


if __name__ == "__main__":
    if len(os.environ.get("MEDIA_SERVICE_TOKEN", "")) < 32:
        raise SystemExit("Set MEDIA_SERVICE_TOKEN to a random secret of at least 32 characters.")
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", "8080"))), Handler).serve_forever()
