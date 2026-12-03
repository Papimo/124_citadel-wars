/* Citadel Wars · toneel T1 "Knipsels op lucht" (uit design/verfijning.html, zie design/stijlgids.md).
   Stage.create() → div; Stage.set/grow/shrink/hit/... animeren. Alles in viewBox 1600×900. */
const Stage = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const G = 770, EK = 4, ETHIN = .4;
  const EIMG = window.CW_EIMG || 'assets/engravings/'; // ontwerppagina's in design/ zetten ../
  const IM = { turret: ['st-turret.png', 960, 1898], treb: ['st-trebuchet.png', 612, 1024], putto: ['st-putto.jpg', 1280, 834], apple: ['st-apple.png', 960, 896], ruin: ['st-ruins.png', 960, 1129], cumulus: ['st-cumulus.png', 1280, 907] };
  const CR = {
    crownL: [.135, .098, .42, .152], bodyL: [.135, .152, .42, .30],
    crownR: [.522, .098, .795, .152], bodyR: [.522, .152, .795, .30],
    wall: [.20, .152, .36, .30], wallTop: [.20, .098, .36, .152],
    treb: [0, .1, .97, .915], putto: [.01, .17, .99, .9], apple: [0, 0, 1, 1], ruin: [0, .02, 1, .98],
    brick: [.43, .2, .51, .24], chunk: [.16, .2, .26, .26],
  };
  const S = { sky: ['#e7ecd8', '#b9dcd8'], far: '#d9cfa8', near: '#c9b98a', ground: '#b9a473', ink: '#3a2716', inkPaper: '#f6eedb', paper: '#f3e9d2', rough: 2.5, sh: [3, 5, 1, .28], ow: 1.6, hatch: .35 };
  const TEAM = ['#c0392b', '#2a5aa8'];
  const TX = [300, 1300];
  let UID = 0;

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const img = k => { const [f, w, h] = IM[k]; return `<image href="${EIMG + f}" width="${w}" height="${h}" preserveAspectRatio="none"/>`; };
  const vb = (k, [a, b, c, d]) => { const [, w, h] = IM[k]; return `${a * w} ${b * h} ${(c - a) * w} ${(d - b) * h}`; };
  const px = (k, c) => { const [, w, h] = IM[k]; return [(c[2] - c[0]) * w, (c[3] - c[1]) * h]; };
  const crop = (k, c, X, Y, W, H, extra = '') => `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${vb(k, c)}" preserveAspectRatio="none">${img(k)}${extra}</svg>`;
  const cover = (k, list) => { const [, w, h] = IM[k]; return list.map(([a, b, c, d]) => `<rect x="${a * w}" y="${b * h}" width="${(c - a) * w}" height="${(d - b) * h}" fill="#fff"/>`).join(''); };

  const TW = 160, TK = TW / px('turret', CR.bodyL)[0], CROWN = px('turret', CR.crownL)[1] * TK;
  const BW = 180, WK = 90 / px('turret', CR.wall)[0], WT = px('turret', CR.wallTop)[1] * WK;
  const basX = p => TX[p] + (p ? -1 : 1) * 290; // los van de toren, aan de kant van de strijd
  const basH = b => b > 0 ? Math.max(24, Math.min(100, b) * EK) : 0; // zelfde schaal als de toren
  const towerTop = c => G - Math.max(0, Math.min(100, c)) * EK - CROWN;

  /* gravure → sepia-inkt, dunnere lijnen, uitgeknipt op papier met schaduw */
  function filter(id, s, o = {}) {
    const ink = hex(s.ink), pap = hex(s.inkPaper), lv = o.lev || [1, 0];
    const row = i => { const d = pap[i] - ink[i]; return `${d * .3} ${d * .59} ${d * .11} 0 ${ink[i]}`; };
    const thin = Math.max(0, ETHIN * (o.thinK ?? 1));
    return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="125%" color-interpolation-filters="sRGB">
   <feComponentTransfer in="SourceGraphic" result="lv">${['R', 'G', 'B'].map(c => `<feFunc${c} type="linear" slope="${lv[0]}" intercept="${lv[1]}"/>`).join('')}</feComponentTransfer>
   ${thin > 0 ? `<feMorphology in="lv" operator="dilate" radius="${thin}" result="th"/>` : `<feOffset in="lv" result="th"/>`}
   <feColorMatrix in="th" type="matrix" values="${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0" result="tint"/>
   <feColorMatrix in="lv" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.3 -.59 -.11 0 1" result="ia"/>
   <feComposite in="ia" in2="SourceAlpha" operator="in" result="ia2"/>
   <feGaussianBlur in="ia2" stdDeviation="${o.blur || 6}" result="bl"/>
   <feComponentTransfer in="bl" result="blob"><feFuncA type="linear" slope="40" intercept="${-40 * (o.th || .06)}"/></feComponentTransfer>
   <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${o.seed || 3}" result="n"/>
   <feDisplacementMap in="blob" in2="n" scale="${s.rough}" xChannelSelector="R" yChannelSelector="G" result="br"/>
   <feFlood flood-color="${s.paper}" result="pf"/><feComposite in="pf" in2="br" operator="in" result="pp"/>
   <feBlend in="tint" in2="pp" mode="multiply" result="pic"/>
   <feComposite in="pic" in2="br" operator="in" result="cut"/>
   <feDropShadow in="cut" dx="${s.sh[0]}" dy="${s.sh[1]}" stdDeviation="${s.sh[2]}" flood-color="#1a0f05" flood-opacity="${s.sh[3]}"/></filter>`;
  }
  function tornClip() { const pts = [], n = 40; for (let i = 0; i <= n; i++) pts.push(`${i / n * 100}% ${Math.random() * 2.2}%`); for (let i = 0; i <= n; i++) pts.push(`${100 - Math.random() * 1.3}% ${i / n * 100}%`); for (let i = n; i >= 0; i--) pts.push(`${i / n * 100}% ${100 - Math.random() * 2.2}%`); for (let i = n; i >= 0; i--) pts.push(`${Math.random() * 1.3}% ${i / n * 100}%`); return `polygon(${pts.join(',')})`; }

  function cloud(x, y, sc, delay) {
    return `<g transform="translate(${x} ${y}) scale(${sc})"><g class="cw-cloud" style="animation-delay:${delay}s">
   <path d="M0 40 C-10 10 30 -5 45 15 C55 -15 105 -12 110 18 C135 5 160 25 150 45 C160 60 140 72 120 66 L10 66 C-15 66 -18 48 0 40Z" fill="#fffdf6" stroke="${S.ink}" stroke-width="${S.ow / sc}" stroke-linejoin="round"/>
   <path d="M14 58 H128 M24 50 H40 M112 52 H138" stroke="${S.ink}" stroke-width="${.8 / sc}" opacity=".55"/></g></g>`;
  }
  /* toren = kroon + zoveel lijfsegmenten als nodig; bastion = muurtegel, herhaald */
  function tower(u, p, cit, bas) {
    const side = p ? -1 : 1, x = TX[p], cw = p ? CR.crownR : CR.crownL, bw = p ? CR.bodyR : CR.bodyL, col = TEAM[p];
    const tile = px('turret', bw)[1] * TK, top = G - Math.max(0, Math.min(100, cit)) * EK, ctop = top - CROWN + 1;
    const bx = basX(p), bh = basH(bas), wh = px('turret', CR.wall)[1] * WK;
    let o = `<defs><pattern id="tb${u}${p}" patternUnits="userSpaceOnUse" x="${x - TW / 2}" y="${G}" width="${TW}" height="${tile}" viewBox="${vb('turret', bw)}" preserveAspectRatio="none">${img('turret')}</pattern>
   <pattern id="wb${u}${p}" patternUnits="userSpaceOnUse" x="${bx - BW / 2}" y="${G}" width="90" height="${wh}" viewBox="${vb('turret', CR.wall)}" preserveAspectRatio="none">${img('turret')}</pattern>
   <pattern id="wt${u}${p}" patternUnits="userSpaceOnUse" x="${bx - BW / 2}" y="${G - bh - WT}" width="90" height="${WT}" viewBox="${vb('turret', CR.wallTop)}" preserveAspectRatio="none">${img('turret')}</pattern></defs>`;
    if (bh) {
      o += `<g class="bas"><g filter="url(#ef${u}w)"><rect x="${bx - BW / 2}" y="${G - bh}" width="${BW}" height="${bh + 20}" fill="url(#wb${u}${p})"/><rect x="${bx - BW / 2}" y="${G - bh - WT}" width="${BW}" height="${WT}" fill="url(#wt${u}${p})"/></g>`;
      o += plaque(bx, G - bh - WT - 34, bas, col) + `</g>`;
    } else o += plaque(bx, G - 60, 0, col) + `<g filter="url(#ef${u}w)" opacity=".85">${crop('turret', CR.chunk, bx - 60, G - 26, 50, 30)}${crop('turret', CR.brick, bx + 10, G - 20, 46, 26)}</g>`;
    o += `<g class="cit"><g filter="url(#ef${u}t)"><rect x="${x - TW / 2}" y="${top}" width="${TW}" height="${G - top + 20}" fill="url(#tb${u}${p})"/>${crop('turret', cw, x - TW / 2, ctop, TW, CROWN)}</g>`;
    const fy = ctop + 8;
    o += `<line x1="${x}" y1="${fy}" x2="${x}" y2="${fy - 80}" stroke="${S.ink}" stroke-width="${S.ow + .6}"/>`;
    o += `<g class="cw-flag"><path d="M${x} ${fy - 80} C${x + side * 24} ${fy - 88} ${x + side * 50} ${fy - 70} ${x + side * 86} ${fy - 74} L${x + side * 66} ${fy - 62} L${x + side * 84} ${fy - 50} C${x + side * 50} ${fy - 46} ${x + side * 24} ${fy - 60} ${x} ${fy - 54}Z" fill="${col}" stroke="${S.ink}" stroke-width="${S.ow}" stroke-linejoin="round"/><text x="${x + side * 40}" y="${fy - 58}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="26" fill="#f6eedb" stroke="${S.ink}" stroke-width="1" paint-order="stroke">${Math.max(0, cit)}</text></g></g>`;
    return o;
  }
  // naambordje met getal boven de muur
  function plaque(x, y, v, col) {
    return `<g class="plq"><path d="M${x - 34} ${y - 20} h68 l-8 20 l8 20 h-68 l8 -20Z" fill="#f6eedb" stroke="${S.ink}" stroke-width="${S.ow}" stroke-linejoin="round"/><rect x="${x - 26}" y="${y - 20}" width="6" height="40" fill="${col}"/><text x="${x + 4}" y="${y + 9}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="26" fill="${S.ink}">${v}</text></g>`;
  }

  function create(cit = [20, 20], bas = [10, 10]) {
    const u = ++UID, s = S;
    let o = `<defs><linearGradient id="es${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky[1]}"/><stop offset="1" stop-color="${s.sky[0]}"/></linearGradient>
   <pattern id="eh${u}" width="8" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5 H8" stroke="${s.ink}" stroke-width=".9"/></pattern>
   ${filter(`ef${u}t`, s, { blur: 5, th: .05, seed: 4 })}${filter(`ef${u}w`, s, { blur: 5, th: .05, seed: 9 })}
   ${filter(`ef${u}b`, s, { blur: 9, th: .04, seed: 5, thinK: 0, lev: [1.3, -.3] })}${filter(`ef${u}p`, s, { blur: 7, th: .13, lev: [1.12, -.02], seed: 6, thinK: .3 })}
   ${filter(`ef${u}a`, { ...s, ink: '#8c2a1c' }, { blur: 22, th: .025, seed: 7, thinK: .6 })}${filter(`ef${u}r`, { ...s, ink: '#6f5c45' }, { blur: 6, th: .06, seed: 8, thinK: .5 })}
   <filter id="eg${u}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 1"/></feComponentTransfer></filter>
   <filter id="ef${u}fib"><feTurbulence type="fractalNoise" baseFrequency=".02 .5" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/></filter></defs>`;
    o += `<rect width="1600" height="900" fill="url(#es${u})"/>`;
    const aw = 150, ax = 1040, ay = 90;
    o += `<g class="cw-dangle" style="transform-origin:${ax}px 0px"><line x1="${ax}" y1="0" x2="${ax}" y2="${ay + 14}" stroke="${s.ink}" stroke-width="${s.ow}"/><g filter="url(#ef${u}a)">${crop('apple', CR.apple, ax - aw / 2, ay, aw, aw * 896 / 960)}</g></g>`;
    o += cloud(230, 150, 1, 0) + cloud(760, 70, .8, -5) + cloud(520, 240, .6, -9);
    const pw = 230, [ppw, pph] = px('putto', CR.putto);
    o += `<g class="e-bob"><g transform="translate(1060 235)"><g filter="url(#ef${u}p)">${crop('putto', CR.putto, -pw / 2, 0, pw, pw * pph / ppw)}</g></g></g>`;
    const hill = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${s.ink}" stroke-width="${s.ow}" stroke-linejoin="round"/><path d="${d}" fill="url(#eh${u})" opacity="${s.hatch}"/>`;
    o += hill('M-10 610 C200 540 380 580 600 592 S1000 525 1220 568 S1500 540 1610 562 V900 H-10Z', s.far);
    const [rw, rh] = px('ruin', CR.ruin), RW = 210;
    o += `<g transform="translate(800 712)" opacity=".9"><g filter="url(#ef${u}r)">${crop('ruin', CR.ruin, -RW / 2, -RW * rh / rw, RW, RW * rh / rw)}</g></g>`;
    o += hill('M-10 722 C250 668 520 708 800 694 S1300 658 1610 702 V900 H-10Z', s.near);
    o += `<g class="et0"></g><g class="et1"></g>`;
    o += hill(`M-10 ${G} C400 ${G - 10} 1200 ${G + 8} 1610 ${G - 4} V910 H-10Z`, s.ground);
    o += `<g class="fx"></g>`;
    o += `<rect width="1600" height="900" filter="url(#eg${u})" opacity=".13" style="mix-blend-mode:multiply" pointer-events="none"/>`;
    o += `<rect width="1600" height="900" filter="url(#ef${u}fib)" opacity=".08" style="mix-blend-mode:multiply" pointer-events="none"/>`;
    const el = document.createElement('div'); el.className = 'stage frame-torn';
    el.innerHTML = `<div class="clip" style="clip-path:${tornClip()}"><svg viewBox="0 0 1600 900" xmlns="${NS}">${o}</svg></div>`;
    el._e = { u, cit: [...cit], bas: [...bas] };
    draw(el, 0); draw(el, 1);
    return el;
  }
  function draw(el, p) { const t = el._e; el.querySelector('.et' + p).innerHTML = tower(t.u, p, t.cit[p], t.bas[p]); }
  function set(el, cit, bas) { const t = el._e; t.cit = [...cit]; t.bas = [...bas]; draw(el, 0); draw(el, 1); }

  /* ---------- animatiehulp ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fxLayer = el => el.querySelector('.fx');
  function add(el, html) { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; fxLayer(el).appendChild(g); return g; }
  function play(node, frames, ms, steps) { return node.animate(frames, { duration: ms, easing: `steps(${steps})`, fill: 'forwards' }).finished.catch(() => { }); }
  function shake(el, strong) { const c = strong ? 'shake2' : 'shake'; el.classList.remove('shake', 'shake2'); void el.offsetWidth; el.classList.add(c); }
  function float(el, x, y, text, color, size = 58) {
    const g = add(el, `<text class="cw-float" x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="${size}" fill="${color}" stroke="${S.ink}" stroke-width="1.6" paint-order="stroke">${text}</text>`);
    setTimeout(() => g.remove(), 1300);
  }
  function regrow(el, p) { const g = el.querySelector('.et' + p); g.classList.remove('e-grow'); void g.getBBox(); g.classList.add('e-grow'); }
  const target = (el, p, key) => { const t = el._e; return key === 'cit' ? [TX[p], towerTop(t.cit[p])] : [basX(p), G - basH(t.bas[p]) - WT]; };

  // blok valt op toren/muur, waarde gaat omhoog
  async function grow(el, p, key, d, v) {
    const t = el._e, [x, y] = target(el, p, key), u = t.u;
    const g = add(el, `<g filter="url(#ef${u}w)">${crop('turret', CR.brick, x - 34, y - 46, 68, 40)}</g>`);
    await play(g, [{ transform: 'translate(0,-560px) rotate(-14deg)' }, { transform: 'translate(0,0) rotate(4deg)', offset: .85 }, { transform: 'none' }], 520, 5);
    g.remove(); shake(el); Sfx.thud();
    t[key][p] = v; draw(el, p); regrow(el, p);
    float(el, x + (p ? -100 : 100), y - 30, '+' + d, TEAM[p]);
    await wait(380);
  }
  // brokken vallen eraf, waarde gaat omlaag
  async function shrink(el, p, key, d, v) {
    const t = el._e, [x, y] = target(el, p, key), u = t.u, n = Math.min(5, 1 + Math.floor(-d / 4));
    t[key][p] = v; draw(el, p); shake(el, -d >= 8); Sfx.crumble(-d);
    for (let i = 0; i < n; i++) {
      const dx = (Math.random() - .5) * 120, g = add(el, `<g filter="url(#ef${u}w)">${crop('turret', i % 2 ? CR.chunk : CR.brick, x - 26 + dx * .3, y + 10, 52, 32)}</g>`);
      play(g, [{ transform: 'translate(0,0)' }, { transform: `translate(${dx * .6}px,-50px) rotate(${dx / 3}deg)` }, { transform: `translate(${dx}px,${G - y - 10}px) rotate(${dx}deg)`, opacity: 1 }, { transform: `translate(${dx}px,${G - y}px) rotate(${dx}deg)`, opacity: 0 }], 700, 6).then(() => g.remove());
    }
    float(el, x + (p ? -100 : 100), y - 20, '−' + -d, '#8c1c13');
    await wait(560);
  }
  // treffer: katapultsteen, bliksem, meteoren, stormram of tunnel
  async function hit(el, p, via, at) {
    const t = el._e, u = t.u, key = at === 'bas' || (at === 'both' && t.bas[p] > 0) ? 'bas' : 'cit', [x, y] = target(el, p, key);
    if (via === 'treb' || via === 'ram') {
      const sx = TX[1 - p], sy = towerTop(t.cit[1 - p]) - 20, g = add(el, `<g filter="url(#ef${u}w)">${crop('turret', CR.chunk, -24, -18, 48, 34)}</g>`);
      const fr = []; for (let i = 0; i <= 8; i++) { const k = i / 8; fr.push({ transform: `translate(${sx + (x - sx) * k}px,${sy + (y + 30 - sy) * k - Math.sin(k * Math.PI) * 260}px) rotate(${k * 540}deg)` }); }
      Sfx.swish();
      await play(g, fr, 640, 8); g.remove();
    } else if (via === 'bolt') {
      let d = `M${x + 60} -10`, cx = x + 60; for (let yy = 60; yy < y + 40; yy += 70) { cx += (Math.random() - .5) * 90; d += ` L${cx} ${yy}`; } d += ` L${x} ${y + 40}`;
      const g = add(el, `<path d="${d}" fill="none" stroke="#f6eedb" stroke-width="16" stroke-linejoin="bevel"/><path d="${d}" fill="none" stroke="${S.ink}" stroke-width="4" stroke-linejoin="bevel"/>`);
      Sfx.zap();
      await play(g, [{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: 0 }], 360, 4); g.remove();
    } else if (via === 'meteor') {
      Sfx.swish();
      const gs = [0, 1, 2].map(i => { const g = add(el, `<g filter="url(#ef${u}w)">${crop('turret', CR.chunk, -30, -22, 60, 42)}</g>`); return [g, i]; });
      await Promise.all(gs.map(([g, i]) => play(g, [{ transform: `translate(${x + 300 - i * 60}px,-80px) rotate(0)` }, { transform: `translate(${x - 40 + i * 50}px,${y + 20}px) rotate(300deg)` }], 520 + i * 90, 5).then(() => g.remove())));
    } else if (via === 'sapper') {
      const g = add(el, `<g filter="url(#ef${u}w)">${crop('turret', CR.chunk, x - 70, G - 30, 70, 40)}${crop('turret', CR.brick, x + 10, G - 24, 60, 34)}</g>`);
      Sfx.crumble(6);
      await play(g, [{ transform: 'translate(0,40px)' }, { transform: 'translate(0,-20px)' }, { transform: 'translate(0,-6px)', opacity: 1 }, { opacity: 0 }], 520, 4); g.remove();
    }
  }
  async function quake(el) { shake(el, true); Sfx.crumble(12); await wait(340); shake(el, true); await wait(340); }
  async function swap(el, v) { shake(el); Sfx.swish(); el._e.bas = [...v]; draw(el, 0); draw(el, 1); regrow(el, 0); regrow(el, 1); await wait(420); }
  // eindscène: toren van de verliezer zakt in
  async function collapse(el, p) {
    const g = el.querySelector('.et' + p); Sfx.crumble(20); shake(el, true);
    await play(g, [{ transform: 'none' }, { transform: `translate(0,120px) rotate(${p ? 4 : -4}deg)`, transformOrigin: `${TX[p]}px ${G}px` }, { transform: `translate(0,700px) rotate(${p ? 9 : -9}deg)`, transformOrigin: `${TX[p]}px ${G}px` }], 1100, 6);
  }
  const anchor = (p, what) => what === 'tower' ? [TX[p], towerTop(30)] : [basX(p), G - 120];

  return { create, set, grow, shrink, hit, quake, swap, collapse, float, shake, TEAM, anchor };
})();
