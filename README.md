# falakpatel.com

My portfolio site. No build step: GitHub Pages serves the HTML files as they are. The home page is `index.html`, and StrideMate has its own page at `stridemate/index.html` (falakpatel.com/stridemate).

The look: a quiet page with a serif (Libre Baskerville) for reading and a monospace (JetBrains Mono) for small labels. The logo is the Gujarati letter ફ (pha), my initial, turned on its side. It is used only as the browser tab icon, not on the page.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site: styles at the top, text in the middle, scripts at the bottom |
| `fonts/` | Libre Baskerville and JetBrains Mono, cut down to Latin letters (woff2), with their OFL licence files. No Google Fonts call |
| `projects/` | Project pictures (the three project cards use `padachar-home.jpg`, `anukalpa.jpg` and `device-class.jpg`) |
| `me.jpg` | Optional round profile photo (square, about 400 x 400). Until you add it, the initials FP show instead |
| `og.png` | The picture shown when the link is shared (1200 x 630) |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | The tab and home-screen icons (the logo) |
| `stridemate/index.html` | The StrideMate case study page. Its style block is a copy of the home page's, plus a few rules at the end for this page. Its top picture is the photo spot: swap in a photo of the device there |
| `404.html` | The page GitHub shows for a wrong address, in the same theme as the main page |
| `robots.txt`, `sitemap.xml` | Tell search engines which pages the site has (the home page and the StrideMate page) |
| `tools/update-csp.py` | Refreshes the security fingerprints after a script or style change (see Security below) |
| `CNAME` | Points the site at falakpatel.com. Don't change it |
| `.nojekyll` | Tells GitHub Pages to serve files as they are |

## Colour themes

Three themes: **night** (black with soft blue, like my apps), **paper** (warm off-white, like a printed report) and **clinic** (cool white with teal). The first visit follows the phone or computer (dark gives night, light gives paper). The switch in the top bar changes it, and the choice is remembered in the browser. The colours are the variables at the top of the `<style>` block, one group per theme.

## Inside `index.html`

1. **Styles** (`<style>` in the head): fonts, the three themes, then one block per part of the page.
2. **Text.** Plain HTML. Edit it like a document.
3. **Photo spot** (first script): shows `me.jpg`, or the initials if it is missing.
4. **Themes** (second script).
5. **Menu** (last script): opens the list of sections and projects on phones.

## Common changes

**Edit text.** Change it in `index.html`, then open the page in a browser to check.

**Add a project.** For a main project, copy one of the three `<article class="card">` blocks in the Projects section and put its picture in `projects/`. For anything smaller, add one line to the "More code" list.

**Changed a script or the style block?** Run `python3 tools/update-csp.py` in this folder, then preview. Without it, the changed part is blocked (see Security).

**Preview locally.** In this folder run `python3 -m http.server`, then open `http://localhost:8000`. (Opening the file directly may skip the fonts.)

## Security

- **Content-Security-Policy** (a meta line at the top of `index.html`, `404.html` and `stridemate/index.html`). The page may only run its own inline scripts and load images and fonts from this site. Each inline script and the style block is allowed by its sha256 fingerprint, so after editing one, run `python3 tools/update-csp.py`. If you forget, the browser console says which part was blocked. `python3 tools/update-csp.py --check` only checks.
- **Referrer policy:** other sites see only `falakpatel.com`, not the full address.
