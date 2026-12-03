/* Citadel Wars · besturing: hand, HUD, beurtverloop, computer, panelen. */
(() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), handEl = $('hand'), tableEl = $('table'), slot = $('slot');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NAMES = ['Rood', 'Blauw'];
  const RC = { stone: '#a4532e', arcana: '#2350a0', arms: '#a31d24' };
  const IMG = 'assets/engravings/';
  // gravure per kaart: [bestand, background-size, background-position]
  const ART = {
    bricklayer: ['bricklayer.png', '150%', '62% 82%'], quarry: ['bricklayer.png', '230%', '62% 36%'], parapet: ['st-turret.png', '170%', '30% 11%'],
    foundations: ['st-turret.png', '150%', '50% 93%'], scaffolding: ['trebuchet-volley.png', '230%', '36% 52%'], tremor: ['st-ruins.png', '115%', '50% 70%'],
    architect: ['bricklayer.png', '230%', '78% 68%'], shiftwork: ['bricklayer.png', '260%', '22% 55%'],
    prism: ['st-apple.png', '115%', '50% 50%'], aether: ['transmute.jpg', '330%', '22% 30%'], bolt: ['lightning-bolt.jpg', '250%', '52% 24%'],
    shatter: ['lightning-bolt.jpg', '330%', '26% 40%'], transmute: ['transmute.jpg', '250%', '14% 68%'], surge: ['st-putto.jpg', '135%', '50% 40%'],
    sabotage: ['transmute.jpg', '280%', '92% 55%'], meteor: ['st-cumulus.png', '125%', '50% 35%'],
    skirmish: ['trebuchet-volley.png', '330%', '20% 30%'], drums: ['war-drums.png', '135%', '50% 48%'], ram: ['full-siege.png', '150%', '40% 55%'],
    pillage: ['transmute.jpg', '300%', '78% 28%'], volley: ['st-trebuchet.png', '125%', '50% 45%'], sapper: ['st-turret.png', '260%', '47% 82%'],
    assassin: ['war-drums.png', '260%', '78% 22%'], siege: ['trebuchet-volley.png', '140%', '45% 55%'],
  };
  const RIB = `<svg viewBox="0 0 160 23" preserveAspectRatio="none"><path d="M0.6 0.6 H159.4 L151 11.5 L159.4 22.4 H0.6 L9 11.5Z" fill="#f5e9cd" stroke="#2a1c0e" stroke-width="1.25" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='.22' intercept='.8'/><feFuncG type='linear' slope='.22' intercept='.8'/><feFuncB type='linear' slope='.22' intercept='.8'/></feComponentTransfer></filter><rect width='200' height='200' filter='url(%23g)'/></svg>`)}")`;
  document.documentElement.style.setProperty('--grain', GRAIN);
  $('banner').insertAdjacentHTML('afterbegin', RIB);

  function roman(n) { const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let o = ''; for (const [v, r] of m) while (n >= v) { o += r; n -= v; } return o || '0'; }
  const RN = { stone: 'Stone', arcana: 'Arcana', arms: 'Arms' };
  // un = tekort aan grondstof (0/undefined = betaalbaar)
  function cardHTML(id, un) {
    const c = CW.card(id), [f, sz, pos] = ART[id];
    return `<div class="card cv${un ? ' un' : ''}" style="--rc:${RC[c.res]}"><div class="in"><div class="num">${roman(c.cost)}</div><div class="pic"><div class="img" style="background-image:url(${IMG}${f});background-size:${sz};background-position:${pos}"></div></div><div class="tx"><div>${c.tx}</div></div></div><div class="rib">${RIB}<span${c.name.length > 15 ? ' class="long"' : ''}>${c.name}</span></div><div class="cost"><span>${c.cost}</span></div>${un ? `<div class="lbl">nog ${un} ${RN[c.res]} nodig</div>` : ''}</div>`;
  }
  const backHTML = () => `<div class="card cv back"><div class="in"><div class="pic"><div class="img" style="background-image:url(${IMG}st-putto.jpg);background-size:170%;background-position:50% 40%"></div></div><div class="mono">C · W</div></div></div>`;
  function el(html) { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }

  /* ---------- schalen ---------- */
  let K = 1;
  function fit() { K = Math.min(innerWidth / 1280, innerHeight / 940); board.style.transform = `translate(${(innerWidth - 1280 * K) / 2}px,${(innerHeight - 940 * K) / 2}px) scale(${K})`; }
  addEventListener('resize', fit); fit();
  const toBoard = (cx, cy) => { const r = board.getBoundingClientRect(); return [(cx - r.left) / K, (cy - r.top) / K]; };

  /* ---------- staat ---------- */
  let s = null, shown = null, mode = 'ai', busy = true, stage = null;
  const human = p => mode === 'hot' || p === 0;
  const owner = () => mode === 'ai' ? 0 : s.turn;
  let handHidden = false;

  /* ---------- HUD ---------- */
  function plaqueHTML(p) {
    const q = shown.pl[p], who = mode === 'ai' ? (p ? 'computer' : 'jij') : 'speler ' + (p + 1);
    const r = (cls, color, label, key, prodKey) => `<div class="row" data-k="${key}"><i style="background:${color}"></i>${label}<span>${q[key]}</span><small>+${q[prodKey]}</small></div>`;
    return `<div class="tab"></div><b class="nm">${NAMES[p]}<em>${who}</em></b>
      <div class="row big" data-k="cit"><i class="sq"></i>Citadel<span>${Math.min(100, q.cit)}</span><small></small></div>
      <div class="row big" data-k="bas"><i class="sq" style="background:#e5dcc4"></i>Bastion<span>${q.bas}</span><small></small></div>
      ${r('', RC.stone, 'Stone', 'stone', 'masons')}${r('', RC.arcana, 'Arcana', 'arcana', 'alch')}${r('', RC.arms, 'Arms', 'arms', 'barracks')}`;
  }
  function renderHud() {
    [0, 1].forEach(p => { const pl = $('pl' + p); pl.innerHTML = plaqueHTML(p); pl.style.setProperty('--tc', Stage.TEAM[p]); pl.classList.toggle('on', s && s.turn === p && s.winner == null); });
  }
  function blink(p, key, txt, up = true) {
    const row = $('pl' + p).querySelector(`[data-k="${key}"]`); if (!row) return;
    row.classList.remove('blink', 'up', 'down'); void row.offsetWidth; row.classList.add('blink', up ? 'up' : 'down');
    if (txt) { const f = document.createElement('div'); f.className = 'pfloat'; f.textContent = txt; f.style.top = row.offsetTop + 'px'; $('pl' + p).appendChild(f); setTimeout(() => f.remove(), 1000); }
  }
  function banner(txt) { const b = $('banner'); b.querySelector('span').textContent = txt; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function turnText() {
    if (s.winner != null) return 'Einde';
    const p = s.turn;
    if (mode === 'ai') return p === 0 ? `Ronde ${s.round} · jouw beurt` : 'Blauw is aan zet…';
    return `Ronde ${s.round} · ${NAMES[p]} is aan zet`;
  }
  const logLines = [];
  function log(t) { logLines.unshift(t); logLines.length = Math.min(logLines.length, 2); $('log').innerHTML = logLines.join(' · '); }

  /* ---------- hand ---------- */
  const fanPos = (i, n) => { const o = i - (n - 1) / 2; return { x: 640 + o * 138 - 80, y: 690 + o * o * 4, r: o * 3.2 }; };
  function renderHand(fresh = 0) {
    handEl.innerHTML = '';
    if (handHidden || !s) return;
    const p = owner(), hand = s.hands[p], n = hand.length;
    hand.forEach((id, i) => {
      const can = CW.canPlay(s, p, i), cd = CW.card(id), c = el(cardHTML(id, can ? 0 : Math.max(1, cd.cost - s.pl[p][cd.res]))), f = fanPos(i, n);
      c.style.left = f.x + 'px'; c.style.top = f.y + 'px'; c.style.setProperty('--r', f.r + 'deg');
      c.dataset.i = i; handEl.appendChild(c); hookCard(c, i);
      if (i >= n - fresh) c.animate([{ transform: `translate(${1150 - f.x}px,${760 - f.y}px) rotate(20deg) scale(.6)` }, { transform: `translate(${(1150 - f.x) / 2}px,-60px) rotate(-8deg)` }, { transform: `rotate(${f.r}deg)` }], { duration: 420, delay: (i - (n - fresh)) * 120, easing: 'steps(4)', fill: 'backwards' });
    });
    handEl.classList.toggle('wait', !canAct());
  }
  const canAct = () => s && !busy && s.winner == null && human(s.turn) && !handHidden;

  function hookCard(c, i) {
    const base = () => `rotate(${c.style.getPropertyValue('--r')})`;
    c.onmouseenter = () => { if (!canAct() || c.classList.contains('dragging')) return; Sfx.card(); c.animate([{ transform: base() }, { transform: 'translateY(-40px) rotate(-3deg) scale(1.12)' }, { transform: 'translateY(-30px) rotate(1deg) scale(1.1)' }], { duration: 240, easing: 'steps(3)', fill: 'forwards' }); c.style.zIndex = 5; };
    c.onmouseleave = () => { if (c.classList.contains('dragging')) return; c.getAnimations().forEach(a => a.cancel()); c.style.zIndex = ''; };
    c.oncontextmenu = e => { e.preventDefault(); if (canAct()) choose({ type: 'discard', idx: i }, c); };
    c.onpointerdown = e => {
      if (!canAct() || e.button !== 0) return;
      const [sx, sy] = toBoard(e.clientX, e.clientY); let drag = false;
      c.setPointerCapture(e.pointerId);
      c.onpointermove = m => {
        const [x, y] = toBoard(m.clientX, m.clientY), dx = x - sx, dy = y - sy;
        if (!drag && Math.hypot(dx, dy) > 8) { drag = true; c.getAnimations().forEach(a => a.cancel()); c.classList.add('dragging'); }
        if (drag) { c.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 40}deg) scale(1.08)`; slot.classList.toggle('over', overSlot(m)); }
      };
      c.onpointerup = m => {
        c.onpointermove = c.onpointerup = null;
        if (!drag) return choose({ type: 'play', idx: i }, c);
        slot.classList.remove('over'); c.classList.remove('dragging');
        const [, y] = toBoard(m.clientX, m.clientY);
        if (overSlot(m)) choose({ type: 'discard', idx: i }, c);
        else if (y - sy < -140) choose({ type: 'play', idx: i }, c);
        else c.style.transform = '';
      };
    };
  }
  function overSlot(e) { const r = slot.getBoundingClientRect(); return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20; }

  /* ---------- kaart op tafel ---------- */
  const TABLE = { x: 560, y: 130 };
  async function toTable(c, fromAI) {
    // vanuit de hand: element verhuist naar #table op dezelfde plek
    let x0, y0, r0 = 0;
    if (c && !fromAI) { x0 = parseFloat(c.style.left); y0 = parseFloat(c.style.top); r0 = parseFloat(c.style.getPropertyValue('--r')) || 0; const t = c.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); if (t) { x0 += +t[1]; y0 += +t[2]; } }
    else { x0 = TABLE.x + 40; y0 = -280; r0 = -12; }
    c.getAnimations().forEach(a => a.cancel());
    c.style.cssText = c.getAttribute('style').replace(/transform:[^;]*;?/, '') + `;left:${TABLE.x}px;top:${TABLE.y}px;transform:scale(1.25);transform-origin:50% 50%;z-index:1`;
    c.classList.remove('dragging'); c.onpointerdown = c.onmouseenter = c.onmouseleave = null;
    tableEl.appendChild(c); Sfx.swish();
    await c.animate([{ transform: `translate(${x0 - TABLE.x}px,${y0 - TABLE.y}px) rotate(${r0}deg) scale(1)` }, { transform: `translate(${(x0 - TABLE.x) * .4}px,${(y0 - TABLE.y) * .4 - 40}px) rotate(-12deg) scale(1.2)` }, { transform: 'rotate(4deg) scale(1.32)' }, { transform: 'scale(1.25)' }], { duration: 560, easing: 'steps(6)' }).finished;
  }
  async function offTable(c, discard) {
    if (!c) return;
    const fr = discard
      ? [{ transform: 'scale(1.25)' }, { transform: `translate(${28 - TABLE.x - 24}px,${738 - TABLE.y - 45}px) rotate(-20deg) scale(.66)`, opacity: 1 }, { transform: `translate(${28 - TABLE.x - 24}px,${738 - TABLE.y - 45}px) rotate(-8deg) scale(.6)`, opacity: 0 }]
      : [{ transform: 'scale(1.25)' }, { transform: 'translateY(-40px) rotate(-8deg) scale(.8)', opacity: .8 }, { transform: 'translateY(-90px) rotate(6deg) scale(.4)', opacity: 0 }];
    await c.animate(fr, { duration: 520, easing: 'steps(5)', fill: 'forwards' }).finished;
    c.remove();
  }

  /* ---------- gebeurtenissen afspelen ---------- */
  async function runEvents(ev, srcCard) {
    let onTable = null, wasDiscard = false, coin = false;
    for (const e of ev) {
      switch (e.k) {
        case 'turn': banner(turnText()); break;
        case 'res': shown.pl[e.p][e.r] = e.v; renderHud(); blink(e.p, e.r, e.income ? null : (e.d > 0 ? '+' : '−') + Math.abs(e.d), e.d > 0);
          if (e.income) { if (!coin) { Sfx.coin(); coin = true; } } else await wait(160); break;
        case 'prod': {
          shown.pl[e.p][e.r] = e.v; renderHud();
          const row = CW.RES.find(r => CW.PROD[r] === e.r);
          blink(e.p, row, (e.d > 0 ? '+' : '−') + Math.abs(e.d) + ' ' + CW.PROD_NAME[e.r], e.d > 0); Sfx[e.d > 0 ? 'thud' : 'crumble'](3); await wait(520); break;
        }
        case 'cit': case 'bas': {
          shown.pl[e.p][e.k] = e.v;
          if (e.d > 0) await Stage.grow(stage, e.p, e.k, e.d, e.v); else { await Stage.shrink(stage, e.p, e.k, e.d, e.v); if (e.d <= -8) Sfx.yelp(); }
          renderHud(); blink(e.p, e.k, null, e.d > 0); break;
        }
        case 'hit': await Stage.hit(stage, e.p, e.via, e.at); break;
        case 'quake': await Stage.quake(stage); break;
        case 'swap': shown.pl[0].bas = e.v[0]; shown.pl[1].bas = e.v[1]; await Stage.swap(stage, e.v); renderHud(); break;
        case 'play': case 'discard': {
          const c = srcCard || el(cardHTML(e.id, false));
          wasDiscard = e.k === 'discard';
          log(`${NAMES[e.p]} ${wasDiscard ? 'legt' : 'speelt'} <b>${CW.card(e.id).name}</b>${wasDiscard ? ' af' : ''}`);
          await toTable(c, !srcCard); onTable = c;
          if (wasDiscard) { c.insertAdjacentHTML('beforeend', '<div class="stamp">afgelegd</div>'); Sfx.thud(); await wait(450); }
          else if (!srcCard) {  // kaart van de computer: even groot tonen
            banner(`${NAMES[e.p]} speelt ${CW.card(e.id).name}`);
            await c.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1.55)' }], { duration: 240, easing: 'steps(3)', fill: 'forwards' }).finished;
            await wait(1100);
            await c.animate([{ transform: 'scale(1.55)' }, { transform: 'scale(1.25)' }], { duration: 200, easing: 'steps(2)', fill: 'forwards' }).finished;
          } else await wait(250);
          break;
        }
        case 'again': banner('Nog een kaart!'); await wait(500); break;
        case 'deny': Sfx.deny(); break;
      }
    }
    if (onTable) await offTable(onTable, wasDiscard);
  }

  /* ---------- beurtverloop ---------- */
  async function choose(a, cardEl) {
    if (!canAct() && !(mode === 'ai' && s.turn === 1 && !cardEl)) return;
    if (a.type === 'play' && !CW.canPlay(s, s.turn, a.idx)) {
      Sfx.deny(); cardEl && cardEl.animate([{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 240, easing: 'steps(4)' });
      if (cardEl) cardEl.style.transform = '';
      return;
    }
    busy = true; handEl.classList.add('wait');
    const p = s.turn, before = s.hands[p].length;
    const r = CW.act(s, a);
    await runEvents(r.ev, human(p) ? cardEl : null);
    s = r.s; shown = JSON.parse(JSON.stringify(s));
    renderHud();
    if (s.winner != null) return end();
    if (s.again) { busy = false; renderHand(human(p) ? 1 : 0); banner(turnText()); return next(); }
    const fresh = s.hands[p].length - (before - 1);
    if (mode === 'ai') renderHand(p === 0 ? fresh : 0);
    if (mode === 'hot') { handHidden = true; renderHand(); await pass(s.turn); handHidden = false; }
    await startTurn(mode === 'hot' ? s.hands[s.turn].length : 0);
  }
  async function startTurn(freshAll) {
    busy = true;
    const r = CW.income(s);
    await runEvents(r.ev);
    s = r.s; shown = JSON.parse(JSON.stringify(s)); renderHud();
    await wait(450);
    if (s.winner != null) return end();
    busy = false; banner(turnText());
    if (human(s.turn)) renderHand(freshAll); else handEl.classList.add('wait');
    next();
  }
  async function next() {
    if (mode === 'ai' && s.turn === 1 && s.winner == null) {
      busy = true; handEl.classList.add('wait');
      await wait(900);
      await choose(CW.aiChoose(s), null);
    }
  }

  /* ---------- panelen ---------- */
  function show(id, html) { const o = $(id); o.querySelector('.panel').innerHTML = html; o.classList.add('show'); return o; }
  const hide = id => $(id).classList.remove('show');
  function pass(p) {
    return new Promise(res => {
      const o = show('ov', `<h1>${NAMES[p]}</h1><h2>is aan de beurt</h2><p style="text-align:center">Geef de muis door. ${NAMES[1 - p]} kijkt even weg.</p><div class="btns"><button class="${p ? 'blue' : 'red'}">Ik ben ${NAMES[p]} · toon mijn kaarten</button></div>`);
      o.querySelector('button').onclick = () => { hide('ov'); res(); };
    });
  }
  async function end() {
    busy = true; renderHand(); banner('Einde');
    const w = s.winner, l = 1 - w;
    if (s.pl[l].cit <= 0) await Stage.collapse(stage, l);
    const youWin = mode === 'hot' || w === 0;
    youWin ? Sfx.fanfare() : Sfx.sad();
    const title = mode === 'ai' ? (w === 0 ? 'Gewonnen!' : 'Verloren') : `${NAMES[w]} wint!`;
    const o = show('ov', `<h1>${title}</h1><h2>${s.why} · ronde ${s.round}</h2><p class="win">${NAMES[0]} ${Math.min(100, s.pl[0].cit)} · ${NAMES[1]} ${Math.min(100, s.pl[1].cit)}</p><div class="btns"><button data-a="again">Nog een keer</button><button data-a="menu">Menu</button></div>`);
    o.querySelector('[data-a=again]').onclick = () => { hide('ov'); start(mode, s.opts.resWin); };
    o.querySelector('[data-a=menu]').onclick = menu;
  }
  function menu() {
    const wasBusy = busy; busy = true;
    const o = show('ov', `<h1>Citadel Wars</h1><h2>een beleg in knipsels</h2>
      <p>Bouw je Citadel tot <b>100</b> of breek die van de vijand af tot <b>0</b>. Elke beurt speel je één kaart (betaal met Stone, Arcana of Arms) of leg er één af.</p>
      <ul><li>Masons, Alchemists en Barracks leveren elke beurt grondstoffen.</li><li>Schade raakt eerst je Bastion, de rest de Citadel. Directe schade gaat er recht doorheen.</li><li>Klik een kaart om te spelen. Afleggen: rechtsklik, of sleep naar het vak linksonder.</li></ul>
      <label><input type="checkbox" id="resWin"${s && s.opts.resWin ? ' checked' : ''}> variant: ook winst met 300 van elke grondstof</label>
      <div class="btns"><button data-m="ai" class="red">Tegen de computer</button><button data-m="hot">Met z'n tweeën · één scherm</button>${s && s.winner == null ? '<button data-m="back">Verder spelen</button>' : ''}</div>
      <p class="credits">Gravures: publiek domein, Wikimedia Commons (Rijksmuseum, Pearson Scott Foresman, Viollet-le-Duc, Jost Amman, Bruegel). Zie assets/engravings/CREDITS.md.</p>`);
    o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      if (b.dataset.m === 'back') { hide('ov'); busy = wasBusy; renderHand(); return; }
      hide('ov'); start(b.dataset.m, $('resWin').checked);
    });
  }
  async function start(m, resWin) {
    mode = m; s = CW.newGame({ resWin }); shown = JSON.parse(JSON.stringify(s));
    logLines.length = 0; $('log').innerHTML = '';
    if (stage) stage.remove();
    stage = Stage.create([s.pl[0].cit, s.pl[1].cit], [s.pl[0].bas, s.pl[1].bas]);
    board.prepend(stage);
    tableEl.innerHTML = ''; renderHud();
    handHidden = mode === 'hot'; renderHand();
    if (mode === 'hot') { await pass(0); handHidden = false; }
    await startTurn(CW.HAND);
  }

  /* ---------- knoppen ---------- */
  $('pile').innerHTML = backHTML() + backHTML() + backHTML();
  $('bMenu').onclick = () => menu();
  const setMute = () => $('bSound').textContent = Sfx.muted ? '🔇 geluid uit' : '🔊 geluid aan';
  $('bSound').onclick = () => { Sfx.toggle(); setMute(); }; setMute();

  // eerste toneel als decor achter het menu
  s = CW.newGame(); shown = JSON.parse(JSON.stringify(s));
  stage = Stage.create([20, 20], [10, 10]); board.prepend(stage); renderHud(); s = null;
  menu();
})();
