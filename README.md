# fotoree.com

The landing page for [fotoree](https://fotoree.com): one static page with a Loops waitlist. Plain
HTML, CSS and a little JavaScript; no build step and no dependencies.

| File | What it is |
|---|---|
| `index.html` | The page |
| `styles.css` | All styles. Colours and the type scale are variables at the top |
| `main.js` | The hero animation and the waitlist forms |
| `img/` | Photos (WebP, metadata stripped) and `og.jpg` for link previews |
| `fonts/` | Schibsted Grotesk and Spline Sans Mono (SIL Open Font License), served from this site so visitors aren't sent to Google Fonts |
| `vercel.json` | Caching and security headers |
| `robots.txt`, `sitemap.xml` | Let search engines and AI crawlers in, and list the page |
| `llms.txt` | A plain-text summary of fotoree for AI assistants. Keep it in step with the page |

## Search and AI answers

The page carries structured data (JSON-LD in `<head>`) describing fotoree, plus an FAQ
whose questions and answers are repeated in that JSON-LD. When you change an FAQ answer or
a fact on the page, change it in the JSON-LD and `llms.txt` too, and update `<lastmod>` in
`sitemap.xml`. At launch, add the GitHub repo and npm packages to the JSON-LD (`sameAs`
on the organization, `codeRepository` on the app) and to `llms.txt`.

## Run it locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Connect the waitlist (Loops)

1. In Loops: **Forms**, create a form, and copy its form ID from the form endpoint
   (`https://app.loops.so/api/newsletter-form/<form ID>`).
2. In `index.html`, set both `data-loops-form-id` attributes to that ID (currently set).
3. Optional: in Loops, turn on double opt-in, and add a contact property `source` if you
   want to see which sign-ups came from this page (the form sends `source=fotoree.com`).

Until the ID is set, the form says the waitlist isn't connected yet instead of failing silently.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project**, import the repo. Framework preset: **Other**. No build
   command, output directory `.` (the repo root).
3. **Settings → Domains**: add `fotoree.com` and `www.fotoree.com`, then add the DNS records
   Vercel shows at your domain registrar.

Every push to `main` deploys; every pull request gets a preview link.

## Photos

Picked from Erika's darktable exports (`~/Pictures/RAW/darktable_exported`) and re-saved as
WebP with all metadata removed (no EXIF, no GPS). The hero uses the 640px copies of eight
photos, in file-name order to match the terminal output; IMG_1560_01 is the large photo in
"What your clients see". `og.jpg` (from IMG_1288) is the link-preview image.

To swap a photo, export it at 640px (and 1280px for the large one) as
`photo-<number>-640.webp`, then update the matching `<li class="frame">`, its terminal
line in `index.html`, and, for a landscape photo, its crop in `styles.css`.

No photo shows people.
