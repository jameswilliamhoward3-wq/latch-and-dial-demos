#!/usr/bin/env python3
"""
Lightweight pre-publication IP & brand boundary check for public web demos.
Prevents paid exporters, full-game gated content, late-game assets, or internal
enterprise identifiers from being committed or pushed to public demo repos.
"""
import glob
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

FORBIDDEN_FILENAMES = {
    "exporters.js",
    "corin.png",
    "bram.png",
    "lyra.png",
    "showpatchpacket.html",
    "coatbrief.html",
    "spokegate.html",
    "setsoundreportkit.html",
    "clipledger.html",
    "proofgate.html",
}

PREVIEW_FORBIDDEN_EXTS = {".wav", ".ogg", ".flac", ".zip", ".aiff"}

# Patterns checked on served HTML/JS/CSS/MD files (excluding pre-baked static sample-manifests.js and this script)
FORBIDDEN_PATTERNS = [
    (r"\bMIXELBENCH_MODE\b", "client-side demo mode toggle"),
    (r"\bSEAMBENCH_MODE\b", "client-side demo mode toggle"),
    (r"\bQUARRYBENCH_MODE\b", "client-side demo mode toggle"),
    (r"\bVIAL_EDITION_CONFIG\b", "client-side edition mode toggle"),
    (r"\bbuildExportZip\b", "paid ZIP exporter function"),
    (r"\bbuildStoreZip\b", "paid ZIP exporter function"),
    (r"\bencodeWav\b", "paid WAV/RIFF encoder function"),
    (r"\bencodePng\b", "paid PNG encoder function"),
    (r"\bgenerateGodot4SpriteFrames\b", "paid Godot exporter function"),
    (r"\bgenerateUnityImporterCs\b", "paid Unity exporter function"),
    (r"\bgenerateTiledTsx\b", "paid Tiled exporter function"),
    (r"\bgenerateGodotTileSetTres\b", "paid Godot TileSet exporter function"),
    (r"\bstartEndlessRun\b", "paid Endless Cozy Mode logic"),
    (r"\bENDLESS_BEST_KEY\b", "paid Endless Cozy Mode state"),
    (r"\bvelvet_cloak\b|\bamber_ward\b|\bmoonlit_panacea\b", "paid Days 3-5 recipe data"),
    (r"grove\s+ventures", "internal enterprise name"),
    (r"\bAIG-\d{2,4}\b", "internal Paperclip issue ID"),
    (r"\bpaperclip\.tail", "internal Paperclip URL"),
]


def main() -> int:
    violations = []
    for path in sorted(glob.glob(os.path.join(ROOT, "**", "*"), recursive=True)):
        if not os.path.isfile(path):
            continue
        rel = os.path.relpath(path, ROOT)
        parts = rel.split(os.sep)
        if ".git" in parts or ".githooks" in parts or rel == os.path.join("scripts", "check_demo_boundaries.py"):
            continue

        base = os.path.basename(path)
        if base.lower() in FORBIDDEN_FILENAMES:
            violations.append((rel, f"forbidden filename: {base}"))

        if any(p.endswith("-preview") or p == "arcane-rift" for p in parts[:-1]):
            _, ext = os.path.splitext(base.lower())
            if ext in PREVIEW_FORBIDDEN_EXTS:
                violations.append((rel, f"paid master/archive extension forbidden in public preview folder: {ext}"))

        if base == "sample-manifests.js":
            continue

        if path.endswith((".html", ".js", ".css", ".md", ".txt", ".json", ".xml")):
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
            for pat, reason in FORBIDDEN_PATTERNS:
                if re.search(pat, text, re.I):
                    violations.append((rel, f"{reason} (matched /{pat}/)"))

    if violations:
        print(f"DEMO BOUNDARY CHECK FAILED ({len(violations)} violation(s)):")
        for rel, msg in violations:
            print(f"  - {rel}: {msg}")
        return 1

    print("DEMO BOUNDARY CHECK PASSED (0 violations).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
