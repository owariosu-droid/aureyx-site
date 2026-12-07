"""Fail publishing if public music assets exceed the preview duration limit."""
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1] / "public"
files = [path for path in root.rglob("*") if path.suffix.lower() in {".mp3", ".m4a", ".wav", ".ogg", ".flac", ".opus"}]
for path in files:
    if path.is_symlink():
        raise ValueError("Public audio must not use symlinks")
    info = subprocess.run(["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-show_entries", "format=duration", "-of", "json", str(path)], check=True, capture_output=True, text=True, timeout=20)
    duration = float(json.loads(info.stdout)["format"]["duration"])
    if not 0 < duration <= 15:
        raise ValueError(f"Public audio exceeds the preview limit: {path.relative_to(root)}")
print(f"Verified {len(files)} public audio assets: all at most 15 seconds.")
