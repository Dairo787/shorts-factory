// Explainer Atlas "Why Isn't Mount Everest Even Taller?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band 1060-1240.
// Light comes from the right on every mountain, block and iceberg (dark faces on the left).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('Everest', 'crashing', 'worn', 'glaciers', 'buzzsaw', 'lift', 'iceberg', 'root');

  // ---- local drawings ----
  // a flat peak lit from the right: dark left face, light right face, snow cap; base centre (x, base), width w, height h
  function peak(p, x, base, w, h, { light = '#9a8fe6', dark = '#4b3f9a', snow = .26, snowL = '#c4bdf0' } = {}) {
    const grp = g(p), ax = x, ay = base - h, rx = x + w * .07;
    el('path', { d: `M${x - w / 2},${base} L${ax},${ay} L${rx},${base} Z`, fill: dark }, grp);
    el('path', { d: `M${rx},${base} L${ax},${ay} L${x + w / 2},${base} Z`, fill: light }, grp);
    if (snow > 0) {
      const s = snow, ly = ay + h * s, lx = ax - w / 2 * s, rxx = ax + w / 2 * s, mx = ax + (rx - ax) * s;
      el('path', { d: `M${ax},${ay} L${lx},${ly} L${lx + w * .05},${ly - h * .05} L${(lx + mx) / 2},${ly + h * .03} L${mx},${ly - h * .02} Z`, fill: snowL }, grp);
      el('path', { d: `M${ax},${ay} L${mx},${ly - h * .02} L${(mx + rxx) / 2},${ly + h * .05} L${rxx - w * .04},${ly - h * .04} L${rxx},${ly} Z`, fill: '#ffffff' }, grp);
    }
    return grp;
  }
  // the Everest massif used in S1 and the loop: side peaks behind, main peak, a glacier tongue on the lit face
  function massif(p, base = 1040) {
    const grp = g(p);
    peak(grp, 250, base, 560, 400, { light: '#7f74d6', dark: '#3d3388', snow: .22 });
    peak(grp, 850, base, 560, 450, { light: '#7f74d6', dark: '#3d3388', snow: .22 });
    peak(grp, 540, base, 780, 650);
    el('path', { d: `M585,${base - 480} Q640,${base - 330} 610,${base - 200} Q600,${base - 120} 650,${base - 40} L700,${base - 40} Q650,${base - 140} 660,${base - 220} Q690,${base - 360} 610,${base - 490} Z`, fill: '#dff3ff', opacity: .85 }, grp);
    return grp;
  }
  function ground(p, y0 = 1040, col = '#241a5c') {
    return el('rect', { x: -200, y: y0, width: 1480, height: 1200, fill: col }, p);
  }
  // a fat up-arrow (chevron block) centred at (x,y), size s; returns the group
  function upArrow(p, x, y, s = 1, col = C.teal) {
    return el('path', { d: `M${x},${y - 70 * s} L${x + 60 * s},${y - 10 * s} L${x + 24 * s},${y - 10 * s} L${x + 24 * s},${y + 60 * s} L${x - 24 * s},${y + 60 * s} L${x - 24 * s},${y - 10 * s} L${x - 60 * s},${y - 10 * s} Z`, fill: col }, p);
  }
  function downArrow(p, x, y, s = 1, col = '#bfe9ff') {
    return el('path', { d: `M${x},${y + 70 * s} L${x + 60 * s},${y + 10 * s} L${x + 24 * s},${y + 10 * s} L${x + 24 * s},${y - 60 * s} L${x - 24 * s},${y - 60 * s} L${x - 24 * s},${y + 10 * s} L${x - 60 * s},${y + 10 * s} Z`, fill: col }, p);
  }
  // arrows that pulse along their direction (dy = -1 up, +1 down) between t0 and t1
  function pulseArrows(p, xs, y, t0, t1, dy = -1, col) {
    xs.forEach((x, i) => {
      const a = dy < 0 ? upArrow(p, x, y, .9, col) : downArrow(p, x, y, .9, col), st = rig(a, x, y);
      K.loop(t0, t1, 1.2, q => { st.y = dy * 40 * q; a.setAttribute('opacity', (1 - q * .7).toFixed(3)); }, i * .3);
    });
  }
  // a rock chip (small flat polygon) at (x,y)
  function chip(p, x, y, r, col = '#8f84e0') {
    return el('path', { d: `M${x - r},${y} L${x - r * .3},${y - r} L${x + r},${y - r * .4} L${x + r * .6},${y + r * .7} L${x - r * .5},${y + r * .8} Z`, fill: col }, p);
  }
  function fall(p, x, y, dx, dy, t, d = .9, r = 18) {
    const c = chip(p, x, y, r), st = rig(c, x, y, { s: 0 });
    mv(st, { s: 1 }, t, .12, 'power2.out'); mv(st, { x: dx, y: dy, r: dx > 0 ? 160 : -160 }, t + .05, d, 'power1.in'); mv(st, { s: 0 }, t + d - .1, .15);
  }

  // ---- S1 (and the loop): the Everest massif, pushed up from below ----
  function s1(c, t0, t1) {
    ground(c, 1040);
    const m = g(c); massif(m);
    const st = rig(m, 540, 1040); mv(st, { y: -14 }, t0, t1 - t0, 'none');   // the peak creeps up
    pulseArrows(c, [300, 540, 780], 1420, t0, t1, -1);
    return m;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    pill('Mount Everest', C.pink, 820, 300, Math.max(1.0, at('rising')), T1, { out: true });
  }

  // ---- S2: the summit's height, 8,849 m: a bar grows beside the peak ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 420] });
    ground(c, 1040); massif(c);
    el('line', { x1: 110, y1: 1040, x2: 110, y2: 390, stroke: '#ffffff', 'stroke-width': 3, 'stroke-dasharray': '4 14', opacity: .5 }, c);
    const bar = el('rect', { x: 92, y: 1040, width: 36, height: 0, rx: 12, fill: C.yellow }, c);
    const tA = T0 + .15, tB = at('8849', 1, true);
    K.tl.fromTo(bar, { attr: { y: 1040, height: 0 } }, { attr: { y: 390, height: 650 }, duration: tB - tA, ease: 'power1.inOut', immediateRender: false }, tA);
    el('line', { x1: 110, y1: 390, x2: 540, y2: 390, stroke: C.yellow, 'stroke-width': 4, 'stroke-dasharray': '10 10', opacity: .8 }, c);
    counter(300, 260, T0 + .05, T1, 0, 8849, tA, tB, v => Math.round(v).toLocaleString('en-US') + ' m', C.violet);
    pill('above sea level', C.teal, 760, 1340, at('sea') - .1, T1);
    mv(cm, cam(540, 700, 1.05, 540, 700), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S3: India pushes north into Asia; the crash squeezes the Himalayas up ----
  {
    const T0 = L(2), T1 = L(4), { c } = scene(T0, T1, { enter: 'wipe' });
    const asia = g(c);
    el('rect', { x: 60, y: 300, width: 960, height: 330, rx: 40, fill: '#7f74d6' }, asia);
    el('rect', { x: 60, y: 300, width: 420, height: 330, rx: 40, fill: '#5b4fb0' }, asia);
    el('rect', { x: 600, y: 300, width: 420, height: 60, rx: 30, fill: '#a79ef0', opacity: .6 }, asia);
    const india = g(c);
    el('path', { d: 'M300,640 L780,640 L700,900 L560,1030 L470,1000 L360,860 Z', fill: '#e0a25a' }, india);
    el('path', { d: 'M300,640 L520,640 L510,1010 L470,1000 L360,860 Z', fill: '#b07a3c' }, india);
    const ist = slideIn(india, 540, 820, T0 + .05, 0, 260, .9);
    pill('Asia', C.violet, 220, 400, T0 + .3, T1);
    pill('India', '#c2702a', 450, 760, T0 + .5, T1);
    K.arrow(c, 540, 1480, 540, 1300, at('crashing'), { col: C.yellow, w: 12, d: .4, head: 40 });
    pill('began 40–50 million years ago', C.teal, 540, 1600, at('tens') - .05, T1);
    // the crash crumples a ridge of peaks along the boundary
    const peaksG = g(c), xs = [170, 290, 420, 540, 660, 790, 910];
    xs.forEach((x, i) => {
      const h = 90 + (i === 3 ? 70 : (i % 2) * 30), pk = g(peaksG); peak(pk, x, 640, 150, h, { snow: .3 });
      const st = rig(pk, x, 640, { sy: 0 }); mv(st, { sy: 1 }, at('squeezing') + i * .06, .5, 'back.out(1.6)');
    });
    pill('Himalayas', C.pink, 820, 960, at('himalayas') - .05, T1);
    mv(ist, { y: -12 }, at('squeezing'), T1 - at('squeezing'), 'none');
    pulseArrows(c, [620], 960, at('squeezing'), T1, -1, '#ffd58a');
  }

  // ---- S4: about 2 mm a year: the summit close-up and a ruler ----
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 400] });
    peak(c, 520, 1700, 1500, 1300, { snow: .3 });
    const rule = g(c, { transform: 'translate(860 300)' });
    el('rect', { x: -14, y: 0, width: 28, height: 520, rx: 14, fill: C.yellow }, rule);
    for (let i = 0; i <= 20; i++) el('rect', { x: -14 - (i % 5 ? 22 : 40), y: i * 26 - 2, width: i % 5 ? 22 : 40, height: 4, fill: C.yellow }, rule);
    slideIn(rule, 860, 560, T0 + .1, 300, 0, .5);
    const tA = at('climbing'), tB = at('year', 1, true);
    counter(400, 300, T0 + .1, T1, 0, 2, tA, tB, v => '≈ ' + v.toFixed(1) + ' mm / year', C.teal);
    pill('measured by GPS', C.violet, 400, 960, at('measurements') + .1, T1);
    const sum = g(c); upArrow(sum, 700, 600, .7, C.teal); const ss = rig(sum, 700, 600); mv(ss, { y: -40 }, tA, tB - tA + .3, 'power1.inOut');
    mv(cm, cam(540, 760, 1.04, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S5: kept up a million years: +2 km on top of 8.849 km, true scale ----
  {
    const T0 = L(5), T1 = L(7), { c } = scene(T0, T1, { enter: 'wipe' });
    const PX = 68, BASE = 1040, H = 8.849 * PX, G = 2 * PX;   // 68 px per km
    ground(c, BASE);
    peak(c, 540, BASE, 760, H, { snow: .25 });
    const ghost = el('path', { d: `M540,${BASE - H} L${540 - 110},${BASE - H} L${540 - 60},${BASE - H - G} L${540 + 60},${BASE - H - G} L${540 + 110},${BASE - H} Z`, fill: C.yellow, opacity: .8, stroke: '#fff3c4', 'stroke-width': 4, 'stroke-dasharray': '10 8' }, c);
    const gst = rig(ghost, 540, BASE - H, { sy: 0 });
    const tA = at('million') - .1, tB = at('kilometres', 1, true);
    mv(gst, { sy: 1 }, tA, tB - tA, 'power1.inOut');
    pill('1 million years', C.violet, 300, 1340, at('million') - .05, T1);
    counter(780, 1340, T0 + .05, T1, 0, 2, tA, tB, v => '+' + v.toFixed(1) + ' km', C.pink);
    pill('8.8 km', C.teal, 880, 720, T0 + .2, T1);
  }

  // ---- S6: the top is worn away; rivers saw valleys and carry rock downhill ----
  {
    const T0 = L(7), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    ground(c, 1040);
    peak(c, 300, 1040, 640, 600, { snow: .25 });
    peak(c, 800, 1040, 640, 640, { snow: .25 });
    const tw = at('worn');
    for (let i = 0; i < 6; i++) fall(c, i % 2 ? 800 : 300, (i % 2 ? 420 : 460) + 20 * (i % 3), (i % 2 ? 1 : -1) * (60 + 30 * i), 520, tw - .3 + i * .18, 1.1, 28 + (i % 3) * 8);
    pill('worn away', C.pink, 540, 300, tw - .05, at('rivers') - .1, { out: true });
    // the valley deepens and a river runs down it
    const v = el('path', { d: 'M480,1040 L540,1040 L620,1040 Z', fill: '#170f4a' }, c);
    const tr = at('rivers'), ts = at('cut');
    K.tl.fromTo(v, { attr: { d: 'M470,1040 L548,1040 L630,1040 Z' } }, { attr: { d: 'M470,1040 L548,760 L630,1040 Z' } , duration: .9, ease: 'power2.out', immediateRender: false }, ts);
    const river = el('path', { d: 'M548,780 Q560,880 540,960 Q525,1010 548,1040', fill: 'none', stroke: '#4fb8ff', 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-dasharray': 400, 'stroke-dashoffset': 400 }, c);
    K.tl.fromTo(river, { attr: { 'stroke-dashoffset': 400 } }, { attr: { 'stroke-dashoffset': 0 }, duration: .7, ease: 'power1.out', immediateRender: false }, ts + .2);
    // pebbles carried downhill along the river (out of the valley, under the band, toward the lower right)
    const tc = at('carving');
    for (let i = 0; i < 5; i++) {
      const pb = chip(c, 548, 800, 9, '#c4bdf0'), st = rig(pb, 548, 800, { s: 0 });
      mv(st, { s: 1 }, tc + i * .25, .1); mv(st, { y: 240 }, tc + i * .25, 1.0, 'power1.in'); mv(st, { s: 0 }, tc + i * .25 + .9, .12);
    }
    pill('rivers', '#2f8cff', 540, 1380, tr - .05, T1);
    pill('carving rock away', C.teal, 540, 1500, at('carving') - .05, T1);
    mv(cm, cam(540, 760, 1.12, 540, 700), tr, .8, 'power2.inOut');
  }

  // ---- S7: glaciers grind above the snowline: the glacial buzzsaw, a cap on height ----
  {
    const T0 = L(9), T1 = L(12), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 500] });
    ground(c, 1040);
    const SL = 640;
    const range = g(c);
    const PKS = [[170, 300, 470], [420, 380, 560], [690, 360, 600], [930, 300, 480]];
    PKS.forEach(([x, w, h]) => peak(range, x, 1040, w * 1.6, h, { snow: .3 }));
    // glacier tongues lying on the lit (right) faces, from the snow cap down past the snowline
    for (const [x, w, h] of [PKS[1], PKS[2]]) {
      const A = [x, 1040 - h], R = [x + w * .8, 1040], P = f => [A[0] + (R[0] - A[0]) * f, A[1] + (R[1] - A[1]) * f], fs = (SL + 50 - A[1]) / (R[1] - A[1]);
      const a = P(.2), b = P(fs);
      el('path', { d: `M${a[0] - 10},${a[1]} L${a[0] - 46},${a[1] + 10} L${b[0] - 90},${b[1]} L${b[0] - 20},${b[1]} Z`, fill: '#dff3ff', opacity: .95 }, c);
    }
    const snowL = el('line', { x1: 40, y1: SL, x2: 1040, y2: SL, stroke: '#bfe9ff', 'stroke-width': 5, 'stroke-dasharray': '18 14', opacity: 0 }, c);
    fade(snowL, 0, .9, at('snowline') - .2, .3);
    pill('snowline', '#3a7bd5', 900, 700, at('snowline') - .05, T1);
    // grinding: chips spray off the glacier tongues
    const tg = at('grind');
    for (let i = 0; i < 8; i++) fall(c, i % 2 ? 780 : 510, SL + 50 + (i % 3) * 8, (i % 2 ? 1 : -1) * 60, 300, tg + i * .22, .9, 12);
    pill('glacial buzzsaw', C.pink, 540, 300, at('buzzsaw') - .1, T1);
    // L11: a cap line just above the land
    const cap = el('line', { x1: 60, y1: 665, x2: 1020, y2: 665, stroke: C.yellow, 'stroke-width': 6, 'stroke-dasharray': '24 14', opacity: 0 }, c);
    fade(cap, 0, 1, at('cap') - .1, .3);
    pill('caps most of the land? (debated)', '#b8860b', 540, 1380, at('cap') - .05, T1);
    mv(cm, cam(540, 640, 1.08, 540, 660), at('ranges') - .2, .8, 'power2.inOut');
  }

  // ---- S8: the main turn: wearing the top off, yet the mountain rises ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'wipe' });
    ground(c, 1040);
    const body = g(c); peak(body, 540, 1040, 760, 560, { snow: 0 });
    const top = g(c); peak(top, 540, 480 + 140, 200, 140);   // the top 140 px, re-drawn as a separate cap
    const tw = at('wearing'), tl2 = at('lift');
    const tst = rig(top, 540, 560); mv(tst, { x: 360, y: -260, r: 40, s: .6 }, tw + .1, .8, 'power2.in');
    const bst = rig(body, 540, 1040); mv(bst, { y: -70 }, tl2 - .15, .6, 'back.out(1.5)');
    upArrow(c, 540, 1440, 1.1, C.teal);
    pill('worn down', C.pink, 260, 360, tw, T1);
    pill('lifted', C.teal, 820, 1440, tl2 - .05, T1);
  }

  // ---- S9: the crust floats on the mantle, like an iceberg ----
  {
    const T0 = L(13), T1 = at('like') - .05, { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const mantle = el('rect', { x: -100, y: 560, width: 1300, height: 1500, fill: '#e2673a' }, c);
    el('rect', { x: -100, y: 560, width: 1300, height: 40, fill: '#ff9a6a', opacity: .5 }, c);
    const crust = g(c);
    el('rect', { x: 140, y: 420, width: 800, height: 300, rx: 24, fill: '#8a6a4a' }, crust);
    el('rect', { x: 140, y: 420, width: 330, height: 300, rx: 24, fill: '#6a4f37' }, crust);
    const cst = rig(crust, 540, 570); K.loop(T0, T1, 2, q => { cst.y = 6 * Math.sin(q * Math.PI * 2); });
    pill('crust', '#8a6a4a', 540, 330, at('crust') - .05, T1);
    pill('mantle: heavier rock', '#c2402a', 540, 900, at('mantle') - .1, T1);
  }
  {
    const T0 = at('like') - .05, T1 = L(16), { c } = scene(T0, T1, { enter: 'fade', bg: 'ocean' });
    const WL = 400, TOP = 330, BOT = 1030;              // 700 px iceberg, 70 above the water (1/10)
    const above = g(c), below = g(c);
    el('path', { d: `M400,${WL} L440,${TOP + 10} L520,${TOP} L600,${TOP + 15} L660,${WL} Z`, fill: '#ffffff' }, above);
    el('path', { d: `M400,${WL} L440,${TOP + 10} L520,${TOP} L515,${WL} Z`, fill: '#cfe6f5' }, above);
    el('path', { d: `M400,${WL} L660,${WL} L760,600 L720,860 L600,${BOT} L420,${BOT - 20} L320,820 L310,580 Z`, fill: '#9fd3f0', opacity: .9 }, below);
    el('path', { d: `M400,${WL} L515,${WL} L470,${BOT - 10} L420,${BOT - 20} L320,820 L310,580 Z`, fill: '#6fa9d0', opacity: .9 }, below);
    const water = el('rect', { x: -100, y: WL, width: 1300, height: 8, fill: '#bfe9ff', opacity: .8 }, c);
    const berg = rig(above, 530, WL), bergB = rig(below, 530, WL);
    K.loop(T0, at('slice') - .1, 2, q => { const y = 5 * Math.sin(q * Math.PI * 2); berg.y = y; bergB.y = y; });
    pill('9/10 below', C.teal, 880, 700, at('nine') - .05, T1);
    pill('1/10 above', C.violet, 860, 330, at('tenths') + .1, at('slice') - .1, { out: true });
    // slice off the top 1/10, then the rest bobs up to 9/10 of its old height above the water
    const ts = at('slice'), tbob = at('bobs');
    const knife = el('line', { x1: 280, y1: WL, x2: 280, y2: WL, stroke: C.yellow, 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
    K.show(knife, ts, ts + .6);
    K.tl.fromTo(knife, { attr: { x2: 280 } }, { attr: { x2: 780 } , duration: .35, ease: 'power2.out', immediateRender: false }, ts);
    mv(berg, { y: 0 }, ts - .05, .05); mv(bergB, { y: 0 }, ts - .05, .05);
    mv(berg, { x: 420, y: -140, r: 25, s: .8 }, ts + .3, .7, 'power2.in');
    mv(bergB, { y: -63 }, tbob - .1, .9, 'back.out(1.4)');
    pill('almost as high as before', C.pink, 540, 1380, at('almost') - .05, T1);
  }

  // ---- S10: a mountain range rides on a deep root; carving valleys lifts the peaks ----
  {
    const T0 = L(16), T1 = L(18), { c } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -100, y: 600, width: 1300, height: 1500, fill: '#e2673a' }, c);
    const block = g(c);
    el('path', { d: 'M40,600 L1040,600 L1040,760 L800,760 Q700,1040 540,1040 Q380,1040 280,760 L40,760 Z', fill: '#8a6a4a' }, block);
    el('path', { d: 'M40,600 L520,600 L520,1040 Q380,1040 280,760 L40,760 Z', fill: '#6a4f37' }, block);
    const PK = [[300, 360, 230], [540, 420, 300], [780, 360, 250]];
    PK.forEach(([x, w, h]) => peak(block, x, 600, w, h, { snow: .3 }));
    const bst = rig(block, 540, 800);
    pill('root', '#6a4f37', 540, 960, at('root') - .05, T1);
    pill('mantle', '#c2402a', 880, 960, T0 + .4, T1);
    // valleys carved between the peaks
    const tcv = at('carve');
    [420, 660].forEach((x, i) => {
      const v = el('path', { d: `M${x - 60},600 L${x},600 L${x + 60},600 Z`, fill: '#170f4a' }, block);
      K.tl.fromTo(v, { attr: { d: `M${x - 60},600 L${x},600 L${x + 60},600 Z` } }, { attr: { d: `M${x - 60},600 L${x},470 L${x + 60},600 Z` }, duration: .6, ease: 'power2.out', immediateRender: false }, tcv + i * .15);
    });
    const tr = at('rises');
    mv(bst, { y: -40 }, tr - .1, .9, 'back.out(1.4)');
    pulseArrows(c, [380, 700], 1420, tr, T1, -1);
    PK.forEach(([x, , h], i) => twinkle(c, x + 10, 560 - h - 40, 26, at('peaks', 2) + i * .12, '#fff3c4'));
    pill('valleys carved', C.pink, 540, 1560, tcv - .05, T1);
  }

  // ---- S11 loop: back to the first picture: worn down from above, held up from below ----
  {
    const T0 = L(18), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 900] });
    s1(c, T0, END);
    pulseArrows(c, [460, 640], 300, T0 + .2, END, 1, '#bfe9ff');
    pill('valleys carved', C.pink, 220, 420, at('carved') - .05, END + 1);
    pill('held up', C.teal, 880, 1560, at('holds') - .05, END + 1);
  }
})();
