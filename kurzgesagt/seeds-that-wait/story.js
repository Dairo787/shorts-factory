// Explainer Atlas "How Long Can a Seed Wait to Grow?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills kept out of the caption band 1060-1240.
// Light comes from the right everywhere (dark side on the left). Characters: the botanist (a flat figure, no likeness) and
// an Arctic ground squirrel. No logos, no insignia. Drawings that are symbolic: the seed "life" glow, the calendar strip,
// the carbon-dating scanner, the shimmer of dry air, the lab dish cells. Bottle count (20) follows the ledger.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur, tl = K.tl;
  K.emph('sprouted', 'desert', 'frozen', 'root', 'cells', 'grew');
  let gid = 0;
  const SOIL = '#6b3f2a', SOILD = '#4a2a1d', SAND = '#e9c27a', LEAF = '#3fd28f', LEAFD = '#24a36a';

  // ---- local drawings ----
  function lin(p, cols, vertical = true) {
    const id = 'sg' + (gid++), lg = el('linearGradient', vertical ? { id, x1: 0, y1: 0, x2: 0, y2: 1 } : { id, x1: 0, y1: 0, x2: 1, y2: 0 }, p);
    cols.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, lg));
    return `url(#${id})`;
  }
  // cut-away ground: sky above y0, a grass strip, soil below with stones; frozen = blue-white permafrost
  function ground(p, y0, { frozen = false, sky = true } = {}) {
    const grp = g(p);
    if (sky) el('rect', { x: -300, y: -300, width: 1680, height: y0 + 320, fill: lin(p, frozen ? [[0, '#2a3a8a'], [1, '#9fb4f0']] : [[0, '#3a7fe0'], [1, '#a9dcff']]) }, grp);
    el('rect', { x: -300, y: y0, width: 1680, height: 2400 - y0, fill: frozen ? lin(p, [[0, '#cfe0ff'], [.25, '#8fa6e6'], [1, '#3b4a9a']]) : lin(p, [[0, '#8a5236'], [.3, SOIL], [1, '#2f1a14']]) }, grp);
    for (let i = 0; i < 46; i++) {
      const x = -200 + K.rnd() * 1480, y = y0 + 60 + K.rnd() * (2000 - y0), r = 6 + K.rnd() * 22;
      el('ellipse', { cx: x.toFixed(0), cy: y.toFixed(0), rx: r.toFixed(0), ry: (r * .7).toFixed(0), fill: frozen ? '#e8f0ff' : '#2f1a14', opacity: frozen ? .35 : .35 }, grp);
    }
    if (frozen) for (let i = 0; i < 14; i++) { const y = y0 + 120 + i * 120; el('path', { d: `M-300,${y} Q240,${y - 30} 540,${y} T1380,${y}`, fill: 'none', stroke: '#eef4ff', 'stroke-width': 3, opacity: .25 }, grp); }
    el('path', { d: `M-300,${y0 + 6} L1380,${y0 + 6} L1380,${y0 - 18} Q540,${y0 - 34} -300,${y0 - 18} Z`, fill: frozen ? '#f2f6ff' : LEAF }, grp);
    if (!frozen) for (let x = -280; x < 1380; x += 34) el('path', { d: `M${x},${y0 - 10} L${x + 8},${y0 - 44} L${x + 16},${y0 - 10} Z`, fill: x % 68 ? LEAF : LEAFD }, grp);
    return grp;
  }
  function seed(p, x, y, r, rot = 0, col = '#c98a4a') {          // teardrop seed, lit from the right
    const s = g(p, { transform: `translate(${x} ${y}) rotate(${rot})` });
    el('path', { d: `M0,${-r} C${r * .8},${-r * .6} ${r * .75},${r * .7} 0,${r} C${-r * .75},${r * .7} ${-r * .8},${-r * .6} 0,${-r} Z`, fill: col }, s);
    el('path', { d: `M0,${-r} C${-r * .8},${-r * .6} ${-r * .75},${r * .7} 0,${r} C${-r * .3},${r * .5} ${-r * .35},${-r * .5} 0,${-r} Z`, fill: C.night, opacity: .3 }, s);
    el('ellipse', { cx: r * .28, cy: -r * .3, rx: r * .12, ry: r * .28, fill: '#fff', opacity: .3 }, s);
    return s;
  }
  // a glass pint bottle tilted neck-down, with sand and seeds; centre (x,y), scale s
  function bottle(p, x, y, s = 1, rot = 160) {
    const b = g(p, { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` });
    el('rect', { x: -60, y: -90, width: 120, height: 170, rx: 26, fill: '#bfe9ff', opacity: .35 }, b);
    el('rect', { x: -26, y: -140, width: 52, height: 60, rx: 10, fill: '#bfe9ff', opacity: .35 }, b);
    el('rect', { x: -54, y: -86, width: 108, height: 84, rx: 20, fill: SAND, opacity: .9 }, b);
    el('rect', { x: -22, y: -136, width: 44, height: 56, rx: 8, fill: SAND, opacity: .9 }, b);
    for (const [sx, sy, rr] of [[-30, -66, 9], [8, -52, 8], [32, -72, 9], [-10, -32, 8], [22, -28, 7], [-36, -36, 7], [0, -80, 7]]) seed(b, sx, sy, rr, sx * 3, '#8a5a2c');
    el('rect', { x: -60, y: -90, width: 120, height: 170, rx: 26, fill: 'none', stroke: '#e6f7ff', 'stroke-width': 5, opacity: .8 }, b);
    el('rect', { x: -26, y: -140, width: 52, height: 60, rx: 10, fill: 'none', stroke: '#e6f7ff', 'stroke-width': 5, opacity: .8 }, b);
    // highlight on the side facing the light (screen right): rot 160 flips, so the local left edge faces right
    el('rect', { x: -48, y: -70, width: 12, height: 120, rx: 6, fill: '#fff', opacity: .55 }, b);
    return b;
  }
  // a sprout from base (x,y), height h; returns the group (grow it with a scaleY rig at the base)
  function sprout(p, x, y, h, col = LEAF) {
    const sp = g(p);
    el('path', { d: `M${x},${y} Q${x - h * .12},${y - h * .5} ${x},${y - h}`, fill: 'none', stroke: col, 'stroke-width': Math.max(4, h * .07), 'stroke-linecap': 'round' }, sp);
    el('path', { d: `M${x},${y - h} Q${x + h * .45},${y - h * 1.25} ${x + h * .6},${y - h * .95} Q${x + h * .3},${y - h * .82} ${x},${y - h} Z`, fill: col }, sp);
    el('path', { d: `M${x},${y - h} Q${x - h * .45},${y - h * 1.2} ${x - h * .55},${y - h * .9} Q${x - h * .25},${y - h * .8} ${x},${y - h} Z`, fill: LEAFD }, sp);
    return sp;
  }
  function grow(node, x, y, t, d = .6) { const st = rig(node, x, y, { sy: 0, sx: .6 }); mv(st, { sy: 1, sx: 1 }, t, d, 'back.out(1.6)'); return st; }
  function mullein(p, x, y, h) {                                // tall spike with yellow flowers; base (x,y)
    const m = g(p);
    for (const [dx, a] of [[-90, -20], [90, 20], [-60, -40], [60, 40]]) el('ellipse', { cx: x + dx, cy: y - 20, rx: 80, ry: 26, fill: dx < 0 ? LEAFD : LEAF, transform: `rotate(${a} ${x + dx} ${y - 20})` }, m);
    el('rect', { x: x - 8, y: y - h, width: 16, height: h, rx: 8, fill: LEAFD }, m);
    el('rect', { x: x, y: y - h, width: 8, height: h, rx: 4, fill: LEAF }, m);
    for (let i = 0; i < 9; i++) {
      const fy = y - h * .35 - i * h * .07, side = i % 2 ? 1 : -1, fx = x + side * 34;
      for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180; el('circle', { cx: fx + 14 * Math.cos(a), cy: fy + 14 * Math.sin(a), r: 12, fill: side < 0 ? '#e0a820' : '#ffd23b' }, m); }
      el('circle', { cx: fx, cy: fy, r: 7, fill: '#c0532a' }, m);
    }
    return m;
  }
  function palm(p, x, y, h) {                                   // young date palm in a pot; pot base (x,y)
    const pm = g(p);
    el('path', { d: `M${x - 90},${y - 120} L${x + 90},${y - 120} L${x + 70},${y} L${x - 70},${y} Z`, fill: '#d8743c' }, pm);
    el('path', { d: `M${x - 90},${y - 120} L${x - 20},${y - 120} L${x - 30},${y} L${x - 70},${y} Z`, fill: C.night, opacity: .25 }, pm);
    el('rect', { x: x - 100, y: y - 140, width: 200, height: 26, rx: 10, fill: '#ee8a50' }, pm);
    const top = g(pm);
    el('rect', { x: x - 12, y: y - 140 - h, width: 24, height: h, rx: 10, fill: '#8a5a2c' }, top);
    el('rect', { x: x, y: y - 140 - h, width: 12, height: h, rx: 6, fill: '#b07a44' }, top);
    const cx = x, cy = y - 140 - h;
    for (const [a, len] of [[-160, 230], [-125, 260], [-90, 220], [-55, 260], [-20, 230], [-180, 180], [0, 180]]) {
      const r = a * Math.PI / 180, ex = cx + len * Math.cos(r), ey = cy + len * Math.sin(r) + len * .25;
      const mx = cx + len * .55 * Math.cos(r), my = cy + len * .55 * Math.sin(r) - 30;
      el('path', { d: `M${cx},${cy} Q${mx},${my - 30} ${ex},${ey} Q${mx},${my + 30} ${cx},${cy} Z`, fill: a < -90 ? LEAFD : LEAF }, top);
    }
    return { g: pm, top };
  }
  function squirrel(p, x, y, s = 1) {                           // Arctic ground squirrel, sitting, facing right; feet at (x,y)
    const q = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-50,-10 Q-120,-30 -100,-110 Q-80,-60 -40,-40 Z', fill: '#9a6a3c' }, q);           // tail
    el('ellipse', { cx: 0, cy: -50, rx: 46, ry: 56, fill: '#c89058' }, q);
    el('ellipse', { cx: -16, cy: -50, rx: 32, ry: 52, fill: '#9a6a3c', opacity: .7 }, q);                 // shade left
    el('ellipse', { cx: 18, cy: -40, rx: 22, ry: 34, fill: '#efd3a8' }, q);                               // belly
    el('ellipse', { cx: 22, cy: -118, rx: 32, ry: 28, fill: '#c89058' }, q);
    el('ellipse', { cx: 6, cy: -142, rx: 9, ry: 11, fill: '#9a6a3c' }, q);                                // ear
    el('circle', { cx: 34, cy: -124, r: 5, fill: '#1a1020' }, q);
    el('circle', { cx: 53, cy: -112, r: 5, fill: '#3a2420' }, q);
    el('ellipse', { cx: 30, cy: -2, rx: 20, ry: 8, fill: '#9a6a3c' }, q);
    return q;
  }
  function campion(p, x, y, s = 1) {                            // white campion-like flower: swollen calyx, 5 notched petals
    const f = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M0,260 Q-20,140 0,40', fill: 'none', stroke: LEAFD, 'stroke-width': 12, 'stroke-linecap': 'round' }, f);
    el('ellipse', { cx: -46, cy: 170, rx: 40, ry: 12, fill: LEAFD, transform: 'rotate(-30 -46 170)' }, f);
    el('ellipse', { cx: 0, cy: 10, rx: 30, ry: 46, fill: '#a7d98a' }, f);
    el('ellipse', { cx: -10, cy: 10, rx: 20, ry: 44, fill: C.night, opacity: .18 }, f);
    for (let k = 0; k < 6; k++) el('line', { x1: -20 + k * 8, y1: -26, x2: -20 + k * 8, y2: 50, stroke: '#7fb86a', 'stroke-width': 3 }, f);
    const petals = g(f);
    for (let k = 0; k < 5; k++) {
      const a = -90 + k * 72;
      el('path', { d: 'M0,0 Q-34,-50 -22,-92 L-6,-78 L0,-96 L6,-78 L22,-92 Q34,-50 0,0 Z', fill: a > -90 && a < 90 ? '#ffffff' : '#e3defa', transform: `translate(0 -34) rotate(${a + 90})` }, petals);
    }
    el('circle', { cx: 0, cy: -34, r: 12, fill: '#f6e27a' }, f);
    return { g: f, petals };
  }
  function calendar(p, x0, x1, y, y0, y1, t0, t1, labels) {    // a year strip from y0 to y1 that fills between t0 and t1
    const grp = g(p);
    el('rect', { x: x0, y: y - 14, width: x1 - x0, height: 28, rx: 14, fill: '#2a1f6e', opacity: .85 }, grp);
    const fill = el('rect', { x: x0, y: y - 14, width: 0, height: 28, rx: 14, fill: C.yellow }, grp);
    tl.fromTo(fill, { attr: { width: 0 } }, { attr: { width: x1 - x0 }, duration: Math.max(.1, t1 - t0), ease: 'power1.inOut', immediateRender: false }, t0);
    for (const [yr, txt] of labels) { const x = x0 + (yr - y0) / (y1 - y0) * (x1 - x0); el('rect', { x: x - 3, y: y - 34, width: 6, height: 20, fill: '#fff' }, grp); K.label(grp, x, y + 62, txt, { size: 34 }); }
    return grp;
  }

  // ---- S1 (and the loop): cut-away ground, a buried seed bottle; a seed in the soil beside it sprouts on "grow" ----
  const GY = 560;
  function s1(c) {
    ground(c, GY);
    const b = g(c); bottle(b, 470, 880, 1.5);
    K.sun(c, 900, 180, 60);
    return b;
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1);
    const b = s1(c);
    mv(cm, cam(620, 700, 1.1, 560, 600), 0, T1, 'sine.inOut');
    const br = rig(b, 470, 880); mv(br, { r: -3 }, 0, .4, 'sine.inOut'); mv(br, { r: 2 }, .4, .6, 'sine.inOut'); mv(br, { r: 0 }, 1, .5, 'sine.inOut');
    const sd = g(c); seed(sd, 800, 700, 26, 20, '#8a5a2c');
    ping(c, 800, 700, 20, 150, '#ffe49a', at('seed') + .05, .7, 5);
    const sp = sprout(c, 800, 680, 200); grow(sp, 800, 680, at('grow') - .1, .6);
    pill('?', C.pink, 760, 330, at('long') + .9, T1, { size: 56 });
  }

  // ---- S2: 1879: the botanist buries bottles of seeds and sand ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    ground(c, 980);
    el('path', { d: 'M560,980 Q700,1500 840,980 Z', fill: '#2f1a14' }, c);                 // the hole
    el('ellipse', { cx: 420, cy: 990, rx: 120, ry: 34, fill: '#8a5236' }, c);              // dug-out pile
    const man = g(c); K.person(man, 380, 980, 420, { shirt: '#2f6f8f', pants: '#3b2f86', hair: '#d8d0e8' });
    slideIn(man, 380, 980, T0 + .05, -500, 0, .6);
    const b = g(c); bottle(b, 700, 1000, .7); const br = rig(b, 700, 1000, { y: -360 });
    mv(br, { y: 0 }, at('buried') - .2, .7, 'power2.inOut');
    pill('William Beal', C.teal, 380, 360, at('botanist') - .05, T1);
    pill('1879', C.pink, 760, 360, at('eighteen'), T1);
    pill('20 bottles', C.violet, 700, 560, at('bottles') - .05, T1);
    mv(cm, cam(540, 860, 1.06), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S3: the bottles still left (five before the 2021 dig); one comes up every twenty years since 1980 ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'zoom', focus: [700, 1000] });
    ground(c, 500);
    const bs = [];
    for (let i = 0; i < 5; i++) { const x = 160 + i * 190, y = 760 + (i % 2) * 150; const b = g(c); bottle(b, x, y, .75); bs.push([b, x, y]); }
    bs.forEach(([b, x, y], i) => pop(b, x, y, T0 + .05 + i * .05, 0, .3));
    const [ub, ux, uy] = bs[2], ur = rig(ub, ux, uy); mv(ur, { y: -360 }, at('dug') - .05, .7, 'back.out(1.4)');
    twinkle(c, ux + 40, uy - 400, 30, at('dug') + .6, '#ffe49a');
    pill('every 20 years since 1980', C.pink, 540, 1580, at('twenty') - .05, T1, { size: 36 });
  }

  // ---- S4: after 142 years, seeds in a tray sprout ----
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: 140, y: 820, width: 800, height: 150, rx: 24, fill: '#3b2f86' }, c);
    el('rect', { x: 160, y: 800, width: 760, height: 60, rx: 18, fill: SOIL }, c);
    el('rect', { x: 540, y: 820, width: 400, height: 150, rx: 24, fill: '#5b4fb0' }, c);
    const xs = [230, 330, 430, 540, 650, 760, 860];
    xs.forEach((x, i) => { seed(c, x, 815, 12, 20, '#8a5a2c'); });
    [330, 540, 760].forEach((x, i) => { const sp = sprout(c, x, 806, 150 + i * 20); grow(sp, x, 806, at('sprouted') - .15 + i * .18, .6); });
    counter(540, 260, T0 + .05, T1, 0, 142, T0 + .2, at('years', 2, true), v => Math.round(v) + ' years', C.violet);
    pill('dug up 2021', C.teal, 540, 390, at('underground') - .1, T1);
    mv(cm, cam(540, 860, 1.08, 540, 860), T0 + .1, .9, 'power2.inOut');
  }

  // ---- S5: moth mullein: a yellow-flowered weed ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 800] });
    ground(c, 1000, { sky: true });
    const m = g(c); mullein(m, 540, 1000, 620); grow(m, 540, 1000, T0 + .05, .8);
    pill('moth mullein', '#d99a10', 800, 300, at('mullein') - .05, T1);
  }

  // ---- S9: a desert: the cliff fortress above the Dead Sea (L06 and L07) ----
  function desert(c) {
    el('rect', { x: -300, y: -300, width: 1680, height: 1300, fill: lin(c, [[0, '#ff9a5a'], [1, '#ffd9a0']]) }, c);
    K.sun(c, 900, 260, 70);
    el('rect', { x: -300, y: 990, width: 1680, height: 1300, fill: lin(c, [[0, '#e7b56a'], [1, '#a8692f']]) }, c);
    el('path', { d: 'M520,1000 L1380,1000 L1380,1130 L520,1130 Z', fill: '#2f8cff' }, c);                          // the sea
    el('path', { d: 'M520,1010 L1380,1010', stroke: '#9fd8ff', 'stroke-width': 6 }, c);
    const cliff = g(c);
    el('path', { d: 'M-100,1000 L80,640 L560,620 L700,1000 Z', fill: '#c98a4a' }, cliff);
    el('path', { d: 'M560,620 L700,1000 L540,1000 L430,640 Z', fill: '#e0a868' }, cliff);                             // lit right face
    el('path', { d: 'M80,640 L560,620 L540,600 L100,612 Z', fill: '#f0c486' }, cliff);
    for (const [x, w, h] of [[150, 70, 40], [250, 110, 54], [400, 80, 44]]) el('rect', { x, y: 612 - h, width: w, height: h, rx: 4, fill: '#d79a58' }, cliff);
    return cliff;
  }
  {
    const T0 = L(5), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    desert(c);
    const sd = g(c); seed(sd, 740, 420, 46, 30, '#b07a44'); pop(sd, 740, 420, at('seed', 2) - .05, 0, .5);
    const sr = rig(sd, 740, 420); mv(sr, { x: -440, y: 160, s: .5 }, at('masada') - .1, .7, 'power2.inOut');
    pill('far longer', C.pink, 760, 300, at('longer') - .05, at('masada') - .1, { out: true });
    pill('Masada', C.teal, 320, 470, at('masada') , T1);
    pill('Dead Sea', C.blue, 840, 1450, at('sea') - .05, T1);
    mv(cm, cam(400, 800, 1.08), at('fortress'), T1 - at('fortress'), 'sine.inOut');
    const dig = g(c); for (let k = 0; k < 3; k++) seed(dig, 260 + k * 60, 590, 14, k * 40, '#7a4a24');
    pop(dig, 320, 590, at('archaeologists'), 0, .4);
  }

  // ---- S10: carbon dating: about two thousand years ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    el('rect', { x: 290, y: 860, width: 500, height: 70, rx: 20, fill: '#5b4fb0' }, c);
    el('rect', { x: 540, y: 860, width: 250, height: 70, rx: 20, fill: '#7c6fd8' }, c);
    seed(c, 540, 760, 90, 20, '#b07a44');
    const beam = el('rect', { x: 330, y: 560, width: 420, height: 14, rx: 7, fill: C.cyan, opacity: .85 }, c);
    tl.fromTo(beam, { attr: { y: 600 } }, { attr: { y: 860 }, duration: 1.0, ease: 'sine.inOut', repeat: 3, yoyo: true, immediateRender: false }, at('carbon'));
    counter(540, 400, T0 + .05, T1, 0, 2000, at('carbon') + .1, at('thousand', 1, true), v => '≈ ' + Math.round(v).toLocaleString('en-US') + ' years', C.violet);
    pill('carbon dating', C.teal, 540, 1420, at('carbon') , T1);
  }

  // ---- S11: planted, it grows into a young date palm (Methuselah, 2005) ----
  {
    const T0 = L(8), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const P = palm(c, 540, 1040, 260); grow(P.top, 540, 900, at('grew') - .2, 1.0);
    pop(P.g, 540, 1040, T0 + .05, .8, .4);
    pill('planted 2005', C.teal, 280, 330, at('planted') , T1);
    pill('Methuselah', C.pink, 800, 330, at('palm') - .1, T1);
  }

  // ---- S12: the dry Dead Sea climate may have helped ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'zoom', focus: [320, 620] });
    desert(c);
    for (let k = 0; k < 4; k++) {
      const w = el('path', { d: `M${120 + k * 200},560 q25,-30 50,0 t50,0 t50,0`, fill: 'none', stroke: '#fff6dc', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, c);
      tl.fromTo(w, { opacity: 0, y: 0 }, { opacity: .8, y: -120, duration: 1.4, ease: 'sine.out', repeat: 1, immediateRender: false }, at('dry') + k * .2);
    }
    pill('dry climate', C.orange, 300, 330, at('dry') - .05, T1);
    pill('may have helped', C.violet, 760, 1420, at('helped') - .1, T1);
  }

  // ---- S13: frozen ground: the scene ices over ----
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'fade' });
    const warm = g(c); ground(warm, 700);
    const cold = g(c); ground(cold, 700, { frozen: true });
    fade(cold, 0, 1, at('frozen') - .05, .8);
    for (let k = 0; k < 7; k++) twinkle(c, 160 + k * 130, 760 + (k % 3) * 160, 26, at('frozen') + .3 + k * .1, '#ffffff');
    const ice = g(c); for (let k = 0; k < 7; k++) { const x = 420 + k * 40, y = 1420 + (k % 2) * 30; el('ellipse', { cx: x, cy: y, rx: 16, ry: 22, fill: k % 2 ? '#b07a44' : '#d39a5a', transform: `rotate(${k * 30} ${x} ${y})` }, ice); }
    el('ellipse', { cx: 540, cy: 1435, rx: 200, ry: 70, fill: '#ffffff', opacity: .25 }, ice);
    pop(ice, 540, 1430, at('older') - .2, 0, .5); ping(c, 540, 1430, 40, 260, '#ffffff', at('older'), .8, 5);
    pill('frozen ground', C.cyan, 540, 380, at('frozen') + .05, T1, { fg: C.ink });
  }

  // ---- S14: Siberia: Ice Age squirrel burrows deep in permafrost (38 m) ----
  const CH = [640, 1480];
  function burrow(c) {
    ground(c, 420, { frozen: true });
    el('path', { d: `M200,430 Q260,700 360,900 T520,1300 Q580,1420 ${CH[0]},${CH[1]}`, fill: 'none', stroke: '#2b2f6e', 'stroke-width': 70, 'stroke-linecap': 'round' }, c);
    el('ellipse', { cx: CH[0] + 60, cy: CH[1] + 10, rx: 190, ry: 110, fill: '#2b2f6e' }, c);
    const fr = g(c);
    for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 30 + (i % 6) * 22; el('ellipse', { cx: CH[0] + 60 + r * Math.cos(a), cy: CH[1] + 40 + (r * .45) * Math.sin(a), rx: 16, ry: 22, fill: i % 2 ? '#b07a44' : '#d39a5a', transform: `rotate(${i * 30} ${CH[0] + 60 + r * Math.cos(a)} ${CH[1] + 40 + (r * .45) * Math.sin(a)})` }, fr); }
    return fr;
  }
  {
    const T0 = L(11), T1 = L(12), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const fr = burrow(c);
    const sq = g(c); squirrel(sq, 360, 420, 1.1); pop(sq, 360, 420, at('squirrel') - .15, 0, .45);
    pill('Siberia', C.teal, 760, 250, at('siberia') , T1);
    pill('38 m down', C.pink, 300, 1500, at('permafrost') - .05, T1);
    K.arrow(c, 130, 470, 130, 1380, at('burrows'), { col: C.yellow, w: 9, d: .7 });
    mv(cm, cam(540, 1100, 1.0, 540, 900), at('burrows'), T1 - at('burrows') + .2, 'sine.inOut');
  }

  // ---- S15: the fruits inside: about 32,000 years ----
  {
    const T0 = L(12), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    const fr = burrow(c);
    c.parentNode && 0;
    mv(cm, cam(CH[0] + 60, CH[1] + 20, 2.0, 540, 1500), T0, .9, 'power2.inOut');
    twinkle(c, CH[0] + 60, CH[1] + 20, 24, at('fruits') + .2, '#ffe49a');
    counter(540, 420, T0 + .1, T1, 0, 32000, at('fruits'), at('32000', 1, true), v => '≈ ' + Math.round(v).toLocaleString('en-US') + ' years', C.violet);
    pill('Ice Age fruits', C.teal, 540, 620, at('stored') , T1);
  }

  // ---- S16: their seeds put out a root, then stopped (damaged embryos) ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    const s = g(c); seed(s, 540, 640, 170, 15, '#a5743f');
    const root = el('path', { d: 'M496,804 Q470,880 488,960', fill: 'none', stroke: '#f2e6c0', 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-dasharray': 170, 'stroke-dashoffset': 170 }, c);
    tl.fromTo(root, { attr: { 'stroke-dashoffset': 170 } }, { attr: { 'stroke-dashoffset': 0 }, duration: .6, ease: 'power2.out', immediateRender: false }, at('root') - .15);
    tl.fromTo(root, { attr: { stroke: '#f2e6c0' } }, { attr: { stroke: '#7a6a5a' }, duration: .5, immediateRender: false }, at('stopped') - .05);
    const crack = el('path', { d: 'M520,480 L560,560 L510,620 L570,700 L530,780', fill: 'none', stroke: '#2a1a12', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': 400, 'stroke-dashoffset': 400 }, c);
    tl.fromTo(crack, { attr: { 'stroke-dashoffset': 400 } }, { attr: { 'stroke-dashoffset': 0 }, duration: .5, ease: 'power2.out', immediateRender: false }, at('stopped') - .05);
    pill('root', '#c9a24a', 800, 900, at('root') + .1, T1, { fg: C.ink });
    pill('too damaged', C.red, 540, 300, at('stopped') , T1);
  }

  // ---- S17: living cells from inside the fruits grow, in a lab dish, into a new plant ----
  {
    const T0 = L(14), T1 = L(15), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const d = g(c, { transform: 'translate(0 -230)' });
    el('ellipse', { cx: 540, cy: 900, rx: 330, ry: 110, fill: '#bfe9ff', opacity: .3 },  d);
    el('ellipse', { cx: 540, cy: 880, rx: 330, ry: 110, fill: 'none', stroke: '#e6f7ff', 'stroke-width': 6, opacity: .8 },  d);
    el('ellipse', { cx: 540, cy: 890, rx: 290, ry: 86, fill: '#e8f6c8', opacity: .55 },  d);
    el('path', { d: 'M780,840 Q840,880 800,930', fill: 'none', stroke: '#fff', 'stroke-width': 8, opacity: .5, 'stroke-linecap': 'round' },  d);
    const cells = g(d);
    for (let i = 0; i < 9; i++) K.cell(cells, 500 + (i % 3) * 36, 880 + Math.floor(i / 3) * 22 - 20, 16, { col: '#8fd36a', nucleus: '#3a8a3a' });
    pop(cells, 540, 880, at('cells') - .1, 0, .5);
    const sp = sprout(d, 540, 880, 220); grow(sp, 540, 880, at('plants') - .4, .9);
    pill('living cells', C.green, 260, 290, at('cells') - .05, T1, { fg: C.ink });
    pill('in a lab', C.violet, 820, 290, at('lab') - .05, T1);
    mv(cm, cam(540, 760, 1.08), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S18: it flowered and made seeds of its own ----
  {
    const T0 = L(15), T1 = L(16), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const F = campion(c, 540, 700, 1.7);
    const pr = rig(F.petals, 0, -34, { s: 0 }); mv(pr, { s: 1, r: 20 }, at('flowered') - .1, .6, 'back.out(2)');
    for (let k = 0; k < 6; k++) {
      const sd = g(c); seed(sd, 540, 720, 10, k * 50, '#4a2a1d');
      const r = rig(sd, 540, 720, { s: 0 }); mv(r, { s: 1, x: (k - 2.5) * 70, y: 220 + (k % 2) * 40 }, at('seeds', 5) + k * .08, .7, 'power2.out');
    }
    pill('Silene (campion)', C.teal, 540, 300, at('flowered') + .1, T1);
  }

  // ---- S19: the regrown plant's seeds in a lab dish; every one sprouts (lab germination 100%, PNAS 2012) ----
  {
    const T0 = L(16), { c, cam: cm } = scene(T0, END, { enter: 'zoom', focus: [540, 600] });
    const D = g(c, { transform: 'translate(0 -300)' });
    el('ellipse', { cx: 540, cy: 800, rx: 380, ry: 130, fill: '#bfe9ff', opacity: .3 }, D);
    el('ellipse', { cx: 540, cy: 780, rx: 380, ry: 130, fill: 'none', stroke: '#e6f7ff', 'stroke-width': 6, opacity: .8 }, D);
    el('ellipse', { cx: 540, cy: 790, rx: 340, ry: 104, fill: '#f4ecd8', opacity: .7 }, D);
    el('path', { d: 'M820,730 Q880,780 840,840', fill: 'none', stroke: '#fff', 'stroke-width': 8, opacity: .5, 'stroke-linecap': 'round' }, D);
    const pts = [[330, 770], [430, 740], [540, 790], [650, 745], [750, 780], [400, 830], [610, 835], [700, 815]];
    pts.forEach(([x, y], i) => { seed(D, x, y, 14, i * 40, '#4a2a1d'); const sp = sprout(D, x, y - 8, 110 + (i % 3) * 25); grow(sp, x, y - 8, at('grew', 3) - .35 + i * .06, .6); });
    pill('lab test: 100% grew', C.green, 540, 260, at('every', 2) , END + 1, { fg: C.ink });
    mv(cm, cam(540, 560, 1.08), T0, END - T0, 'sine.inOut');
  }
})();
