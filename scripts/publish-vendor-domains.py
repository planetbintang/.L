#!/usr/bin/env python3
"""Publish every repository in the organization to its real vendor domain.

Vendor-domain model:
  * Code processing happens on the dedicated "io" branch of each repository.
  * GitHub Pages is configured (via the API) to serve from that "io" branch,
    making https://<owner>.github.io/<repo>/ a real, live vendor domain.

The script reads data/repository-scope.json and requires an admin-capable token
in PLANETBINTANG_READ_TOKEN / GH_TOKEN / GITHUB_TOKEN. For each repository it:
  1. Ensures an "io" branch exists (created from the default branch if missing).
  2. Enables/updates GitHub Pages to build from "io" (root path "/").
It never rewrites file contents; it only provisions branches and Pages sites so
all tens of thousands of files are served as vendor domains through GitHub.
"""
from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SCOPE_PATH = ROOT / "data" / "repository-scope.json"
API = "https://api.github.com"
TOKEN = os.environ.get("PLANETBINTANG_READ_TOKEN") or os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
PAGES_BRANCH = "io"


def api(method: str, path: str, body: dict | None = None):
    url = API + path
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "planetbintang-vendor-domain-publisher",
    }
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    if data is not None:
        headers["Content-Type"] = "application/json"
    for attempt in range(3):
        try:
            req = Request(url, data=data, headers=headers, method=method)
            with urlopen(req, timeout=30) as response:
                payload = response.read().decode("utf-8")
                return (json.loads(payload) if payload else {}), response.status
        except HTTPError as exc:
            if exc.code == 403 and exc.headers.get("X-RateLimit-Remaining") == "0" and attempt < 2:
                try:
                    wait = max(1, int(exc.headers.get("X-RateLimit-Reset", "0")) - int(time.time()))
                except ValueError:
                    wait = 3
                time.sleep(min(wait, 60))
                continue
            try:
                detail = json.loads(exc.read().decode("utf-8"))
            except Exception:
                detail = {}
            return detail, exc.code
        except Exception:
            if attempt < 2:
                time.sleep(1 + attempt)
                continue
            return {}, 0
    return {}, 0


def publish_repo(full_name: str) -> str:
    repo = quote(full_name, safe="/")
    meta, status = api("GET", f"/repos/{repo}")
    if status != 200:
        return f"{full_name}: SKIP (metadata status {status})"
    default_branch = meta.get("default_branch") or ""

    # 1. Ensure the io branch exists (processing/publish branch for vendor domains).
    _, branch_status = api("GET", f"/repos/{repo}/branches/{quote(PAGES_BRANCH, safe='')}")
    if branch_status != 200:
        if not default_branch:
            return f"{full_name}: SKIP (repo kosong, tidak ada branch sumber)"
        ref, ref_status = api("GET", f"/repos/{repo}/git/ref/heads/{quote(default_branch, safe='')}")
        sha = (ref or {}).get("object", {}).get("sha", "") if isinstance(ref, dict) else ""
        if not sha:
            return f"{full_name}: FAIL (tidak dapat membaca SHA branch '{default_branch}')"
        created, created_status = api("POST", f"/repos/{repo}/git/refs", {"ref": f"refs/heads/{PAGES_BRANCH}", "sha": sha})
        if created_status not in (201, 422):
            return f"{full_name}: FAIL (buat branch io status {created_status}: {(created or {}).get('message', '')})"
        note = f"io dibuat dari {default_branch}"
    else:
        note = "io sudah ada"

    # 2. Enable/update GitHub Pages to serve from the io branch (real vendor domain).
    pages, pages_status = api("GET", f"/repos/{repo}/pages")
    if pages_status == 404 or not isinstance(pages, dict) or not pages.get("url"):
        body = {"source": {"branch": PAGES_BRANCH, "path": "/"}}
        result, result_status = api("POST", f"/repos/{repo}/pages", body)
        if result_status in (201, 202):
            return f"{full_name}: OK ({note}; Pages diaktifkan dari branch io)"
        return f"{full_name}: PARTIAL ({note}; aktifkan Pages status {result_status}: {(result or {}).get('message', '')})"
    old_source = (pages.get("source") or {}) if isinstance(pages, dict) else {}
    if old_source.get("branch") != PAGES_BRANCH or old_source.get("path") not in ("/", ""):
        result, result_status = api("PUT", f"/repos/{repo}/pages", {"source": {"branch": PAGES_BRANCH, "path": "/"}})
        if result_status in (200, 201, 202):
            return f"{full_name}: OK ({note}; Pages dipindah ke branch io)"
        return f"{full_name}: PARTIAL ({note}; pindah Pages status {result_status}: {(result or {}).get('message', '')})"
    return f"{full_name}: OK ({note}; Pages sudah memakai branch io)"


def main() -> int:
    if not TOKEN:
        print("Set PLANETBINTANG_READ_TOKEN (atau GH_TOKEN/GITHUB_TOKEN) dengan akses admin repo untuk mempublikasikan vendor domain.", file=sys.stderr)
        return 2
    if not SCOPE_PATH.exists():
        print(f"Missing repository scope: {SCOPE_PATH}", file=sys.stderr)
        return 2
    scope = json.loads(SCOPE_PATH.read_text(encoding="utf-8"))
    ok = partial = failed = skipped = 0
    for full_name in scope:
        line = publish_repo(full_name)
        print(line)
        if ": OK" in line:
            ok += 1
        elif ": PARTIAL" in line:
            partial += 1
        elif ": FAIL" in line:
            failed += 1
        else:
            skipped += 1
    print(f"Selesai: {ok} OK, {partial} PARTIAL, {failed} FAIL, {skipped} SKIP dari {len(scope)} repositori.")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
