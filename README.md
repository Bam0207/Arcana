# Arcana — simple tarot website

A small, responsive, dependency-free website for independently drawing three tarot cards, with shuffle/flip animations, a choice of two card appearances, interpretations, and **opt-in browser-local history/stats**.

## Preview locally

Open the folder in VS Code. Because the site uses a JavaScript module, use the **Live Server** VS Code extension (right-click `index.html` → **Open with Live Server**) or run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish to GitHub Pages

1. Clone your repository: `git clone https://github.com/Bam0207/tarot.git`
2. Copy `index.html`, `styles.css`, `app.js` and this `README.md` into the repository root.
3. Commit and push:
   ```bash
   git add .
   git commit -m "Add tarot reading site"
   git push
   ```
4. On GitHub, open **Settings → Pages → Build and deployment** and select **Deploy from a branch**, branch `main`, folder `/ (root)`.
5. Your site should appear at `https://bam0207.github.io/tarot/` once Pages finishes publishing.

No npm, framework, build process, API key, database, login, or backend required.

## Features

- Full 78-card tarot deck, using the same numbering convention as our earlier draws: **Magician = 1, Fool = 22, Ace of Wands = 23 … King of Pentacles = 78**.
- Three **distinct** cards per spread, independently and uniformly drawn using `crypto.getRandomValues` and rejection sampling. Orientation (upright/reversed) drawn independently for each card.
- Shuffle animation, sequential flip reveals, responsive design, and reduced-motion support.
- Rider–Waite–Smith art (online) or an **original Marseille-inspired decorative layout** (not historical Marseille reproductions).
- Short card-specific upright and reversed interpretations (the Minor Arcana texts are intentionally simple templates).
- Optional local history in `localStorage`. Off by default. Existing saved history remains when toggled off; use Delete saved history to remove it.
- Readings saved while history is on; counts, suit bars, most frequent cards, upright percentage, recent readings. Export JSON/CSV.

## Artwork and attribution

The **Rider–Waite–Smith** illustrations were drawn by **Pamela Colman Smith**, published 1909–1910. Images are loaded on demand from Wikimedia Commons using the consistent filenames in the [Rider–Waite–Smith (Geldard) 78-card set](https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(Geldard)). These images are identified there as public-domain reproductions. Check individual file rights and jurisdiction if you adapt the project commercially.

The second artwork setting is **not** a historical Tarot de Marseille scan. It uses original CSS artwork inspired by traditional woodblock/pip-style ornamentation, to provide a fast, offline visual alternative. The image and styling choices are for presentation only: they do not change which cards are drawn.

Images require an internet connection, and Commons may occasionally be slow or unavailable; text fallback remains visible. No image files are included in this repository.

## Privacy and limits

History is stored **only in the browser/device that made the pull**, not synced between devices. Browser storage can be erased, or unavailable in private browsing. Export JSON if you want a backup. Enabling history saves **future** draws (and you can explicitly save an already displayed one); turning history off does **not** delete prior saved data. There are no analytics or tracking requests; card images are fetched from Wikimedia Commons in RWS mode.

Tarot interpretations are reflective prompts, not factual predictions.

## Project files

- `index.html` — layout and controls
- `styles.css` — design and animations
- `app.js` — deck, draws, interpretations, history, statistics
- `README.md` — instructions

No dependencies. You can freely edit the site's original HTML/CSS/JS; original site source is available under the [MIT License](LICENSE).
