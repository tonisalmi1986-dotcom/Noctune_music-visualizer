#!/usr/bin/env python3
"""Validate local links and asset references in the static NOCTUNE site."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import sys

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("href", "src"):
            value = attrs.get(key)
            if value:
                self.items.append((tag, key, value))

errors = []
for html in SITE.rglob("*.html"):
    parser = Links()
    parser.feed(html.read_text(encoding="utf-8"))
    for tag, attr, raw in parser.items:
        value = raw.strip()
        if not value or value.startswith(("#", "http://", "https://", "mailto:", "tel:", "data:", "javascript:")):
            continue
        parts = urlsplit(value)
        path = unquote(parts.path)
        if not path:
            continue
        target = (html.parent / path).resolve()
        if not target.exists() and target.is_dir():
            target = target / "index.html"
        if not target.exists():
            errors.append(f"{html.relative_to(ROOT)}: {attr}={value!r} does not resolve")

if errors:
    print("NOCTUNE site validation failed:")
    print("\n".join(f" - {e}" for e in errors))
    sys.exit(1)
print(f"NOCTUNE site validation passed ({len(list(SITE.rglob('*.html')))} HTML files checked).")
