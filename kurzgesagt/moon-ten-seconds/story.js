// Explainer Atlas "Ten Seconds on the Moon Without a Suit" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; labels stay out of the caption band 1060-1240.
// Light from the right on every body and object (dark side left). No insignia, no logos.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('breath', 'boil', 'freezing', 'oxygen', 'harm');   // 7 yellow words (boil and oxygen twice); numbers are yellow anyway

  // ---------- local drawings ----------
  const GROUND = 1000;                                  // horizon of the Moon ground in the wide shots (above the caption band)
  function moonGround(c, y = GROUND) {                 // a huge lit Moon surface whose top edge is the horizon
    const R = 2600; planet(c, 540, y + R, R, { ...BODY.moon, haloOp: .18, night: .22 });
    for (const [x, dy, a] of [[180, 70, 60], [470, 160, 90], [820, 90, 70], [960, 260, 110], [300, 330, 120], [700, 420, 150]])
      el('ellipse', { cx: x, cy: y + dy, rx: a, ry: a * .28, fill: '#a59ec6', opacity: .55 }, c);
  }
  function hatch(p, x, y, s = 1) {                     // a plain flat lander cabin with an open doorway; base centre (x,y)
    const h = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-120,0 L-150,70 M120,0 L150,70', stroke: '#8f88d6', 'stroke-width': 12, 'stroke-linecap': 'round' }, h);
    el('rect', { x: -130, y: -250, width: 260, height: 250, rx: 26, fill: '#c9c3ee' }, h);
    el('rect', { x: -130, y: -250, width: 110, height: 250, rx: 26, fill: C.night, opacity: .3 }, h);   // dark left side
    el('rect', { x: -130, y: -270, width: 260, height: 34, rx: 14, fill: '#e9e6ff' }, h);
    el('rect', { x: -40, y: -200, width: 100, height: 200, rx: 46, fill: '#3b3285' }, h);               // doorway
    el('rect', { x: -40, y: -200, width: 100, height: 200, rx: 46, fill: '#ffd36e', opacity: .35 }, h); // warm light inside
    el('circle', { cx: 92, cy: -200, r: 16, fill: '#7fd0ff' }, h);
    return h;
  }
  function head(p, x, y, r, { skin = '#f2b48c', hair = '#2a1d4f' } = {}) {   // a big flat profile head facing right
    const h = g(p);
    el('rect', { x: x - r * .35, y: y + r * .6, width: r * .7, height: r * .9, rx: r * .2, fill: skin }, h);   // neck
    el('rect', { x: x - r * 1.1, y: y + r * 1.3, width: r * 2.2, height: r * 1.4, rx: r * .6, fill: C.teal }, h); // shoulders
    el('rect', { x: x - r * 1.1, y: y + r * 1.3, width: r * .9, height: r * 1.4, rx: r * .5, fill: C.night, opacity: .28 }, h);
    el('circle', { cx: x, cy: y, r, fill: skin }, h);
    el('ellipse', { cx: x + r * .98, cy: y + r * .05, rx: r * .16, ry: r * .2, fill: skin }, h);               // nose
    el('path', { d: `M${x - r},${y - r * .05} A${r},${r} 0 0 1 ${x + r * .7},${y - r * .72} Q${x},${y - r * .6} ${x - r * .55},${y - r * .1} Q${x - r * .8},${y + r * .4} ${x - r},${y - r * .05}Z`, fill: hair }, h);
    el('circle', { cx: x - r * .3, cy: y + r * .05, r: r * .95, fill: C.night, opacity: .16 }, h);              // shade, left
    el('circle', { cx: x + r * .55, cy: y - r * .12, r: r * .09, fill: C.ink }, h);                              // eye
    el('path', { d: `M${x + r * .62},${y + r * .45} Q${x + r * .78},${y + r * .5} ${x + r * .9},${y + r * .42}`, stroke: '#8a3a4a', 'stroke-width': r * .06, fill: 'none', 'stroke-linecap': 'round' }, h);
    return { g: h, mouth: [x + r * .92, y + r * .45], nose: [x + r * 1.1, y + r * .08], brain: [x - r * .1, y - r * .22] };
  }
  // puffs of breath / vapour leaving point A towards +x, repeating from t0 to t1
  function puffs(p, A, t0, t1, { col = '#eef4ff', n = 5, dist = 380, size = 26, period = 1.2, up = -60 } = {}) {
    for (let i = 0; i < n; i++) {
      const c = el('circle', { cx: A[0], cy: A[1], r: size, fill: col, opacity: 0 }, p);
      K.loop(t0, t1, period, q => {
        c.setAttribute('cx', (A[0] + q * dist).toFixed(1)); c.setAttribute('cy', (A[1] + q * up + Math.sin(q * 6 + i) * 10).toFixed(1));
        c.setAttribute('r', (size * (.5 + q * 1.3)).toFixed(1)); c.setAttribute('opacity', (q < .1 ? q * 7 : .7 * (1 - q)).toFixed(3));
      }, i * period / n);
    }
  }
  function suited(p, x, y, h) {                         // a test suit: white person with a round helmet and a backpack
    const s = g(p);
    el('rect', { x: x - 34 * h / 100, y: y - 82 * h / 100, width: 18 * h / 100, height: 34 * h / 100, rx: 6 * h / 100, fill: '#b9b3e6' }, s); // backpack
    K.person(s, x, y, h, { skin: '#f2b48c', shirt: '#eceaff', pants: '#d4cff2', hair: '#2a1d4f' });
    el('circle', { cx: x, cy: y - 89 * h / 100, r: 17 * h / 100, fill: '#bfe9ff', opacity: .35, stroke: '#eceaff', 'stroke-width': 3 * h / 100 }, s);
    return s;
  }
  function brain(p, x, y, r, col = '#ff8fb6') {        // a flat brain shape
    const b = g(p);
    for (const [dx, dy, k] of [[-.45, .05, .55], [.0, -.25, .6], [.45, .0, .55], [-.15, .35, .5], [.3, .35, .45]]) el('circle', { cx: x + dx * r, cy: y + dy * r, r: k * r, fill: col }, b);
    el('ellipse', { cx: x - r * .35, cy: y + r * .1, rx: r * .75, ry: r * .65, fill: C.night, opacity: .18 }, b);
    for (const d of [`M${x - r * .5},${y - r * .1} q${r * .2},${-r * .25} ${r * .4},0`, `M${x},${y - r * .35} q${r * .2},${r * .25} ${r * .45},${r * .05}`, `M${x - r * .3},${y + r * .4} q${r * .25},${-r * .2} ${r * .5},0`])
      el('path', { d, stroke: '#c94f7f', 'stroke-width': r * .07, fill: 'none', 'stroke-linecap': 'round' }, b);
    return b;
  }
  function thermo(p, x, y, hgt, frac, col) {           // a thermometer, bulb at (x,y); returns the fill rect to animate
    const t = g(p);
    el('rect', { x: x - 22, y: y - hgt, width: 44, height: hgt, rx: 22, fill: '#e9e6ff' }, t);
    el('circle', { cx: x, cy: y, r: 40, fill: col }, t);
    const f = el('rect', { x: x - 12, y: y - hgt * frac, width: 24, height: hgt * frac, rx: 12, fill: col }, t);
    el('rect', { x: x - 22, y: y - hgt, width: 18, height: hgt, rx: 9, fill: C.night, opacity: .15 }, t);
    return { g: t, f };
  }
  function fillTo(rect, y0, hgt, a, b, t, d) {         // animate a thermometer fill from fraction a to b
    K.tl.fromTo(rect, { attr: { y: y0 - hgt * a, height: hgt * a } }, { attr: { y: y0 - hgt * b, height: hgt * b }, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
  }
  function ring(p, cx, cy, r, col, t0, t1, from = 1, to = 0) {   // a countdown ring that drains from `from` to `to`
    const circ = 2 * Math.PI * r;
    el('circle', { cx, cy, r, fill: 'none', stroke: '#ffffff', 'stroke-width': 18, opacity: .15 }, p);
    const a = el('circle', { cx, cy, r, fill: 'none', stroke: col, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': `${circ} ${circ}`, 'stroke-dashoffset': circ * (1 - from), transform: `rotate(-90 ${cx} ${cy})` }, p);
    K.tl.fromTo(a, { attr: { 'stroke-dashoffset': circ * (1 - from) } }, { attr: { 'stroke-dashoffset': circ * (1 - to) }, duration: Math.max(.05, t1 - t0), ease: 'none', immediateRender: false }, t0);
    return a;
  }

  // ---------- S1 (and the loop): the hatch on the Moon, a person in ordinary clothes steps out ----------
  const YOU = [560, GROUND + 6];
  function s1(c, t0, t1, standing = true) {
    planet(c, 190, 300, 95, BODY.earth);
    moonGround(c);
    hatch(c, 300, GROUND + 10, 1);
    const you = g(c); if (standing) K.person(you, YOU[0], YOU[1], 380, { shirt: C.teal });
    return you;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    const you = s1(c, 0, T1);
    const st = rig(you, YOU[0], YOU[1], { x: -200 }); mv(st, { x: 0 }, 0, 1.1, 'power2.out');
    pill('10 s', C.pink, 820, 420, at('ten'), T1, { out: true });
    pill('No spacesuit', C.violet, 760, 560, at('suitless'), T1, { out: true });
  }

  // ---------- S2: close on the head; breath streams out ----------
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [560, 700] });
    moonGround(c, 1500);
    const H = head(c, 420, 720, 170);
    puffs(c, H.mouth, at('breath') - .1, T1 + .3, { size: 30, dist: 480, period: 1.1, n: 6 });
    mv(cm, cam(540, 760, 1.05, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---------- S3: two boxes of air: Earth's full, the Moon's almost empty ----------
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const box = (x, lab, col, n) => {
      const b = g(c); el('rect', { x: x - 200, y: 420, width: 400, height: 400, rx: 36, fill: '#241a6b', stroke: col, 'stroke-width': 8 }, b);
      for (let i = 0; i < n; i++) el('circle', { cx: (x - 175 + K.rnd() * 350).toFixed(0), cy: (445 + K.rnd() * 350).toFixed(0), r: 8, fill: col, opacity: .9 }, b);
      K.label(b, x, 900, lab, { size: 52, weight: 700 }); return b;
    };
    const e = box(290, 'Earth', '#5fdcff', 260), m = box(790, 'Moon', '#d2cce8', 1);
    pop(e, 290, 620, T0 + .05, 0, .45); pop(m, 790, 620, at('million') - .2, 0, .45);
    planet(c, 290, 330, 50, BODY.earth); planet(c, 790, 330, 40, BODY.moon);
    pill('10¹⁵× fewer molecules', C.teal, 540, 960, at('thinner') - .1, T1);
  }

  // ---------- S4: almost no pressure: the water in your tissues starts to boil (small bubbles inside the figure) ----------
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    moonGround(c);
    const arr = g(c); for (const x of [420, 560, 700]) K.arrow(arr, x, 260, x, 400, T0 + .05, { col: '#b69cff', w: 10 });
    fade(arr, 1, 0, at('low') - .1, .5);
    const P = [560, GROUND + 6], u = 4.6; K.person(c, P[0], P[1], 460, { shirt: C.teal });
    const bub = g(c, { opacity: 0 }); fade(bub, 0, 1, at('boil') - .15, .25);
    for (let i = 0; i < 10; i++) {
      const bx = P[0] - 12 * u + (i * 7 % 10) * 2.6 * u, by = P[1] - 42 * u, b = el('circle', { cx: bx, cy: by, r: 5 + (i % 3) * 3, fill: '#dff3ff' }, bub);
      K.loop(at('boil') - .15, T1 + .3, .9, q => { b.setAttribute('cy', (by - q * 32 * u).toFixed(1)); b.setAttribute('opacity', (q < .15 ? q * 6 : .9 * (1 - q)).toFixed(2)); }, (i * .37) % .9);
    }
    thermo(c, 880, 900, 380, .45, C.red);
    pill('Boils at 37 °C', C.pink, 560, 330, at('water') - .05, T1);
  }

  // ---------- S5: vapour streams from mouth and nose; a pale cool tint at the mouth (no frost) ----------
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const H = head(c, 380, 760, 200);
    puffs(c, H.mouth, at('vapor') - .1, T1 + .3, { col: '#dff3ff', size: 24, dist: 520, period: 1.0, n: 7, up: -40 });
    puffs(c, H.nose, at('airways') - .1, T1 + .3, { col: '#dff3ff', size: 18, dist: 480, period: 1.2, n: 5, up: -90 });
    const frost = g(c); fade(frost, 0, 1, at('freezing') - .4, .5);
    el('circle', { cx: H.mouth[0], cy: H.mouth[1] - 20, r: 90, fill: '#9fe3ff', opacity: .35 }, frost);
    pill('Toward freezing', C.blue, 700, 320, at('chilling') - .05, T1);
    mv(cm, cam(H.mouth[0] - 40, 760, 1.12, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---------- S6: the rest of the body cools only slowly: a thermometer barely moves ----------
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'zoom', focus: [420, 700] });
    moonGround(c);
    const P = [420, GROUND + 6]; K.person(c, P[0], P[1], 420, { shirt: C.teal });
    el('circle', { cx: P[0] + 4.2 * 11, cy: P[1] - 4.2 * 83, r: 16, fill: '#9fe3ff', opacity: .3 }, c);   // cold mouth area
    const th = thermo(c, 800, 860, 420, .6, C.orange);
    fillTo(th.f, 860, 420, .6, .52, at('everywhere'), T1 - at('everywhere'));
    pill('Cools more slowly', C.orange, 680, 300, at('slowly') - .1, T1);
  }

  // ---------- S8 + S9: the turn: oxygen; the brain runs short ----------
  const HC = [540, 760];
  {
    const T0 = L(6), T1 = L(8), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const H = head(c, HC[0] - 60, HC[1] + 60, 210);
    const br = g(c, { opacity: .95 }); brain(br, H.brain[0], H.brain[1], 80);
    pop(br, H.brain[0], H.brain[1], T0 + .1, 0, .45);
    const o2 = pill('Oxygen', C.teal, 540, 300, at('oxygen') - .05, T1);
    // O2 dots drifting out of the brain on "short"
    for (let i = 0; i < 8; i++) {
      const d = el('circle', { cx: H.brain[0], cy: H.brain[1], r: 12, fill: '#5fdcff', opacity: 0 }, c), a = i / 8 * Math.PI * 2;
      K.tl.fromTo(d, { attr: { cx: H.brain[0], cy: H.brain[1] }, opacity: .9 }, { attr: { cx: H.brain[0] + Math.cos(a) * 320, cy: H.brain[1] + Math.sin(a) * 260 }, opacity: 0, duration: 1.4, ease: 'power1.out', immediateRender: false }, at('brain') + i * .08);
    }
    K.tl.fromTo(br, { opacity: .95 }, { opacity: .45, duration: Math.max(.4, T1 - at('low', 2)), immediateRender: false }, at('low', 2));
    mv(cm, cam(540, 700, 1.08, 540, 700), at('brain') - .3, T1 - at('brain') + .3, 'sine.inOut');
  }

  // ---------- S10: the countdown: about ten seconds aware ----------
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'wipe' });
    moonGround(c);
    const R = [540, 640];
    K.person(c, R[0], GROUND + 6, 420, { shirt: C.teal });
    ring(c, R[0], R[1] + 40, 360, C.yellow, at('aware'), at('seconds', 2, true) + .3, 1, .08);
    pill('9–11 s aware', C.violet, 540, 200, at('nine') - .05, T1);
    pill('NASA data book', C.teal, 540, 1000, at('nasas') - .05, at('aware'), { out: true });
  }

  // ---------- S11: a Houston vacuum chamber; the hose comes loose ----------
  const CH = { x: 140, y: 300, w: 800, h: 660 };
  function chamber(c) {
    el('rect', { x: CH.x, y: CH.y, width: CH.w, height: CH.h, rx: 60, fill: '#2a2170', stroke: '#8f88d6', 'stroke-width': 16 }, c);
    el('rect', { x: CH.x, y: CH.y, width: 260, height: CH.h, rx: 60, fill: C.night, opacity: .3 }, c);
    el('rect', { x: CH.x + 40, y: CH.y + CH.h - 40, width: CH.w - 80, height: 18, rx: 9, fill: '#5b52b5' }, c);   // floor
    el('rect', { x: CH.x + CH.w - 30, y: CH.y + 300, width: 46, height: 46, rx: 10, fill: '#8f88d6' }, c);        // hose port
  }
  const TX = 470, TY = CH.y + CH.h - 40;
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    chamber(c);
    const t = g(c); suited(t, TX, TY, 420);
    const hose = g(c);
    const hp = el('path', { d: `M${TX - 30},${TY - 300} C${TX + 120},${TY - 120} ${CH.x + CH.w - 160},${CH.y + 420} ${CH.x + CH.w - 20},${CH.y + 323}`, stroke: '#ffc93b', 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' }, hose);
    const hr = rig(hose, CH.x + CH.w - 20, CH.y + 323); mv(hr, { r: 28, x: -40, y: 50 }, at('loose') - .05, .4, 'back.out(2)');
    ping(c, CH.x + CH.w - 20, CH.y + 323, 10, 90, '#ffc93b', at('loose') - .05, .5, 5);
    pill('Houston, 1966', C.teal, 540, 220, at('houston') - .05, T1);
  }

  // ---------- S12: the saliva boils; he blacks out ----------
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'cut' });
    chamber(c);
    const t = g(c); suited(t, TX, TY, 420);
    const MX = TX + 18, MY = TY - 420 * .86;
    for (let i = 0; i < 6; i++) {
      const b = el('circle', { cx: MX, cy: MY, r: 7, fill: '#cfeeff', opacity: 0 }, c);
      K.loop(at('saliva') - .1, at('blacked'), .7, q => { b.setAttribute('cx', (MX + 10 + q * 40).toFixed(1)); b.setAttribute('cy', (MY - q * 60 - i * 4).toFixed(1)); b.setAttribute('opacity', (q < .2 ? q * 4 : .8 * (1 - q)).toFixed(2)); }, i * .11);
    }
    pill('Saliva boils', C.pink, 700, 220, at('saliva') - .05, at('blacked'), { out: true });
    const dark = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#05031a', opacity: 0 }, c);
    fade(dark, 0, .55, at('blacked'), .6);
    const tr = rig(t, TX, TY); mv(tr, { r: -12, y: 10 }, at('blacked'), .7, 'power2.in');
  }

  // ---------- S13: air floods back in; he wakes up unharmed ----------
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'fade' });
    chamber(c);
    const t = g(c); suited(t, TX, TY, 420);
    const tr = rig(t, TX, TY, { r: -12, y: 10 }); mv(tr, { r: 0, y: 0 }, at('woke') - .1, .6, 'back.out(1.6)');
    for (let i = 0; i < 40; i++) {
      const y = CH.y + 60 + (i % 10) * 54, d = el('circle', { cx: CH.x + CH.w, cy: y, r: 9, fill: '#5fdcff', opacity: 0 }, c);
      K.tl.fromTo(d, { attr: { cx: CH.x + CH.w - 30 }, opacity: .9 }, { attr: { cx: CH.x + 80 + (i * 37) % 300 }, opacity: .5, duration: 1.2, ease: 'power1.out', immediateRender: false }, at('filled') - .1 + (i % 7) * .12);
    }
    pill('No lasting harm', C.green, 540, 220, at('harm') - .1, T1);
  }

  // ---------- S14: animal tests: survival was the rule if air came back within about 90 s ----------
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'wipe' });
    const SW = [540, 640];
    el('circle', { cx: SW[0], cy: SW[1], r: 300, fill: '#241a6b' }, c);
    el('circle', { cx: SW[0] - 60, cy: SW[1] + 20, r: 280, fill: C.night, opacity: .2 }, c);
    el('rect', { x: SW[0] - 40, y: SW[1] - 380, width: 80, height: 60, rx: 16, fill: '#8f88d6' }, c);
    ring(c, SW[0], SW[1], 250, C.green, at('survival') - .1, at('ninety', 1, true), 0, .75);
    counter(540, 640, T0 + .05, T1, 0, 90, at('survival') - .1, at('ninety', 1, true), v => '≈ ' + Math.round(v) + ' s', C.green);
    pill('Animal tests', C.teal, 540, 1000, at('animal') - .05, T1);
  }

  // ---------- S15: the answer: ten seconds sits well inside that window ----------
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const X0 = 140, X1 = 940, Y = 640, s = (X1 - X0) / 90;
    el('rect', { x: X0, y: Y - 30, width: X1 - X0, height: 60, rx: 30, fill: '#3fd28f', opacity: .35 }, c);
    const ten = el('rect', { x: X0, y: Y - 30, width: 0, height: 60, rx: 30, fill: C.yellow }, c);
    K.tl.fromTo(ten, { attr: { width: 0 } }, { attr: { width: 10 * s + 30 }, duration: .7, ease: 'power2.out', immediateRender: false }, at('ten', 2) - .05);
    K.label(c, X0, Y + 110, '0 s', { size: 40, anchor: 'start' }); K.label(c, X1, Y + 110, '≈ 90 s', { size: 40, anchor: 'end' });
    pill('10 s', C.pink, X0 + 10 * s, Y - 140, at('ten', 2) - .05, T1);
    pill('Probably', C.violet, 760, 300, at('probably', 2) - .05, T1);
  }

  // ---------- S16 loop: back on the Moon; a suited helper carries you inside ----------
  {
    const T0 = L(14), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 900] });
    s1(c, T0, END, false);                                   // the first composition again, the person now lying down
    const pair = g(c);
    const you = g(pair); K.person(you, 0, 0, 380, { shirt: C.teal });
    you.setAttribute('transform', `translate(${YOU[0] + 40} ${GROUND - 20}) rotate(-90)`);   // lying, unconscious
    const helper = g(pair); suited(helper, YOU[0] + 200, YOU[1], 400);
    const hr = rig(helper, 0, 0, { x: -420 }); mv(hr, { x: 0 }, T0 + .05, .9, 'power2.out');
    const pr = rig(pair, 0, 0); mv(pr, { x: -120 }, at('carry') - .1, END - at('carry'), 'power1.inOut');
    pill('5–10 s to help yourself', C.blue, 700, 420, at('help') - .05, END + 1);
  }
})();
