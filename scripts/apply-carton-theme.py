#!/usr/bin/env python3
"""Inject the shared PlanetBintang CARTON stylesheet into every published HTML page."""
from pathlib import Path
import re

ROOT = Path(".")
HREF = "/.L/planetbintang-carton-global.css?v=20261120-carton-global-v1"
TAG = f'<link rel="stylesheet" href="{HREF}" data-pb-carton-global="true">'

updated = 0
skipped = 0
for path in ROOT.rglob("*.html"):
    if any(part in {".git", "node_modules"} for part in path.parts):
        continue
    try:
        source = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        skipped += 1
        continue
    if "data-pb-carton-global" in source:
        continue
    match = re.search(r"</head\\s*>", source, flags=re.IGNORECASE)
    if not match:
        skipped += 1
        continue
    source = source[:match.start()] + "  " + TAG + "\\n" + source[match.start():]
    path.write_text(source, encoding="utf-8")
    updated += 1

print(f"PlanetBintang CARTON: injected into {updated} HTML pages; skipped {skipped}.")
