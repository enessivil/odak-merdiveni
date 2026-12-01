"""Automated Security, CSP, DOM-XSS, Zero-CDN, and PWA Integrity Gate.

Executed in CI on every push and pull request. Exits with non-zero code on any violation.
"""

from __future__ import annotations

import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "frontend"
INDEX_HTML = (FRONTEND / "index.html").read_text(encoding="utf-8")
NGINX_CONF = (FRONTEND / "nginx.conf").read_text(encoding="utf-8")
SW_JS = (FRONTEND / "public" / "sw.js").read_text(encoding="utf-8")


def fail(msg: str) -> None:
    print(f"[SECURITY GATE FAILED] {msg}", file=sys.stderr)
    sys.exit(1)


# 1. Strict Content-Security-Policy meta tag in index.html & Nginx
if "Content-Security-Policy" not in INDEX_HTML:
    fail("Missing Content-Security-Policy meta tag in frontend/index.html")
for directive in ("script-src 'self'", "font-src 'self'", "object-src 'none'"):
    if directive not in INDEX_HTML:
        fail(f"Missing CSP directive `{directive}` in frontend/index.html")
    if directive not in NGINX_CONF:
        fail(f"Missing CSP directive `{directive}` in frontend/nginx.conf")

# 2. Zero inline event handlers or style attributes in index.html
if re.search(r"\son[a-z]+\s*=", INDEX_HTML, flags=re.IGNORECASE):
    fail("Forbidden inline event handler (on*=) in frontend/index.html")
if re.search(r"\sstyle\s*=", INDEX_HTML, flags=re.IGNORECASE):
    fail("Forbidden inline style attribute in frontend/index.html")

# 3. Zero external CDN dependencies (Google Fonts, unpkg, jsdelivr, cdnjs)
FORBIDDEN_CDNS = ("fonts.googleapis.com", "fonts.gstatic.com", "unpkg.com", "jsdelivr.net", "cdnjs.cloudflare.com")
for cdn in FORBIDDEN_CDNS:
    if cdn in INDEX_HTML:
        fail(f"External CDN leak detected in index.html: {cdn}")

# 4. Zero DOM-XSS / dynamic code execution sinks across all frontend TypeScript & SW
FORBIDDEN_SINKS = (
    "eval(",
    "new Function",
    "dangerouslySetInnerHTML",
    ".innerHTML",
    ".outerHTML",
    "document.write(",
)
ts_files = list((FRONTEND / "src").rglob("*.ts")) + list((FRONTEND / "src").rglob("*.tsx"))
for path in [*ts_files, FRONTEND / "public" / "sw.js"]:
    content = path.read_text(encoding="utf-8")
    for sink in FORBIDDEN_SINKS:
        if sink in content:
            fail(f"Forbidden XSS/code-exec sink `{sink}` in {path.relative_to(ROOT)}")

# 5. Valid PWA manifest & required PNG/SVG icons + .nojekyll + social preview assets
manifest = json.loads((FRONTEND / "public" / "manifest.webmanifest").read_text(encoding="utf-8"))
if not manifest.get("name") or len(manifest.get("icons", [])) < 3:
    fail("Invalid manifest.webmanifest (missing name or PNG icon set)")

REQUIRED_ASSETS = [
    FRONTEND / "public" / ".nojekyll",
    FRONTEND / "public" / "favicon.svg",
    FRONTEND / "public" / "og-card.png",
    FRONTEND / "public" / "icons" / "icon-192.png",
    FRONTEND / "public" / "icons" / "icon-512.png",
    FRONTEND / "public" / "icons" / "icon-maskable-512.png",
    FRONTEND / "public" / "icons" / "apple-touch-icon.png",
    ROOT / "assets" / "banner.png",
    ROOT / "assets" / "01-amoled-home.png",
    ROOT / "assets" / "02-paper-home.png",
    ROOT / "assets" / "03-kundekari-breathing.png",
    ROOT / "assets" / "04-gaze-focus.png",
]
for asset in REQUIRED_ASSETS:
    if not asset.is_file() and asset.name != ".nojekyll":
        fail(f"Missing required asset: {asset.relative_to(ROOT)}")
    if asset.name == ".nojekyll" and not asset.exists():
        fail("Missing frontend/public/.nojekyll")

print(f"[SECURITY GATE PASSED] Verified CSP, zero external CDNs, {len(ts_files)} TS/TSX files XSS-clean, and all PWA/showcase assets intact.")
