// Explainer Atlas "How Big Is All of Earth's Water?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start. Frame 1080 x 1920; pills and key drawings stay out of the caption band (y 1060-1240).
// True-scale sizes (ledger C02, C04, C07, C09): water ball / Earth = 1,385 / 12,756; fresh liquid ball / water ball =
// 272.8 / 1,385; lakes-and-rivers ball / water ball = 56.2 / 1,385.
'use strict';
(() => {
  const { at, lineStart: L, lineEnd: LE, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('ball', 'drink', 'ice', 'groundwater', 'dot');

  const R_WATER = 1385 / 12756, R_FRESH = 272.8 / 1385, R_LAKES = 56.2 / 1385;

  // ---- local drawings (flat, lit from the right) ----
  const WATER = { base: '#2f9bff', halo: '#7fe0ff', haloOp: .5, night: .55,
    draw: (p, cx, cy, r) => { for (const [dy, w] of [[-.45, .9], [-.05, 1.2], [.4, .9]]) el('ellipse', { cx: cx + r * .25, cy: cy + dy * r, rx: r * w * .6, ry: r * .07, fill: '#7fd0ff', opacity: .5 }, p); } };
  const FRESH = { ...WATER, base: '#45d0ff', halo: '#b4f4ff' };
  const DRY = { base: '#c9965e', halo: '#ffcf9a', haloOp: .3, night: .7,
    draw: (p, cx, cy, r) => {
      for (const [dx, dy, a, b] of [[-1.2, .45, .5, .22], [.2, .55, .45, .2], [1.2, -.1, .4, .2], [-.3, -.75, .45, .16]]) el('ellipse', { cx: cx + dx * r, cy: cy + dy * r, rx: a * r, ry: b * r, fill: '#9c6a3c', opacity: .8 }, p);
      for (const [dx, dy, a] of [[-.5, -.2, .3], [.45, .15, .26], [.1, -.5, .2], [.6, -.55, .14]]) el('ellipse', { cx: cx + dx * r, cy: cy + dy * r, rx: a * r, ry: a * r * .6, fill: '#e0b27a', opacity: .7 }, p);
    } };
  function ruler(p, x0, x1, y, col = C.yellow) {        // a measuring bar with end ticks
    const r = g(p);
    el('rect', { x: x0, y: y - 5, width: x1 - x0, height: 10, rx: 5, fill: col }, r);
    for (const x of [x0, x1]) el('rect', { x: x - 5, y: y - 28, width: 10, height: 56, rx: 5, fill: col }, r);
    return r;
  }
  function glass(p, x, y, h) {                           // a drinking glass, base centre (x,y), water inside
    const gr = g(p), w = h * .62;
    el('path', { d: `M${x - w / 2},${y - h} L${x + w / 2},${y - h} L${x + w * .4},${y} L${x - w * .4},${y} Z`, fill: '#dff6ff', opacity: .35 }, gr);
    el('path', { d: `M${x - w * .46},${y - h * .62} L${x + w * .46},${y - h * .62} L${x + w * .4},${y} L${x - w * .4},${y} Z`, fill: '#2f9bff' }, gr);
    el('path', { d: `M${x + w * .2},${y - h * .62} L${x + w * .46},${y - h * .62} L${x + w * .4},${y} L${x + w * .16},${y} Z`, fill: '#7fd0ff', opacity: .6 }, gr);
    el('path', { d: `M${x - w / 2},${y - h} L${x + w / 2},${y - h} L${x + w * .4},${y} L${x - w * .4},${y} Z`, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round' }, gr);
    return gr;
  }
  function crossMark(p, x, y, s) {
    const cg = g(p);
    for (const a of [45, -45]) el('rect', { x: x - s, y: y - s * .16, width: 2 * s, height: s * .32, rx: s * .16, fill: C.red, transform: `rotate(${a} ${x} ${y})` }, cg);
    return cg;
  }
  function drop(p, x, y, s, col = '#5fc8ff') {           // a water drop, tip up
    return el('path', { d: `M${x},${y - s * 1.5} C${x + s * .5},${y - s * .7} ${x + s},${y - s * .2} ${x + s},${y + s * .3} A${s},${s} 0 0 1 ${x - s},${y + s * .3} C${x - s},${y - s * .2} ${x - s * .5},${y - s * .7} ${x},${y - s * 1.5} Z`, fill: col }, p);
  }
  // a pie slice of a circle, angle fraction q (0..1) from 12 o'clock clockwise
  function slicePath(cx, cy, r, q) {
    if (q >= .9999) return `M${cx},${cy - r} A${r},${r} 0 1 1 ${cx - .01},${cy - r} Z`;
    const a = q * 2 * Math.PI, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
    return `M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 ${q > .5 ? 1 : 0} 1 ${x.toFixed(2)},${y.toFixed(2)} Z`;
  }
  // a ball drawn as a pie: base colour, a growing slice, then the night side on top (light from the right)
  let pieN = 0;
  function pieBall(p, cx, cy, r, base, sliceCol, halo = '#b4f4ff') {
    const id = 'pie' + (pieN++), cp = el('clipPath', { id }, p); el('circle', { cx, cy, r }, cp);
    const body = g(p, { 'clip-path': `url(#${id})` });
    el('circle', { cx, cy, r, fill: base }, body);
    const sl = el('path', { d: slicePath(cx, cy, r, 0), fill: sliceCol }, body);
    el('ellipse', { cx: cx - r * .56, cy, rx: r * 1.02, ry: r * 1.26, fill: C.night, opacity: .45 }, body);
    el('circle', { cx: cx + r * .42, cy: cy - r * .42, r: r * .3, fill: 'url(#hiG)' }, body);
    return q => sl.setAttribute('d', slicePath(cx, cy, r, q));
  }
  // grid points inside a circle, in a fixed shuffled order (for "fill with small balls")
  function discGrid(cx, cy, r, step) {
    const pts = [];
    for (let y = -r; y <= r; y += step * .866) { const row = Math.round((y + r) / (step * .866)); for (let x = -r + (row % 2) * step / 2; x <= r; x += step) if (Math.hypot(x, y) <= r - step * .45) pts.push([cx + x, cy + y]); }
    for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(K.rnd() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
    return pts;
  }
  // reveal n dots between tA and tB
  function fillDots(p, pts, rr, col, tA, tB) {
    const ds = pts.map(([x, y]) => el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: rr, fill: col, opacity: 0 }, p));
    K.upd(t => { const q = Math.max(0, Math.min(1, (t - tA) / Math.max(.05, tB - tA))), n = Math.round(q * ds.length); ds.forEach((d, i) => d.setAttribute('opacity', i < n ? 1 : 0)); });
  }

  // ---- S1 (and the loop): Earth; its water lifts off into a small true-scale ball ----
  const E1 = [420, 720], ER1 = 330, B1 = [880, 360], BR1 = ER1 * R_WATER;
  function s1(c, t0, t1, done) {
    planet(c, E1[0], E1[1], ER1, BODY.earth);
    const dry = g(c); planet(dry, E1[0], E1[1], ER1, DRY);
    const shell = el('circle', { cx: E1[0], cy: E1[1], r: ER1 + 14, fill: 'none', stroke: '#5fdcff', 'stroke-width': 16, opacity: .8 }, c);
    const ball = g(c); planet(ball, B1[0], B1[1], BR1, WATER);
    const br = rig(ball, B1[0], B1[1], { s: done ? 1 : 0 });
    if (done) { dry.setAttribute('opacity', 1); shell.setAttribute('opacity', 0); }
    else {
      fade(dry, 0, 1, t0 + .2, (t1 - t0) * .8);
      fade(shell, .8, 0, t0 + .1, (t1 - t0) * .7);
      const sr = rig(shell, E1[0], E1[1]); mv(sr, { s: 1.12 }, t0 + .1, (t1 - t0) * .7, 'power1.out');
      mv(br, { s: 1 }, t0 + .3, (t1 - t0) * .75, 'back.out(1.4)');
      K.dots(c, [E1[0] + ER1 * .72, E1[1] - ER1 * .72], [B1[0] - BR1 - 10, B1[1] + BR1 * .6], t0 + .2, t1 - .4, { n: 16, r: 4, col: '#7fe0ff', op: .7 });
    }
    return br;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1, false);
    twinkle(c, B1[0] + 30, B1[1] - 40, 26, at('ball') + .05, '#bff9ff');
  }

  // ---- S2: every drop: the deep ocean and the water inside a person ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const up = g(c, { transform: 'translate(0 -120)' }), sea = g(up);
    const lg = el('linearGradient', { id: 'seaG', x1: 0, y1: 0, x2: 0, y2: 1 }, sea);
    el('stop', { offset: 0, 'stop-color': '#2f9bff' }, lg); el('stop', { offset: 1, 'stop-color': '#0b2a66' }, lg);
    el('path', { d: 'M90,420 Q160,395 230,420 T370,420 T510,420 L510,1000 L90,1000 Z', fill: 'url(#seaG)' }, sea);
    el('path', { d: 'M380,420 Q445,400 510,420 L510,1000 L380,1000 Z', fill: '#7fd0ff', opacity: .18 }, sea);
    el('path', { d: 'M90,1000 L90,900 Q200,870 260,960 Q300,1000 340,920 Q420,860 510,900 L510,1000 Z', fill: '#3a2a6a' }, sea);
    slideIn(sea, 300, 700, T0 + .05, -620, 0, .6);
    K.arrow(up, 300, 480, 300, 930, at('deepest') - .1, { col: '#fff', w: 8, d: .5 });
    pill('Ocean', C.blue, 300, 200, at('ocean') - .05, T1);
    const pg = g(up); K.person(pg, 790, 1000, 560, { shirt: C.teal });
    drop(pg, 795, 760, 46, '#5fc8ff');
    slideIn(pg, 790, 1000, T0 + .2, 520, 0, .6);
    twinkle(up, 830, 700, 26, at('inside') + .05, '#bff9ff');
    pill('You', C.pink, 790, 200, at('inside') - .05, T1);
    for (let i = 0; i < 6; i++) { const d = drop(up, 140 + i * 70, 400, 14, '#9fe6ff'); const st = rig(d, 0, 0, { s: 1 }); mv(st, { y: -260, s: .4 }, at('water') + i * .07, .7, 'power2.in'); }
    mv(cm, cam(540, 700, 1.04), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---- S3: pull it all off and roll it into one sphere ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const EC = [400, 760], R = 300;
    planet(c, EC[0], EC[1], R, BODY.earth);
    const dry = g(c); planet(dry, EC[0], EC[1], R, DRY); fade(dry, 0, 1, at('pull'), .8);
    const shell = el('circle', { cx: EC[0], cy: EC[1], r: R + 12, fill: 'none', stroke: '#5fdcff', 'stroke-width': 18, opacity: .85 }, c);
    const sr = rig(shell, EC[0], EC[1]); mv(sr, { s: .2, x: 470, y: -360 }, at('roll') - .1, .7, 'power2.in'); fade(shell, .85, 0, at('roll') + .3, .3);
    const ball = g(c); planet(ball, 870, 400, 90, WATER);
    pop(ball, 870, 400, at('sphere') - .15, 0, .5);
    twinkle(c, 910, 330, 30, at('sphere') + .1, '#bff9ff');
  }

  // ---- S4: the ball alone: about 1,385 km wide ----
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [870, 400] });
    const ball = g(c); planet(ball, 540, 600, 290, WATER);
    const rl = g(c); ruler(rl, 250, 830, 950);
    slideIn(rl, 540, 950, at('only') - .1, 0, 140, .45);
    counter(540, 260, T0 + .05, T1, 0, 1385, at('about'), at('1385', 1, true), v => Math.round(v).toLocaleString('en-US') + ' km', C.violet);
    mv(cm, cam(540, 660, 1.05), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S5: Earth beside it, true scale: nine balls across Earth ----
  const E5 = [470, 680], ER5 = 370, BR5 = ER5 * R_WATER;
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'wipe' });
    const eg = g(c); planet(eg, E5[0], E5[1], ER5, DRY);
    slideIn(eg, E5[0], E5[1], T0 + .05, -700, 0, .6);
    const ball = g(c); planet(ball, 950, 300, BR5, WATER);
    const tn = at('nine');
    for (let i = 0; i < 9; i++) {
      const x = E5[0] - ER5 + BR5 + i * 2 * BR5, b = g(c); planet(b, x, E5[1], BR5 * .96, WATER);
      pop(b, x, E5[1], tn - .2 + i * .07, 0, .3);
    }
    pill('Earth: 12,756 km', C.teal, 470, 1340, at('earth') - .05, T1);
    pill('× 9', C.pink, 950, 420, tn - .05, T1);
  }

  // ---- S6: by volume: almost 800 balls ----
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'fade' });
    el('circle', { cx: E5[0], cy: E5[1], r: ER5, fill: '#c9965e', opacity: .22 }, c);
    el('circle', { cx: E5[0], cy: E5[1], r: ER5, fill: 'none', stroke: '#e0b27a', 'stroke-width': 6, opacity: .8 }, c);
    planet(c, 950, 300, BR5, WATER);
    const pts = discGrid(E5[0], E5[1], ER5, Math.sqrt(Math.PI * ER5 * ER5 / 781) * .97).slice(0, 781);
    const tA = at('volume'), tB = at('bigger', 1, true);
    fillDots(c, pts, 8.5, '#3aa8ff', tA, tB);
    counter(470, 1340, T0 + .05, T1, 0, 781, tA, tB, v => '× ' + Math.round(v), C.violet);
  }

  // ---- S7: the turn: most of the ball is water you cannot drink ----
  const BC = [540, 640], BR = 290;
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'zoom', focus: [950, 300] });
    planet(c, BC[0], BC[1], BR, WATER);
    for (const [dx, dy] of [[-120, -90], [60, -160], [150, 40], [-40, 80], [-170, 120], [90, 170], [10, -40]]) {
      const s = g(c); el('rect', { x: BC[0] + dx - 14, y: BC[1] + dy - 14, width: 28, height: 28, rx: 5, fill: '#fff', opacity: .85, transform: `rotate(20 ${BC[0] + dx} ${BC[1] + dy})` }, s);
      pop(s, BC[0] + dx, BC[1] + dy, at('little') + K.rnd() * .5, 0, .3);
    }
    const gl = g(c); glass(gl, 870, 1010, 170); slideIn(gl, 870, 1010, at('drink') - .5, 300, 0, .4);
    const x = crossMark(c, 870, 920, 70); pop(x, 870, 920, at('drink') - .05, 0, .35);
  }

  // ---- S8: more than 96 per cent is salty ocean (pie) ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'fade' });
    const set = pieBall(c, BC[0], BC[1], BR, '#45d0ff', '#1d5fc9');
    const p = { q: 0 }, tA = at('more'), tB = at('cent', 1, true);
    K.tl.fromTo(p, { q: 0 }, { q: .9654, duration: Math.max(.2, tB - tA), ease: 'power1.inOut', immediateRender: false, onUpdate: () => set(p.q) }, tA);
    counter(540, 260, T0 + .05, T1, 0, 96, tA, tB, v => '> ' + Math.round(v) + '% ocean', C.blue);
    pill('Salty', '#5a6fae', 540, 1010, at('salty') - .05, T1);
  }

  // ---- S9: of the fresh water left, most is ice ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'zoom', focus: [530, 360] });
    const set = pieBall(c, BC[0], BC[1], BR, '#45d0ff', '#eaf6ff');
    const p = { q: 0 }, tA = at('locked') - .3, tB = at('ice', 1, true);
    K.tl.fromTo(p, { q: 0 }, { q: .687, duration: Math.max(.2, tB - tA), ease: 'power1.inOut', immediateRender: false, onUpdate: () => set(p.q) }, tA);
    for (const [dx, dy] of [[-150, -60], [-80, 120], [-180, 60]]) { const cr = g(c); for (let k = 0; k < 3; k++) el('rect', { x: BC[0] + dx - 3, y: BC[1] + dy - 26, width: 6, height: 52, rx: 3, fill: '#9fd8ff', transform: `rotate(${k * 60} ${BC[0] + dx} ${BC[1] + dy})` }, cr); pop(cr, BC[0] + dx, BC[1] + dy, tB - .1, 0, .35); }
    pill('Fresh water', C.cyan, 540, 260, T0 + .1, T1, { fg: C.ink });
    pill('≈ 69% ice', '#5a7bd6', 540, 1010, at('ice') - .05, T1);
  }

  // ---- S10-S13: shrinking balls, true scale against the all-water ball ----
  const G = [400, 640], GR = 300;
  function ghost(c, r, op = .55) { el('circle', { cx: G[0], cy: G[1], r, fill: 'none', stroke: '#7fe0ff', 'stroke-width': 4, 'stroke-dasharray': '10 14', opacity: op }, c); }
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe' });
    ghost(c, GR, .7);
    const b = g(c); planet(b, G[0], G[1], GR, FRESH);
    const br = rig(b, G[0], G[1]); mv(br, { s: R_FRESH }, at('shrinks') - .1, at('273', 1, true) - at('shrinks') + .1, 'power2.inOut');
    counter(540, 1340, T0 + .05, T1, 1385, 273, at('shrinks'), at('273', 1, true), v => Math.round(v).toLocaleString('en-US') + ' km', C.violet);
    pill('Liquid fresh water', C.cyan, 540, 260, at('liquid') - .05, T1, { fg: C.ink });
  }
  // ---- S11: nearly all of it underground ----
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'wipe', bg: 'ground' });
    el('rect', { x: 0, y: 380, width: 1080, height: 70, fill: '#3fd28f' }, c);
    el('rect', { x: 0, y: 430, width: 1080, height: 20, fill: '#2aa970' }, c);
    for (const x of [200, 760]) { el('rect', { x: x - 12, y: 260, width: 24, height: 130, rx: 8, fill: '#7a4a2e' }, c); el('circle', { cx: x, cy: 240, r: 80, fill: '#3fd28f' }, c); el('circle', { cx: x + 25, cy: 220, r: 38, fill: '#7ff0b6', opacity: .55 }, c); el('circle', { cx: x - 30, cy: 250, r: 60, fill: C.night, opacity: .18 }, c); }
    el('rect', { x: 0, y: 450, width: 1080, height: 180, fill: '#8a5a3c' }, c);
    el('rect', { x: 0, y: 630, width: 1080, height: 420, fill: '#5d3d2c' }, c);
    const pores = g(c);
    for (let i = 0; i < 70; i++) { const x = 40 + K.rnd() * 1000, y = 650 + K.rnd() * 380, r = 10 + K.rnd() * 16; el('ellipse', { cx: x.toFixed(0), cy: y.toFixed(0), rx: r.toFixed(0), ry: (r * .7).toFixed(0), fill: '#45b6ff' }, pores); }
    const wt = el('rect', { x: 0, y: 1040, width: 1080, height: 0, fill: '#2f9bff', opacity: .35 }, c);
    K.tl.fromTo(wt, { attr: { y: 1040, height: 0 } }, { attr: { y: 640, height: 400 }, duration: .9, ease: 'power2.out', immediateRender: false }, at('underground') - .2);
    fade(pores, 0, 1, at('hidden') - .1, .6);
    pill('99% groundwater', C.blue, 540, 1340, at('groundwater') - .2, T1);
  }
  // ---- S12: only the water in lakes and rivers ----
  {
    const T0 = L(11), T1 = L(12), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    el('path', { d: 'M0,620 Q270,560 540,600 T1080,590 L1080,1050 L0,1050 Z', fill: '#3fd28f' }, c);
    el('path', { d: 'M0,760 Q300,700 600,760 T1080,740 L1080,1950 L0,1950 Z', fill: '#2fbf7c' }, c);
    el('rect', { x: 0, y: 1000, width: 1080, height: 950, fill: '#1f8a5a' }, c);
    el('path', { d: 'M700,620 Q760,600 820,620 L1080,600 L1080,700 Q900,680 820,640 Z', fill: '#7ff0b6', opacity: .35 }, c);
    const river = el('path', { d: 'M1080,640 C900,700 760,640 640,760 S420,900 260,880 S60,960 0,1000', fill: 'none', stroke: '#2f9bff', 'stroke-width': 34, 'stroke-linecap': 'round' }, c);
    const lake = el('ellipse', { cx: 300, cy: 700, rx: 150, ry: 50, fill: '#2f9bff' }, c);
    el('ellipse', { cx: 350, cy: 690, rx: 70, ry: 16, fill: '#9fe6ff', opacity: .6 }, c);
    K.tl.fromTo(river, { attr: { 'stroke-dasharray': '0 3000' } }, { attr: { 'stroke-dasharray': '1600 3000' }, duration: .8, ease: 'power1.out', immediateRender: false }, at('rivers') - .3);
    pop(lake, 300, 700, at('lakes') - .15, 0, .45);
    pill('Lakes', C.blue, 300, 560, at('lakes') - .05, T1);
    pill('Rivers', C.blue, 760, 900, at('rivers') - .05, T1);
    mv(cm, cam(540, 760, 1.05), T0, T1 - T0, 'sine.inOut');
  }
  // ---- S13: a ball just 56 km across, beside the old balls ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'fade' });
    ghost(c, GR, .7); ghost(c, GR * R_FRESH, .9);
    const b = g(c); planet(b, G[0], G[1], GR * R_FRESH, FRESH);
    const br = rig(b, G[0], G[1]); mv(br, { s: 56.2 / 272.8 }, at('makes'), at('56', 1, true) - at('makes'), 'power2.inOut');
    counter(540, 1340, T0 + .05, T1, 273, 56, at('makes'), at('56', 1, true), v => Math.round(v) + ' km', C.violet);
    pill('All water: 1,385 km', '#3d4fa8', 760, 300, T0 + .1, T1);
    ping(c, G[0], G[1], 10, 70, '#bff9ff', at('across') + .1, .7, 4);
  }
  // ---- S14: beside the planet, barely a dot (true scale) ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const EC = [470, 690], R = 380, D = [960, 330], dr = R * 56.2 / 12756;
    planet(c, EC[0], EC[1], R, DRY);
    // true scale is dr = 1.7 px; drawn at 3.5 px with a white core so it can be seen at all, and a faint ring marks it
    el('circle', { cx: D[0], cy: D[1], r: 30, fill: 'none', stroke: '#bff9ff', 'stroke-width': 3, 'stroke-dasharray': '6 8', opacity: .6 }, c);
    el('circle', { cx: D[0], cy: D[1], r: Math.max(3.5, dr), fill: '#5fdcff' }, c);
    el('circle', { cx: D[0] + .8, cy: D[1] - .8, r: 1.6, fill: '#fff' }, c);
    ping(c, D[0], D[1], 6, 60, '#bff9ff', at('dot') - .3, .7, 4);
    ping(c, D[0], D[1], 6, 60, '#bff9ff', at('dot') + .3, .7, 4);
    K.arrow(c, 960, 520, 960, 360, at('barely') - .1, { col: C.yellow, w: 8, d: .35, head: 24 });
    pill('56 km', C.violet, 900, 580, at('barely') - .05, T1);
  }
  // ---- S15: about 15,000 little balls fill the big one ----
  {
    const T0 = L(14), T1 = at('ball', 7), { c } = scene(T0, T1, { enter: 'wipe' });
    el('circle', { cx: BC[0], cy: BC[1], r: BR, fill: '#2f9bff', opacity: .18 }, c);
    el('circle', { cx: BC[0], cy: BC[1], r: BR, fill: 'none', stroke: '#7fe0ff', 'stroke-width': 6 }, c);
    const step = 2 * BR * R_LAKES * 1.04;
    const pts = discGrid(BC[0], BC[1], BR, step);
    const tA = at('take'), tB = at('15000', 1, true) + .6;
    fillDots(c, pts, BR * R_LAKES * .92, '#45d0ff', tA, tB);
    counter(540, 1340, T0 + .05, END + 1, 0, 15000, tA, tB, v => Math.round(v / 100) * 100 >= 15000 ? '≈ 15,000' : Math.round(v).toLocaleString('en-US'), C.violet);
  }
  // ---- S16 loop: back to the first picture, the ball beside Earth ----
  {
    const T0 = at('ball', 7), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 640] });
    s1(c, T0, END, true);
    ping(c, B1[0], B1[1], BR1, BR1 + 70, '#bff9ff', T0 + .2, .7, 5);
  }
})();
