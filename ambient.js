// Twinkling gold behind the cards, and figures cut from the 1909 cards along the margins.
(function () {
  'use strict';

  /* Sparkles */
  const sky = document.querySelector('.sky');
  if (sky) {
    const count = innerWidth < 640 ? 84 : 170;
    const bell = () => (Math.random() + Math.random() + Math.random()) / 3;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('i');
      const large = i % 4 === 0, near = i % 3 !== 0;      // two thirds gather around the cards
      const size = large ? 11 + Math.random() * 16 : 3 + Math.random() * 4;
      spark.style.cssText = `left:${(near ? 8 + bell() * 84 : Math.random() * 100).toFixed(1)}%;top:${(near ? 8 + bell() * 66 : Math.random() * 92).toFixed(1)}%;`
        + `--size:${size.toFixed(1)}px;--glow:${(large ? .65 + Math.random() * .35 : .5 + Math.random() * .5).toFixed(2)};`
        + `animation-duration:${(2.6 + Math.random() * 5).toFixed(2)}s;animation-delay:${(-Math.random() * 8).toFixed(2)}s`;
      if (!large) spark.className = 'dot';
      sky.append(spark);
    }
  }

  /* Margins. Each figure leads to the card it was cut from. */
  const FIGURES = {
    moon: ['the-moon', 'The Moon', 1], cat: ['queen-of-wands', 'Queen of Wands', .62], star: ['the-star', 'The Star', 1],
    lion: ['two-of-cups', 'Two of Cups', 1.25], fish: ['page-of-cups', 'Page of Cups', .66], sphinx: ['the-chariot', 'The Chariot', .9],
    dove: ['ace-of-cups', 'Ace of Cups', .95], heart: ['three-of-swords', 'Three of Swords', .82], dog: ['the-fool', 'The Fool', 1],
    wheel: ['wheel-of-fortune', 'Wheel of Fortune', .95], lantern: ['the-hermit', 'The Hermit', .7], pentacle: ['ace-of-pentacles', 'Ace of Pentacles', 1], sun: ['the-sun', 'The Sun', .9]
  };
  const seen = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' })
    : { observe: node => node.classList.add('is-in') };

  function figure(name) {
    const [card, title] = FIGURES[name], link = document.createElement('a'), image = new Image();
    link.className = 'cutout'; link.href = `card.html#${card}`; link.title = title;
    link.tabIndex = -1; link.setAttribute('aria-hidden', 'true');     // decoration: the same pages are linked in the text
    image.src = `cutouts/${name}.webp`; image.alt = ''; image.draggable = false;
    link.append(image);
    return link;
  }

  // Narrow screens have no margins, so chosen figures sit between sections instead.
  document.querySelectorAll('[data-cutout]').forEach(spot => {
    spot.dataset.cutout.split(' ').forEach(name => { const f = figure(name); spot.append(f); seen.observe(f); });
  });

  const host = document.querySelector('[data-margins]');
  if (host) {
    const names = host.dataset.margins.split(' '), placed = [];
    const STEP = Number(host.dataset.step) || 270;
    const arrange = () => {
      const box = host.getBoundingClientRect(), room = box.left;      // free space beside the column
      const fits = room >= 130 ? Math.floor((host.offsetHeight - 60) / STEP) : 0;
      while (placed.length < fits) {
        const i = placed.length, link = figure(names[i % names.length]);
        link.classList.add('in-margin', i % 2 ? 'is-right' : 'is-left');
        link.style.setProperty('--tilt', `${[-7, 6, 4, -5, 8, -3][i % 6]}deg`);
        host.append(link); placed.push(link); seen.observe(link);
      }
      placed.forEach((link, i) => {
        const size = Math.min(room * .6, 168) * FIGURES[names[i % names.length]][2];
        link.hidden = i >= fits;
        link.style.width = `${size}px`;
        link.style.top = `${30 + i * STEP}px`;
        link.style[i % 2 ? 'right' : 'left'] = `${-(room + size) / 2 + (i % 3 - 1) * room * .08}px`;
      });
    };
    new ResizeObserver(arrange).observe(host);
    addEventListener('resize', arrange);
    arrange();
  }
})();
