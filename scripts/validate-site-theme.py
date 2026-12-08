#!/usr/bin/env python3
"""Verify that every publishable HTML page loads the shared PlanetBintang theme."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path.cwd()
THEME_NAME = "site-retro-blue-theme.css"
THEME_VERSION = "20261208-retro-white-blue-v1"
SKIP_DIRS = {".git", "node_modules", "vendor", "dist", "build", ".next"}
SKIP_FILES = {"404.html"}


class StylesheetParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.theme_hrefs: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() != "link":
            return
        values = {key.lower(): value or "" for key, value in attrs}
        rel = {part.lower() for part in values.get("rel", "").split()}
        href = values.get("href", "")
        if "stylesheet" in rel and THEME_NAME in urlsplit(href).path:
            self.theme_hrefs.append(href)


def html_files() -> list[Path]:
    found: list[Path] = []
    for directory in ROOT.rglob("*"):
        if not directory.is_dir():
            continue
        if any(part in SKIP_DIRS for part in directory.relative_to(ROOT).parts):
            continue
    for path in ROOT.rglob("*.html"):
        relative = path.relative_to(ROOT)
        if any(part in SKIP_DIRS for part in relative.parts[:-1]):
            continue
        if path.name.lower() in SKIP_FILES:
            continue
        found.append(path)
    return sorted(found)


pages = html_files()
if not pages:
    raise SystemExit("ERROR: no publishable HTML pages found")

errors: list[str] = []
for page in pages:
    parser = StylesheetParser()
    parser.feed(page.read_text(encoding="utf-8"))
    if len(parser.theme_hrefs) != 1:
        errors.append(f"{page}: expected exactly one shared theme link, found {len(parser.theme_hrefs)}")
        continue

    href = parser.theme_hrefs[0]
    parsed = urlsplit(href)
    if parsed.query != f"v={THEME_VERSION}":
        errors.append(f"{page}: unexpected theme version in {href}")
        continue

    target = (page.parent / parsed.path).resolve()
    if not target.is_file():
        errors.append(f"{page}: theme asset does not resolve: {href}")

css_path = ROOT / THEME_NAME
if not css_path.is_file():
    errors.append(f"missing root theme asset: {THEME_NAME}")
else:
    css = css_path.read_text(encoding="utf-8")
    for marker in ("--pb-blue:#0981D1", "repeating-linear-gradient", "prefers-reduced-motion"):
        if marker not in css:
            errors.append(f"{THEME_NAME}: required design/accessibility marker missing: {marker}")

if errors:
    print("\n".join(f"ERROR: {item}" for item in errors))
    raise SystemExit(f"Theme integrity failed: {len(errors)} issue(s) across {len(pages)} HTML page(s).")

print(f"Theme integrity passed: {len(pages)} HTML page(s), one valid shared theme link each.")
