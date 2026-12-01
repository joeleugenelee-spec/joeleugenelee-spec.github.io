/* Moonshot Sites: one screen at a time. intro → flight → numbers → pick → bridge → join. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ENDPOINT = '';                                    /* where sign-ups are posted, once Moonshot Sites sets it */
  const KEY = 'moonshot-signup-v3';
  let data = {}; try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  data = data.trade ? { trade: data.trade } : {};        /* every visit starts with blank fields; only the chosen trade is remembered */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  let mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; document.documentElement.style.setProperty('--mx', mx.toFixed(3)); document.documentElement.style.setProperty('--my', my.toFixed(3)); }, { passive: true });

  /* ---------- stages ---------- */
  const stages = {}; $$('.stage').forEach(s => stages[s.dataset.stage] = s);
  const wipe = $('.wipe'), hooks = { enter: {}, leave: {} };
  let now = 'intro', busy = false;
  async function go(name, o = {}) {
    if (busy || !stages[name] || (name === now && !o.force)) return; busy = true;
    if (!o.instant && !still) { wipe.classList.add('is-on'); await wait(o.hold || 520); }
    if (hooks.leave[now]) hooks.leave[now]();
    Object.values(stages).forEach(s => s.classList.remove('is-on'));
    stages[name].classList.add('is-on'); now = name; scrollTo(0, 0);
    if (!o.silent) history.replaceState(null, '', name === 'intro' ? location.pathname : '#' + name);
    if (hooks.enter[name]) hooks.enter[name](o);
    const h = $('h2, h1', stages[name]); if (h && name !== 'intro' && !o.instant) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    await wait(60); wipe.classList.remove('is-on', 'is-title'); busy = false;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; e.preventDefault(); if (b.dataset.go === 'flight' && now === 'intro') launch(); else go(b.dataset.go === 'bridge' && !data.trade ? 'pick' : b.dataset.go); });

  /* ---------- 1. intro: fragments assemble into a crescent moon and move away from the pointer ---------- */
  const intro = stages.intro, dust = $('canvas', intro), dctx = dust.getContext('2d');
  let W, H, D, P = [], px = -9999, py = -9999, born = performance.now(), leave = 0, live = true;
  function build() {
    D = Math.min(devicePixelRatio || 1, 2); W = dust.clientWidth; H = dust.clientHeight; if (!W) return; dust.width = W * D; dust.height = H * D;
    const wide = W > 860, R = wide ? Math.min(H * .34, W * .2) : Math.min(W * .36, H * .2);
    const cx = wide ? W * .73 : W * .5, cy = wide ? H * .5 : H * .22, n = wide ? 2200 : 1000; P = [];
    while (P.length < n) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R, x = Math.cos(a) * r, y = Math.sin(a) * r;
      const cut = Math.hypot(x - R * .5, y + R * .14) < R * .8, ring = Math.random() < .12;
      if (cut && !ring) continue;
      const tx = ring ? cx + Math.cos(a) * R * (1.25 + Math.random() * .5) : cx + x, ty = ring ? cy + Math.sin(a) * R * (.34 + Math.random() * .12) : cy + y;
      const sa = Math.random() * 6.283, sr = Math.max(W, H) * (.6 + Math.random() * .6);
      P.push({ x: cx + Math.cos(sa) * sr, y: cy + Math.sin(sa) * sr, tx, ty, vx: 0, vy: 0, s: ring ? 1.2 + Math.random() * 1.6 : 1.6 + Math.random() * 3.4, rot: Math.random() * 3.14, vr: (Math.random() - .5) * .03, gold: Math.random() < (ring ? .7 : .16), d: Math.random() * 700, a: sa });
    }
  }
  function frame(t) {
    if (!live) return;
    dctx.setTransform(D, 0, 0, D, 0, 0); dctx.clearRect(0, 0, W, H);
    const age = t - born;
    for (const p of P) {
      if (age > p.d) {
        let ax = (p.tx - p.x) * .018, ay = (p.ty - p.y) * .018;
        if (leave > 0) { ax += Math.cos(p.a) * leave * 3; ay += Math.sin(p.a) * leave * 3; }
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (d2 < 19600) { const f = (1 - d2 / 19600) * 2.4, d = Math.sqrt(d2) || 1; ax += dx / d * f; ay += dy / d * f; }
        if (still) { p.x = p.tx; p.y = p.ty; } else { p.vx = (p.vx + ax) * .9; p.vy = (p.vy + ay) * .9; p.x += p.vx; p.y += p.vy; p.rot += p.vr + (Math.abs(p.vx) + Math.abs(p.vy)) * .01; }
      }
      dctx.save(); dctx.translate(p.x, p.y); dctx.rotate(p.rot);
      dctx.fillStyle = p.gold ? '#f1c56a' : '#eeece6'; dctx.globalAlpha = p.gold ? 1 : .86;
      dctx.fillRect(-p.s / 2, -p.s / 2, p.s * (1 + leave * 4), p.s * .7); dctx.restore();
    }
    if (!still) requestAnimationFrame(frame);
  }
  intro.addEventListener('pointermove', e => { const r = dust.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  intro.addEventListener('pointerleave', () => { px = py = -9999; });
  hooks.enter.intro = () => { leave = 0; intro.classList.remove('is-leaving'); live = true; born = performance.now(); build(); requestAnimationFrame(frame); };
  hooks.leave.intro = () => { live = false; };
  addEventListener('resize', () => { if (now === 'intro') { build(); if (still) frame(1e9); } });
  /* the launch: the fragments leave the moon, spell MOONSHOT, then burst into the flight */
  function word(text) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    let size = Math.min(W * .17, H * .42); x.font = `600 ${size}px Outfit, Jost, sans-serif`; const m = x.measureText(text).width; if (m > W * .86) size *= W * .86 / m;
    x.font = `600 ${size}px Outfit, Jost, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(text, W / 2, H / 2);
    const d = x.getImageData(0, 0, W, H).data, pts = [], step = Math.max(3, Math.round(size / 34));
    for (let y = 0; y < H; y += step) for (let xx = 0; xx < W; xx += step) if (d[(y * W + xx) * 4 + 3] > 128) pts.push([xx + (Math.random() - .5) * step * .5, y + (Math.random() - .5) * step * .5]);
    return pts;
  }
  async function launch() {
    if (still) return go('flight');
    intro.classList.add('is-leaving'); px = py = -9999;
    try { await document.fonts.load('600 80px Outfit'); } catch (e) {}
    const pts = word('MOONSHOT').sort(() => Math.random() - .5);
    P.forEach((p, i) => { const t = pts[i % pts.length]; p.tx = t[0]; p.ty = t[1]; p.vx += (Math.random() - .5) * 14; p.vy += (Math.random() - .5) * 14; p.d = 0; p.s = Math.min(p.s, 3.4); });
    await wait(2300);
    const t0 = performance.now(); (function ramp(t) { leave = clamp((t - t0) / 800) * 1.6; if (t - t0 < 800) requestAnimationFrame(ramp); })(t0);
    await wait(600); wipe.classList.add('is-on'); await wait(420);
    go('flight', { instant: true });
  }

  /* ---------- 2. the flight: one unbroken morph through every kind of business, scrubbed by the scroll ---------- */
  const flight = stages.flight, navEl = $('.nav');
  if (!still) {
    const cv = $('canvas', flight), ctx = cv.getContext('2d'), N = +flight.dataset.frames, meter = $('.flight__track b'), beats = $$('.mb', flight), SEG = beats.length - 1;
    const small = innerWidth < 760, frames = new Array(N); let shown = -1, want = 0, started = false;
    const src = i => `assets/morph/${small ? 'm' : 'd'}/f_${String(i + 1).padStart(3, '0')}.jpg`;
    function size() { const d = Math.min(devicePixelRatio || 1, 2); if (!cv.clientWidth) return; cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); shown = -1; draw(want); }
    function draw(i) { for (let k = i; k >= 0; k--) { const im = frames[k]; if (im && im.complete && im.naturalWidth) { if (k !== shown) { const cw = cv.width, ch = cv.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; ctx.drawImage(im, (cw - w) * (cw < ch ? .8 : .5), (ch - h) / 2, w, h); shown = k; } return; } } }
    function load(i) { if (i >= N || frames[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { if (shown < 0 || (i <= want && i > shown)) draw(want); }; im.src = src(i); frames[i] = im; }
    function preload() { if (started) return; started = true; let next = 0; (function more() { for (let k = 0; k < 8 && next < N; k++) load(next++); if (next < N) setTimeout(more, 40); })(); }
    setTimeout(preload, 1200);
    /* each business holds still at its own stop, and the morph happens between stops */
    const time = p => { const x = p * SEG, i = Math.min(SEG - 1, Math.floor(x)), q = clamp((x - i - .22) / .56), e = q * q * (3 - 2 * q); return (i + e) / SEG; };
    function tick() {
      if (now !== 'flight') return;
      const r = flight.getBoundingClientRect(), span = r.height - innerHeight, p = clamp(-r.top / span);
      want = Math.min(N - 1, Math.round(time(p) * (N - 1))); draw(want); meter.style.transform = `scaleX(${p})`;
      let tone = 'dark'; beats.forEach((el, i) => { const on = Math.abs(p * SEG - i) < .3; el.classList.toggle('is-on', on); if (on) tone = el.dataset.tone; });
      flight.dataset.tone = tone; navEl.classList.toggle('nav--ink', tone === 'light');
    }
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', () => { if (now === 'flight') { size(); tick(); } });
    hooks.enter.flight = () => { preload(); size(); tick(); };
    hooks.leave.flight = () => { navEl.classList.remove('nav--ink'); };
  }

  /* ---------- 3. the numbers ---------- */
  hooks.enter.numbers = () => {
    const S = stages.numbers;
    $$('.track', S).forEach((t, i) => {
      const v = +t.dataset.v, lane = $('.track__lane', t), n = $('.track__n', t);
      t.style.setProperty('--v', v); t.style.setProperty('--d', i * .18 + 's'); t.style.setProperty('--w', lane.clientWidth * v / 100 + 'px'); t.style.setProperty('--g', 0);
      n.textContent = still ? v + '%' : '0%';
      if (!still) setTimeout(() => { const t0 = performance.now(); (function up(now) { const q = clamp((now - t0) / 1800), e = 1 - Math.pow(1 - q, 3); n.textContent = Math.round(v * e) + '%'; if (q < 1) requestAnimationFrame(up); })(t0); }, i * 180 + 250);
    });
    $('.split', S).style.setProperty('--g', 0);
    requestAnimationFrame(() => setTimeout(() => { $$('.track', S).forEach(t => t.style.setProperty('--g', 1)); $('.split', S).style.setProperty('--g', 1); }, 250));
  };

  /* ---------- 4. pick ---------- */
  $$('.tile').forEach(o => {
    o.addEventListener('click', () => { if (o.disabled) return; data = { trade: o.dataset.trade }; save(); go('bridge', { force: true }); });
    if (!still) {
      o.addEventListener('pointermove', e => { const r = o.getBoundingClientRect(); o.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 22 + 'deg'); o.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 22 + 'deg'); });
      o.addEventListener('pointerleave', () => { o.style.setProperty('--ry', '0deg'); o.style.setProperty('--rx', '0deg'); });
    }
  });

  /* every trade plugs its own footage, wording and options into the same six scenes */
  const QS = (name, labels, addr, hours, card) => [
    ['What\u2019s the ' + name + ' called?', 'Type it onto the wall, then add the number customers call.'],
    ['What are you known for?', labels], ['Where do customers find you?', addr],
    ['How should new customers reach you?', 'Switch on every one that applies. The first becomes your main button.'],
    ['When are you open?', hours], ['Where should the Meet invite go?', card]];
  const TR = {
    food: { label: 'restaurant', name: 'Your Restaurant', ph: ['Type your restaurant\u2019s name', 'Type your best seller', 'Type a second dish', 'Type a third dish'], q: QS('restaurant', 'Label the layers with up to three dishes.', 'Print your address on the table.', 'Write your hours inside the neon.', 'Fill in the ticket.'),
      reach: { 'Call us': 'Submit application', 'Order online': 'Order online', 'Reserve a table': 'Reserve a table', 'Walk in': 'Get directions' }, tagline: 'Made to order, every day.', list: 'The lineup', extra: 'Shakes', see: 'See the menu', nav: ['Menu', 'Find us'], ticket: 'Meet invite', note: 'Sample food photography. Your real demo uses your own dishes and photos.' },
    barber: { label: 'barber shop', name: 'Your Barber Shop', ph: ['Type your shop\u2019s name', 'Type your signature cut', 'Type a second service', 'Type a third service'], q: QS('shop', 'Label the tools with up to three services.', 'Print your address on the counter.', 'Write your hours inside the neon.', 'Fill in the appointment card.'),
      reach: { 'Call us': 'Submit application', 'Book online': 'Book a chair', 'Walk in': 'Get directions', 'Message us': 'Message us' }, tagline: 'Sharp cuts and straight razors, no rush.', list: 'Services', extra: 'Hot towel shave', see: 'See services', nav: ['Services', 'Find us'], ticket: 'Meet invite', note: 'Sample photography. Your real demo uses your own shop and your own work.' },
    auto: { label: 'auto shop', name: 'Your Auto Shop', ph: ['Type your shop\u2019s name', 'Type your main service', 'Type a second service', 'Type a third service'], q: QS('shop', 'Label the parts with up to three services.', 'Paint your address on the shop floor.', 'Write your hours inside the sign.', 'Fill in the work order.'),
      reach: { 'Call us': 'Submit application', 'Book a repair': 'Book a repair', 'Request a tow': 'Request a tow', 'Walk in': 'Get directions' }, tagline: 'Every part checked before it leaves the bay.', list: 'Services', extra: 'Inspections', see: 'See services', nav: ['Services', 'Find us'], ticket: 'Work order', note: 'Sample photography. Your real demo uses your own shop and your own work.' },
    salon: { label: 'salon', name: 'Your Salon', ph: ['Type your salon\u2019s name', 'Type your signature service', 'Type a second service', 'Type a third service'], q: QS('salon', 'Label the look with up to three services.', 'Set your address on the wall above the counter.', 'Write your hours in the mirror.', 'Fill in the appointment card.'),
      reach: { 'Call us': 'Submit application', 'Book online': 'Book a visit', 'Message us': 'Message us', 'Walk in': 'Get directions' }, tagline: 'Cut, colour and care, by appointment.', list: 'Services', extra: 'Bridal and events', see: 'See services', nav: ['Services', 'Find us'], ticket: 'Meet invite', note: 'Sample photography. Your real demo uses your own salon and your own work.' },
    home: { label: 'home service', name: 'Your Company', ph: ['Type your company\u2019s name', 'Type your main service', 'Type a second service', 'Type a third service'], q: QS('company', 'Label the tools with up to three services.', 'Mark your address on the driveway.', 'Write your hours inside the sign.', 'Fill in the job sheet.'),
      reach: { 'Call us': 'Submit application', 'Request a quote': 'Request a quote', 'Book a visit': 'Book a visit', 'Emergency call-out': 'Call for emergencies' }, tagline: 'Fixed right on the first visit.', list: 'Services', extra: 'Emergency call-outs', see: 'See services', nav: ['Services', 'Areas'], ticket: 'Job sheet', note: 'Sample photography. Your real demo uses your own jobs and your own photos.' },
    shop: { label: 'shop', name: 'Your Shop', ph: ['Type your shop\u2019s name', 'Type your best seller', 'Type a second product', 'Type a third product'], q: QS('shop', 'Label the products with up to three things you sell.', 'Stamp your address on the wall above the counter.', 'Write your hours on the sign.', 'Fill in the tag.'),
      reach: { 'Call us': 'Submit application', 'Order online': 'Shop online', 'Visit the shop': 'Get directions', 'Message us': 'Message us' }, tagline: 'New on the shelves every week.', list: 'In the shop', extra: 'Gift cards', see: 'See the shop', nav: ['Shop', 'Find us'], ticket: 'Meet invite', note: 'Sample photography. Your real demo uses your own products and photos.' }
  };
  const READY = (window.MOONSHOT_READY || ['food', 'barber', 'auto', 'salon', 'home', 'shop']);
  $$('.tile').forEach(t => { const on = READY.includes(t.dataset.trade); t.disabled = !on; const sm = $('small', t); if (sm) sm.hidden = on; });
  const tr = () => TR[data.trade] || TR.food;
  /* ---------- 5. the bridge: the restaurant is built inside living footage on the astronaut's monitor ---------- */
  const MON = { x: .2266, y: .1, w: .5375, h: .515 };       /* the blank screen inside the 16:9 desk scene */
  const B = stages.bridge, scene = $('.scene', B), mon = $('.monitor', B), lv = $('#live'), rs = $('#rs');
  const CL = ['a', 'b', 'c', 'd'], F = 40, sets = {}; let clips = CL.map(() => new Array(F));
  const rcv = $('canvas', rs), rctx = rcv.getContext('2d'), vids = $$('.live__v', lv), scs = $$('.sc', lv);
  const SC = [{ loop: 's0' }, { into: 's1_in', loop: 's1' }, { loop: 's2' }, { into: 's3_in', loop: 's3' }, { loop: 's4' }, { loop: 's5' }];
  let qi = 0, rp = 0, anim = 0, rshown = '', vi = 0, vrun = 0;
  function layout() {
    if (now !== 'bridge') return;
    const vw = innerWidth, vh = innerHeight, nav = 64, ar = (MON.w * 1280) / (MON.h * 720), tall = vw < 760;
    B.classList.toggle('is-tall', tall);
    let wm, hm, left, top, s;
    if (tall) {
      wm = vw - 16; hm = Math.min(Math.max(wm / ar, vh - nav - 150), 620); left = 8; top = nav + 6; s = wm / (MON.w * 1280);
      scene.style.transform = `translate(${left - MON.x * 1280 * s}px, ${top + hm - .57 * 720 * s}px) scale(${s})`;
    } else {
      const free = vh - nav - vh * .23; wm = Math.min(vw * .92, free * ar, 1500); hm = wm / ar; s = wm / (MON.w * 1280); left = (vw - wm) / 2; top = nav + Math.max(8, (free - hm) / 2);
      scene.style.transform = `translate(${left - MON.x * 1280 * s}px, ${top - MON.y * 720 * s}px) scale(${s})`;
    }
    scene.style.width = '1280px'; scene.style.height = '720px';
    Object.assign(mon.style, { left: left + 'px', top: top + 'px', width: wm + 'px', height: hm + 'px' });
    const d = Math.min(devicePixelRatio || 1, 2); rcv.width = Math.round(wm * d); rcv.height = Math.round(hm * d); rshown = ''; rdraw();
  }
  addEventListener('resize', layout);

  /* the footage: two stacked players, so one scene can dissolve or cut into the next and nothing ever freezes */
  const srcOf = n => `assets/live/${data.trade}/${n}.mp4`;
  function ready(v) { return new Promise(r => { if (v.readyState >= 3) return r(); const f = () => { v.removeEventListener('canplay', f); r(); }; v.addEventListener('canplay', f); setTimeout(r, 2500); }); }
  async function show(name, { loop, cut } = {}) {
    const id = ++vrun, next = vids[1 - vi], cur = vids[vi];
    next.loop = !!loop; next.src = srcOf(name); next.load(); await ready(next); if (id !== vrun) return false;
    try { next.currentTime = 0; await next.play(); } catch (e) {}
    next.classList.toggle('is-cut', !!cut); cur.classList.toggle('is-cut', !!cut);
    next.classList.add('is-on'); cur.classList.remove('is-on'); vi = 1 - vi;
    setTimeout(() => { if (id === vrun) cur.pause(); }, cut ? 60 : 700); return true;
  }
  const ended = v => new Promise(r => { const f = () => { v.removeEventListener('ended', f); r(); }; v.addEventListener('ended', f); setTimeout(r, 6000); });
  async function play(i) {                                 /* run a scene's entrance once, then settle into its loop */
    const sc = SC[i]; if (sc.into && !still) { if (await show(sc.into, {})) { const v = vids[vi], id = vrun; await ended(v); if (id !== vrun) return; await show(sc.loop, { loop: true, cut: true }); } }
    else await show(sc.loop, { loop: true });
  }

  /* the customer site that the answers become (scrolled freely at the end) */
  function rload() { const t = data.trade; if (sets[t]) { clips = sets[t]; return; } clips = sets[t] = CL.map(() => new Array(F)); const mine = clips; CL.forEach((c, ci) => { for (let i = 0; i < F; i++) { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (clips === mine) { rshown = ''; rdraw(); } }; im.src = `assets/site/${t}/${c}_${String(i + 1).padStart(2, '0')}.jpg`; mine[ci][i] = im; } }); }
  function cover(im, a) { if (!im || !im.complete || !im.naturalWidth) return false; const cw = rcv.width, ch = rcv.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; rctx.globalAlpha = a; rctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h); rctx.globalAlpha = 1; return true; }
  function rdraw() {
    const H = rs.clientHeight || 1; rp = clamp(rs.scrollTop / H, 0, 4);
    const ch = Math.min(3, Math.floor(rp)), f = Math.min(1, rp - ch), fi = Math.round(f * (F - 1)), key = ch + ':' + fi + ':' + (f > .86);
    if (key !== rshown) { let k = fi; while (k > 0 && !(clips[ch][k] && clips[ch][k].complete && clips[ch][k].naturalWidth)) k--; if (cover(clips[ch][k], 1)) { if (f > .86 && ch < 3) cover(clips[ch + 1][0], (f - .86) / .14); rshown = key; } }
    $$('.rs__ch', rs).forEach(el => { const c = +el.dataset.ch, q = rp - c; el.classList.toggle('is-on', q > .18 && q < (c === 3 ? 1.01 : .9)); });
  }
  rs.addEventListener('scroll', rdraw, { passive: true });
  const spot = at => { const H = rs.clientHeight; if (at === 'foot') return rs.scrollHeight - H; return at * H; };
  function glide(to, ms) {
    const id = ++anim, from = rs.scrollTop, t0 = performance.now(); if (still || ms === 0) { rs.scrollTop = to; rdraw(); return; }
    (function step(t) { if (id !== anim) return; const q = clamp((t - t0) / ms), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; rs.scrollTop = from + (to - from) * e; rdraw(); if (q < 1) requestAnimationFrame(step); })(t0);
  }
  rs.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (!b) return; if (b.textContent === 'Submit application') { submit(); return; } const j = +b.dataset.jump; glide(j === 5 ? spot('foot') : j === 0 ? 0 : spot(j + .55), 1400); });
  function paint() {
    const T = tr(), REACH = T.reach, opts = Object.keys(REACH), reach = [].concat(data.reach || []).filter(r => REACH[r]), cta = REACH[reach[0]] || REACH[opts[1]], set = (k, v) => $$(`[data-b="${k}"]`, rs).forEach(el => el.textContent = v);
    set('name', data.business || T.name); set('tagline', T.tagline); set('list', T.list); set('extra', T.extra); set('see', T.see); set('nav1', T.nav[0]); set('nav2', T.nav[1]); set('note', T.note); $$('.rs__grid img', rs).forEach((im, i) => { im.src = `assets/site/${data.trade}/l${i + 1}.jpg`; }); $('.rs__poster', rs).src = `assets/site/${data.trade}/a_01.jpg`; set('phone', data.phone || 'Your number'); set('cta', cta);
    set('dish1', data.dish1 || 'Your best seller'); set('dish2', data.dish2 || 'Your second'); set('dish3', data.dish3 || 'Your third');
    set('street', data.street || 'Your street'); set('town', data.town || 'Your town'); set('address', [data.street, data.town].filter(Boolean).join(', ') || 'Your address');
    set('hours', data.hours || 'Your hours'); set('hoursline', data.hours ? 'Open ' + data.hours + '.' : ''); set('hoursline2', data.hours ? 'Open ' + data.hours + '.' : 'Your opening hours go here.');
    set('reachk', reach.length > 1 ? 'Order your way' : 'Ready when you are'); set('phoneline', data.phone ? 'Or call ' + data.phone + '.' : '');
    const row = $('[data-b="reachrow"]', rs); row.textContent = ''; (reach.length ? reach : [opts[1]]).forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rs-btn' + (i ? ' rs-btn--line' : ''); b.textContent = REACH[r] || r; b.dataset.jump = 5; row.append(b); });
  }

  /* the answers are written into the scene */
  const fit = el => { if (!el.dataset.fit) return; const base = +el.dataset.fit, n = Math.max(1, (el.value || el.placeholder).length), w = el.classList.contains('n1') || el.classList.contains('f1') ? 50 : 40; el.style.setProperty('--fs', Math.max(2.6, Math.min(base, w / (n * .56))) + 'cqw'); };
  $$('[data-k]', lv).forEach(inp => inp.addEventListener('input', () => { data[inp.dataset.k] = inp.value.trim(); inp.classList.remove('bad'); fit(inp); say(qi); }));
  function tags() { const r = [].concat(data.reach || []); $$('.tag', lv).forEach(t => { const i = r.indexOf(t.dataset.v); t.setAttribute('aria-checked', i > -1); $('i', t).textContent = i === 0 ? 'Main button' : i > 0 ? 'Also shown' : ''; }); }
  $$('.tag', lv).forEach(t => t.addEventListener('click', () => { const r = [].concat(data.reach || []), v = t.dataset.v; data.reach = r.includes(v) ? r.filter(x => x !== v) : r.concat(v); tags(); say(qi); }));
  $$('.t-opt', lv).forEach(t => t.addEventListener('click', () => { data.time = t.dataset.t; $$('.t-opt', lv).forEach(x => x.setAttribute('aria-checked', x === t)); say(qi); }));
  function say(i, bad) { const q = $('#sl-q'); q.classList.toggle('is-bad', !!bad); q.textContent = ''; if (bad) { q.textContent = bad; return; } const b = document.createElement('b'); b.textContent = tr().q[i][0] + ' '; q.append(b, tr().q[i][1]); }
  function fill() { $$('[data-k]', lv).forEach(inp => { inp.value = data[inp.dataset.k] || ''; fit(inp); }); tags(); $$('.t-opt', lv).forEach(x => x.setAttribute('aria-checked', x.dataset.t === data.time)); }
  function enter(i) {
    qi = i; scs.forEach((s, n) => { s.classList.toggle('is-on', n === i); s.inert = n !== i; });
    $('#sl-n').textContent = `${i + 1} / ${SC.length}`; $('#sl-back').hidden = i === 0; $('#sl-go').setAttribute('aria-label', i === SC.length - 1 ? 'Finish my site' : 'Next'); say(i);
    const t = $('input, .tag', scs[i]); if (t && innerWidth > 760) setTimeout(() => t.focus({ preventScroll: true }), 450);
  }
  async function to(i) {
    scs.forEach(s => s.classList.remove('is-on')); const sc = SC[i];
    if (sc.into && !still && i > qi) { qi = i; $('#sl-q').textContent = ''; const p = play(i); await wait(2600); enter(i); await p; }
    else { play(i); await wait(still ? 0 : 500); enter(i); }
  }
  function valid() {
    const sc = scs[qi]; let first = null;
    $$('input', sc).forEach(inp => { const v = inp.value.trim(), ok = inp.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : (!inp.required || v.length > 0); inp.classList.toggle('bad', !ok); if (!ok) first = first || inp; });
    if (first) { say(qi, first.type === 'email' ? 'Write an email address with an @, like name@gmail.com.' : 'Fill in the ' + (first.getAttribute('aria-label') || first.previousElementSibling.textContent).toLowerCase() + ' to keep going.'); first.focus(); return false; }
    if (qi === 3 && ![].concat(data.reach || []).length) { say(qi, 'Switch on at least one.'); return false; }
    if (qi === 5 && !data.time) { say(qi, 'Tick mornings or afternoons.'); return false; }
    return true;
  }
  const rows = () => [['Business', data.business], ['Kind of business', tr().label], ['Phone', data.phone], ['Known for', [data.dish1, data.dish2, data.dish3].filter(Boolean).join(', ')], ['Address', [data.street, data.town].filter(Boolean).join(', ')], ['Customers reach you by', [].concat(data.reach || []).join(', ')], ['Open', data.hours], ['Your name', data.owner], ['Email for the invite', data.email], ['Better time for the Meet', data.time]];
  async function finish() {                                 /* the footage gives way to the finished site, theirs to use as a customer */
    save(); if (ENDPOINT) fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => {});
    paint(); rs.scrollTop = 0; rdraw(); rs.classList.remove('is-off'); rs.classList.add('is-free'); lv.classList.add('is-off'); sFly.preload = 'auto'; sFly.load(); sMc.preload = 'auto'; sMc.load(); vrun++; setTimeout(() => vids.forEach(v => v.pause()), 700);
    if (!still) { await wait(900); glide(spot(.5), 1600); } rs.focus({ preventScroll: true });
  }
  lv.addEventListener('submit', e => { e.preventDefault(); if (!valid()) return; save(); paint(); if (qi === SC.length - 1) finish(); else to(qi + 1); });
  $('#sl-back').addEventListener('click', () => to(qi - 1));
  /* submitting: cut to the black hole, it flies to mission control, and that screen lights up */
  const MCR = window.MOONSHOT_MC || { x: .268, y: .058, w: .446, h: .45 };      /* the big screen inside the 16:9 control-room clip */
  const sent = $('#sent'), sFly = $('.sent__fly', sent), sRoom = $('.sent__room', sent), sMc = $('video', sRoom), sScr = $('.sent__screen', sent);
  function placeSent() {
    const vw = innerWidth, vh = innerHeight, s = Math.max(vw / 1280, vh / 720), ox = (vw - 1280 * s) / 2, oy = (vh - 720 * s) / 2;
    let w = MCR.w * 1280 * s, x = ox + MCR.x * 1280 * s; if (w > vw - 24) { w = vw - 24; x = 12; }
    Object.assign(sScr.style, { left: x + 'px', top: oy + MCR.y * 720 * s + 'px', width: w + 'px', height: MCR.h * 720 * s + 'px' });
  }
  addEventListener('resize', () => { if (!sent.hidden) placeSent(); });
  let sending = false;
  async function submit() {
    if (sending) return; sending = true; save();
    const post = ENDPOINT ? fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.ok).catch(() => false) : Promise.resolve(null);
    $('#sent-who').textContent = (data.business || tr().name) + (data.owner ? ', from ' + data.owner : ''); $('#sent-note').textContent = '';
    post.then(ok => { $('#sent-h').textContent = ok === false ? 'Application not sent' : 'Application received'; $('#sent-note').textContent = ok ? 'Our manager will email your Google Meet invite.' : ok === false ? 'Something went wrong sending it. Your answers are saved on this device; press Back and try again.' : 'Preview mode: this was saved on this device and has not been sent to anyone yet.'; });
    sent.classList.remove('is-fly', 'is-room', 'is-lit', 'is-cut'); placeSent();
    if (!still) {                                         /* straight into the black hole footage, no in-between effect */
      try { sFly.currentTime = 0; } catch (e) {}
      sent.hidden = false; sent.classList.add('is-on', 'is-fly', 'is-cut'); sFly.play().catch(() => {});
      await wait(4000); try { sMc.currentTime = 0; await sMc.play(); } catch (e) {}
      sent.classList.remove('is-fly', 'is-cut'); sent.classList.add('is-room'); await wait(2500);
    } else { sent.hidden = false; sent.classList.add('is-on', 'is-room'); }
    sent.classList.add('is-lit'); $('#sent-h').focus({ preventScroll: true }); sending = false;
  }
  $('#rs-submit').addEventListener('click', submit);
  $('#sent-back').addEventListener('click', () => { sent.classList.remove('is-on', 'is-cut'); setTimeout(() => { sent.hidden = true; sMc.pause(); sFly.pause(); }, 500); rs.focus({ preventScroll: true }); });
  $('#rs-edit').addEventListener('click', () => { rs.classList.add('is-off'); rs.classList.remove('is-free'); lv.classList.remove('is-off'); to(0); });
  $('#rs-copy').addEventListener('click', async e => { const txt = 'Moonshot Sites answers\n' + rows().map(r => `${r[0]}: ${r[1] || ''}`).join('\n'); try { await navigator.clipboard.writeText(txt); e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Copy blocked'; } setTimeout(() => e.target.textContent = 'Copy my answers', 1800); });
  hooks.enter.bridge = () => {
    if (!READY.includes(data.trade)) data.trade = READY[0];
    const T = tr(), K = Object.keys(T.reach); mon.dataset.trade = data.trade; data.reach = [].concat(data.reach || []).filter(r => T.reach[r]);
    $('[data-k=business]', lv).placeholder = T.ph[0]; ['dish1', 'dish2', 'dish3'].forEach((k, i) => $('[data-k=' + k + ']', lv).placeholder = T.ph[i + 1]);
    $$('.tag', lv).forEach((t, i) => { t.dataset.v = K[i]; t.firstChild.nodeValue = K[i]; }); $('.t-h', lv).textContent = T.ticket; vids[0].poster = `assets/live/${data.trade}/s0.jpg`;
    rload(); rs.classList.add('is-off'); rs.classList.remove('is-free'); lv.classList.remove('is-off'); fill(); paint(); layout(); requestAnimationFrame(layout);
    play(0); enter(0);
    const v = $('video', scene); if (v && !still) v.play().catch(() => {});
  };
  hooks.leave.bridge = () => { anim++; vrun++; vids.forEach(v => v.pause()); };
  window.MS = { submit, scene: i => to(i), trade: t => { data.trade = t; save(); go('bridge', { force: true, instant: true }); } };   /* for checking scenes by hand */

  /* ---------- start ---------- */
  build(); requestAnimationFrame(frame);
  const h = location.hash.slice(1);
  if (stages[h] && h !== 'intro') go(h === 'bridge' && !data.trade ? 'pick' : h, { instant: true });
  addEventListener('hashchange', () => { const k = location.hash.slice(1); if (stages[k]) go(k); });
})();
