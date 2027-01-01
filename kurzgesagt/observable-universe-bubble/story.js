// Explainer Atlas "How Much of the Universe Can We See?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; labels stay out of the caption band 1060-1240.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('light', 'fog', 'stretching', 'bubble', 'flat', 'beyond', 'invisible', 'curve');

  // ---- local drawings ----
  // a small flat galaxy: tilted disc, two arms, bright core (core highlight to the right)
  function galaxy(p, x, y, s = 1, col = '#b69cff', rot = -20) {
    const gg = g(p, { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` });
    el('ellipse', { cx: 0, cy: 0, rx: 46, ry: 20, fill: col, opacity: .25, filter: 'url(#blur3)' }, gg);
    el('path', { d: 'M-40,4 Q-20,-22 6,-10 Q22,-2 10,6', fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .85 }, gg);
    el('path', { d: 'M40,-4 Q20,22 -6,10 Q-22,2 -10,-6', fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .85 }, gg);
    el('ellipse', { cx: 0, cy: 0, rx: 14, ry: 9, fill: '#fff3d6' }, gg);
    el('ellipse', { cx: 4, cy: -2, rx: 6, ry: 4, fill: '#fff' }, gg);
    return gg;
  }
  // the bubble of what we can see: soft fill, bright rim
  function bubble(p, x, y, r, { rim = '#7fe9ff', op = 1 } = {}) {
    const b = g(p, { opacity: op }), id = 'bb' + Math.round(x + y * 7 + r * 13);
    const rg = el('radialGradient', { id }, b);
    el('stop', { offset: .55, 'stop-color': '#3b2fa8', 'stop-opacity': .0 }, rg); el('stop', { offset: 1, 'stop-color': '#5fdcff', 'stop-opacity': .28 }, rg);
    el('circle', { cx: x, cy: y, r, fill: `url(#${id})` }, b);
    el('circle', { cx: x, cy: y, r, fill: 'none', stroke: rim, 'stroke-width': 6, opacity: .85 }, b);
    el('circle', { cx: x, cy: y, r: r + 10, fill: 'none', stroke: rim, 'stroke-width': 16, opacity: .18, filter: 'url(#blur3)' }, b);
    return b;
  }
  // a glowing pulse travelling A -> B between t and t+d
  function travel(p, A, B, t, d, cols = ['#ffe08a', '#fff6d0']) {
    const pg = K.pulse(p, cols), ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    const st = rig(pg, 0, 0, { x: A[0], y: A[1], r: ang, s: 0 });
    mv(st, { s: .7 }, t, .1, 'power2.out'); mv(st, { x: B[0], y: B[1] }, t, d, 'none'); mv(st, { s: 0 }, t + d - .05, .12, 'power2.in');
  }
  // a simple refracting telescope on a tripod, tube pointing up-right; base at (x,y)
  function telescope(p, x, y, s = 1) {
    const tg = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M0,-150 L-70,0 M0,-150 L70,0 M0,-150 L0,0', stroke: '#8f88d6', 'stroke-width': 10, 'stroke-linecap': 'round' }, tg);
    const tube = g(tg, { transform: 'translate(0 -160) rotate(-40)' });
    el('rect', { x: -70, y: -26, width: 230, height: 52, rx: 14, fill: '#c4bdf0' }, tube);
    el('rect', { x: -70, y: -26, width: 230, height: 22, rx: 11, fill: '#ece9ff' }, tube);
    el('rect', { x: 150, y: -34, width: 40, height: 68, rx: 10, fill: '#8f88d6' }, tube);
    el('rect', { x: 150, y: -34, width: 40, height: 28, rx: 10, fill: '#b3adf0' }, tube);
    el('circle', { cx: 0, cy: -150, r: 14, fill: '#5b52b5' }, tg);
    return tg;
  }
  // fog: many soft warm blobs on a ring between r0 and r1 around (x,y)
  function fogRing(p, x, y, r0, r1, n = 70) {
    const fg = g(p);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (i % 3) * .07, rr = r0 + ((i * 37) % 100) / 100 * (r1 - r0);
      el('circle', { cx: (x + rr * Math.cos(a)).toFixed(1), cy: (y + rr * Math.sin(a)).toFixed(1), r: 40 + (i * 13) % 40, fill: i % 2 ? '#ff9f6a' : '#ffc27a', opacity: .22, filter: 'url(#soft)' }, fg);
    }
    return fg;
  }
  const GAL = [[330, 560], [760, 520], [420, 900], [700, 930], [560, 470], [300, 760], [800, 760], [640, 640], [450, 640], [610, 860]];

  // ---- S1 (and the loop): Earth inside the bubble of what we can see ----
  const E1 = [540, 720], R1 = 400;
  function s1(c, t0, t1, empty = false) {
    bubble(c, E1[0], E1[1], R1);
    const gl = g(c);
    GAL.forEach(([x, y], i) => { const near = Math.hypot(x - E1[0], y - E1[1]) < 130; if (!empty || near) galaxy(gl, x, y, .7 + (i % 3) * .15, i % 2 ? '#b69cff' : '#7fd0ff', -20 + i * 17); });
    for (const [x, y] of [[120, 240], [980, 300], [90, 1500], [990, 1560], [540, 1700], [200, 1000]]) galaxy(c, x, y, .45, '#6f64c8');   // faint, beyond the rim
    planet(c, E1[0], E1[1], 46, BODY.earth);
    const gr = rig(gl, E1[0], E1[1]); mv(gr, { r: 8 }, t0, t1 - t0, 'none');
    return gl;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    ping(c, E1[0], E1[1], R1, R1 + 90, '#7fe9ff', 0.1, .9, 6);
    ping(c, E1[0], E1[1], 60, R1, '#7fe9ff', at('universe'), .8, 4);
    pill('What we can see', C.teal, 540, 250, at('see') - .05, T1);
  }

  // ---- S2: everything we see is light that travelled to us ----
  {
    const T0 = L(1), T1 = L(2), { c } = scene(T0, T1, { enter: 'zoom', focus: E1 });
    const E = [540, 760];
    planet(c, E[0], E[1], 110, BODY.earth);
    const src = [[160, 260], [930, 330], [120, 1500], [960, 1560], [860, 1820]];
    src.forEach(([x, y], i) => { if (i % 2) galaxy(c, x, y, 1.1, '#b69cff'); else K.star(c, x, y, 9, '#ffe08a'); });
    const t = at('light');
    src.forEach(([x, y], i) => travel(c, [x, y], [E[0] + (x - E[0]) * .2, E[1] + (y - E[1]) * .2], t - .2 + i * .18, 1.2));
    pill('Light', '#e0a21a', 540, 300, at('light') - .05, T1);
  }

  // ---- S3: sunlight is about eight minutes old ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const S = [830, 520], E = [250, 1480];
    K.sun(c, S[0], S[1], 110);
    planet(c, E[0], E[1], 130, BODY.earth);
    const tA = at('sunlight'), tB = at('minutes', 1, true);
    K.dots(c, [S[0] - 90, S[1] + 160], [E[0] + 90, E[1] - 160], tA, tB, { n: 20, r: 4, op: .45, col: '#ffe08a' });
    travel(c, [S[0] - 90, S[1] + 160], [E[0] + 90, E[1] - 160], tA, tB - tA + .4);
    counter(540, 300, T0 + .05, T1, 0, 8, tA, tB, v => Math.round(v) + ' min', '#e0a21a');
    pill('8 minutes old', C.pink, 720, 1420, at('old') - .05, T1);
  }

  // ---- S4: the farther we look, the older the light ----
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const E = [180, 1500];
    planet(c, E[0], E[1], 70, BODY.earth);
    const objs = [[380, 1300, .9], [620, 900, 1.1], [880, 420, 1.3]];
    objs.forEach(([x, y, s], i) => {
      const og = g(c); galaxy(og, x, y, s, ['#7fd0ff', '#b69cff', '#ff9fd0'][i]);
      pop(og, x, y, at('farther') + i * .35, 0, .4);
      travel(c, [x - 40, y + 30], [E[0] + 60, E[1] - 50], at('older') - .4 + i * .25, .9 + i * .3, [['#7fd0ff', '#d8f6ff'], ['#b69cff', '#ece3ff'], ['#ff7aa8', '#ffd0e2']][i]);
    });
    pill('Farther = older light', C.violet, 540, 260, at('older') - .05, T1);
    mv(cm, cam(540, 900, 1.05, 540, 960), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S5: the oldest light, 13.8 billion years ----
  const E5 = [540, 700], R5 = 380;
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'wipe' });
    const shell = g(c);
    el('circle', { cx: E5[0], cy: E5[1], r: R5, fill: 'none', stroke: '#ff9f6a', 'stroke-width': 26, opacity: .55, filter: 'url(#blur3)' }, shell);
    el('circle', { cx: E5[0], cy: E5[1], r: R5, fill: 'none', stroke: '#ffc27a', 'stroke-width': 6 }, shell);
    pop(shell, E5[0], E5[1], at('oldest') - .1, .2, .6, 'power3.out');
    planet(c, E5[0], E5[1], 40, BODY.earth);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; travel(c, [E5[0] + R5 * Math.cos(a), E5[1] + R5 * Math.sin(a)], [E5[0] + 60 * Math.cos(a), E5[1] + 60 * Math.sin(a)], at('left') + (i % 4) * .12, 1.3, ['#ff9f6a', '#ffe2c4']); }
    counter(540, 1380, T0 + .2, T1, 0, 13.8, at('oldest'), at('138', 1, true), v => v.toFixed(1) + ' billion years', '#e0662a');
  }

  // ---- S6: before then, a fog that light could not cross ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    el('circle', { cx: E5[0], cy: E5[1], r: R5, fill: 'none', stroke: '#ffc27a', 'stroke-width': 6 }, c);
    planet(c, E5[0], E5[1], 40, BODY.earth);
    const fg = fogRing(c, E5[0], E5[1], R5 + 40, R5 + 260, 80);
    fade(fg, 0, 1, at('fog') - .5, .6);
    // light trapped in the fog: short zigzags that never get through
    for (const [x, y] of [[180, 380], [880, 420], [170, 1000], [900, 1000]]) {
      const z = el('path', { d: `M${x},${y} l40,-30 l30,50 l40,-40 l20,45`, fill: 'none', stroke: '#fff6d0', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, c);
      fade(z, 0, .9, at('light', 4) - .1, .2); ping(c, x + 130, y + 25, 6, 40, '#fff6d0', at('cross') - .1, .5, 4);
    }
    pill('Fog', '#e0662a', 540, 1420, at('fog') - .05, T1);
    mv(cm, cam(540, 700, .92, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S7: no light telescope can see past the fog ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 400] });
    const wall = g(c);
    el('path', { d: 'M-40,520 Q540,300 1120,520 L1120,120 L-40,120 Z', fill: '#ff9f6a', opacity: .35, filter: 'url(#soft)' }, wall);
    el('path', { d: 'M-40,520 Q540,300 1120,520', fill: 'none', stroke: '#ffc27a', 'stroke-width': 8 }, wall);
    fogRing(wall, 540, -200, 480, 640, 40);
    const ts = g(c); telescope(ts, 320, 1700, 1.3);
    slideIn(ts, 320, 1700, T0 + .05, -500, 0, .6);
    const tip = [320 + 1.3 * 160 * Math.cos(-40 * Math.PI / 180), 1700 + 1.3 * (-160 + 160 * Math.sin(-40 * Math.PI / 180))];
    K.dots(c, tip, [700, 470], at('collects'), at('see', 2), { n: 18, r: 5, op: .7, col: '#fff6d0' });
    const x = g(c); el('path', { d: 'M690,410 L750,470 M750,410 L690,470', stroke: C.red, 'stroke-width': 14, 'stroke-linecap': 'round' }, x);
    pop(x, 720, 440, at('past') - .05, 0, .35);
    pill('No view past the fog', C.pink, 640, 880, at('past') - .05, T1);
  }

  // ---- S8: the wall is not 13.8 billion light-years away ----
  const RX0 = 120, RY = 760, PXB = 900 / 46;            // ruler: px per billion light-years (true ratio 13.8 : 46)
  function ruler(c, len) {
    const rg = g(c);
    const bar = el('rect', { x: RX0, y: RY - 14, width: len, height: 28, rx: 14, fill: C.yellow }, rg);
    return { rg, bar };
  }
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'wipe' });
    planet(c, RX0 - 20, RY, 60, BODY.earth);
    const { bar } = ruler(c, 0);
    const tA = T0 + .1, tB = at('138', 2) + .2;
    K.tl.fromTo(bar, { attr: { width: 0 } }, { attr: { width: 13.8 * PXB }, duration: tB - tA, ease: 'power2.out', immediateRender: false }, tA);
    const mark = g(c); el('rect', { x: RX0 + 13.8 * PXB - 6, y: RY - 70, width: 12, height: 140, rx: 6, fill: '#ffc27a' }, mark);
    pop(mark, RX0 + 13.8 * PXB, RY, tB - .1, 0, .3);
    pill('13.8 billion light-years?', C.violet, 540, 480, at('138', 2) - .05, T1);
    const q = K.label(c, 780, RY + 30, '?', { size: 150, fill: '#ffc27a', weight: 700 });
    fade(q, 0, 1, at('farther', 2) - .1, .3);
  }

  // ---- S9: while the light travelled, space kept stretching ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'fade' });
    const grid = g(c);
    for (let i = -6; i <= 6; i++) el('line', { x1: 540 + i * 80, y1: 320, x2: 540 + i * 80, y2: 1000, stroke: '#6f64c8', 'stroke-width': 3, opacity: .6 }, grid);
    for (let j = 0; j <= 8; j++) el('line', { x1: -20, y1: 320 + j * 85, x2: 1100, y2: 320 + j * 85, stroke: '#6f64c8', 'stroke-width': 3, opacity: .6 }, grid);
    const gr = rig(grid, 140, 660, { sx: .45 });
    planet(c, 140, 660, 60, BODY.earth);
    const gx = g(c); galaxy(gx, 0, 0, 1.2, '#ff9fd0'); const gst = rig(gx, 0, 0, { x: 420, y: 660 });
    mv(gr, { sx: 1.5 }, at('space', 2) - .3, T1 - at('space', 2) + .2, 'power1.in');
    mv(gst, { x: 1000 }, at('space', 2) - .3, T1 - at('space', 2) + .2, 'power1.in');
    travel(c, [420, 660], [210, 660], T0 + .1, T1 - T0 - .1, ['#ff9f6a', '#ffe2c4']);
    pill('Space stretches', C.teal, 540, 1400, at('stretching') - .05, T1);
    K.arrow(c, 700, 1500, 980, 1500, at('stretching') - .1, { col: C.yellow, w: 9 });
  }

  // ---- S10: now about 46 billion light-years away ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'fade' });
    planet(c, RX0 - 20, RY, 60, BODY.earth);
    const { bar } = ruler(c, 13.8 * PXB);
    const ghost = el('rect', { x: RX0 + 13.8 * PXB - 6, y: RY - 60, width: 12, height: 120, rx: 6, fill: '#ffc27a', opacity: .45 }, c);
    const gx = g(c); galaxy(gx, 0, 0, 1.1, '#ff9fd0'); const gst = rig(gx, 0, 0, { x: RX0 + 13.8 * PXB, y: RY - 110 });
    const tA = at('place'), tB = at('46', 1, true) + .3;
    K.tl.fromTo(bar, { attr: { width: 13.8 * PXB } }, { attr: { width: 46 * PXB }, duration: tB - tA, ease: 'power2.inOut', immediateRender: false }, tA);
    mv(gst, { x: RX0 + 46 * PXB - 20 }, tA, tB - tA, 'power2.inOut');
    counter(540, 480, T0 + .05, T1, 13.8, 46, tA, tB, v => (v < 46 ? v.toFixed(1) : '46') + ' billion ly', C.violet);
    pill('then: 13.8', '#6f64c8', RX0 + 13.8 * PXB, RY + 130, T0 + .1, T1, { size: 32 });
    pill('now: ≈ 46', C.pink, 820, RY + 130, at('46') - .05, T1, { size: 32 });
  }

  // ---- S11: a bubble more than 90 billion light-years across ----
  const E11 = [540, 680], R11 = 420;
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 680] });
    const bb = g(c); bubble(bb, E11[0], E11[1], R11); pop(bb, E11[0], E11[1], at('bubble') - .2, .2, .6, 'power3.out');
    planet(c, E11[0], E11[1], 40, BODY.earth);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; K.arrow(c, E11[0] + 60 * Math.cos(a), E11[1] + 60 * Math.sin(a), E11[0] + (R11 - 30) * Math.cos(a), E11[1] + (R11 - 30) * Math.sin(a), at('every', 2) + i * .05, { col: '#ffc93b', w: 7, head: 22, d: .4 }); }
    const DY = E11[1] - R11 - 50;                          // diameter bracket above the bubble (clear of the caption band)
    const dia = g(c); el('line', { x1: E11[0] - R11, y1: DY, x2: E11[0] + R11, y2: DY, stroke: '#fff', 'stroke-width': 5 }, dia);
    el('line', { x1: E11[0] - R11, y1: DY - 25, x2: E11[0] - R11, y2: DY + 25, stroke: '#fff', 'stroke-width': 5 }, dia);
    el('line', { x1: E11[0] + R11, y1: DY - 25, x2: E11[0] + R11, y2: DY + 25, stroke: '#fff', 'stroke-width': 5 }, dia);
    fade(dia, 0, 1, at('90') - .3, .3);
    pill('> 90 billion light-years across', C.pink, 540, 1380, at('90') - .05, T1, { size: 36 });
  }

  // ---- S12: measurements show space is almost perfectly flat ----
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'wipe' });
    const plane = g(c), HZ = 560;
    for (let i = -14; i <= 14; i++) el('line', { x1: 540 + i * 24, y1: HZ, x2: 540 + i * 190, y2: 1900, stroke: '#7fe9ff', 'stroke-width': 3, opacity: .55 }, plane);
    for (let j = 1; j <= 12; j++) { const y = HZ + Math.pow(j / 12, 2.2) * 1400; el('line', { x1: -50, y1: y, x2: 1130, y2: y, stroke: '#7fe9ff', 'stroke-width': 3, opacity: .55 }, plane); }
    fade(plane, 0, 1, T0, .4);
    const bb = g(c); bubble(bb, 540, 1480, 150); planet(bb, 540, 1480, 18, BODY.earth);
    pop(bb, 540, 1480, T0 + .2, 0, .5);
    pill('Almost perfectly flat', C.teal, 540, 380, at('flat') - .05, T1);
  }

  // ---- S13: the universe goes on far beyond the edge of the bubble ----
  {
    const T0 = L(12), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    bubble(c, E11[0], E11[1], R11);
    planet(c, E11[0], E11[1], 40, BODY.earth);
    for (const [x, y] of [[-500, -300], [1500, -200], [-600, 900], [1700, 1000], [540, -700], [540, 2100], [-400, 1900], [1500, 2000], [-900, 300], [2000, 400]]) galaxy(c, x, y, 2.2, '#8f84ea');
    mv(cm, cam(540, 680, .4, 540, 760), T0 + .1, at('beyond') - T0 + .4, 'power2.inOut');
    pill('Edge of the bubble', C.teal, 540, 250, at('edge') - .05, T1);
  }

  // ---- S14: it may go on forever, and nobody knows ----
  {
    const T0 = L(13), T1 = L(14), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const bb = g(c); bubble(bb, 540, 700, 110); planet(bb, 540, 700, 14, BODY.earth);
    for (let i = 0; i < 10; i++) K.dots(c, [540 + 130 * Math.cos(i * .63), 700 + 130 * Math.sin(i * .63)], [540 + 900 * Math.cos(i * .63), 700 + 900 * Math.sin(i * .63)], at('forever') - .1, at('nobody'), { n: 14, r: 3, op: .4, col: '#b69cff' });
    const q = g(c); K.label(q, 540, 1620, '?', { size: 340, fill: '#b69cff', weight: 700 });
    pop(q, 540, 1500, at('nobody') + .05, 0, .5);
    pill('Forever?', C.pink, 540, 300, at('forever') - .05, T1);
    mv(cm, cam(540, 700, .9, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S15: even inside the bubble, most of it is invisible ----
  const P = [540, 700], PR = 330;
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    bubble(c, P[0], P[1], PR + 60);
    const lit = g(c);
    GAL.forEach(([x, y], i) => galaxy(lit, x, y - 20, .8, i % 2 ? '#b69cff' : '#7fd0ff', i * 20));
    const veil = el('circle', { cx: P[0], cy: P[1], r: PR + 56, fill: '#0a0628', opacity: 0 }, c);
    fade(veil, 0, .8, at('most') - .1, .7);
    for (const [x, y] of [[380, 520], [700, 600], [480, 860], [660, 880], [560, 420]]) { const h = el('circle', { cx: x, cy: y, r: 60, fill: 'none', stroke: '#6f64c8', 'stroke-width': 4, 'stroke-dasharray': '6 12', opacity: 0 }, c); fade(h, 0, .8, at('invisible') - .1, .3); }
    pill('Mostly invisible', '#4a3fa0', 540, 1380, at('invisible') - .05, T1);
  }

  // ---- S16: ordinary matter about 5%; the rest dark matter (no light) and dark energy ----
  function slice(p, a0, a1, fill) {   // degrees, clockwise from 12 o'clock
    const r0 = (a0 - 90) * Math.PI / 180, r1 = (a1 - 90) * Math.PI / 180, big = a1 - a0 > 180 ? 1 : 0;
    return el('path', { d: `M${P[0]},${P[1]} L${(P[0] + PR * Math.cos(r0)).toFixed(1)},${(P[1] + PR * Math.sin(r0)).toFixed(1)} A${PR},${PR} 0 ${big} 1 ${(P[0] + PR * Math.cos(r1)).toFixed(1)},${(P[1] + PR * Math.sin(r1)).toFixed(1)} Z`, fill }, p);
  }
  {
    const T0 = L(15), T1 = L(17), { c } = scene(T0, T1, { enter: 'fade' });
    const pie = g(c);
    slice(pie, 0, 360 * .68, '#2a1f6e');                           // dark energy (about 68%, NASA)
    slice(pie, 360 * .68, 360 * .95, '#433799');                   // dark matter (about 27%, NASA)
    const om = g(pie); slice(om, 360 * .95, 360, C.yellow);         // ordinary matter (about 5%)
    el('circle', { cx: P[0], cy: P[1], r: PR, fill: 'none', stroke: '#7fe9ff', 'stroke-width': 5, opacity: .7 }, pie);
    pop(pie, P[0], P[1], T0 + .05, .3, .5, 'back.out(1.6)');
    const omR = rig(om, P[0], P[1]); mv(omR, { s: 1.14 }, at('five') - .1, .4, 'back.out(3)');
    twinkle(c, P[0] - 50, P[1] - PR + 40, 30, at('stars'), '#fff3c4');
    pill('Ordinary matter ≈ 5%', '#e0a21a', 540, 240, at('ordinary') - .05, T1);
    pill('Dark matter: no light', '#5b4fc4', 330, 1380, at('matter', 2) - .05, T1, { size: 34 });
    pill('Dark energy', '#3a2f8f', 760, 1490, at('energy') - .05, T1, { size: 34 });
  }

  // ---- S17: within about 100 billion years distant galaxies redden and fade where they are ----
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { enter: 'zoom', focus: E1 });
    bubble(c, E1[0], E1[1], R1);
    planet(c, E1[0], E1[1], 46, BODY.earth);
    const tA = at('hundred') + .2, tB = at('reach', 1, true);
    GAL.forEach(([x, y], i) => {
      const near = Math.hypot(x - E1[0], y - E1[1]) < 130;
      const gg = g(c); galaxy(gg, x, y, .7 + (i % 3) * .15, i % 2 ? '#b69cff' : '#7fd0ff', -20 + i * 17);
      if (near) return;
      const red = g(c, { opacity: 0 }); galaxy(red, x, y, .7 + (i % 3) * .15, '#ff5a4d', -20 + i * 17);
      const d = (tB - tA) * .5, t = tA + (i % 4) * (tB - tA) * .12;
      fade(red, 0, 1, t, d * .6); fade(gg, 1, 0, t, d * .6); fade(red, 1, 0, t + d * .6, d);
    });
    pill('≈ 100 billion years', C.teal, 540, 250, at('hundred') - .05, T1);
    pill('Out of reach', C.violet, 540, 1380, at('reach') - .05, T1);
  }

  // ---- S18 loop: back to the first picture, now with only our neighbours left ----
  {
    const T0 = L(18), { c } = scene(T0, END, { enter: 'fade' });
    s1(c, T0, END, true);
    pill("Milky Way's neighbours", C.pink, 540, 1380, at('neighbours') - .05, END + 1);
  }
})();
