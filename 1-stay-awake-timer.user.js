// ==UserScript==
// @name         1 Stay Awake Timer
// @namespace    https://github.com/bartopanzer
// @version      0.2
// @description  Keeps the screen awake for a set time while you use it. Any activity restarts the countdown; when you stop, the screen turns off normally. Border around the player, optional alert.
// @author       bartopanzer
// @license      MIT
// @homepageURL  https://github.com/bartopanzer/stay-awake-timer
// @supportURL   https://github.com/bartopanzer/stay-awake-timer/issues
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_info
// @noframes
// @run-at       document-idle
// ==/UserScript==

(() => {
  if (!document.body) return;

  const LINKS = {
    'Greasy Fork': 'https://greasyfork.org/it/users/754645-bartopanzer',
    'GitHub': 'https://github.com/bartopanzer/stay-awake-timer/issues'
  };
  const LOGO = '';
  const PEEPO = '';
  const FONT = 'font-family:"Courier New",monospace;';
  const Z = 2147483646;

  // ---------- Storage
  const hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const DEF = {
    dur: 15, running: false, end: 0, always: false, autoVideo: false,
    border: true, flash: false, cb: false,
    popup: false, sound: false, tone: 'hotel', vol: 70, pendingRing: false,
    show: false, controls: true, mini: false, theme: 'digital',
    x: 12, y: 120, size: 170,
    txt: '#ff2a2a', lcd: '#000000', bg: '#000000', bgOp: 35
  };
  const HEX = /^#[0-9a-f]{6}$/i;
  const get = () => {
    let v;
    try {
      v = hasGM ? GM_getValue('cfg2', null) : JSON.parse(localStorage.getItem('ska_cfg2') || 'null');
    } catch (e) {}
    const c = { ...DEF, ...(v || {}) };
    ['txt', 'lcd', 'bg'].forEach(k => { if (!HEX.test(c[k])) c[k] = DEF[k]; });
    return c;
  };
  const put = c => {
    try {
      if (hasGM) GM_setValue('cfg2', c);
      else localStorage.setItem('ska_cfg2', JSON.stringify(c));
    } catch (e) {}
  };
  const set = p => {
    put({ ...get(), ...p });
    try { update(); } catch (e) {}
    try { render(); } catch (e) {}
  };

  // ---------- Sound (synthesized, no files)
  let ac = null, master = null;
  const unlock = () => {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain();
        master.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) {}
  };
  document.addEventListener('pointerdown', () => { if (get().running) unlock(); }, true);

  function partial(f, t0, dur, vol, type) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function bellHit(f, t0, dur, vol) {
    [[1, 1], [2.76, .5], [5.4, .25], [8.9, .12]].forEach(([r, a]) =>
      partial(f * r, t0, dur / Math.sqrt(r), vol * a));
  }
  // returns pattern length in seconds
  function playTone(name) {
    unlock();
    if (!ac || !master) return 1;
    master.gain.value = get().vol / 100;
    const t = ac.currentTime + 0.05;
    if (name === 'hotel') {
      bellHit(2000, t, 1.8, .6);
      bellHit(2000, t + .5, 1.8, .6);
      return 2.4;
    }
    if (name === 'classic') {
      for (let i = 0; i < 12; i++) bellHit(i % 2 ? 1560 : 1320, t + i * .1, .3, .35);
      return 1.5;
    }
    // shift bell: loud alarm bell, hammer tremolo
    const o1 = ac.createOscillator(), o2 = ac.createOscillator();
    const g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    o1.type = 'square'; o1.frequency.value = 880;
    o2.type = 'square'; o2.frequency.value = 1320;
    lfo.frequency.value = 22; lg.gain.value = .35;
    g.gain.setValueAtTime(.4, t);
    g.gain.setValueAtTime(.4, t + 2.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.9);
    lfo.connect(lg); lg.connect(g.gain);
    o1.connect(g); o2.connect(g); g.connect(master);
    [o1, o2, lfo].forEach(o => { o.start(t); o.stop(t + 3); });
    return 3.2;
  }

  // ---------- Helpers
  const el = (tag, css, txt) => {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (txt != null) e.textContent =
