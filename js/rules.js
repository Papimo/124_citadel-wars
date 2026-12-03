/* Citadel Wars · spelregels (puur, geen DOM). Globaal object CW.
   Staat is gewone JSON; act()/income() geven {s, ev} terug: nieuwe staat + lijst gebeurtenissen voor de animatie. */
const CW = (() => {
  const RES = ['stone', 'arcana', 'arms'];
  const PROD = { stone: 'masons', arcana: 'alch', arms: 'barracks' };
  const PROD_NAME = { masons: 'Masons', alch: 'Alchemists', barracks: 'Barracks' };
  const RES_NAME = { stone: 'Stone', arcana: 'Arcana', arms: 'Arms' };
  const MAX = 100, HAND = 6;

  // fx-helpers: g = context {s, me, op, ev}
  const C = [
    // ---- Stone ----
    ['bricklayer', 'Bricklayer', 'stone', 1, '<b>+3</b> Citadel<br><b>+1</b> Bastion', g => { add(g, g.me, 'cit', 3); add(g, g.me, 'bas', 1); }],
    ['quarry', 'Quarry Shift', 'stone', 3, '<b>+1</b> Masons', g => prod(g, g.me, 'masons', 1)],
    ['parapet', 'Reinforced Parapet', 'stone', 4, '<b>+6</b> Bastion', g => add(g, g.me, 'bas', 6)],
    ['foundations', 'Foundations', 'stone', 3, 'Bastion op 0: <b>+6</b><br>anders <b>+3</b> Bastion', g => add(g, g.me, 'bas', P(g, g.me).bas === 0 ? 6 : 3)],
    ['scaffolding', 'Grand Scaffolding', 'stone', 8, '<b>+8</b> Citadel<br><b>+4</b> Bastion', g => { add(g, g.me, 'cit', 8); add(g, g.me, 'bas', 4); }],
    ['tremor', 'Tremor', 'stone', 7, 'beide Bastions <b>−5</b>', g => { g.ev.push({ k: 'quake' }); add(g, g.me, 'bas', -5); add(g, g.op, 'bas', -5); }],
    ['architect', 'Master Architect', 'stone', 12, '<b>+10</b> Citadel, <b>+5</b> Bastion<br><b>+1</b> Masons', g => { add(g, g.me, 'cit', 10); add(g, g.me, 'bas', 5); prod(g, g.me, 'masons', 1); }],
    ['shiftwork', 'Shift Work', 'stone', 4, 'wissel de twee<br>Bastions om', g => { const a = P(g, 0), b = P(g, 1); [a.bas, b.bas] = [b.bas, a.bas]; g.ev.push({ k: 'swap', v: [a.bas, b.bas] }); }],
    // ---- Arcana ----
    ['prism', 'Quartz Prism', 'arcana', 2, '<b>+1</b> Citadel, trek 1<br>en speel nog eens', g => { add(g, g.me, 'cit', 1); draw(g.s, g.me, 1); g.ev.push({ k: 'draw', p: g.me }); g.s.again = true; g.ev.push({ k: 'again', p: g.me }); }],
    ['aether', 'Aether Tap', 'arcana', 4, '<b>+1</b> Alchemists', g => prod(g, g.me, 'alch', 1)],
    ['bolt', 'Lightning Bolt', 'arcana', 6, '<b>8</b> schade,<br>direct op de Citadel', g => dmg(g, g.op, 8, true, 'bolt')],
    ['shatter', 'Shatter', 'arcana', 5, 'vijand-Bastion <b>−8</b>', g => { g.ev.push({ k: 'hit', p: g.op, via: 'bolt', at: 'bas' }); add(g, g.op, 'bas', -8); }],
    ['transmute', 'Transmute', 'arcana', 5, '<b>−5</b> Stone<br><b>+10</b> Arcana', g => { res(g, g.me, 'stone', -5); res(g, g.me, 'arcana', 10); }],
    ['surge', 'Arcane Surge', 'arcana', 8, '<b>+8</b> Citadel<br><b>+1</b> Alchemists', g => { add(g, g.me, 'cit', 8); prod(g, g.me, 'alch', 1); }],
    ['sabotage', 'Sabotage Lab', 'arcana', 9, 'vijand <b>−1</b> Alchemists<br>en <b>−5</b> Arcana', g => { prod(g, g.op, 'alch', -1); res(g, g.op, 'arcana', -5); }],
    ['meteor', 'Meteor Shower', 'arcana', 15, '<b>12</b> op vijand-Citadel<br><b>6</b> op vijand-Bastion', g => { g.ev.push({ k: 'hit', p: g.op, via: 'meteor', at: 'both' }); add(g, g.op, 'bas', -6); add(g, g.op, 'cit', -12); }],
    // ---- Arms ----
    ['skirmish', 'Skirmish', 'arms', 2, '<b>4</b> schade', g => dmg(g, g.op, 4, false, 'treb')],
    ['drums', 'War Drums', 'arms', 4, '<b>+1</b> Barracks', g => prod(g, g.me, 'barracks', 1)],
    ['ram', 'Battering Ram', 'arms', 5, '<b>6</b> schade, <b>+3</b><br>als er een Bastion staat', g => dmg(g, g.op, P(g, g.op).bas > 0 ? 9 : 6, false, 'ram')],
    ['pillage', 'Pillage', 'arms', 6, 'steel <b>4</b> van elke<br>grondstof', g => RES.forEach(r => { const n = Math.min(4, P(g, g.op)[r]); res(g, g.op, r, -n); res(g, g.me, r, n); })],
    ['volley', 'Trebuchet Volley', 'arms', 8, '<b>10</b> schade', g => dmg(g, g.op, 10, false, 'treb')],
    ['sapper', 'Sapper Tunnel', 'arms', 7, '<b>5</b> direct op de Citadel<br>eigen Bastion <b>−2</b>', g => { dmg(g, g.op, 5, true, 'sapper'); add(g, g.me, 'bas', -2); }],
    ['assassin', 'Assassinate', 'arms', 10, 'vijand <b>−1</b> Masons<br><b>4</b> schade', g => { prod(g, g.op, 'masons', -1); dmg(g, g.op, 4, false, 'treb'); }],
    ['siege', 'Full Siege', 'arms', 16, '<b>16</b> schade<br>vijand <b>−4</b> Stone', g => { dmg(g, g.op, 16, false, 'treb'); res(g, g.op, 'stone', -4); }],
  ];
  const CARDS = {};
  C.forEach(([id, name, r, cost, tx, fx]) => CARDS[id] = { id, name, res: r, cost, tx, fx });
  const IDS = C.map(c => c[0]);

  const P = (g, p) => g.s.pl[p];
  function add(g, p, key, n) {
    const pl = P(g, p), before = pl[key];
    pl[key] = Math.max(0, key === 'bas' ? Math.min(MAX, before + n) : before + n);
    const d = pl[key] - before;
    if (d) g.ev.push({ k: key, p, d, v: pl[key] });
  }
  function res(g, p, r, n) {
    const pl = P(g, p), before = pl[r];
    pl[r] = Math.max(0, before + n);
    const d = pl[r] - before;
    if (d) g.ev.push({ k: 'res', p, r, d, v: pl[r] });
  }
  function prod(g, p, key, n) {
    const pl = P(g, p), before = pl[key];
    pl[key] = Math.max(1, before + n);
    const d = pl[key] - before;
    if (d) g.ev.push({ k: 'prod', p, r: key, d, v: pl[key] });
  }
  // gewone schade: eerst Bastion, rest naar Citadel. Directe schade: alleen Citadel.
  function dmg(g, p, n, direct, via) {
    const pl = P(g, p), toBas = direct ? 0 : Math.min(pl.bas, n);
    g.ev.push({ k: 'hit', p, via, at: toBas && n - toBas ? 'both' : toBas ? 'bas' : 'cit' });
    if (toBas) add(g, p, 'bas', -toBas);
    if (n - toBas) add(g, p, 'cit', -(n - toBas));
  }

  function weight(c) { return c.cost <= 4 ? 3 : c.cost <= 9 ? 2 : 1; }
  function shuffled(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function newPile() { const a = []; IDS.forEach(id => { for (let i = 0; i < weight(CARDS[id]); i++) a.push(id); }); return shuffled(a); }
  function draw(s, p, n) { for (let i = 0; i < n; i++) { if (!s.pile.length) s.pile = newPile(); s.hands[p].push(s.pile.pop()); } }

  function newPlayer() { return { cit: 20, bas: 10, stone: 15, arcana: 15, arms: 15, masons: 2, alch: 2, barracks: 2 }; }
  function newGame(opts = {}) {
    const s = { pl: [newPlayer(), newPlayer()], hands: [[], []], pile: newPile(), turn: 0, again: false, winner: null, why: '', round: 1, opts: { resWin: !!opts.resWin } };
    draw(s, 0, HAND); draw(s, 1, HAND);
    return s;
  }
  const clone = s => JSON.parse(JSON.stringify(s));
  const card = id => CARDS[id];
  const canPlay = (s, p, idx) => { const c = CARDS[s.hands[p][idx]]; return !!c && s.pl[p][c.res] >= c.cost; };

  function winCheck(s, first) {
    for (const p of [first, 1 - first]) {
      const me = s.pl[p], op = s.pl[1 - p];
      if (me.cit >= MAX) return win(s, p, `Citadel van ${NM[p]} op 100`);
      if (op.cit <= 0) return win(s, p, `Citadel van ${NM[1 - p]} gevallen`);
      if (s.opts.resWin && RES.every(r => me[r] >= 300)) return win(s, p, `${NM[p]} heeft 300 van elke grondstof`);
    }
  }
  const NM = ['Rood', 'Blauw'];
  function win(s, p, why) { s.winner = p; s.why = why; }

  // inkomen aan het begin van de beurt van s.turn
  function income(s0) {
    const s = clone(s0), p = s.turn, pl = s.pl[p], ev = [{ k: 'turn', p }];
    RES.forEach(r => { const n = pl[PROD[r]]; pl[r] += n; ev.push({ k: 'res', p, r, d: n, v: pl[r], income: true }); });
    winCheck(s, p);
    if (s.winner != null) ev.push({ k: 'win', p: s.winner, why: s.why });
    return { s, ev };
  }

  // a = {type:'play'|'discard', idx}
  function act(s0, a) {
    const s = clone(s0), p = s.turn, id = s.hands[p][a.idx], c = CARDS[id], ev = [];
    if (!c || s.winner != null) return { s: s0, ev: [] };
    if (a.type === 'play' && s.pl[p][c.res] < c.cost) return { s: s0, ev: [{ k: 'deny', p }] };
    s.hands[p].splice(a.idx, 1);
    s.again = false;
    const g = { s, me: p, op: 1 - p, ev };
    if (a.type === 'play') {
      ev.push({ k: 'play', p, id });
      res(g, p, c.res, -c.cost);
      c.fx(g);
    } else ev.push({ k: 'discard', p, id });
    // kaart is geen grondstof-kaart meer: Citadel boven 100 telt als winst, toon max 100
    winCheck(s, p);
    if (s.winner != null) { ev.push({ k: 'win', p: s.winner, why: s.why }); return { s, ev }; }
    if (s.again) return { s, ev };
    draw(s, p, HAND - s.hands[p].length);
    s.turn = 1 - p;
    if (s.turn === 0) s.round++;
    ev.push({ k: 'pass', p: s.turn });
    return { s, ev };
  }

  // ---- computer-tegenstander ----
  function score(s, p) {
    if (s.winner === p) return 1e6;
    if (s.winner === 1 - p) return -1e6;
    const me = s.pl[p], op = s.pl[1 - p];
    const prodV = q => q.masons + q.alch + q.barracks;
    const resV = q => q.stone + q.arcana + q.arms;
    let v = (me.cit - op.cit) * 3 + (me.bas - op.bas) * 1.3 + (prodV(me) - prodV(op)) * 14 + (resV(me) - resV(op)) * .25;
    if (op.cit <= 12) v += (12 - op.cit) * 4;          // ruikt de winst
    if (me.cit + me.bas <= 15) v += me.bas * 1.5;      // in nood: muur waard meer
    return v;
  }
  function aiChoose(s) {
    const p = s.turn, hand = s.hands[p], base = score(s, p);
    let best = null;
    hand.forEach((id, idx) => {
      const c = CARDS[id];
      if (canPlay(s, p, idx)) {
        const r = act(s, { type: 'play', idx });
        let v = score(r.s, p) + (r.s.again ? 6 : 0) + Math.random() * 1.5;
        if (!best || v > best.v) best = { type: 'play', idx, v };
      }
      const gap = c.cost - s.pl[p][c.res];
      const dv = base - 4 - c.cost * .3 + (gap > 6 ? 3 : 0) + Math.random();
      if (!best || dv > best.v) best = { type: 'discard', idx, v: dv };
    });
    return { type: best.type, idx: best.idx };
  }

  return { RES, PROD, PROD_NAME, RES_NAME, CARDS, IDS, MAX, HAND, newGame, income, act, canPlay, card, aiChoose };
})();
