#!/usr/bin/env python3
"""Check that every page keeps the site's security rules.

Run from the site folder before pushing:

    python3 tools/check-security.py

It checks each .html page for:
  1. the Content-Security-Policy line (only this site's own files may load,
     no inline scripts or styles, and Trusted Types on),
  2. no inline <script> code, <style> blocks, style="..." or onclick="..."
     attributes (the policy would block them anyway),
  3. no scripts, styles, fonts or pictures loaded from other sites,
  4. the referrer line.
Exit code 1 if anything fails.
"""
import re, sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
NEED = ["default-src 'none'", "script-src 'self'", "style-src 'self'", "object-src 'none'",
        "base-uri 'none'", "form-action 'none'", "require-trusted-types-for 'script'"]


def check(path):
    html = path.read_text(encoding="utf-8")
    bad = []
    csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)"', html)
    if not csp:
        bad.append("no Content-Security-Policy line")
    else:
        for rule in NEED:
            if rule not in csp.group(1):
                bad.append("policy is missing: " + rule)
        if "unsafe" in csp.group(1):
            bad.append("policy allows something unsafe")
    if not re.search(r'<meta name="referrer" content="(strict-origin|no-referrer|same-origin)"', html):
        bad.append("no strict referrer line")
    if re.search(r"<script(?![^>]*\bsrc=)(?![^>]*type=\"application/ld\+json\")[^>]*>", html, re.I):
        bad.append("inline <script> code")
    if re.search(r"<style", html, re.I):
        bad.append("<style> block")
    if re.search(r"\sstyle\s*=", html, re.I):
        bad.append('style="..." attribute')
    if re.search(r"\son[a-z]+\s*=", html, re.I):
        bad.append('event attribute such as onclick="..."')
    for m in re.finditer(r'<(script|link|img|source|iframe)\b[^>]*\b(src|href)="(https?:)?//', html, re.I):
        tag = m.group(0)
        if m.group(1).lower() == "link" and re.search(r'rel="(canonical|me)"', tag):
            continue
        bad.append("loads from another site: " + tag[:80])
    return bad


failed = False
for page in sorted(SITE.rglob("*.html")):
    if any(part.startswith(".") for part in page.relative_to(SITE).parts):
        continue
    problems = check(page)
    name = page.relative_to(SITE)
    if problems:
        failed = True
        for p in problems:
            print("FAIL", name, "-", p)
    else:
        print("ok  ", name)
sys.exit(1 if failed else 0)
