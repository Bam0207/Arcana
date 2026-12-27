# ARCANA

A black and gold tarot site. Shuffle a full 78-card deck, draw three cards, turn them over, and explore the history of each one. Plain HTML, CSS and JavaScript, with no framework, build step, login or backend.

## Preview

From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, but browsers block the 3D shuffle on `file://` pages, so you will see a simple fade instead.

## Publish

GitHub Pages serves the site as it is: **Settings > Pages > Deploy from a branch**, branch `main`, folder `/ (root)`. The address is https://bam0207.github.io/Arcana/.

When you change a `.css` or `.js` file, raise the number after `?v=` everywhere it appears in the `.html` files and `card.js`, so visitors get the new file and not a saved copy.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The table: shuffle, draw and read |
| `card.html`, `card.js` | A page for each card, such as `card.html#the-hermit`, and the list of all 78 |
| `history.html` | The history of tarot |
| `styles.css` | Design for every page |
| `app.js` | Drawing cards, turning them, optional history |
| `deck.js` | The 78 cards and their meanings |
| `card-info.js` | History, symbols and quotations for the card pages |
| `ambient.js` | Sparkles and the cut-out figures in the margins |
| `table.js` | The shuffle, deal and flip animation (WebGL 2) |
| `cards/` | 78 illustrations, small versions, and the card back |
| `decks/` | The same cards in older decks |
| `cutouts/` | Figures cut from the 1909 cards |
| `fonts/` | Goudy Bookletter 1911 |
| `tools/card-back.py` | Generates `cards/back.svg` |

## How a draw works

Three different cards are taken from all 78 with a partial Fisher-Yates shuffle, using `crypto.getRandomValues` with rejection sampling so no card is favoured. Upright or reversed is a separate even choice for each card. The animation does not affect the result.

Cards turn on hover, tap, click, Enter or Space. With reduced motion switched on, or without WebGL 2, the site uses simple transitions.

## Exploring a card

The three cards of a reading are kept in the page address (such as `#reading-12u-44r-3u`) when a visitor opens a card page, so going back shows the same reading. Nothing is stored.

## Saved readings

Off by default. When switched on, completed readings are kept in `localStorage` under `arcana-history-v1`, the same key and format as earlier versions. Card numbers run from Magician 1 to World 21, then Fool 22, Wands 23 to 36, Cups 37 to 50, Swords 51 to 64, Pentacles 65 to 78. No tracking, and no requests to other sites.

## Credits

- **Illustrations:** Pamela Colman Smith, under the direction of A. E. Waite, first published by William Rider & Son in 1909. Public domain (PD-old-70) scans from [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(Geldard)), obtained through [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards) and resized. Copyright terms vary by country.
- **Older decks:** public domain scans from Wikimedia Commons, by way of the same project. Visconti-Sforza (Milan, about 1450), Sola Busca (about 1491), Jacques Viéville (Paris, about 1650), a Marseille-style pack by Lequart (Paris, about 1890), Oswald Wirth (Paris, 1889), Grand Etteilla (Paris, 1880s) and Grimaud's Tarot Nouveau (Paris, 1898). Some Renaissance cards include nudity.
- **Waite quotations:** *The Pictorial Key to the Tarot* (1910), public domain. Text from [ekelen/tarot-api](https://github.com/ekelen/tarot-api), with scanning errors corrected.
- **Golden Dawn signs and titles:** the traditional attributions of the Hermetic Order of the Golden Dawn.
- **History sources:** listed at the foot of `history.html`.
- **Typeface:** Goudy Bookletter 1911 by Barry Schwartz, [SIL Open Font License](fonts/OFL.txt).
- **Card back and code:** made for ARCANA, [MIT License](LICENSE).
