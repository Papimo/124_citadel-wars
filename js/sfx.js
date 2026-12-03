/* Citadel Wars · gesynthetiseerd geluid (WebAudio, geen bestanden). */
const Sfx = (() => {
  let ac = null, out = null, muted = localStorage.getItem('cw-mute') === '1';
  function ctx() {
    if (muted) return null;
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(f0, f1, dur, type = 'sine', peak = .4, delay = 0) {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, .01, peak, dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
  }
  let nbuf = null;
  function noise(dur, ftype, freq, q = 1, peak = .4, delay = 0, f1) {
    const c = ctx(); if (!c) return; const t = c.currentTime + delay;
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nbuf; s.loop = true; f.type = ftype; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q;
    env(g, t, .005, peak, dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur + .05);
  }
  return {
    get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('cw-mute', muted ? '1' : '0'); if (muted && ac) ac.suspend(); return muted; },
    thud() { tone(120, 45, .18, 'sine', .6); noise(.08, 'lowpass', 600, 1, .3); },
    crumble(n = 6) { const k = Math.min(7, 2 + Math.floor(n / 3)); for (let i = 0; i < k; i++) noise(.07 + Math.random() * .08, 'bandpass', 300 + Math.random() * 700, 2, .35, i * .06); tone(80, 40, .3, 'triangle', .3); },
    swish() { noise(.3, 'bandpass', 400, 3, .25, 0, 2400); },
    zap() { tone(900, 90, .25, 'sawtooth', .18); noise(.2, 'highpass', 2000, 1, .25); },
    card() { noise(.05, 'highpass', 3000, 1, .18); },
    coin() { [0, .07, .14].forEach((d, i) => tone(660 * (1 + i * .25), 660 * (1 + i * .25), .09, 'triangle', .12, d)); },
    deny() { tone(180, 150, .12, 'square', .1); tone(150, 120, .14, 'square', .1, .13); },
    fanfare() { [[523, 0], [659, .14], [784, .28], [1047, .44], [784, .7], [1047, .82]].forEach(([f, d]) => { tone(f, f, .22, 'square', .09, d); tone(f / 2, f / 2, .22, 'triangle', .15, d); }); },
    sad() { [[392, 0], [370, .25], [349, .5], [262, .8]].forEach(([f, d]) => tone(f, f * .97, .3, 'triangle', .18, d)); },
    // komische kreet bij een flinke treffer: korte toonsprong omhoog
    yelp() { tone(500, 1100, .12, 'square', .07); tone(1100, 600, .15, 'square', .06, .12); },
  };
})();
