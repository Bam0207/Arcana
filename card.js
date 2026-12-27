// The page for one card (card.html#the-hermit), or all 78 when no card is named.
(function () {
  'use strict';

  const DECK = window.ARCANA_DECK, INFO = window.ARCANA_INFO;
  const page = document.getElementById('page');
  const slugOf = card => card.name.toLowerCase().replaceAll(' ', '-');
  const bySlug = new Map(DECK.map(card => [slugOf(card), card]));
  // Reading order: the Fool first, then the Major Arcana, then the suits.
  const ORDER = [DECK[21], ...DECK.slice(0, 21), ...DECK.slice(22)];

  const OLDER = {
    visconti: ['Visconti-Sforza', 'Milan, about 1450. Painted by hand on gold for the ruling family.'],
    'sola-busca': ['Sola Busca', 'Northern Italy, about 1491. The oldest complete 78-card deck, and the first with a scene on every card.'],
    vieville: ['Jacques Viéville', 'Paris, about 1650. Printed from woodblocks for card players.'],
    marseille: ['Marseille style', 'Printed by Lequart, Paris, about 1890, from a much older pattern.'],
    wirth: ['Oswald Wirth', 'Paris, 1889. Drawn for occultists, with a Hebrew letter on each card.']
  };
  const ELEMENT = { Wands: 'Fire', Cups: 'Water', Swords: 'Air', Pentacles: 'Earth' };
  const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

  const el = (tag, props = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) key in node ? node[key] = value : node.setAttribute(key, value);
    node.append(...kids);
    return node;
  };
  const keepFigures = (...nodes) => {                       // cutouts live in the page too; leave them in place
    [...page.children].forEach(node => { if (!node.classList.contains('in-margin')) node.remove(); });
    page.prepend(...nodes);
  };

  function showAll() {
    document.title = 'All 78 cards | ARCANA';
    const groups = ['Major Arcana', 'Wands', 'Cups', 'Swords', 'Pentacles'].map(suit =>
      el('section', {}, el('h2', { textContent: suit }), el('div', { className: 'grid' }, ...ORDER.filter(card => card.suit === suit).map(card =>
        el('a', { href: `#${slugOf(card)}` },
          el('img', { src: `cards/small/${slugOf(card)}.webp`, alt: '', loading: 'lazy', width: 224, height: 384 }),
          el('span', { textContent: card.name }))))));
    keepFigures(el('h1', { textContent: 'All 78 cards' }), el('p', { className: 'intro', textContent: 'Choose a card to see its history, its symbols and how it looked in older decks.' }), ...groups);
  }

  function showCard(card) {
    const slug = slugOf(card), info = INFO[slug], major = card.suit === 'Major Arcana';
    document.title = `${card.name} | ARCANA`;

    const facts = [];
    const fact = (name, value) => facts.push(el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: value })));
    if (major) {
      fact('Number', ROMAN[card.id === 22 ? 0 : card.id]);
      fact('Older names', `${info.old[0]} in Italy, ${info.old[1]} in France`);
      fact('Golden Dawn sign', info.sky.replace(/^the /, 'The '));
    } else {
      fact('Suit', `${card.suit}, linked to ${ELEMENT[card.suit].toLowerCase()}`);
      fact('In French', info.old[1]);
      if (info.sky) fact('Golden Dawn sign', info.sky.replace(/^the /, 'The '));
      if (info.title) fact('Golden Dawn title', `Lord of ${info.title}`);
    }

    const picture = (src, alt, name, note) => el('figure', {},
      el('img', { src, alt, loading: 'lazy' }), el('figcaption', {}, el('strong', { textContent: name }), note));

    const i = ORDER.indexOf(card), before = ORDER[(i + 77) % 78], after = ORDER[(i + 1) % 78];
    keepFigures(
      el('article', { className: 'one' },
        el('img', { className: 'portrait', src: `cards/${slug}.webp`, alt: `${card.name}, drawn by Pamela Colman Smith`, width: 560, height: 960 }),
        el('div', {},
          el('h1', { textContent: card.name }),
          el('p', { className: 'intro', textContent: card.keywords[0] + card.keywords.slice(1).toLowerCase() }),
          el('h2', { textContent: 'Upright' }), el('p', { textContent: card.upright }),
          el('h2', { textContent: 'Reversed' }), el('p', { textContent: card.reversed }),
          el('dl', { className: 'facts' }, ...facts))),
      el('section', {}, el('h2', { textContent: 'Its history' }), el('p', { textContent: info.history })),
      el('section', {}, el('h2', { textContent: 'The card through time' }),
        el('div', { className: 'through-time' },
          ...info.decks.map(d => picture(`decks/${d}/${slug}.webp`, `${card.name} in the ${OLDER[d][0]} deck`, ...OLDER[d])),
          picture(`cards/${slug}.webp`, `${card.name} in the Rider–Waite–Smith deck`, 'Rider–Waite–Smith', 'London, 1909. Drawn by Pamela Colman Smith.'))),
      el('section', {}, el('h2', { textContent: 'What to look for' }),
        el('dl', { className: 'symbols' }, ...info.symbols.map(([name, text]) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: text[0].toUpperCase() + text.slice(1) }))))),
      el('section', {}, el('h2', { textContent: 'In Waite’s words' }),
        el('blockquote', {}, el('p', { textContent: info.waite }), el('footer', { textContent: 'A. E. Waite, The Pictorial Key to the Tarot, 1910' }))),
      el('nav', { className: 'turn-page', ariaLabel: 'Other cards' },
        el('a', { href: `#${slugOf(before)}` }, el('small', { textContent: 'Previous' }), before.name),
        el('a', { href: `#${slugOf(after)}` }, el('small', { textContent: 'Next' }), after.name)));
  }

  function route(first) {
    const card = bySlug.get(location.hash.slice(1));
    card ? showCard(card) : showAll();
    if (first !== true) { scrollTo(0, 0); page.focus({ preventScroll: true }); }
  }

  // Links in the grid and between cards only change the hash.
  document.getElementById('all').addEventListener('click', event => { event.preventDefault(); location.hash = 'all'; });
  // The reading a visitor came from is kept in that page's address, so going back restores it.
  const from = new URLSearchParams(location.search).get('from');
  if (/^reading(-\d+[urUR]){3}$/.test(from || '')) {
    const back = document.getElementById('back');
    back.href = `index.html#${from}`; back.textContent = 'Back to your reading';
  }
  addEventListener('hashchange', route);
  route(true);
  document.body.append(el('script', { src: 'ambient.js?v=2' }));
})();
