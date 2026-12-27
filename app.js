// ARCANA: drawing, revealing and optional history. No dependencies, no tracking, no backend.
(function () {
  'use strict';

  const DECK = window.ARCANA_DECK;
  const SUITS = window.ARCANA_SUITS;
  const $ = id => document.getElementById(id);
  const ritual = document.querySelector('.ritual');
  const stage = $('stage'), deckButton = $('deck'), canvas = $('table');
  const cardButtons = [...document.querySelectorAll('.card')];
  const articles = [...document.querySelectorAll('#meanings article')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  let table = null;        // the WebGL table, when it is available
  let reading = null;      // { date, style, cards: [{ id, upright }] }
  let turned = [false, false, false];
  let art = [];            // loaded illustrations for the current reading
  let busy = false;
  let saved = false;

  const setState = state => { ritual.dataset.state = state; };
  const say = text => { $('status').textContent = text; };
  const hint = text => { $('hint').classList.toggle('is-off', !text); if (text) $('hint').textContent = text; };
  const animated = () => table && table.ok && !calm.matches;

  /* Chance */

  // An unbiased integer from 0 to max - 1. Values that would favour low numbers are thrown away.
  function randomInt(max) {
    const limit = Math.floor(2 ** 32 / max) * max;
    const buffer = new Uint32Array(1);
    do crypto.getRandomValues(buffer); while (buffer[0] >= limit);
    return buffer[0] % max;
  }

  function drawThree() {
    const pool = DECK.map(card => card.id);
    const cards = [];
    for (let i = 0; i < 3; i++) {
      const j = i + randomInt(pool.length - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
      cards.push({ id: pool[i], upright: randomInt(2) === 1 });
    }
    return { date: new Date().toISOString(), style: 'rws', cards };
  }

  /* Cards */

  const cardOf = pick => DECK[pick.id - 1];
  const wayOf = pick => pick.upright ? 'Upright' : 'Reversed';
  const meaningOf = pick => pick.upright ? cardOf(pick).upright : cardOf(pick).reversed;
  const slugOf = card => card.name.toLowerCase().replaceAll(' ', '-');
  const imageOf = card => `cards/${slugOf(card)}.webp`;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  async function loadImage(src) {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  }

  function layCards() {
    reading.cards.forEach((pick, i) => {
      const button = cardButtons[i], turn = make('span', 'turn');
      const back = make('img', 'face back');
      back.src = 'cards/back.webp'; back.alt = ''; back.draggable = false;
      const front = art[i] || make('span', 'missing', cardOf(pick).name);
      front.classList.add('face', 'front');
      front.classList.toggle('is-reversed', !pick.upright);
      front.alt = ''; front.draggable = false;
      turn.append(back, front);
      button.replaceChildren(turn);
      button.className = 'card';
      button.disabled = false;
      // Nothing here names the card until it is turned.
      button.setAttribute('aria-label', `Card ${i + 1} of 3, face down. Turn it over.`);
    });
  }

  function clearReading() {
    articles.forEach(article => article.replaceChildren());
    $('reading').replaceChildren();
    $('reading-empty').hidden = false;
    $('copy').hidden = true;
  }

  async function shuffleAndDraw() {
    if (busy) return;
    busy = true;
    const fromKeyboard = document.activeElement === deckButton || document.activeElement === $('again');
    const previous = reading, wasTurned = turned;
    hint('');
    say('Shuffling the deck.');
    clearReading();
    if (location.hash) keepInAddress('');
    cardButtons.forEach(button => { button.disabled = true; });

    reading = drawThree();
    turned = [false, false, false];
    saved = false;
    const loading = Promise.allSettled(reading.cards.map(pick => loadImage(imageOf(cardOf(pick)))));

    try {
      if (animated()) {
        measure();
        if (previous) {
          const faceUp = previous.cards.map((pick, i) => wasTurned[i] ? (pick.upright ? 1 : 2) : 0);
          const gathering = table.gather(faceUp);
          table.draw();
          setState('busy');
          await gathering;
        } else setState('busy');
        await table.shuffle();
      } else {
        setState('busy');
        await wait(calm.matches ? 150 : 600);
      }
      // A slow connection should not hold the deal for long. A missing picture falls back to its name.
      const results = await Promise.race([loading, wait(6000).then(() => [])]);
      art = [0, 1, 2].map(i => results[i]?.status === 'fulfilled' ? results[i].value : null);
      layCards();
      if (animated()) {
        await table.deal();
        setState('spread');
        [0, 1, 2].forEach(i => table.clear(i));
        art.forEach((image, i) => table.setFront(i, image));
        table.draw();
      } else {
        if (table) { table.deck.visible = false; table.draw(); }
        setState('spread');
      }
      dealtAt = lastPointer;
      hint('Turn each card');
      say('Three cards are face down. Choose one to turn it over.');
      if (fromKeyboard) cardButtons[0].focus({ preventScroll: true });
    } finally {
      busy = false;
    }
  }

  async function reveal(i) {
    if (busy || !reading || turned[i] || ritual.dataset.state !== 'spread') return;
    turned[i] = true;
    hint('');
    const pick = reading.cards[i], button = cardButtons[i], mine = reading;
    nameCard(i);

    if (animated() && table.fronts[i]) {
      const flipping = table.flip(i, !pick.upright);
      table.draw();
      button.classList.add('is-lent', 'is-up');
      setTimeout(() => { if (reading === mine) showMeaning(i); }, 520);
      await flipping;
      if (reading !== mine) return;      // the deck was gathered mid-turn
      button.classList.remove('is-lent');
      table.clear(i);
      table.draw();
    } else {
      button.classList.add('is-up');
      showMeaning(i);
    }
  }

  // The spread as text, such as reading-12u-44R-3u. Capital letters are cards still face down.
  // It goes in the page address when a visitor leaves to explore a card, so that Back returns to the
  // same three cards without anything being stored.
  const spreadCode = () => 'reading-' + reading.cards.map((p, i) => p.id + (p.upright ? 'u' : 'r')[turned[i] ? 'toLowerCase' : 'toUpperCase']()).join('-');
  function keepInAddress(code) { try { window.history.replaceState(null, '', code ? `#${code}` : location.pathname + location.search); } catch { /* sandboxed page */ } }

  function exploreLink(card) {
    const link = make('a', 'explore', 'Explore this card');
    link.setAttribute('aria-label', `Explore this card: ${card.name}`);
    link.href = `card.html#${slugOf(card)}`;
    link.addEventListener('click', () => {
      const code = spreadCode();
      keepInAddress(code);
      link.href = `card.html?from=${code}#${slugOf(card)}`;
    });
    return link;
  }

  async function restoreFromAddress() {
    const parts = location.hash.match(/^#reading-(\d+)([ur])-(\d+)([ur])-(\d+)([ur])$/i);
    if (!parts) return;
    const cards = [1, 3, 5].map(n => ({ id: Number(parts[n]), upright: parts[n + 1].toLowerCase() === 'u' }));
    if (new Set(cards.map(c => c.id)).size < 3 || cards.some(c => !DECK[c.id - 1])) return;
    busy = true;
    reading = { date: new Date().toISOString(), style: 'rws', cards };
    turned = [2, 4, 6].map(n => parts[n] === parts[n].toLowerCase());
    saved = turned.every(Boolean);           // a finished reading was already saved, if saving was on
    const loaded = await Promise.allSettled(cards.map(pick => loadImage(imageOf(cardOf(pick)))));
    art = loaded.map(r => r.status === 'fulfilled' ? r.value : null);
    layCards();
    if (table) { art.forEach((image, i) => table.setFront(i, image)); table.deck.visible = false; table.draw(); }
    setState('spread');
    dealtAt = lastPointer;
    busy = false;
    turned.forEach((up, i) => { if (up) { cardButtons[i].classList.add('is-up'); nameCard(i); showMeaning(i); } });
    hint(turned.some(Boolean) ? '' : 'Turn each card');
  }

  function nameCard(i) {
    const pick = reading.cards[i];
    cardButtons[i].setAttribute('aria-label', `Card ${i + 1} of 3: ${cardOf(pick).name}, ${wayOf(pick).toLowerCase()}`);
  }

  function showMeaning(i) {
    const pick = reading.cards[i], card = cardOf(pick);
    articles[i].replaceChildren(make('h2', '', card.name), make('p', 'way', wayOf(pick)), make('p', '', meaningOf(pick)), exploreLink(card));
    say(`${card.name}, ${wayOf(pick).toLowerCase()}. ${meaningOf(pick)}`);
    renderReading();
    if (turned.every(Boolean)) keepReading();
  }

  function renderReading() {
    const holder = $('reading');
    holder.replaceChildren();
    reading.cards.forEach((pick, i) => {
      if (!turned[i]) return;
      const card = cardOf(pick);
      holder.append(
        make('h3', '', `${card.name}, ${wayOf(pick).toLowerCase()}`),
        make('p', '', `${card.keywords[0] + card.keywords.slice(1).toLowerCase()}. ${SUITS[card.suit]}`),
        make('p', '', `If it had landed ${pick.upright ? 'reversed' : 'upright'}: ${pick.upright ? card.reversed : card.upright}`)
      );
    });
    $('reading-empty').hidden = turned.some(Boolean);
    $('copy').hidden = !turned.every(Boolean);
  }

  $('copy').addEventListener('click', async () => {
    const text = reading.cards.map(pick => `${cardOf(pick).name}, ${wayOf(pick).toLowerCase()}\n${meaningOf(pick)}`).join('\n\n');
    try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copied'; }
    catch { $('copy').textContent = 'Copying is blocked in this browser'; }
    setTimeout(() => { $('copy').textContent = 'Copy this reading'; }, 1800);
  });

  /* Pointer, touch and keyboard */

  let lastPointer = '', dealtAt = '';
  addEventListener('pointermove', event => { lastPointer = `${event.clientX},${event.clientY}`; }, { capture: true, passive: true });

  deckButton.addEventListener('click', shuffleAndDraw);
  $('again').addEventListener('click', shuffleAndDraw);
  deckButton.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' && !busy && animated()) table.hover(true); });
  deckButton.addEventListener('pointerleave', () => { if (!busy && animated() && ritual.dataset.state === 'deck') table.hover(false); });

  cardButtons.forEach((button, i) => {
    // Hover turns a card, but only once the mouse really moves: the middle card
    // is dealt right under the pointer and should wait to be chosen.
    button.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse' && lastPointer !== dealtAt) reveal(i);
    });
    button.addEventListener('click', () => reveal(i));   // tap, click, Enter and Space
  });

  /* Optional history, stored only when asked. Uses the keys and format of earlier versions. */

  const HISTORY = 'arcana-history-v1', SETTINGS = 'arcana-settings-v1';
  const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const validPick = pick => pick && Number.isInteger(pick.id) && pick.id >= 1 && pick.id <= DECK.length;
  const savedReadings = () => {
    const entries = load(HISTORY, []);
    return Array.isArray(entries) ? entries.filter(e => e && Array.isArray(e.cards) && e.cards.length === 3 && e.cards.every(validPick)) : [];
  };

  function keepReading() {
    if (saved || !$('remember').checked || !reading || !turned.every(Boolean)) return;
    try {
      localStorage.setItem(HISTORY, JSON.stringify([...savedReadings(), reading]));
      saved = true;
      $('journal-note').textContent = '';
    } catch {
      $('journal-note').textContent = 'This reading could not be saved. Browser storage is full or turned off.';
    }
    renderJournal();
  }

  $('remember').checked = load(SETTINGS, {})?.remember === true;
  $('remember').addEventListener('change', () => {
    try {
      localStorage.setItem(SETTINGS, JSON.stringify({ remember: $('remember').checked, art: 'rws' }));
      $('journal-note').textContent = '';
    } catch {
      $('remember').checked = false;
      $('journal-note').textContent = 'Browser storage is turned off, so readings cannot be kept.';
    }
    keepReading();
    renderJournal();
  });

  function renderJournal() {
    const entries = savedReadings(), picks = entries.flatMap(e => e.cards);
    $('journal').hidden = !entries.length;
    if (!entries.length) {
      if ($('remember').checked && !$('journal-note').textContent) $('journal-note').textContent = 'Nothing saved yet. Your next completed reading will appear here.';
      return;
    }
    const percent = test => `${Math.round(picks.filter(test).length / picks.length * 100)}%`;
    $('stat-readings').textContent = entries.length;
    $('stat-upright').textContent = percent(p => p.upright);
    $('stat-major').textContent = percent(p => cardOf(p).suit === 'Major Arcana');

    const tally = new Map();
    picks.forEach(p => tally.set(p.id, (tally.get(p.id) || 0) + 1));
    const top = [...tally].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $('stat-top').replaceChildren(...top.map(([id, n]) => make('li', '', `${DECK[id - 1].name}, ${n === 2 ? 'twice' : `${n} times`}`)));
    $('stat-none').hidden = top.length > 0;

    $('suits').replaceChildren(...Object.keys(SUITS).map(suit => {
      const n = picks.filter(p => cardOf(p).suit === suit).length, row = make('div', 'suit'), bar = make('i');
      bar.style.setProperty('--share', `${n / picks.length * 100}%`);
      row.append(make('span', '', suit), bar, make('b', '', n));
      return row;
    }));

    $('recent').replaceChildren(...entries.slice(-5).reverse().map(entry => {
      const li = make('li'), time = make('time', '', new Date(entry.date).toLocaleDateString(undefined, { dateStyle: 'long' }));
      li.append(time, entry.cards.map(p => cardOf(p).name + (p.upright ? '' : ' reversed')).join(', '));
      return li;
    }));
  }

  function download(name, content, type) {
    const link = make('a'), url = URL.createObjectURL(new Blob([content], { type }));
    link.href = url; link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('export-json').addEventListener('click', () => download('arcana-readings.json', JSON.stringify(savedReadings(), null, 2), 'application/json'));
  $('export-csv').addEventListener('click', () => {
    const rows = [['date', 'card_number', 'card_name', 'suit', 'orientation']];
    for (const e of savedReadings()) for (const p of e.cards) rows.push([e.date, p.id, cardOf(p).name, cardOf(p).suit, wayOf(p).toLowerCase()]);
    download('arcana-readings.csv', rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\r\n'), 'text/csv');
  });
  $('erase').addEventListener('click', () => {
    if (!confirm('Delete every saved reading from this browser? This cannot be undone.')) return;
    try { localStorage.removeItem(HISTORY); } catch { /* nothing stored */ }
    renderJournal();
  });

  /* Start */

  // The canvas draws cards exactly over the page elements, so it copies their measurements.
  function measure() {
    if (!table) return;
    const area = canvas.getBoundingClientRect(), deck = deckButton.getBoundingClientRect();
    const cx = deck.left + deck.width / 2 - area.left, unit = deck.width;
    const boxes = cardButtons.map(button => button.getBoundingClientRect());
    table.layout({
      cx, cy: deck.top + deck.height / 2 - area.top, w: area.width, h: area.height, unit,
      slots: boxes.map(b => (b.left + b.width / 2 - area.left - cx) / unit),
      slotScale: boxes[0].width / unit
    });
  }

  function useSimple() { ritual.classList.remove('has-table'); ritual.classList.add('no-table'); }

  async function start() {
    setState('deck');
    renderJournal();
    try {
      const back = await loadImage('cards/back.webp');
      table = busy ? null : window.ArcanaTable.create(canvas, back);
    } catch (error) { console.warn(error); }
    if (!table) { useSimple(); return restoreFromAddress(); }
    table.onlost = () => { table = null; useSimple(); cardButtons.forEach(b => b.classList.remove('is-lent')); };
    measure();
    table.rest();
    ritual.classList.add('has-table');
    new ResizeObserver(measure).observe(stage);
    addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    await restoreFromAddress();
  }
  start();
})();
