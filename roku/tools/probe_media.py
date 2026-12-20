#!/usr/bin/env python3
"""Probe packaged Shuttlebug streams with ffprobe; require at least one Roku-friendly source per title."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import json, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
catalog = json.loads((ROOT / "data/catalog.json").read_text())
VIDEO_OK = {"h264", "hevc"}
AUDIO_OK = {"aac", "ac3", "eac3", "mp3"}

def probe(item, source):
    cmd = [
        "ffprobe", "-v", "error", "-rw_timeout", "25000000",
        "-analyzeduration", "8000000", "-probesize", "8000000",
        "-show_entries", "stream=codec_name,codec_type,profile,level:format=duration",
        "-of", "json", source["url"]
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=55)
        if result.returncode:
            return item["id"], item["title"], source["label"], False, result.stderr.strip()[-500:] or "ffprobe failed"
        data = json.loads(result.stdout)
        streams = data.get("streams", [])
        videos = [s for s in streams if s.get("codec_type") == "video"]
        audios = [s for s in streams if s.get("codec_type") == "audio"]
        if not videos:
            return item["id"], item["title"], source["label"], False, "no video stream"
        if not any(s.get("codec_name") in VIDEO_OK for s in videos):
            return item["id"], item["title"], source["label"], False, "unsupported video codec: " + ",".join(s.get("codec_name","?") for s in videos)
        if not audios or not any(s.get("codec_name") in AUDIO_OK for s in audios):
            return item["id"], item["title"], source["label"], False, "no supported audio stream: " + ",".join(s.get("codec_name","?") for s in audios)
        duration = float(data.get("format", {}).get("duration", 0) or 0)
        if duration and item.get("duration") and abs(duration - float(item["duration"])) / float(item["duration"]) > 0.25:
            return item["id"], item["title"], source["label"], False, f"duration mismatch: catalog {item['duration']}s vs stream {duration:.1f}s"
        codecs = ",".join(sorted({s["codec_name"] for s in videos + audios}))
        return item["id"], item["title"], source["label"], True, codecs
    except Exception as exc:
        return item["id"], item["title"], source["label"], False, str(exc)

jobs = [(item, source) for item in catalog for source in item.get("sources", [])]
results = []
with ThreadPoolExecutor(max_workers=4) as pool:
    futures = [pool.submit(probe, item, source) for item, source in jobs]
    for future in as_completed(futures):
        results.append(future.result())

by_title = {}
for row in results:
    by_title.setdefault(row[0], []).append(row)
failed_titles = []
for item in catalog:
    rows = by_title.get(item["id"], [])
    good = [r for r in rows if r[3]]
    for row in sorted(rows, key=lambda r: r[2]):
        print(("PASS" if row[3] else "WARN") + f" {row[1]} [{row[2]}]: {row[4]}")
    if not good:
        failed_titles.append(item["title"])
    else:
        print(f"PASS playable source available for {item['title']} ({len(good)}/{len(rows)} source(s) probe clean)")
if failed_titles:
    print("FAIL no compatible reachable source for: " + "; ".join(failed_titles), file=sys.stderr)
    sys.exit(1)
print(f"PASS ffprobe validated at least one H.264/HEVC + AAC/AC3/EAC3/MP3 source for all {len(catalog)} catalog titles")
