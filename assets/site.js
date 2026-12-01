/* Moonshot Sites: shared behaviour. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  if (still) document.documentElement.classList.add('still');

  /* menu */
  const tog = $('.nav__toggle'), links = $('.nav__links');
  if (tog) {
    const set = o => { links.classList.toggle('is-open', o); tog.setAttribute('aria-expanded', o); tog.textContent = o ? 'Close' : 'Menu'; };
    tog.addEventListener('click', () => set(tog.getAttribute('aria-expanded') !== 'true'));
    links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* the film: frames drawn to a canvas, scrubbed by the scroll */
  const film = $('#film');
  if (film && !still) {
    const cv = $('canvas', film), ctx = cv.getContext('2d');
    const N = +film.dataset.frames, nav = $('.nav'), meter = $('.film__track b'), beats = $$('.beat', film);
    const small = innerWidth < 760;
    const src = i => `assets/film/${small ? 'm' : 'd'}/f_${String(i + 1).padStart(3, '0')}.jpg`;
    const frames = new Array(N); let shown = -1, want = 0;
    function size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); shown = -1; draw(want);
    }
    function cover(im) {
      const cw = cv.width, ch = cv.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      const fx = cw < ch ? .7 : .5;                       /* on a tall screen keep the Earth in the crop */
      ctx.drawImage(im, (cw - w) * fx, (ch - h) * .5, w, h);
    }
    function draw(i) {
      for (let k = i; k >= 0; k--) { const im = frames[k]; if (im && im.complete && im.naturalWidth) { if (k !== shown) { cover(im); shown = k; } return; } }
    }
    function load(i) {
      if (i < 0 || i >= N || frames[i]) return;
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { if (i <= want && i > shown || shown < 0) draw(want); };
      im.src = src(i); frames[i] = im;
    }
    for (let i = 0; i < 12; i++) load(i);
    let next = 12;
    (function more() { for (let k = 0; k < 6 && next < N; k++) load(next++); if (next < N) setTimeout(more, 60); })();

    let ticking = false;
    function tick() {
      ticking = false;
      const r = film.getBoundingClientRect(), span = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / span));
      want = Math.min(N - 1, Math.round(p * (N - 1)));
      draw(want);
      meter.style.transform = `scaleX(${p})`;
      beats.forEach(b => b.classList.toggle('is-on', p >= +b.dataset.from && p < +b.dataset.to));
      nav.classList.toggle('nav--over', r.bottom > 64);
    }
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', () => { size(); ask(); });
    size(); tick();
  } else if (film) {
    $('.nav').classList.add('nav--over');
    const io = new IntersectionObserver(([e]) => $('.nav').classList.toggle('nav--over', e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' });
    io.observe(film);
  }

  /* the steps: the line fills as you read down */
  const steps = $('.steps');
  if (steps) {
    const path = $('.path', steps), items = $$('li:not(.path)', steps);
    const run = () => {
      const r = steps.getBoundingClientRect(), mid = innerHeight * .62;
      const p = still ? 1 : Math.min(1, Math.max(0, (mid - r.top) / r.height));
      path.style.setProperty('--p', p);
      items.forEach(li => li.classList.toggle('is-past', still || li.getBoundingClientRect().top < mid - 10));
    };
    addEventListener('scroll', run, { passive: true }); addEventListener('resize', run); run();
  }

  /* your site: a preview that takes the owner's own name */
  const phone = $('.phone');
  if (phone) {
    const T = {
      auto:   { tag: 'Repairs, tires and towing. Open six days.', a: 'Call the shop', b: 'Get directions', h: 'Services', rows: [['Brakes and oil changes', 'Same day'], ['Tires and alignment', 'By appointment'], ['Towing', 'Day and night']], kind: 'auto repair', shots: ['Shop front', 'The bays', 'Your team'] },
      salon:  { tag: 'Cuts, colour and nails. Book online any time.', a: 'Book a visit', b: 'See our work', h: 'Services and prices', rows: [['Cut and style', 'Your price'], ['Colour', 'Your price'], ['Nails', 'Your price']], kind: 'salon', shots: ['Your chairs', 'Your work', 'Your team'] },
      barber: { tag: 'Walk in or call ahead. Hours and prices up front.', a: 'Call the shop', b: 'Get directions', h: 'Today', rows: [['Haircut', 'Your price'], ['Beard trim', 'Your price'], ['Open', 'Your hours']], kind: 'barber shop', shots: ['Shop front', 'Your cuts', 'Your barbers'] },
      food:   { tag: 'The full menu, today’s hours and how to order.', a: 'See the menu', b: 'Call to order', h: 'On the menu', rows: [['Your best seller', 'Your price'], ['The lunch plate', 'Your price'], ['Catering', 'Ask us']], kind: 'restaurant', shots: ['Dining room', 'Your plates', 'Your kitchen'] }
    };
    const name = $('#biz'), dn = $('.d-name'), url = $('.d-url');
    const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 26) || 'yourbusiness';
    function paint(swap) {
      const k = phone.dataset.trade, t = T[k], n = name.value.trim() || 'Your business name';
      dn.textContent = n; url.textContent = slug(name.value) + '.com';
      $('.d-tag').textContent = t.tag; $('.d-h').textContent = t.h; $$('.d-shots span').forEach((x, i) => x.textContent = t.shots[i]);
      const c = $$('.d-cta span'); c[0].textContent = t.a; c[1].textContent = t.b;
      $('.d-list').innerHTML = t.rows.map(r => `<li><span>${r[0]}</span><span>${r[1]}</span></li>`).join('');
      $('#phone-say').textContent = `Preview of a ${t.kind} website for ${n}.`;
      if (swap && !still) { phone.classList.remove('swap'); void phone.offsetWidth; phone.classList.add('swap'); }
    }
    name.addEventListener('input', () => paint(false));
    $$('.trades .chip').forEach(b => b.addEventListener('click', () => {
      $$('.trades .chip').forEach(x => x.setAttribute('aria-pressed', x === b));
      phone.dataset.trade = b.dataset.trade; paint(true);
    }));
    paint(false);
  }

  /* launch film: plays while on screen, with a pause button */
  const lv = $('.launch video'), pb = $('.pause');
  if (lv) {
    let held = still;
    if (still) pb.setAttribute('aria-pressed', 'true');
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !held) { if (lv.ended) lv.currentTime = 0; lv.play().catch(() => {}); } else if (!e.isIntersecting) { lv.pause(); if (lv.ended) lv.currentTime = 0; } }, { threshold: .35 }).observe(lv);
    pb.addEventListener('click', () => {
      held = !held; pb.setAttribute('aria-pressed', held); pb.setAttribute('aria-label', held ? 'Play the launch film' : 'Pause the launch film');
      if (held) lv.pause(); else { if (lv.ended) lv.currentTime = 0; lv.play().catch(() => {}); }
    });
  }
})();
