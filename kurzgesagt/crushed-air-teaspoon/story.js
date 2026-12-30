// Explainer Atlas "What If a Teaspoon of Air Were Crushed Like a Dead Star?" (engine: kurzgesagt/engine/k.js).
// Every time is anchored to a narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920;
// labels stay out of the caption band (y 1060-1240). Light comes from the right on every object (dark side left).
// True scale: S6 (16 m cube vs 1.75 m person), S9 (10.8 km cube vs 8.85 km Everest), S11 (2.4 m cube vs 1.75 m person).
// Symbolic: balance pans, air curls, the Sun-to-white-dwarf shrink, the city strip, the air stream.
'use strict';
(() => {
  const { at, lineStart: L, lineEnd: LE, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('dead', 'pretend', 'elephant', 'everest', 'sky', 'you');

  // ---------- local drawings ----------
  // a flat teaspoon, bowl centre (x,y), handle to the left; lit from the right
  function spoon(p, x, y, s = 1) {
    const sp = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-108,-6 L-430,-26 Q-446,-14 -432,0 L-108,10 Z', fill: '#c9c3e8' }, sp);
    el('path', { d: 'M-108,2 L-432,-4 Q-440,-2 -432,0 L-108,10 Z', fill: '#8d86b8', opacity: .8 }, sp);
    el('ellipse', { cx: 0, cy: 0, rx: 118, ry: 74, fill: '#e6e2fb' }, sp);
    el('ellipse', { cx: 6, cy: -4, rx: 96, ry: 54, fill: '#b9b2dd' }, sp);           // the bowl's hollow
    el('ellipse', { cx: -30, cy: 2, rx: 70, ry: 50, fill: C.night, opacity: .22 }, sp); // shade on the left
    el('ellipse', { cx: 58, cy: -26, rx: 26, ry: 12, fill: '#fff', opacity: .8 }, sp);  // highlight right
    return sp;
  }
  // three pale curls of air rising from (x,y), looping between t0 and t1
  function curls(p, x, y, s, t0, t1) {
    const grp = g(p);
    [[-40, 0, 0], [0, -10, .33], [40, 4, .66]].forEach(([dx, dy, off]) => {
      const c = el('path', { d: `M0,0 q-18,-26 0,-52 q18,-26 0,-52`, fill: 'none', stroke: '#bff4ff', 'stroke-width': 7 * s, 'stroke-linecap': 'round', opacity: 0 }, grp);
      K.loop(t0, t1, 1.6, q => { const k = (q + off) % 1; c.setAttribute('transform', `translate(${x + dx * s} ${y + dy * s - k * 70 * s}) scale(${s})`); c.setAttribute('opacity', (Math.sin(Math.PI * k) * .8).toFixed(3)); });
    });
    return grp;
  }
  // a rounded glowing press plate centred at (x,y)
  function plate(p, x, y, w = 360, col = '#7c5cff') {
    const pg = g(p);
    el('rect', { x: x - w / 2 - 14, y: y - 34, width: w + 28, height: 68, rx: 34, fill: col, opacity: .3, filter: 'url(#blur3)' }, pg);
    el('rect', { x: x - w / 2, y: y - 22, width: w, height: 44, rx: 22, fill: col }, pg);
    el('rect', { x: x - w / 2, y: y - 22, width: w * .42, height: 44, rx: 22, fill: C.night, opacity: .25 }, pg);
    el('rect', { x: x + w * .1, y: y - 16, width: w * .3, height: 10, rx: 5, fill: '#fff', opacity: .45 }, pg);
    return pg;
  }
  // a balance: post at cx, beam at y = top, pans hang 230 below each end. Returns { beam rig, left, right } (pans move with the beam)
  function balance(p, cx, top, half = 300) {
    const base = g(p);
    el('rect', { x: cx - 130, y: top + 410, width: 260, height: 36, rx: 18, fill: '#5b52b5' }, base);
    el('rect', { x: cx - 16, y: top, width: 32, height: 420, rx: 14, fill: '#8f88d6' }, base);
    el('rect', { x: cx - 16, y: top, width: 14, height: 420, rx: 7, fill: C.night, opacity: .25 }, base);
    const bm = g(p);
    el('rect', { x: cx - half, y: top - 12, width: half * 2, height: 24, rx: 12, fill: '#b3adf0' }, bm);
    el('rect', { x: cx - half, y: top - 12, width: half, height: 24, rx: 12, fill: C.night, opacity: .2 }, bm);
    el('circle', { cx, cy: top, r: 24, fill: '#ece9ff' }, bm);
    const st = rig(bm, cx, top);
    const pan = (sx) => {
      const pg = g(p), x = cx + sx * half, inner = g(pg);
      el('path', { d: `M${x},${top} L${x - 100},${top + 230} M${x},${top} L${x + 100},${top + 230}`, stroke: '#9d97d8', 'stroke-width': 5 }, inner);
      el('path', { d: `M${x - 120},${top + 226} Q${x},${top + 290} ${x + 120},${top + 226} Z`, fill: '#cfc9ff' }, inner);
      el('path', { d: `M${x - 120},${top + 226} Q${x - 40},${top + 280} ${x - 10},${top + 262} L${x - 10},${top + 230} Z`, fill: C.night, opacity: .2 }, inner);
      const load = g(inner);
      K.upd(() => { const a = st.r * Math.PI / 180, dy = sx * half * Math.sin(a), dx = sx * half * (Math.cos(a) - 1); pg.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`); });
      return { g: pg, load, x, y: top + 228 };
    };
    return { st, left: pan(-1), right: pan(1) };
  }
  // a flat elephant standing at (x, y feet), facing left, size s (1 = about 240 px long); lit from the right
  function elephant(p, x, y, s = 1) {
    const e = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    for (const lx of [-80, -40, 30, 70]) el('rect', { x: lx, y: -70, width: 30, height: 70, rx: 10, fill: '#8a90b8' }, e);
    el('ellipse', { cx: 0, cy: -100, rx: 120, ry: 66, fill: '#a3a9d1' }, e);
    el('ellipse', { cx: -40, cy: -96, rx: 80, ry: 60, fill: C.night, opacity: .18 }, e);
    el('circle', { cx: -120, cy: -126, r: 46, fill: '#a3a9d1' }, e);
    el('path', { d: 'M-150,-112 Q-178,-60 -160,-20 L-146,-22 Q-158,-60 -132,-100 Z', fill: '#959bc5' }, e);
    el('ellipse', { cx: -96, cy: -124, rx: 30, ry: 38, fill: '#8a90b8' }, e);
    el('circle', { cx: -132, cy: -136, r: 5, fill: C.ink }, e);
    el('path', { d: 'M118,-110 q22,10 18,40', fill: 'none', stroke: '#8a90b8', 'stroke-width': 6, 'stroke-linecap': 'round' }, e);
    return e;
  }
  // a flat mountain with a snow cap: base centre (x, y), height h, base width w; lit from the right
  function mountain(p, x, y, h, w) {
    const m = g(p);
    el('path', { d: `M${x - w / 2},${y} L${x},${y - h} L${x + w / 2},${y} Z`, fill: '#8d7fd6' }, m);
    el('path', { d: `M${x},${y - h} L${x + w / 2},${y} L${x + w * .08},${y} Z`, fill: '#b2a7ee' }, m);
    el('path', { d: `M${x - w * .14},${y - h * .72} L${x},${y - h} L${x + w * .14},${y - h * .72} L${x + w * .06},${y - h * .76} L${x},${y - h * .7} L${x - w * .07},${y - h * .77} Z`, fill: '#f4f2ff' }, m);
    return m;
  }
  // a translucent cube of air: front square (x..x+a, y-a..y), depth k toward the upper right (lit right face)
  function cube(p, x, y, a, k = a * .16, col = '#5fdcff', op = 1) {
    const cg = g(p);
    el('path', { d: `M${x + a},${y} L${x + a + k},${y - k} L${x + a + k},${y - a - k} L${x + a},${y - a} Z`, fill: col, opacity: .55 }, cg);
    el('path', { d: `M${x},${y - a} L${x + k},${y - a - k} L${x + a + k},${y - a - k} L${x + a},${y - a} Z`, fill: '#c9f6ff', opacity: .6 }, cg);
    el('rect', { x, y: y - a, width: a, height: a, fill: col, opacity: .3 * op }, cg);
    el('rect', { x, y: y - a, width: a, height: a, fill: 'none', stroke: '#bff4ff', 'stroke-width': 4, opacity: .9 }, cg);
    return cg;
  }
  function ground(p, y, col = '#3a2f86') { el('rect', { x: -200, y, width: 1480, height: 900, fill: col }, p); el('rect', { x: -200, y, width: 1480, height: 8, fill: '#6f63d8' }, p); }
  function glowStar(p, x, y, r, col = '#cfe9ff') {   // a small dense star, brightest on the right
    const sg = g(p);
    el('circle', { cx: x, cy: y, r: r * 3.2, fill: col, opacity: .18, filter: 'url(#blur3)' }, sg);
    el('circle', { cx: x, cy: y, r: r * 1.6, fill: col, opacity: .3 }, sg);
    el('circle', { cx: x, cy: y, r, fill: '#f4f9ff' }, sg);
    el('circle', { cx: x - r * .35, cy: y + r * .1, r: r * .8, fill: '#9fb8e8', opacity: .35 }, sg);
    return sg;
  }

  // ---------- S1 (and the loop): a teaspoon of air between two closing plates; a small dead star top right ----------
  const SP = [600, 760];
  function s1(c, t0, t1) {
    glowStar(c, 880, 330, 26);
    spoon(c, SP[0], SP[1], 1.1);
    curls(c, SP[0], SP[1] - 30, 1.2, t0, t1);
    const top = g(c), bot = g(c); plate(top, SP[0] - 60, SP[1] - 300, 380); plate(bot, SP[0] - 60, SP[1] + 210, 380);
    const ts = rig(top, 540, 960), bs = rig(bot, 540, 960);
    mv(ts, { y: 110 }, t0 + .05, t1 - t0, 'sine.inOut'); mv(bs, { y: -70 }, t0 + .05, t1 - t0, 'sine.inOut');
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1);
    s1(c, 0, T1);
    pill('? kg', C.pink, 300, 420, Math.max(1.05, at('teaspoon') + .1), T1, { out: true });
    twinkle(c, 880, 330, 40, at('dead') + .05, '#e6f4ff');
    mv(cm, cam(560, 760, 1.06, 560, 760), 0, T1, 'sine.inOut');
  }

  // ---------- S2: on a balance, the teaspoon of air barely tips it: about 6 mg ----------
  {
    const T0 = L(1), T1 = L(2), { c } = scene(T0, T1, { enter: 'zoom', focus: SP });
    const B = balance(c, 540, 560);
    spoon(B.left.load, B.left.x + 40, B.left.y - 30, .42);
    curls(B.left.load, B.left.x + 40, B.left.y - 44, .5, T0, T1);
    mv(B.st, { r: -1.5 }, at('weighs') - .1, .8, 'back.out(2)');
    counter(540, 330, T0 + .1, T1, 0, 6, at('weighs'), at('six') + .3, v => '≈ ' + Math.round(v) + ' mg', C.teal);
  }

  // ---------- S3: the pretend: the plates crush a puff of air above a small Earth ----------
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    planet(c, 540, 1750, 420, BODY.earth);
    const puff = g(c);
    for (const [dx, dy, r] of [[-70, 10, 70], [0, -20, 90], [80, 12, 66], [20, 40, 70]]) el('circle', { cx: 540 + dx, cy: 680 + dy, r, fill: '#bff4ff', opacity: .55 }, puff);
    el('ellipse', { cx: 500, cy: 700, rx: 120, ry: 70, fill: C.night, opacity: .12 }, puff);
    const pr = rig(puff, 540, 680);
    const top = g(c), bot = g(c); plate(top, 540, 520, 420); plate(bot, 540, 840, 420);
    const ts = rig(top, 540, 520), bs = rig(bot, 540, 840);
    mv(ts, { y: 120 }, T0 + .1, at('tight', 1, true) - T0, 'power2.in'); mv(bs, { y: -120 }, T0 + .1, at('tight', 1, true) - T0, 'power2.in');
    mv(pr, { sy: .3, sx: 1.2 }, T0 + .1, at('tight', 1, true) - T0, 'power2.in');
    pill('pretend', C.pink, 540, 300, at('pretend') - .05, T1);
  }

  // ---------- S4: as tight as a white dwarf: the spoon squeezed, the plates glow white ----------
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 680] });
    glowStar(c, 820, 360, 34, '#ffffff');
    spoon(c, 560, 720, 1.0);
    const top = g(c), bot = g(c); plate(top, 500, 560, 380, '#e9e4ff'); plate(bot, 500, 880, 380, '#e9e4ff');
    const ts = rig(top, 540, 560), bs = rig(bot, 540, 880);
    mv(ts, { y: 80 }, T0, T1 - T0, 'power2.inOut'); mv(bs, { y: -80 }, T0, T1 - T0, 'power2.inOut');
    ping(c, 560, 700, 30, 260, '#ffffff', at('white') - .05, .7, 6);
    pill('white dwarf', '#5b52b5', 320, 420, at('white') - .05, T1);
    mv(cm, cam(560, 700, 1.08, 560, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---------- S5: what a star like the Sun becomes: the Sun shrinks into a small white dwarf ----------
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'wipe' });
    const sg = g(c); K.sun(sg, 540, 640, 210);
    const ss = rig(sg, 540, 640);
    const wd = g(c); glowStar(wd, 540, 640, 34, '#ffffff');
    const ws = rig(wd, 540, 640, { s: 0 });
    pill('Sun', C.orange, 540, 300, at('sun') - .05, at('becomes') + .2, { out: true });
    mv(ss, { s: .12 }, at('becomes') - .05, at('fuel') - at('becomes'), 'power2.in');
    mv(ws, { s: 1 }, at('fuel') - .1, .4, 'back.out(2)');
    ping(c, 540, 640, 40, 300, '#ffffff', at('fuel'), .7, 6);
    pill('white dwarf', '#5b52b5', 540, 920, at('fuel'), T1);
  }

  // ---------- S6: now the teaspoon weighs as much as an elephant ----------
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const B = balance(c, 540, 560);
    spoon(B.left.load, B.left.x + 40, B.left.y - 30, .42);
    el('ellipse', { cx: B.left.x + 40, cy: B.left.y - 32, rx: 40, ry: 22, fill: '#ffffff', opacity: .9 }, B.left.load);
    const eg = g(B.right.load); elephant(eg, B.right.x + 10, B.right.y + 4, .62);
    pop(eg, B.right.x, B.right.y, at('elephant') - .15, 0, .45);
    mv(B.st, { r: -12 }, T0, .01, 'none'); mv(B.st, { r: 0 }, at('elephant') - .1, .7, 'back.out(1.6)');
    pill('≈ 5.5 tons', C.violet, 540, 300, at('elephant') - .05, T1);
  }

  // ---------- S7: the air to fill it: a cube about 16 m wide beside a 1.75 m person (35 px per metre) ----------
  {
    const T0 = L(6), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    const GY = 1000, PXM = 35;
    ground(c, GY, '#4f9a5c');
    K.person(c, 220, GY, 1.75 * PXM / 1.01, { shirt: C.teal });
    const cb = g(c); cube(cb, 400, GY, 16 * PXM, 16 * PXM * .16, '#2f8cff');
    const cr = rig(cb, 680, GY, { s: 0 }); mv(cr, { s: 1 }, at('cube') - .2, .6, 'back.out(1.4)');
    el('path', { d: `M370,${GY} L370,${GY - 560} M356,${GY} L384,${GY} M356,${GY - 560} L384,${GY - 560}`, stroke: '#ffffff', 'stroke-width': 5 }, c);
    pill('≈ 16 m', C.violet, 680, 250, at('sixteen') - .05, T1);
    pill('you', C.teal, 220, 840, at('you') - .05, T1, { size: 32 });
    mv(cm, cam(560, 760, 1.04, 560, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---------- S8: as tight as a neutron star: more than the Sun's mass in a ball as wide as a city ----------
  {
    const T0 = L(7), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const ns = g(c); glowStar(ns, 540, 640, 200, '#9fe0ff');
    for (let i = 0; i < 3; i++) el('ellipse', { cx: 540, cy: 640, rx: 360 + i * 40, ry: 90 + i * 14, fill: 'none', stroke: '#9fe0ff', 'stroke-width': 3, opacity: .25, transform: 'rotate(-18 540 640)' }, ns);
    pop(ns, 540, 640, T0 + .05, .2, .6);
    pill('neutron star', C.blue, 540, 300, at('neutron') - .05, L(8) + .2, { out: true });
    pill('> 1 Sun', C.orange, 270, 330, at('mass') - .05, T1);
    const city = g(c);                                     // a skyline strip as wide as the star (symbolic city)
    [[340, 70], [380, 120], [420, 90], [460, 160], [500, 110], [540, 190], [580, 130], [620, 170], [660, 100], [700, 140]].forEach(([x, h], i) => {
      el('rect', { x, y: 1025 - h, width: 38, height: h, rx: 4, fill: i % 2 ? '#3b3285' : '#4a40a3' }, city);
      el('rect', { x: x + 22, y: 1025 - h, width: 16, height: h, rx: 4, fill: '#6f63d8', opacity: .6 }, city);
    });
    el('path', { d: 'M340,1040 L740,1040 M340,1028 L340,1052 M740,1028 L740,1052', stroke: '#ffffff', 'stroke-width': 5 }, city);
    K.show(city, at('ball') - .2, T1 + .2); slideIn(city, 540, 950, at('ball') - .2, 0, 300, .5);
    pill('≈ 25 km wide', C.teal, 820, 330, at('city') - .05, T1);
    mv(cm, cam(540, 700, 1.05, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---------- S9: one teaspoon of it weighs as much as Mount Everest ----------
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe' });
    const B = balance(c, 540, 560);
    spoon(B.left.load, B.left.x + 40, B.left.y - 30, .42);
    el('ellipse', { cx: B.left.x + 40, cy: B.left.y - 32, rx: 40, ry: 22, fill: '#bfefff', opacity: .95 }, B.left.load);
    const mg = g(B.right.load); mountain(mg, B.right.x, B.right.y + 4, 210, 230);
    pop(mg, B.right.x, B.right.y, at('mount') - .2, 0, .45);
    mv(B.st, { r: -12 }, T0, .01, 'none'); mv(B.st, { r: 0 }, at('everest') - .1, .7, 'back.out(1.6)');
    pill('= Mount Everest', C.pink, 540, 300, at('everest') - .05, T1);
  }

  // ---------- S10: the air to fill it: a box over 10 km wide, taller than Everest (true ratio, 48 px per km) ----------
  {
    const T0 = L(10), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 700], bg: 'sky' });
    const GY = 1000, PXK = 48;
    ground(c, GY, '#4f9a5c');
    mountain(c, 230, GY, 8.849 * PXK, 400);
    const cb = g(c); cube(cb, 430, GY, 10.8 * PXK, 60, '#2f8cff');
    const cr = rig(cb, 690, GY, { s: 0 }); mv(cr, { s: 1 }, at('box') - .2, .6, 'back.out(1.4)');
    pill('> 10 km', C.violet, 690, 330, at('ten') - .05, T1);
    const ln = el('line', { x1: 60, y1: GY - 10.8 * PXK, x2: 430, y2: GY - 10.8 * PXK, stroke: '#ffffff', 'stroke-width': 4, 'stroke-dasharray': '10 12', opacity: 0 }, c);
    fade(ln, 0, .9, at('taller') - .1, .3);
    pill('Everest 8,849 m', C.pink, 250, 400, at('taller') - .05, T1, { size: 34 });
    mv(cm, cam(540, 760, 1.04, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---------- S11: the turn: all the air on Earth (about 5.15 x 10^18 kg) ----------
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'wipe' });
    const air = g(c); el('circle', { cx: 540, cy: 680, r: 330, fill: '#5fdcff', opacity: .28 }, air); el('circle', { cx: 540, cy: 680, r: 300, fill: '#5fdcff', opacity: .25 }, air);
    planet(c, 540, 680, 260, BODY.earth);
    const ar = rig(air, 540, 680); mv(ar, { s: 1.08 }, at('sky') - .1, .5, 'back.out(2)');
    pill('all air ≈ 5,150 trillion t', C.teal, 540, 300, at('sky') - .05, T1, { size: 36 });
  }

  // ---------- S12 payoff: crushed, all of it fits in a 2.4 m box beside a 1.75 m person (217 px per metre) ----------
  {
    const T0 = L(12), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 680] });
    const GY = 1000, PXM = 217;
    ground(c, GY);
    const eg = g(c); planet(eg, 230, 330, 80, BODY.earth); el('circle', { cx: 230, cy: 330, r: 100, fill: 'none', stroke: '#5fdcff', 'stroke-width': 12, opacity: .5 }, eg);
    K.dots(c, [300, 380], [600, 560], at('crushed', 2), at('fit'), { n: 16, r: 7, col: '#bff4ff', op: .8 });
    K.person(c, 250, GY, 1.75 * PXM / 1.01, { shirt: C.teal });
    const cb = g(c); cube(cb, 430, GY, 2.4 * PXM, 60, '#7fe8ff', 2.2);
    const cr = rig(cb, 690, GY, { s: 0 }); mv(cr, { s: 1 }, at('box', 2) - .2, .6, 'back.out(1.4)');
    pill('≈ 11–17 m³', C.violet, 760, 330, at('box', 2) - .05, END + 1);
    pill('you', C.teal, 250, 560, at('you', 2) - .05, END + 1, { size: 32 });
  }
})();
