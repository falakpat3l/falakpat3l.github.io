# falakpatel.com

My portfolio site. No build step: GitHub Pages serves the files as they are. The home page is `index.html`, StrideMate has its own page at `stridemate/index.html` (falakpatel.com/stridemate), and each main project has one in `projects/`.

The look: chart paper. Cormorant Garamond, a sharp old-style serif, for reading and headings, IBM Plex Mono for small labels, hairline rules, and a faint grid behind the top of each page. On the home page a pulse line draws itself under my name: two heartbeats that turn into walking steps (medicine first, then the machine). The logo is the Gujarati letter ફ (pha), my initial, turned on its side. It is drawn from the Shrikhand typeface (OFL licence, in `fonts/OFL-Shrikhand.txt`), white on black. It is used only as the browser tab and home-screen icon, not on the page.

## Files

| File | What it is |
|---|---|
| `index.html` | The home page text. Plain HTML, edit it like a document |
| `stridemate/index.html` | The StrideMate case study page. Its top picture is the photo spot: swap in a photo of the device there |
| `404.html` | The page GitHub shows for a wrong address ("No signal at this address") |
| `assets/site.css` | All the styles for every page: fonts, the two themes, then one block per part of the page |
| `assets/theme.js` | Tiny script in the head: picks light or dark before the page draws, and hides the page if another site puts it in a frame |
| `assets/site.js` | The theme switch, the photo fallback and the phone menu |
| `assets/privacy.css` | The plain style for the app privacy pages |
| `privacy/` | Privacy policies for Pill and BP Log and dinacharya (not linked, hidden from search) |
| `fonts/` | Cormorant Garamond and IBM Plex Mono, cut down to Latin letters (woff2), with their OFL licence files. No Google Fonts call |
| `projects/` | One page per main project, and the pictures. The cards use `svaparnum.jpg`, `padachar-home.jpg`, `anukalpa.jpg` and `device-class.jpg`. The `share-` pictures (1200 x 630) show when a project page is shared |
| `me.jpg` | Profile photo (square). If it is missing, the initials FP show instead |
| `og.png` | The picture shown when the link is shared (1200 x 630) |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | The tab and home-screen icons (the logo) |
| `llms.txt`, `llms-full.txt` | Plain-text versions of the site for AI assistants and AI search (ChatGPT, Claude, Gemini, Perplexity). `llms.txt` is a short summary with links; `llms-full.txt` is the text of every page, written by `python3 tools/build-llms.py`. Update both when the site's facts change |
| `e46c5de5b1c474f21e72634b88a7b1c0.txt` | IndexNow key: lets the site tell Bing and other search engines about new or changed pages straight away. Keep it |
| `.well-known/security.txt` | Tells people how to report a security problem with the site |
| `robots.txt`, `sitemap.xml` | Tell search engines and AI crawlers they are welcome, and which pages the site has |
| `tools/check-security.py` | Checks every page keeps the security rules (see Security below) |
| `tools/build-llms.py` | Writes `llms-full.txt` from the pages |
| `CNAME` | Points the site at falakpatel.com. Don't change it |
| `.nojekyll` | Tells GitHub Pages to serve files as they are |

## Colour themes

Two themes: **light** (cool clinic white with teal) and **dark** (near-black with mint, like a monitor at night). The first visit follows the phone or computer. The switch in the top bar flips it, and the choice is remembered in the browser. The colours are the variables at the top of `assets/site.css`, one group per theme.

## Common changes

**Edit text.** Change it in `index.html`, then preview.

**Add a project.** For a main project, copy one of the `<article class="card">` blocks in the Projects section (the first one, `card wide`, takes the whole row) and put its picture in `projects/`. For anything smaller, add one line to the "Also built" list.

**Change the look.** Edit `assets/site.css`. Never put `<style>`, `style="..."`, `<script>` code or `onclick="..."` into a page: the security policy blocks them. Put styles in the CSS file and scripts in `assets/site.js`.

**Preview locally.** In this folder run `python3 -m http.server`, then open `http://localhost:8000`.

**Before pushing,** run `python3 tools/check-security.py`. Every page should say ok.

## Security

- **Content-Security-Policy** (a meta line at the top of every page). Pages may only load scripts, styles, fonts and pictures from this site. Inline scripts and styles are blocked, nothing can be sent anywhere (no forms, no connections), and nothing can be embedded.
- **Trusted Types.** The browser refuses any script that tries to write raw HTML into the page, which blocks the usual way injected code gets in.
- **No outside requests.** No Google Fonts, analytics, trackers or CDNs. Visiting the site tells no one else.
- **Framing blocked.** If another site loads a page inside a frame (a trick to make people click things), the page hides itself.
- **Referrer policy:** other sites see only `falakpatel.com`, not the full address.
- **security.txt** at `/.well-known/security.txt` says where to report a problem.
- **Checked by a script.** `tools/check-security.py` fails if a page loses any of the above.
