// ==UserScript==
// @name         1 Stay Awake Timer
// @namespace    https://github.com/bartopanzer
// @version      0.3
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
    if (txt != null) e.textContent = txt;
    return e;
  };
  const rgba = (hex, op) => {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + op / 100 + ')';
  };
  const pad = n => String(n).padStart(2, '0');
  const mmss = sec => pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  function label(c) {
    if (c.running) return mmss(Math.max(0, Math.ceil((c.end - Date.now()) / 1000)));
    if (c.always) return 'ON';
    return mmss(c.dur * 60);
  }
  function clockSVG(c) {
    const frac = c.running ? Math.max(0, Math.min(1, (c.end - Date.now()) / (c.dur * 60000))) : 1;
    const a = frac * 2 * Math.PI;
    const x = 50 + 46 * Math.sin(a), y = 50 - 46 * Math.cos(a);
    const wedge = frac >= 0.999
      ? '<circle cx="50" cy="50" r="46" fill="' + c.txt + '" opacity=".28"/>'
      : '<path d="M50 50 L50 4 A46 46 0 ' + (frac > 0.5 ? 1 : 0) + ' 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z" fill="' + c.txt + '" opacity=".28"/>';
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const t = i * Math.PI / 6, r1 = i % 3 ? 40 : 36;
      ticks += '<line x1="' + (50 + r1 * Math.sin(t)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(t)).toFixed(1) +
        '" x2="' + (50 + 44 * Math.sin(t)).toFixed(1) + '" y2="' + (50 - 44 * Math.cos(t)).toFixed(1) +
        '" stroke="' + c.txt + '" stroke-width="' + (i % 3 ? 2 : 3.5) + '"/>';
    }
    const hx = 50 + 36 * Math.sin(a), hy = 50 - 36 * Math.cos(a);
    return '<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="48" fill="' + c.lcd +
      '" stroke="' + c.txt + '" stroke-width="3"/>' + wedge + ticks +
      '<line x1="50" y1="50" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="' + c.txt +
      '" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="' + c.txt + '"/></svg>';
  }
 
  const style = el('style');
  style.textContent =
    '@keyframes ska-ring{0%{transform:scale(.35);opacity:.95}100%{transform:scale(1.7);opacity:0}}' +
    '@keyframes ska-pulse{0%,100%{opacity:.6;transform:scale(.85)}50%{opacity:1;transform:scale(1.08)}}' +
    '@keyframes ska-shake{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}' +
    '@keyframes ska-flash{0%,100%{box-shadow:0 0 18px 3px #ff1a1a}50%{box-shadow:0 0 46px 14px #ff6a6a}}';
  document.head.append(style);
 
  document.head.append(Object.assign(el('style'), { textContent:
    '@keyframes ska-blink{0%,100%{opacity:1}50%{opacity:.15}}' }));
 
  // ---------- On-page widget
  const widget = el('div', 'position:fixed;z-index:' + Z + ';padding:6px;border-radius:18px;user-select:none;-webkit-user-select:none;touch-action:none;display:none;');
  const full = el('div');
  const logoBox = el('div', 'position:relative;container-type:inline-size;cursor:pointer;');
  const logo = el('img', 'width:100%;display:block;pointer-events:none;');
  logo.src = LOGO;
  const lcd = el('div', 'position:absolute;left:19.6%;top:76%;width:60.8%;height:16.5%;display:flex;align-items:center;justify-content:center;border-radius:2cqw;font-weight:bold;font-size:12.5cqw;letter-spacing:.6cqw;pointer-events:none;' + FONT);
  const clock = el('div', 'position:absolute;left:34.5%;top:68%;width:31%;height:31%;pointer-events:none;display:none;');
  logoBox.append(logo, lcd, clock);
 
  const ctrl = el('div', 'display:flex;gap:4px;margin-top:4px;');
  const mini = (txt, fn) => {
    const b = el('div', 'flex:1;padding:6px 2px;border-radius:8px;background:rgba(30,22,18,.9);color:#f2e8e0;text-align:center;font:bold 11px sans-serif;cursor:pointer;', txt);
    b.addEventListener('click', fn);
    return b;
  };
  const begin = () => { unlock(); stopRing(); set({ running: true, end: Date.now() + get().dur * 60000, pendingRing: false }); };
  const stopTimer = () => set({ running: false, end: 0 });
  const startStop = () => { if (get().running) stopTimer(); else begin(); };
  const bStart = mini('START', startStop);
  ctrl.append(bStart, mini('RESTART', begin), mini('SET', () => openSettings()));
  full.append(logoBox, ctrl);
 
  const topBtn = (t, fn) => {
    const b = el('div', 'width:22px;height:22px;line-height:20px;border-radius:50%;background:rgba(20,14,12,.85);color:#fff;text-align:center;font:bold 14px sans-serif;cursor:pointer;border:1px solid #666;', t);
    b.addEventListener('click', e => { e.stopPropagation(); fn(); });
    b.addEventListener('pointerdown', e => e.stopPropagation());
    return b;
  };
  const hideLogo = () => set({ show: false });
  const bar = el('div', 'position:absolute;top:-6px;right:-6px;display:flex;gap:4px;z-index:2;');
  bar.append(topBtn('_', () => set({ mini: true })), topBtn('\u00d7', hideLogo));
  const pill = el('div', 'display:none;align-items:center;gap:6px;');
  const pillTime = el('div', 'padding:4px 10px;border-radius:6px;font-weight:bold;font-size:20px;letter-spacing:2px;cursor:pointer;border:1px solid #444;' + FONT);
  pill.append(pillTime, topBtn('\u25a1', () => set({ mini: false })), topBtn('\u00d7', hideLogo));
  widget.append(full, bar, pill);
  document.body.append(widget);
 
  // generic drag (tap = click action). persist: save position on drop
  const makeDrag = (target, mover, tap, save) => {
    let sx, sy, ox, oy, moved = false, down = false;
    target.addEventListener('pointerdown', e => {
      down = true; moved = false; sx = e.clientX; sy = e.clientY;
      const r = mover.getBoundingClientRect(); ox = r.left; oy = r.top;
      try { target.setPointerCapture(e.pointerId); } catch (err) {}
    });
    target.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      if (moved) {
        mover.style.left = Math.max(0, ox + dx) + 'px';
        mover.style.top = Math.max(0, oy + dy) + 'px';
      }
    });
    const end = () => {
      if (!down) return;
      down = false;
      if (moved) { const r = mover.getBoundingClientRect(); save(r.left, r.top); }
      else if (tap) tap();
    };
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', () => { down = false; });
    return () => down && moved;
  };
  const savePos = (x, y) => set({ x, y });
  const dragging = makeDrag(logoBox, widget, startStop, savePos);
  makeDrag(pillTime, widget, () => set({ mini: false }), savePos);
 
  // ---------- Border around the player
  const bd = el('div', 'position:fixed;z-index:' + (Z - 1) + ';pointer-events:none;display:none;box-sizing:border-box;border-radius:6px;');
  document.body.append(bd);
  const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const PAL = {
    std: [[1, [242, 242, 242]], [.55, [46, 204, 113]], [.3, [255, 201, 60]], [.12, [255, 59, 48]]],
    cb: [[1, [242, 242, 242]], [.55, [59, 130, 246]], [.3, [255, 159, 28]], [.12, [255, 59, 48]]]
  };
  function borderColor(frac, cb) {
    const p = PAL[cb ? 'cb' : 'std'];
    if (frac >= p[0][0]) return p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      if (frac <= p[i][0] && frac >= p[i + 1][0]) {
        return lerp(p[i][1], p[i + 1][1], (p[i][0] - frac) / (p[i][0] - p[i + 1][0]));
      }
    }
    return p[p.length - 1][1];
  }
  function bigVideo() {
    let best = null, area = 0, playing = false;
    document.querySelectorAll('video').forEach(v => {
      const r = v.getBoundingClientRect();
      const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
      const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (w < 120 || h < 70) return;
      const pl = !v.paused && !v.ended;
      if ((pl && !playing) || (pl === playing && w * h > area)) { area = w * h; best = r; playing = pl; }
    });
    return best;
  }
  function updateBorder(c) {
    c = c || get();
    const left = c.end - Date.now();
    const fs = document.fullscreenElement;
    const r = (c.border && c.running && left > 0 && document.visibilityState === 'visible' && !(fs && fs.tagName === 'VIDEO')) ? bigVideo() : null;
    if (!r) { bd.style.display = 'none'; return; }
    const col = borderColor(Math.max(0, Math.min(1, left / (c.dur * 60000))), c.cb);
    const rgb = 'rgb(' + col.join(',') + ')';
    bd.style.cssText += ';display:block;left:' + Math.max(0, r.left) + 'px;top:' + Math.max(0, r.top) + 'px;width:' +
      (Math.min(r.right, innerWidth) - Math.max(r.left, 0)) + 'px;height:' + (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) +
      'px;border:4px solid ' + rgb + ';box-shadow:0 0 14px ' + rgb + ',inset 0 0 14px ' + rgb +
      ';animation:' + (c.flash && left <= 30000 ? 'ska-blink .7s infinite' : 'none');
  }
 
  // ---------- Alert popup (optional, movable)
  let ringTimer = null, ringCount = 0;
  const pop = el('div', 'position:fixed;z-index:' + (Z + 1) + ';display:none;width:min(86vw,300px);padding:16px;border-radius:20px;background:#1a0808;color:#fff;text-align:center;font:15px sans-serif;border:2px solid #ff3a3a;animation:ska-flash .8s infinite;touch-action:none;');
  const stage = el('div', 'position:relative;width:200px;height:200px;margin:0 auto;cursor:move;');
  stage.append(el('div', 'position:absolute;inset:10px;border-radius:50%;background:radial-gradient(circle,#ff2a2a 0%,#b00000 55%,rgba(176,0,0,0) 72%);animation:ska-pulse .7s infinite;'));
  for (let i = 0; i < 3; i++) {
    stage.append(el('div', 'position:absolute;inset:10px;border-radius:50%;border:4px solid #ff4a4a;animation:ska-ring 1.6s ' + (i * .53) + 's infinite;'));
  }
  const peepo = el('img', 'position:absolute;left:36px;top:36px;width:128px;height:128px;image-rendering:pixelated;animation:ska-shake .28s infinite;pointer-events:none;');
  peepo.src = PEEPO;
  stage.append(peepo);
  const pb = (t, fn) => {
    const b = el('div', 'flex:1;padding:12px;border-radius:12px;background:#3a1515;border:1px solid #ff5a5a;font-weight:bold;cursor:pointer;', t);
    b.addEventListener('click', fn);
    return b;
  };
  const popBtns = el('div', 'display:flex;gap:8px;margin-top:10px;');
  popBtns.append(pb('Dismiss', () => stopRing()), pb('Restart', () => begin()));
  pop.append(stage, el('div', 'font-size:20px;font-weight:bold;margin-top:4px;pointer-events:none;', "Time's up"), popBtns);
  document.body.append(pop);
  makeDrag(stage, pop, null, savePos);
 
  function ring() {
    const c = get();
    if (!c.popup && !c.sound) return;
    if (c.popup) {
      pop.style.display = 'block';
      pop.style.left = Math.min(c.x, Math.max(0, innerWidth - 120)) + 'px';
      pop.style.top = Math.min(c.y, Math.max(0, innerHeight - 120)) + 'px';
    }
    clearTimeout(ringTimer);
    ringCount = 0;
    const go = () => {
      if (!get().sound || ringCount >= 8) return;
      ringCount++;
      ringTimer = setTimeout(go, (playTone(get().tone) + 0.8) * 1000);
    };
    go();
  }
  function stopRing() { pop.style.display = 'none'; clearTimeout(ringTimer); }
 
  // ---------- Wake lock, expiry, activity
  let lock = null, lastAct = 0, lastHref = location.href;
  async function update() {
    let c = get();
    if (c.running && Date.now() >= c.end) {
      c = { ...c, running: false, end: 0, pendingRing: c.popup || c.sound };
      put(c);
    }
    if (c.pendingRing && document.visibilityState === 'visible') {
      c.pendingRing = false;
      put(c);
      ring();
    }
    if (!('wakeLock' in navigator)) return;
    const want = c.always || c.running;
    try {
      if (want && !lock) {
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { lock = null; });
      } else if (!want && lock) {
        await lock.release();
        lock = null;
      }
    } catch (e) {}
  }
  // any activity restarts the countdown while a timer runs
  function activity() {
    const now = Date.now();
    if (now - lastAct < 2000) return;
    lastAct = now;
    const c = get();
    if (c.running && c.end > now) put({ ...c, end: now + c.dur * 60000 });
  }
  document.addEventListener('play', e => {
    const c = get();
    if (c.autoVideo && !c.running && e.target && e.target.tagName === 'VIDEO') begin();
  }, true);
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'keydown', 'scroll', 'loadstart', 'play', 'seeked']
    .forEach(ev => document.addEventListener(ev, activity, { capture: true, passive: true }));
 
  // ---------- Settings (draggable)
  const panel = el('div', 'position:fixed;z-index:' + (Z + 1) + ';display:none;width:min(94vw,520px);max-height:92vh;overflow:auto;border-radius:16px;background:#17110e;color:#f2e8e0;font:14px sans-serif;box-shadow:0 8px 40px rgba(0,0,0,.7);border:1px solid #5a4538;');
  const head = el('div', 'position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#2a1f1a;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;');
  const body = el('div', 'position:relative;padding:4px 16px 16px;');
  panel.append(head, body);
  document.body.append(panel);
 
  let px = null, py = null;
  function placePanel() {
    if (px == null) {
      px = Math.max(0, (innerWidth - panel.offsetWidth) / 2);
      py = Math.max(0, (innerHeight - panel.offsetHeight) / 2);
    }
    panel.style.left = Math.min(Math.max(0, px), Math.max(0, innerWidth - 80)) + 'px';
    panel.style.top = Math.min(Math.max(0, py), Math.max(0, innerHeight - 50)) + 'px';
  }
  let pdx, pdy, pdrag = false;
  head.addEventListener('pointerdown', e => {
    if (e.target.dataset.close) return;
    pdrag = true; pdx = e.clientX - px; pdy = e.clientY - py;
    try { head.setPointerCapture(e.pointerId); } catch (err) {}
  });
  head.addEventListener('pointermove', e => { if (pdrag) { px = e.clientX - pdx; py = e.clientY - pdy; placePanel(); } });
  head.addEventListener('pointerup', () => { pdrag = false; });
 
  const BTN = 'padding:10px 14px;border-radius:10px;background:#2a1f1a;border:1px solid #5a4538;text-align:center;cursor:pointer;';
  const h = t => el('div', 'font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:.7;margin:14px 0 6px;', t);
  const btn = (t, fn, css) => { const b = el('div', BTN + (css || ''), t); b.addEventListener('click', fn); return b; };
  const row = (...kids) => { const r = el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;'); r.append(...kids); return r; };
  const note = t => el('div', 'font-size:12px;opacity:.75;margin:4px 0;line-height:1.4;', t);
  const mark = (b, on) => { b.style.borderColor = on ? '#ff6a3d' : '#5a4538'; };
  // toggle updated in place (no panel rebuild)
  const tog = (name, key, css, onChange) => {
    const b = btn('', () => {
      set({ [key]: !get()[key] });
      paint();
      if (onChange) onChange();
    }, css);
    const paint = () => {
      const on = get()[key];
      b.textContent = name + ': ' + (on ? 'ON' : 'OFF');
      b.style.background = on ? '#2f6b2f' : '#2a1f1a';
    };
    paint();
    return b;
  };
  // group of exclusive choices, updated in place
  const choice = (opts, key, css) => {
    const bs = opts.map(([label, val, after]) => {
      const b = btn(label, () => {
        set({ [key]: val });
        bs.forEach((x, i) => mark(x, opts[i][1] === val));
        if (after) after();
      }, css);
      return b;
    });
    bs.forEach((x, i) => mark(x, opts[i][1] === get()[key]));
    return bs;
  };
  const slider = (name, key, min, max) => {
    const w = el('div', 'margin-top:8px;display:flex;align-items:center;gap:8px;');
    const s = el('input', 'flex:1;'); s.type = 'range'; s.min = min; s.max = max; s.value = get()[key];
    s.addEventListener('input', () => set({ [key]: parseInt(s.value, 10) }));
    w.append(el('div', 'width:120px;font-size:12px;', name), s);
    return w;
  };
  const picker = (name, key) => {
    const i = el('input'); i.type = 'color'; i.value = get()[key];
    i.addEventListener('input', () => set({ [key]: i.value }));
    const w = el('div', 'display:flex;align-items:center;gap:6px;');
    w.append(el('span', 'font-size:12px;', name), i);
    return w;
  };
 
  let infoOpen = false;
  function build() {
    const keep = panel.scrollTop;
    body.textContent = '';
    head.textContent = '';
    const c = get();
    const closeB = btn('Close', closeSettings, 'padding:6px 12px;');
    closeB.dataset.close = '1';
    head.append(el('div', 'font-size:16px;font-weight:bold;pointer-events:none;', '1 Stay Awake Timer'), closeB);
 
    body.append(h('Duration (minutes)'));
    const durBtns = choice([[ '15', 15 ], [ '30', 30 ], [ '60', 60 ]], 'dur', 'flex:1;font-size:18px;font-weight:bold;');
    body.append(row(...durBtns));
    const inp = el('input', 'flex:1;min-width:0;padding:10px;font-size:16px;border-radius:10px;border:1px solid #5a4538;background:#2a1f1a;color:#fff;');
    inp.type = 'number'; inp.min = 1; inp.placeholder = 'Custom (now ' + c.dur + ')';
    const cu = row(inp, btn('Set', () => {
      const v = parseInt(inp.value, 10);
      if (v > 0) { set({ dur: v }); durBtns.forEach(x => mark(x, false)); inp.placeholder = 'Custom (now ' + v + ')'; inp.value = ''; }
    }));
    cu.style.marginTop = '6px';
    body.append(cu);
    body.append(note('The timer simulates screen use. Any activity (touch, move, scroll, new video) restarts the countdown. With no activity until the end, the lock is released and the screen dims and turns off normally.'));
 
    body.append(h('Mode'));
    body.append(tog('Always On', 'always'));
    const av = tog('Auto-start on video', 'autoVideo');
    av.style.marginTop = '6px';
    body.append(av);
    body.append(note('Auto-start: when a video starts playing, the timer starts by itself. Otherwise start it from the menu.'));
 
    body.append(h('Border around the player'));
    body.append(tog('Border', 'border'));
    const fl = tog('Flash at the end', 'flash'); fl.style.marginTop = '6px';
    const cbT = tog('Color-blind palette', 'cb'); cbT.style.marginTop = '6px';
    body.append(fl, cbT);
    body.append(note('Visible tab only. Colors: white, green, yellow, red as time runs out. Not shown in Picture-in-Picture.'));
 
    body.append(h('Alert at the end (optional)'));
    body.append(row(tog('Popup', 'popup', 'flex:1;'), tog('Sound', 'sound', 'flex:1;')));
    const names = [['Hotel bell', 'hotel'], ['Classic bell', 'classic'], ['Shift bell', 'shift']];
    const tb = choice(names.map(([n, k]) => [n, k, () => playTone(k)]), 'tone', 'flex:1;font-size:13px;');
    const tr0 = row(...tb); tr0.style.marginTop = '6px';
    body.append(tr0, slider('Volume', 'vol', 0, 100));
    const tr1 = row(btn('Test sound', () => playTone(get().tone), 'flex:1;'), btn('Preview alert', () => { const s = get(); put({ ...s, popup: true }); ring(); put(s); }, 'flex:1;'));
    tr1.style.marginTop = '6px';
    body.append(tr1);
    body.append(note('The alert never keeps the screen on.'));
 
    body.append(h('Logo on page'));
    body.append(row(tog('Logo', 'show', 'flex:1;'), tog('Buttons', 'controls', 'flex:1;')));
    const th = row(...choice([['Digital', 'digital'], ['Analog', 'analog']], 'theme', 'flex:1;'));
    th.style.marginTop = '6px';
    body.append(th, slider('Size', 'size', 80, 320), slider('Background opacity', 'bgOp', 0, 100));
 
    body.append(h('Colors'));
    body.append(row(picker('Digits / hands', 'txt'), picker('Display', 'lcd'), picker('Background', 'bg')));
    const themes = {
      Red: ['#ff2a2a', '#000000'], Green: ['#33ff66', '#000000'],
      Amber: ['#ffb000', '#000000'], White: ['#ffffff', '#222222'], Light: ['#111111', '#eeeeee']
    };
    const tr = row(); tr.style.marginTop = '8px';
    for (const [n, [fg, bgc]] of Object.entries(themes)) {
      tr.append(btn(n, () => { set({ txt: fg, lcd: bgc }); build(); },
        'padding:8px 12px;background:' + bgc + ';color:' + fg + ';font-weight:bold;' + FONT));
    }
    body.append(tr);
    body.append(row(btn('Reset position', () => set({ x: DEF.x, y: DEF.y, mini: false }), 'flex:1;margin-top:8px;')));
 
    const infoHead = btn('', () => {
      infoOpen = !infoOpen;
      infoBody.style.display = infoOpen ? 'block' : 'none';
      infoHead.textContent = (infoOpen ? '\u25be' : '\u25b8') + ' Info';
    }, 'text-align:left;font-weight:bold;margin-top:14px;');
    infoHead.textContent = (infoOpen ? '\u25be' : '\u25b8') + ' Info';
    const infoBody = el('div', 'display:' + (infoOpen ? 'block' : 'none') + ';margin-top:8px;');
    const lr = el('div', 'display:flex;gap:14px;margin-bottom:6px;font-size:14px;');
    for (const [n, u] of Object.entries(LINKS)) {
      const a = el('a', 'color:#ffb070;', n); a.href = u; a.target = '_blank'; a.rel = 'noopener';
      lr.append(a);
    }
    const box = el('pre', 'margin:0;padding:8px;border-radius:8px;background:rgba(0,0,0,.45);font:11px/1.5 "Courier New",monospace;white-space:pre-wrap;word-break:break-word;', infoText());
    const cb = btn('Copy', () => {
      const txt = infoText();
      const done = () => { cb.textContent = 'Copied'; setTimeout(() => { cb.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done));
      else fallbackCopy(txt, done);
    }, 'flex:1;');
    const rb = btn('Reset settings', () => {
      if (confirm('Reset all settings to default?')) { put({ ...DEF }); update(); render(); build(); }
    }, 'flex:1;');
    infoBody.append(el('div', 'font-size:13px;margin-bottom:6px;', 'Support me by voting the script'), lr,
      el('div', 'font-size:12px;opacity:.8;margin-bottom:6px;', 'To report a problem, press Copy and send it with your report.'), box, row(cb, rb));
    body.append(infoHead, infoBody);
    panel.scrollTop = keep;
  }
 
  function fallbackCopy(txt, done) {
    const ta = el('textarea', 'position:fixed;left:-9999px;top:0;');
    ta.value = txt;
    document.body.append(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    ta.remove();
  }
  function infoText() {
    const c = get();
    const sv = (typeof GM_info !== 'undefined' && GM_info.script) ? GM_info.script.version : '0.2';
    const mgr = (typeof GM_info !== 'undefined' && GM_info.scriptHandler) ? GM_info.scriptHandler + ' ' + (GM_info.version || '') : 'unknown';
    const left = c.running ? mmss(Math.max(0, Math.ceil((c.end - Date.now()) / 1000))) : '-';
    return [
      'Version: ' + sv,
      'Script manager: ' + mgr.trim(),
      'Timer: ' + (c.running ? 'running' : 'stopped') + ' (left ' + left + ', set ' + c.dur + ' min)',
      'Always On: ' + (c.always ? 'on' : 'off'),
      'Auto-start on video: ' + (c.autoVideo ? 'on' : 'off') + ' (video on page: ' + (document.querySelector('video') ? 'yes' : 'no') + ')',
      'Border: ' + (c.border ? 'on' : 'off') + ', flash ' + (c.flash ? 'on' : 'off') + ', color-blind ' + (c.cb ? 'on' : 'off'),
      'Wake Lock API: ' + ('wakeLock' in navigator ? 'supported' : 'not supported'),
      'Wake Lock active: ' + (lock ? 'yes' : 'no'),
      'Secure context (HTTPS): ' + (window.isSecureContext ? 'yes' : 'no'),
      'Display: ' + c.theme + (c.mini ? ' (minimized)' : '') + ', logo ' + (c.show ? 'shown' : 'hidden'),
      'Alert: popup ' + (c.popup ? 'on' : 'off') + ', sound ' + (c.sound ? 'on' : 'off') + ', ' + c.tone + ', volume ' + c.vol,
      'Page: ' + location.hostname,
      'Browser: ' + navigator.userAgent
    ].join('\n');
  }
 
  function openSettings() { build(); panel.style.display = 'block'; placePanel(); }
  function closeSettings() { panel.style.display = 'none'; }
 
  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Settings', openSettings);
    GM_registerMenuCommand('Start timer', begin);
    GM_registerMenuCommand('Stop timer', stopTimer);
    GM_registerMenuCommand('Always On: toggle', () => set({ always: !get().always }));
    GM_registerMenuCommand('Show / hide logo', () => set({ show: !get().show, mini: false }));
  }
 
  // ---------- Render
  function render() {
    const c = get();
    widget.style.display = c.show ? 'block' : 'none';
    widget.style.background = rgba(c.bg, c.bgOp);
    full.style.display = c.mini ? 'none' : 'block';
    pill.style.display = c.mini ? 'flex' : 'none';
    bar.style.display = c.mini ? 'none' : 'flex';
    widget.style.width = c.mini ? 'auto' : c.size + 'px';
    if (!dragging()) {
      widget.style.left = Math.min(c.x, Math.max(0, innerWidth - 40)) + 'px';
      widget.style.top = Math.min(c.y, Math.max(0, innerHeight - 40)) + 'px';
    }
    const t = label(c);
    const an = c.theme === 'analog';
    lcd.textContent = an ? '' : t;
    lcd.style.display = an ? 'none' : 'flex';
    lcd.style.color = c.txt;
    lcd.style.background = c.lcd;
    clock.style.display = an ? 'block' : 'none';
    if (an) { try { clock.innerHTML = clockSVG(c); } catch (e) {} }
    pillTime.textContent = t;
    pillTime.style.color = c.txt;
    pillTime.style.background = c.lcd;
    ctrl.style.display = c.controls ? 'flex' : 'none';
    bStart.textContent = c.running ? 'STOP' : 'START';
    updateBorder(c);
  }
 
  document.addEventListener('visibilitychange', () => { update(); render(); }, true);
  document.addEventListener('fullscreenchange', () => {
    const host = document.fullscreenElement && document.fullscreenElement.tagName !== 'VIDEO' ? document.fullscreenElement : document.body;
    host.append(widget, bd, pop, panel);
    update(); render();
  }, true);
  window.addEventListener('resize', () => { if (panel.style.display === 'block') placePanel(); updateBorder(); });
  window.addEventListener('scroll', () => updateBorder(), true);
  setInterval(() => {
    if (location.href !== lastHref) { lastHref = location.href; lastAct = 0; activity(); }
    try { update(); render(); } catch (e) {}
  }, 1000);
  update(); render();
})();
