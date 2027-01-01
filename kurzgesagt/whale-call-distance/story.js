// Explainer Atlas "How Far Can a Blue Whale's Call Travel?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band 1060-1240.
// Light comes from the right on every object (dark side left). Whale, boat and microphone are flat, generic, no insignia.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('inside', 'microphone', 'paper', 'longest');   // plus the two digit numbers: 6 yellow words

  // ---------- local drawings ----------
  // a flat blue whale facing right, centre (x,y), scale s (body about 640 px long at s = 1); lit from the right
  function whale(p, x, y, s = 1, { flip = false } = {}) {
    const w = g(p, { transform: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})` });
    const id = 'wh' + Math.floor(K.rnd() * 1e9);
    el('path', { d: 'M-300,0 L-372,-58 Q-352,-6 -342,0 Q-352,6 -372,58 Z', fill: '#34508f' }, w);          // flukes
    const body = 'M318,6 Q312,-62 170,-78 Q-20,-92 -214,-34 Q-272,-16 -306,-6 L-306,6 Q-250,28 -120,54 Q60,82 240,58 Q316,44 318,6 Z';
    const cp = el('clipPath', { id }, w); el('path', { d: body }, cp);
    const b = g(w, { 'clip-path': `url(#${id})` });
    el('path', { d: body, fill: '#5d82cc' }, b);
    el('path', { d: 'M-320,20 Q-100,70 80,76 Q240,70 330,30 L330,120 L-320,120 Z', fill: '#9fbdf0' }, b);      // pale throat
    for (let i = 0; i < 6; i++) el('path', { d: `M${40 + i * 38},${44 + i * 3} Q${120 + i * 30},${58 + i * 2} ${250 - i * 4},${44 - i}`, fill: 'none', stroke: '#7e9fdc', 'stroke-width': 5, 'stroke-linecap': 'round' }, b);
    el('ellipse', { cx: -140, cy: 0, rx: 260, ry: 130, fill: '#170f4a', opacity: .26 }, b);                  // shade (left)
    el('ellipse', { cx: 190, cy: -52, rx: 120, ry: 22, fill: '#fff', opacity: .16 }, b);                      // highlight (right)
    for (const [dx, dy] of [[-40, -40], [40, -56], [-150, -20], [110, -60]]) el('circle', { cx: dx, cy: dy, r: 7, fill: '#8aa8e6', opacity: .6 }, b);
    el('path', { d: 'M40,48 Q-10,110 -90,130 Q-30,80 0,46 Z', fill: '#4a6cb3' }, w);                          // flipper
    el('circle', { cx: 236, cy: 14, r: 7, fill: '#120a3a' }, w);
    el('circle', { cx: 238, cy: 12, r: 2.4, fill: '#fff' }, w);
    return w;
  }
  // a small boat with one flat person shouting; keel centre at (x,y) on the surface line, scale s
  function boat(p, x, y, s = 1) {
    const b = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    const who = g(b); K.person(who, -10, -34, 150, { shirt: C.orange, pants: '#3b2f86' });
    el('path', { d: 'M-130,-40 L130,-40 L100,12 L-96,12 Z', fill: '#e9e4ff' }, b);
    el('path', { d: 'M-130,-40 L-10,-40 L-10,12 L-96,12 Z', fill: '#b3aae6' }, b);
    el('rect', { x: -132, y: -48, width: 264, height: 12, rx: 6, fill: C.pink }, b);
    return { g: b, mouth: [x + 6 * s, y - 166 * s] };
  }
  // sound arcs from a point heading down (rings as arcs), appearing in sequence between t0 and t1
  function shoutArcs(p, x, y, yStop, t0, t1, col = '#ffd9a8', x2 = x) {
    const n = Math.max(2, Math.floor((t1 - t0) / .45));
    for (let i = 0; i < n; i++) {
      const a = el('path', { d: 'M-60,0 Q0,38 60,0', fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, p);
      const st = rig(a, 0, 0, { x, y, s: .4 });
      const t = t0 + i * .45;
      K.tl.fromTo(a, { opacity: 0 }, { opacity: .95, duration: .08, immediateRender: false }, t);
      mv(st, { x: x2, y: yStop, s: 1.6 }, t, .4, 'none');
      K.tl.to(a, { opacity: 0, duration: .06, immediateRender: false }, t + .4);
      // the reflection: an arc bouncing back up from the surface
      const r = el('path', { d: 'M-60,0 Q0,-38 60,0', fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, p);
      const rs = rig(r, 0, 0, { x: x2, y: yStop, s: 1.6 });
      K.tl.fromTo(r, { opacity: 0 }, { opacity: .8, duration: .06, immediateRender: false }, t + .4);
      mv(rs, { x: x2 + 120, y: yStop - 200, s: 2.6 }, t + .4, .5, 'power1.out');
      K.tl.to(r, { opacity: 0, duration: .2, immediateRender: false }, t + .72);
    }
  }
  function ocean(c, surf, { sky = true, floor = null } = {}) {   // a sky strip above the surface line; optional seafloor
    if (sky) {
      const id = 'sk' + Math.floor(K.rnd() * 1e9), lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, c);
      el('stop', { offset: 0, 'stop-color': '#2b2477' }, lg); el('stop', { offset: 1, 'stop-color': '#5a63c9' }, lg);
      el('rect', { x: -400, y: -600, width: 1880, height: surf + 600, fill: `url(#${id})` }, c);
    }
    el('rect', { x: -400, y: surf - 4, width: 1880, height: 10, rx: 5, fill: '#bfe9ff' }, c);
    if (floor !== null) {
      el('path', { d: `M-400,${floor} Q0,${floor - 40} 300,${floor - 10} T900,${floor - 20} T1480,${floor} L1480,2600 L-400,2600 Z`, fill: '#1b1550' }, c);
      el('path', { d: `M-400,${floor + 30} Q200,${floor} 600,${floor + 20} T1480,${floor + 10} L1480,2600 L-400,2600 Z`, fill: '#140f40' }, c);
    }
  }
  // a glowing ring leaving (x,y) and racing to (x2,y) between t and t+d
  function race(p, x, y, x2, t, d, col = C.cyan) {
    const pg = K.pulse(p, [col, '#d8fdff']), st = rig(pg, 0, 0, { x, y, s: 0 });
    mv(st, { s: 1 }, t, .12, 'power2.out'); mv(st, { x: x2 }, t, d, 'none'); mv(st, { s: 0 }, t + d - .08, .1, 'power2.in');
  }
  function seamount(p, x, top) {                    // a flat underwater hill rising from the seafloor to `top` at x (lit from the right)
    el('path', { d: `M${x - 520},1700 Q${x - 160},${top + 30} ${x},${top} Q${x + 160},${top + 30} ${x + 520},1700 Z`, fill: '#221a5e' }, p);
    el('path', { d: `M${x - 520},1700 Q${x - 160},${top + 30} ${x},${top} L${x},1700 Z`, fill: '#170f4a', opacity: .45 }, p);
  }
  function hydrophone(p, x, y, s = 1) {              // plain seafloor microphone on a tripod, base at (x,y)
    const h = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-50,0 L0,-90 L50,0 M0,-90 L0,0', stroke: '#9d97d8', 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }, h);
    el('rect', { x: -6, y: -190, width: 12, height: 100, fill: '#9d97d8' }, h);
    el('circle', { cx: 0, cy: -210, r: 34, fill: '#ffc93b' }, h);
    el('circle', { cx: -10, cy: -210, r: 34, fill: '#170f4a', opacity: .22 }, h);
    el('circle', { cx: 10, cy: -220, r: 9, fill: '#fff', opacity: .6 }, h);
    return h;
  }

  // ---------- S1 (and the loop): the ocean cut-away, a boat on top, the whale calling below ----------
  const SURF1 = 430, WH1 = [480, 820];
  function s1(c, t0, t1) {
    ocean(c, SURF1);
    const bt = boat(c, 800, SURF1, .8);
    const wg = g(c); whale(wg, WH1[0], WH1[1], 1.05);
    const wr = rig(wg, WH1[0], WH1[1]); mv(wr, { x: 40, y: -12 }, t0, t1 - t0, 'sine.inOut');
    const head = [WH1[0] + 360, WH1[1]];
    for (let t = t0 + .15; t < t1 - .4; t += 1.1) ping(c, head[0] + 20, head[1], 40, 320, C.cyan, t, 1.0, 6);
    return { bt, head };
  }
  {
    const T1 = L(1), { c } = scene(0, T1, { bg: 'ocean' });
    const { head } = s1(c, 0, T1);
    race(c, head[0] + 30, head[1] + 10, 1300, at('call') , at('sea') - at('call') + .3);
    pill('Blue whale', '#2f6fd6', 300, 1380, Math.max(1.05, at('blue')), T1, { out: true });
  }

  // ---------- S2: the shout bounces off the surface ----------
  {
    const T0 = L(1), T1 = L(2), SURF = 980, { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [800, SURF1], bg: 'ocean' });
    ocean(c, SURF);
    const bt = boat(c, 520, SURF, 2.2);
    shoutArcs(c, bt.mouth[0] + 40, bt.mouth[1], SURF - 10, at('shout') + .1, T1 - .3, '#ffd9a8', 880);
    const flash = el('rect', { x: -400, y: SURF - 12, width: 1880, height: 26, rx: 13, fill: '#fff', opacity: 0, filter: 'url(#blur3)' }, c);
    K.tl.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: .15, immediateRender: false }, at('back'));
    K.tl.to(flash, { opacity: .35, duration: .6, immediateRender: false }, at('back') + .2);
    pill('Almost all bounces off', C.pink, 540, 1500, at('almost') - .05, T1);
    mv(cm, cam(540, 900, 1.05, 540, 880), T0 + .6, T1 - T0, 'sine.inOut');
  }

  // ---------- S3: one part in a thousand: 1,000 dots above the surface, only one gets through ----------
  {
    const T0 = L(2), T1 = L(3), SURF = 860, { c } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    ocean(c, SURF);
    const grid = g(c), COLS = 40, ROWS = 25, DX = 22, X0 = 540 - (COLS - 1) * DX / 2, Y0 = 250;
    let one = null;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const d = el('circle', { cx: X0 + i * DX, cy: Y0 + j * DX, r: 7, fill: '#ffd9a8' }, grid);
      if (i === 23 && j === ROWS - 1) one = d;
    }
    pop(grid, 540, 520, T0 + .05, .6, .4, 'back.out(1.6)');
    const tB = at('thousand');
    fade(grid, 1, .18, tB + .2, .5);
    // the one dot that crosses: a bright copy that drops through the surface
    const cx = X0 + 23 * DX, cy = Y0 + (ROWS - 1) * DX;
    const d1 = el('circle', { cx, cy, r: 13, fill: C.cyan, opacity: 0 }, c);
    K.tl.fromTo(d1, { opacity: 0 }, { opacity: 1, duration: .1, immediateRender: false }, tB + .2);
    const ds = rig(d1, cx, cy); mv(ds, { y: 380, s: 1.6 }, at('gets') - .1, .7, 'power2.in');
    ping(c, cx, SURF, 10, 120, C.cyan, at('gets') + .4, .6, 5);
    pill('About 1 in 1,000 gets in', C.teal, 540, 1450, at('one') - .05, T1);
  }

  // ---------- S4: the whale calls from inside the water: rings spread all around ----------
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    ocean(c, 260);
    const wg = g(c); whale(wg, 470, 760, 1.15);
    slideIn(wg, 470, 760, T0 + .05, -900, 0, .8);
    for (let t = at('calls') - .1; t < T1 + .2; t += .55) ping(c, 880, 760, 30, 520, C.cyan, t, 1.2, 7);
    pill('Calls underwater', '#2f6fd6', 540, 1450, at('inside') - .05, T1);
    mv(cm, cam(560, 760, 1.06, 540, 760), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---------- S5: too deep for people to hear; about 25 shakes a second ----------
  {
    const T0 = L(4), T1 = L(6), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700], bg: 'ocean' });
    ocean(c, 640);
    const who = g(c); boat(who, 270, 640, 1.7);
    pop(who, 270, 640, T0 + .05, 0, .45);
    const muteW = g(c), mute = g(muteW, { transform: 'translate(270 200)' });
    el('circle', { cx: 0, cy: 0, r: 70, fill: 'none', stroke: C.red, 'stroke-width': 12 }, mute);
    el('path', { d: 'M-18,-34 Q26,-44 26,0 Q26,26 0,34 M-6,-14 Q10,-14 8,6', fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round' }, mute);
    el('line', { x1: -50, y1: 50, x2: 50, y2: -50, stroke: C.red, 'stroke-width': 12, 'stroke-linecap': 'round' }, mute);
    pop(muteW, 270, 200, at('hear') - .1, 0, .4);
    // the slow wave: one long wave line drawn across the right half, a dot riding it
    const wv = g(c), pts = [];
    for (let i = 0; i <= 120; i++) { const x = 470 + i * 4.6, y = 860 + 120 * Math.sin(i / 120 * Math.PI * 4); pts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
    const line = el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.cyan, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, wv);
    K.tl.fromTo(line, { attr: { 'stroke-dasharray': '0 3000' } }, { attr: { 'stroke-dasharray': '3000 0' }, duration: 1.2, ease: 'none', immediateRender: false }, at('deep') - .1);
    K.show(wv, at('deep') - .1, END + 1);
    const dot = el('circle', { cx: 0, cy: 0, r: 20, fill: '#fff' }, c); K.show(dot, at('water', 2), END + 1);
    K.loop(at('water', 2), T1, 1.1, q => { const x = 470 + q * 552, y = 860 + 120 * Math.sin(q * Math.PI * 4); dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); });
    counter(700, 1420, at('water', 2) - .05, T1, 0, 25, at('twentyfive') - .6, at('twentyfive', 1, true), v => '≈ ' + Math.round(v) + ' shakes / s', C.teal);
    pill('Often too deep to hear', C.pink, 540, 1620, at('hear') - .05, at('water', 2) + .4, { out: true });
  }

  // ---------- S6: high notes fade fast, low notes carry ----------
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    const lane = (y, amp, cyc, col, fadeAt) => {
      const pts = []; for (let i = 0; i <= 300; i++) { const x = 80 + i * 3.1, yy = y + amp * Math.sin(i / 300 * Math.PI * 2 * cyc); pts.push(`${x.toFixed(1)},${yy.toFixed(1)}`); }
      const pl = el('polyline', { points: pts.join(' '), fill: 'none', stroke: col, 'stroke-width': 8, 'stroke-linecap': 'round' }, c);
      K.tl.fromTo(pl, { attr: { 'stroke-dasharray': '0 6000' } }, { attr: { 'stroke-dasharray': '6000 0' }, duration: 1.6, ease: 'none', immediateRender: false }, T0 + .2);
      // a fading mask: the wave loses brightness along its length
      const id = 'fm' + Math.floor(K.rnd() * 1e9), lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, c);
      el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 1 }, lg); el('stop', { offset: fadeAt, 'stop-color': '#fff', 'stop-opacity': fadeAt < 1 ? .02 : 1 }, lg); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': fadeAt < 1 ? 0 : 1 }, lg);
      const mk = el('mask', { id: id + 'm' }, c); el('rect', { x: 0, y: y - 200, width: 1080, height: 400, fill: `url(#${id})` }, mk);
      pl.setAttribute('mask', `url(#${id}m)`);
    };
    lane(520, 60, 40, '#ffd9a8', .28);
    lane(880, 110, 3, C.cyan, 1);
    pill('Higher note: fades fast', C.orange, 540, 340, T0 + .4, T1);
    pill('Lower note: carries on', '#2f6fd6', 540, 1420, at('low') - .05, T1);
  }

  // ---------- S7: the layer about a kilometre down; sound bends back into it ----------
  const BAND = 760;
  function layerScene(c) {
    ocean(c, 230, { floor: 1660 });
    const band = el('rect', { x: -400, y: BAND - 70, width: 1880, height: 140, fill: C.cyan, opacity: .16 }, c);
    el('rect', { x: -400, y: BAND - 4, width: 1880, height: 8, fill: C.cyan, opacity: .45 }, c);
    return band;
  }
  {
    const T0 = L(7), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 800], bg: 'ocean' });
    const band = layerScene(c);
    fade(band, 0, .16, at('layer') - .2, .5);
    const rule = g(c); el('line', { x1: 110, y1: 230, x2: 110, y2: BAND, stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round' }, rule);
    el('path', { d: `M92,${BAND - 20} L110,${BAND} L128,${BAND - 20}`, fill: 'none', stroke: '#fff', 'stroke-width': 6 }, rule);
    K.show(rule, at('deep', 2) - .2, END + 1);
    pill('≈ 1,000 m down', C.violet, 760, 470, at('deep', 2) - .05, T1);
    // the whale calls near the surface (Oleson et al. 2007: calls at shallow depth); its sound sinks into the channel
    const wg = g(c); whale(wg, 300, 330, .42);
    K.dots(c, [445, 350], [345, BAND - 6], at('drifts') - .9, at('drifts') - .25, { n: 14, r: 5, col: C.cyan, op: .8 });
    // ray paths: a wave around the band, drawn left to right (sound bending back)
    const rays = [[150, 1.6, C.cyan], [90, 2.4, '#8ff3ff']];
    for (const [amp, cyc, col] of rays) {
      const pts = []; for (let i = 0; i <= 240; i++) { const x = 330 + i * 3.6, y = BAND - amp * Math.sin(i / 240 * Math.PI * 2 * cyc); pts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
      const pl = el('polyline', { points: pts.join(' '), fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .9 }, c);
      K.tl.fromTo(pl, { attr: { 'stroke-dasharray': '0 4000' } }, { attr: { 'stroke-dasharray': '4000 0' }, duration: 1.6, ease: 'none', immediateRender: false }, at('drifts') - .2);
      K.show(pl, at('drifts') - .2, END + 1);
    }
    K.show(K.arrow(c, 560, BAND - 190, 640, BAND - 90, at('bends'), { col: C.yellow, w: 8, head: 24 }), at('bends'), END + 1);
    K.show(K.arrow(c, 760, BAND + 190, 840, BAND + 90, at('bends') + .15, { col: C.yellow, w: 8, head: 24 }), at('bends') + .15, END + 1);
    pill('Sound channel', C.teal, 760, 1440, at('traps') - .05, T1);
    mv(cm, cam(540, 820, 1.04, 540, 820), T0 + .6, T1 - T0, 'sine.inOut');
  }

  // ---------- S8: Navy microphones in the layer: more than 1,500 km ----------
  const BX0 = 130, BX1 = 950;            // distance bar: 1,500 km = 820 px (0.547 px per km)
  const PXKM = (BX1 - BX0) / 1500;
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    layerScene(c);
    const wg = g(c); whale(wg, BX0 + 60, 330, .26);
    K.dots(c, [BX0 + 150, 345], [BX0 + 110, BAND - 10], at('whales', 2) - .6, at('whales', 2), { n: 10, r: 5, col: C.cyan, op: .8 });
    seamount(c, BX1, BAND + 190);
    const hp = g(c); hydrophone(hp, BX1, BAND + 190, .9); pop(hp, BX1, BAND + 190, at('microphones') - .1, 0, .45);
    const bar = el('rect', { x: BX0, y: 1370, width: 0, height: 26, rx: 13, fill: C.yellow }, c);
    const tA = at('whales', 2) + .1, tB = at('1500', 1, true);
    K.tl.fromTo(bar, { attr: { width: 0 } }, { attr: { width: BX1 - BX0 }, duration: tB - tA, ease: 'power1.inOut', immediateRender: false }, tA);
    race(c, BX0 + 110, BAND - 10, BX1 - 20, tA, tB - tA + .2);
    counter(540, 1520, tA, T1, 0, 1500, tA, tB, v => '> ' + Math.round(v).toLocaleString('en-US') + ' km', C.teal);
    pill('Microphone in the layer', C.violet, 620, 470, at('placed') - .05, T1);
  }

  // ---------- S9: but a microphone is not a whale: the microphone turns into a whale ----------
  {
    const T0 = L(10), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [BX1, BAND], bg: 'ocean' });
    layerScene(c);
    seamount(c, 760, BAND + 330);
    const hp = g(c); hydrophone(hp, 760, BAND + 330, 1.6);
    const hs = rig(hp, 760, BAND + 330); mv(hs, { s: 0 }, at('whale', 2) - .25, .25, 'power2.in');
    const wg = g(c); whale(wg, 640, 400, .75, { flip: true }); pop(wg, 640, 400, at('whale', 2) - .05, 0, .5);
    const q = g(c); K.label(q, 400, 640, '≠', { size: 150, fill: C.yellow }); pop(q, 400, 600, at('not') - .05, 0, .35);
    mv(cm, cam(560, BAND, 1.05, 540, BAND), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---------- S10: on paper, whale to whale: about 1,300 km best case (true ratio to 1,500 km) ----------
  {
    const T0 = L(11), T1 = L(13), { c } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    layerScene(c);
    const W2 = BX0 + 1300 * PXKM;
    const wa = g(c); whale(wa, BX0 + 70, 360, .3);
    const wb = g(c); whale(wb, W2 - 70, 360, .3, { flip: true }); pop(wb, W2 - 70, 360, at('another') - .05, 0, .45);
    // a paper sheet with a sum: the estimate is a calculation
    const shW = g(c), sh = g(shW, { transform: 'translate(500 540)' });
    el('rect', { x: -150, y: -110, width: 300, height: 200, rx: 16, fill: '#f4f1ff' }, sh);
    el('rect', { x: -150, y: -110, width: 110, height: 200, rx: 16, fill: '#cfc8f5' }, sh);
    for (let i = 0; i < 4; i++) el('rect', { x: -110, y: -70 + i * 38, width: 220 - (i % 2) * 70, height: 12, rx: 6, fill: '#7c5cff', opacity: .55 }, sh);
    pop(shW, 500, 540, at('worked') - .1, 0, .4);
    const ghost = el('rect', { x: BX0, y: 1370, width: BX1 - BX0, height: 26, rx: 13, fill: 'none', stroke: C.yellow, 'stroke-width': 4, 'stroke-dasharray': '10 12', opacity: .6 }, c);
    K.show(ghost, T0 + .2, END + 1);
    const bar = el('rect', { x: BX0, y: 1370, width: 0, height: 26, rx: 13, fill: C.cyan }, c);
    const tA = at('best') - .1, tB = at('1300', 1, true);
    K.tl.fromTo(bar, { attr: { width: 0 } }, { attr: { width: W2 - BX0 } , duration: tB - tA, ease: 'power1.inOut', immediateRender: false }, tA);
    K.dots(c, [BX0 + 170, 375], [BX0 + 130, BAND - 8], tA - .5, tA, { n: 8, r: 5, col: C.cyan, op: .8 });
    race(c, BX0 + 130, BAND, W2 - 130, tA, tB - tA + .2);
    K.dots(c, [W2 - 130, BAND - 8], [W2 - 170, 375], tB, tB + .4, { n: 8, r: 5, col: C.cyan, op: .8 });
    counter(540, 1520, tA - .1, T1, 0, 1300, tA, tB, v => '≈ ' + Math.round(v).toLocaleString('en-US') + ' km, best case', C.teal);
    // "the real ocean cuts that shorter" (said first): once the bar has grown, its far end dims into dashes (no number: the shortening is not measured)
    const cut = el('rect', { x: W2 - 260, y: 1366, width: 262, height: 34, fill: '#0a2f5c', opacity: 0 }, c);
    K.tl.fromTo(cut, { opacity: 0 }, { opacity: .8, duration: .5, immediateRender: false }, tB + .3);
    const dsh = el('line', { x1: W2 - 250, y1: 1383, x2: W2, y2: 1383, stroke: C.cyan, 'stroke-width': 8, 'stroke-dasharray': '14 14', opacity: 0 }, c);
    K.tl.fromTo(dsh, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, tB + .5);
    pill('Microphones: > 1,500 km', C.violet, 540, 1660, at('best') - .05, T1, { size: 34 });
  }

  // ---------- S11 loop: back to the first picture; the call races off and a line of whales tiles away ----------
  {
    const T0 = L(13), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 700], bg: 'ocean' });
    const { head } = s1(c, T0, END);
    race(c, head[0] + 30, head[1] + 10, 1300, T0 + .2, 1.2);
    // the line of whales (symbolic count: a row that keeps scrolling; the pill carries the number)
    const row = g(c), N = 14, SP = 150;
    for (let i = 0; i < N; i++) whale(row, 90 + i * SP, 1460, .2);
    K.show(row, at('lined') - .1, END + 1);
    fade(row, 0, 1, at('lined') - .1, .3);
    const rr = rig(row, 540, 1460); mv(rr, { x: -SP * 4 }, at('lined'), END - at('lined'), 'none');
    pill('≈ 40,000 whales, 31-33.5 m each', C.teal, 540, 1640, at('forty') - .05, END + 1);
  }
})();
