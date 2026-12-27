#!/usr/bin/env python3
"""Write llms-full.txt (the text of every page, for AI assistants) from the pages themselves.

Run from the site folder after changing a page:

    python3 tools/build-llms.py

llms.txt, the short summary, is written by hand.
"""
import re
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
HOME = "https://falakpatel.com"
PAGES = ["", "stridemate/", "projects/svaparnum/", "projects/padachar/", "projects/anukalpa/", "projects/device-class/"]
HEAD = """# Falak Patel: full site text

The text of every page on https://falakpatel.com, for AI assistants and search tools. A short summary with links is at https://falakpatel.com/llms.txt.
"""
MARK = {"h1": "## ", "h2": "### ", "h3": "#### ", "h4": "#### ", "li": "- "}
BLOCK = {"p", "div", "section", "article", "ul", "ol", "figure", "figcaption", "dl", "table", "tr", "pre"} | set(MARK)
SKIP = {"svg", "script", "style", "nav", "figure", "button"}


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lines, self.now, self.skip, self.link, self.on, self.no, self.skip_tag = [], "", 0, None, False, 0, ""

    def end_line(self):
        t = re.sub(r"\s+", " ", self.now).strip()
        if t and t != "-":
            self.lines.append(t)
        self.now = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "main":
            self.on = True
        if tag in SKIP or a.get("class") == "back":
            self.skip += 1
            self.skip_tag = tag if self.skip == 1 else self.skip_tag
            return
        if not self.on or self.skip:
            return
        if tag in BLOCK:
            self.end_line()
            self.now = MARK.get(tag, "")
        elif tag == "span" and a.get("class") == "no":
            self.no = 1
        elif tag in ("span", "dd", "br"):
            self.now += " "
        elif tag == "a":
            self.link = a.get("href", "")

    def handle_endtag(self, tag):
        if self.skip:
            if tag in SKIP or tag == self.skip_tag:
                self.skip -= 1
            return
        if tag == "main":
            self.end_line()
            self.on = False
        if not self.on:
            return
        if tag == "a" and self.link:
            url = HOME + self.link if self.link.startswith("/") else self.link
            self.now += f" ({url}) " if not url.startswith("#") else ""
            self.link = None
        elif tag == "span" and self.no:
            self.no = 0
        elif tag == "span":
            self.now += " "
        elif tag == "dt":
            self.now += ":"
        elif tag == "b":
            self.now += ":"
        elif tag in BLOCK:
            self.end_line()

    def handle_data(self, data):
        if self.on and not self.skip and not self.no:
            self.now += data


out = [HEAD]
for page in PAGES:
    src = (SITE / page / "index.html").read_text(encoding="utf-8")
    t = Text()
    t.feed(src)
    t.close()
    name = "Home" if not page else re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S).group(1)
    body = "\n".join(("\n" + x if x.startswith("#") else x) if x[0] in "#-" else "\n" + x for x in t.lines)
    body = re.sub(r"\) ([.,:;])", r")\1", body)
    body = re.sub(r"\n{3,}", "\n\n", body)
    out.append(f"---\n\n## {name} ({HOME}/{page})\n{body}\n")
(SITE / "llms-full.txt").write_text("\n".join(out), encoding="utf-8")
print("llms-full.txt written,", len(PAGES), "pages")
