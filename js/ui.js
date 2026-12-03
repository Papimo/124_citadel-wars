/* Citadel Wars · besturing: hand, HUD, beurtverloop, computer, panelen. */
(() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), handEl = $('hand'), tableEl = $('table'), slot = $('slot');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const NAMES = ['Rood', 'Blauw'];
  const RC = { stone: '#857a6a', arcana: '#6a3f92', arms: '#3e444c' }; // grondstof (kosten-ruit, HUD)
  // rol bepaalt de randkleur: a = aanval, v = verdediging, p = productie (2 letters = gedeelde rand)
  const ROLE_ORDER = { a: 0, v: 1, p: 2 }, ROLE_NAME = { a: 'Aanval', v: 'Verdediging', p: 'Productie' };
  const ROLEC = { a: '#a31d24', v: '#2f5b78', p: '#5d7330' };
  const ROLE = {
    bricklayer: 'v', quarry: 'p', parapet: 'v', foundations: 'v', scaffolding: 'v', tremor: 'a', architect: 'vp', shiftwork: 'v',
    prism: 'v', aether: 'p', bolt: 'a', shatter: 'a', transmute: 'p', surge: 'vp', sabotage: 'a', meteor: 'a',
    skirmish: 'a', drums: 'p', ram: 'a', pillage: 'ap', volley: 'a', sapper: 'a', assassin: 'a', siege: 'a',
  };
  // effecttekst met symbolen: regels gescheiden door |, '!' = bij de vijand (rode inkt), '*' = bij beide, {x} = symbool + woord
  const FX = {
    bricklayer: '+3 {cit}|+1 {bas}', quarry: '+1 {masons}', parapet: '+6 {bas}',
    foundations: '{bas} op 0: +6|anders +3', scaffolding: '+8 {cit}|+4 {bas}', tremor: '*−5 {bas} beide',
    architect: '+10 {cit} +5 {bas}|+1 {masons}', shiftwork: '{swap} de twee|{bas} om',
    prism: '+1 {cit}|{draw} +1 · {again}', aether: '+1 {alch}', bolt: '!{dmg} 8 → {cit}', shatter: '!−8 {bas}',
    transmute: '−5 {stone}|+10 {arcana}', surge: '+8 {cit}|+1 {alch}', sabotage: '!−1 {alch}|!−5 {arcana}', meteor: '!−12 {cit}|!−6 {bas}',
    skirmish: '!{dmg} 4', drums: '+1 {barracks}', ram: '!{dmg} 6|!+3 als er {bas} staat', pillage: '{steal} 4 {stone}{arcana}{arms}',
    volley: '!{dmg} 10', sapper: '!{dmg} 5 → {cit}|−2 {bas}', assassin: '!−1 {masons}|!{dmg} 4', siege: '!{dmg} 16|!−4 {stone}',
  };
  const WORD = { cit: 'Citadel', bas: 'Bastion', dmg: 'schade', masons: 'Masons', alch: 'Alchemists', barracks: 'Barracks', stone: 'Stone', arcana: 'Arcana', arms: 'Arms', draw: 'trek', again: 'nog een beurt', swap: 'wissel', steal: 'steel' };
  const ICONS = {
    cit: 'M4.5 15V6.5h-1v-4h2V4H7V2.5h2V4h1.5V2.5h2v4h-1V15ZM7 15v-2.5a1 1 0 0 1 2 0V15M2.5 15h11',
    bas: 'M1.5 14.5v-7h2.5v2h2v-2h4v2h2v-2h2.5v7ZM1.5 12h13M5 12v2.5M11 12v2.5M8 9.5V12',
    dmg: 'M13.5 2.5 6.2 9.8M13.5 2.5l-.6 2.6M13.5 2.5l-2.6.6M4 8l4 4M5.2 10.8l-2.7 2.7',
    masons: 'M2.5 13.5l6.2-6.2M7 3.5l5.5 5.5 1.5-1.5L8.5 2Z',
    alch: 'M6 1.8h4M6.8 1.8v4.6L3.2 13a1 1 0 0 0 .9 1.5h7.8a1 1 0 0 0 .9-1.5L9.2 6.4V1.8M4.7 10.8h6.6',
    barracks: 'M2.8 11.5a5.2 5.2 0 0 1 10.4 0v2H2.8ZM8 6.3V2.2M6 2.2h4M6.2 13.5v-2.3h3.6v2.3',
    stone: 'M1.8 6 8 3l6.2 3L8 9ZM1.8 6v5L8 14l6.2-3V6M8 9v5',
    arcana: 'M8 1.5 12.8 6 8 14.5 3.2 6ZM3.2 6h9.6M6 6l2 8.5L10 6M6 6l2-4.5L10 6',
    arms: 'M8 1.5 10.6 6H5.4ZM8 6v8.5M5.2 11.5h5.6',
    draw: 'M3.5 2.5h6.5v10H3.5ZM10 4.5h2.5v10h-7v-2',
    again: 'M12.8 8.5A4.8 4.8 0 1 1 11.2 4.5M11.8 1.6l-.6 2.9-2.9-.4',
    swap: 'M2.5 5.5h10.5l-2.4-2.4M13.5 10.5H3l2.4 2.4',
    steal: 'M13.5 8H3M6 5 3 8l3 3M13.5 3v10',
  };
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute"><defs>${Object.entries(ICONS).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 16 16"><path d="${d}"/></symbol>`).join('')}</defs></svg>`);
  const ico = k => `<svg class="ic"><use href="#i-${k}"/></svg>`;
  function fxHTML(id) {
    return FX[id].split('|').map(l => {
      let cls = '';
      if (l[0] === '!') { cls = 'op'; l = l.slice(1); } else if (l[0] === '*') { cls = 'both'; l = l.slice(1); }
      return `<div class="${cls}">${l.replace(/\{(\w+)\}/g, (_, k) => `${ico(k)}<span class="w">${WORD[k]}</span>`).replace(/([+−-]?\d+)/g, '<b>$1</b>')}</div>`;
    }).join('');
  }
  const IMG = 'assets/engravings/';
  // gravure per kaart: [bestand, background-size, background-position]
  const ART = {
    bricklayer: ['c-bricklayer.jpg', '150%', '50% 45%'], quarry: ['c-quarry.jpg', '150%', '50% 45%'], parapet: ['c-parapet.png', '115%', '50% 30%'],
    foundations: ['c-foundations.jpg', '125%', '50% 40%'], scaffolding: ['c-scaffolding.jpg', '150%', '50% 45%'], tremor: ['c-tremor.jpg', '150%', '50% 45%'],
    architect: ['c-architect.jpg', '190%', '50% 30%'], shiftwork: ['c-shiftwork.png', '150%', '40% 8%'],
    prism: ['c-prism.jpg', '150%', '50% 45%'], aether: ['c-aether.png', '150%', '50% 45%'], bolt: ['lightning-bolt.jpg', '250%', '52% 24%'],
    shatter: ['c-shatter.jpg', '165%', '50% 50%'], transmute: ['c-transmute.jpg', '157%', '50% 45%'], surge: ['c-surge.jpg', '110%', '50% 45%'],
    sabotage: ['c-sabotage.jpg', '165%', '50% 45%'], meteor: ['c-meteor.jpg', '150%', '50% 45%'],
    skirmish: ['c-skirmish.jpg', '213%', '50% 45%'], drums: ['c-drums.jpg', '103%', '50% 45%'], ram: ['c-ram.jpg', '160%', '50% 45%'],
    pillage: ['c-pillage.jpg', '220%', '45% 55%'], volley: ['c-volley.jpg', '162%', '50% 45%'], sapper: ['c-sapper.jpg', '351%', '42% 46%'],
    assassin: ['c-assassin.jpg', '150%', '50% 45%'], siege: ['c-siege.jpg', '150%', '50% 45%'],
  };
  const RIB = `<svg viewBox="0 0 160 23" preserveAspectRatio="none"><path d="M0.6 0.6 H159.4 L151 11.5 L159.4 22.4 H0.6 L9 11.5Z" fill="#f5e9cd" stroke="#2a1c0e" stroke-width="1.25" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='.22' intercept='.8'/><feFuncG type='linear' slope='.22' intercept='.8'/><feFuncB type='linear' slope='.22' intercept='.8'/></feComponentTransfer></filter><rect width='200' height='200' filter='url(%23g)'/></svg>`)}")`;
  document.documentElement.style.setProperty('--grain', GRAIN);
  $('banner').insertAdjacentHTML('afterbegin', RIB);

  function roman(n) { const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let o = ''; for (const [v, r] of m) while (n >= v) { o += r; n -= v; } return o || '0'; }
  const RN = { stone: 'Stone', arcana: 'Arcana', arms: 'Arms' };
  // un = tekort aan grondstof (0/undefined = betaalbaar)
  function cardHTML(id, un, tip) {
    const c = CW.card(id), [f, sz, pos] = ART[id], r = ROLE[id];
    const st = `--rc:${ROLEC[r[0]]};--rc2:${ROLEC[r[1] || r[0]]};--resc:${RC[c.res]}`;
    return `<div class="card cv${un ? ' un' : ''}${r.length > 1 ? ' dual' : ''}" style="${st}"><div class="in"><div class="num">${roman(c.cost)}</div><div class="pic"><div class="img" style="background-image:url(${IMG}${f});background-size:${sz};background-position:${pos}"></div></div><div class="tx sym"><div>${fxHTML(id)}</div></div></div><div class="rib">${RIB}<span${c.name.length > 15 ? ' class="long"' : ''}>${c.name}</span></div><div class="cost fill"><span>${c.cost}</span></div>${un ? `<div class="lbl">nog ${un} ${RN[c.res]} nodig</div>` : ''}${tip ? `<div class="tip"><em>${r.split('').map(x => ROLE_NAME[x]).join(' + ')} · ${c.cost} ${RN[c.res]}</em>${c.tx}</div>` : ''}</div>`;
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
    const r = (cls, color, label, key, prodKey) => `<div class="row" data-k="${key}"><i class="res" style="color:${color}">${ico(key)}</i>${label}<span>${q[key]}</span><small>+${q[prodKey]}</small></div>`;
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
    // weergave gesorteerd op rol (aanval, verdediging, productie), dan kosten; i blijft de echte plek in de hand
    const order = hand.map((id, i) => i).sort((a, b) => ROLE_ORDER[ROLE[hand[a]][0]] - ROLE_ORDER[ROLE[hand[b]][0]] || CW.card(hand[a]).cost - CW.card(hand[b]).cost || a - b);
    let k = 0;
    order.forEach((i, j) => {
      const id = hand[i], can = CW.canPlay(s, p, i), cd = CW.card(id), c = el(cardHTML(id, can ? 0 : Math.max(1, cd.cost - s.pl[p][cd.res]), true)), f = fanPos(j, n);
      c.style.left = f.x + 'px'; c.style.top = f.y + 'px'; c.style.setProperty('--r', f.r + 'deg');
      c.dataset.i = i; handEl.appendChild(c); hookCard(c, i);
      if (i >= n - fresh) c.animate([{ transform: `translate(${1150 - f.x}px,${760 - f.y}px) rotate(20deg) scale(.6)` }, { transform: `translate(${(1150 - f.x) / 2}px,-60px) rotate(-8deg)` }, { transform: `rotate(${f.r}deg)` }], { duration: 420, delay: (k++) * 120, easing: 'steps(4)', fill: 'backwards' });
    });
    handEl.classList.toggle('wait', !canAct());
  }
  const canAct = () => s && !busy && s.winner == null && human(s.turn) && !handHidden;

  let lastPointer = 'mouse';
  function hookCard(c, i) {
    const base = () => `rotate(${c.style.getPropertyValue('--r')})`;
    c.onmouseenter = () => { if (!canAct() || c.classList.contains('dragging')) return; Sfx.card(); c.animate([{ transform: base() }, { transform: 'translateY(-40px) rotate(-3deg) scale(1.12)' }, { transform: 'translateY(-30px) rotate(1deg) scale(1.1)' }], { duration: 240, easing: 'steps(3)', fill: 'forwards' }); c.style.zIndex = 5; };
    c.onmouseleave = () => { if (c.classList.contains('dragging')) return; c.getAnimations().forEach(a => a.cancel()); c.style.zIndex = ''; };
    c.oncontextmenu = e => { e.preventDefault(); if (lastPointer !== 'touch' && canAct()) choose({ type: 'discard', idx: i }, c); };
    c.onpointerdown = e => {
      lastPointer = e.pointerType;
      document.querySelectorAll('#hand .card.showtip').forEach(x => x !== c && x.classList.remove('showtip'));
      if (!canAct() || e.button !== 0) return;
      const [sx, sy] = toBoard(e.clientX, e.clientY); let drag = false, held = false;
      const lp = e.pointerType === 'touch' ? setTimeout(() => { held = true; c.classList.add('showtip'); }, 450) : 0;
      c.setPointerCapture(e.pointerId);
      c.onpointermove = m => {
        const [x, y] = toBoard(m.clientX, m.clientY), dx = x - sx, dy = y - sy;
        if (!drag && Math.hypot(dx, dy) > 8) { drag = true; clearTimeout(lp); c.classList.remove('showtip'); c.getAnimations().forEach(a => a.cancel()); c.classList.add('dragging'); }
        if (drag) { c.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 40}deg) scale(1.08)`; slot.classList.toggle('over', overSlot(m)); }
      };
      c.onpointerup = m => {
        c.onpointermove = c.onpointerup = null; clearTimeout(lp);
        if (held) return;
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
      <ul><li>Masons, Alchemists en Barracks leveren elke beurt grondstoffen.</li><li>Schade raakt eerst je Bastion, de rest de Citadel. Directe schade gaat er recht doorheen.</li><li>Klik een kaart om te spelen. Afleggen: rechtsklik, of sleep naar het vak linksonder.</li><li>Muis even stil op een kaart (touch: lang drukken) = uitleg in woorden. Rode inkt = effect bij de vijand.</li></ul>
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
