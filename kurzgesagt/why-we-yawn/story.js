// Explainer Atlas "Why Do We Yawn?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a narration word or
// line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band 1060-1240.
// Light comes from the right everywhere (dark side on the left). Characters: the fetus/person, one volunteer, one rodent.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur, tl = K.tl;
  const fin = (node, t, d = .25, to = 1) => { node.setAttribute('opacity', 0); fade(node, 0, to, t, d); };
  K.emph('womb', 'fluid', 'oxygen', 'heat', 'cooler', 'winter', 'critics', 'practice');

  // ---------- local drawings (flat, lit from the right) ----------
  // open a mouth (an ellipse rig) wide at t, hold, close; a yawn
  function yawn(st, t, hold = 1.2, open = .55) {
    mv(st, { sy: 1 }, t, open, 'power2.out');
    mv(st, { sy: .12 }, t + open + hold, .5, 'power2.inOut');
  }
  // womb + curled fetus facing right; centre (x,y), radius R. Returns the mouth rig and groups.
  function womb(p, x, y, R) {
    const w = g(p);
    el('circle', { cx: x, cy: y, r: R * 1.08, fill: '#b8336a' }, w);
    el('circle', { cx: x, cy: y, r: R, fill: '#ff9bbd' }, w);
    el('circle', { cx: x - R * .3, cy: y + R * .05, r: R * .92, fill: C.night, opacity: .12 }, w);
    el('ellipse', { cx: x + R * .62, cy: y - R * .58, rx: R * .16, ry: R * .07, fill: '#fff', opacity: .3, transform: `rotate(-42 ${x + R * .62} ${y - R * .58})` }, w);
    // placenta on the left wall, cord to the belly
    el('ellipse', { cx: x - R * .86, cy: y + R * .1, rx: R * .2, ry: R * .42, fill: '#c2185b' }, w);
    el('ellipse', { cx: x - R * .82, cy: y + R * .1, rx: R * .12, ry: R * .32, fill: '#e04a83' }, w);
    const u = R / 100, fx = x + 5 * u, fy = y + 5 * u;
    el('path', { d: `M${x - R * .7},${y + R * .15} C${x - 50 * u},${y + 60 * u} ${x - 20 * u},${y + 50 * u} ${fx - 2 * u},${fy + 20 * u}`, fill: 'none', stroke: '#f6d36b', 'stroke-width': 7 * u, 'stroke-linecap': 'round' }, w);
    const f = g(w);
    el('ellipse', { cx: fx - 6 * u, cy: fy + 22 * u, rx: 34 * u, ry: 28 * u, fill: '#ffc9a8', transform: `rotate(-25 ${fx - 6 * u} ${fy + 22 * u})` }, f);   // body
    el('ellipse', { cx: fx - 12 * u, cy: fy + 44 * u, rx: 22 * u, ry: 11 * u, fill: '#f7b38f', transform: `rotate(10 ${fx - 12 * u} ${fy + 44 * u})` }, f);   // legs
    el('ellipse', { cx: fx + 14 * u, cy: fy + 18 * u, rx: 7 * u, ry: 16 * u, fill: '#f7b38f', transform: `rotate(-30 ${fx + 14 * u} ${fy + 18 * u})` }, f);    // arm
    el('circle', { cx: fx + 14 * u, cy: fy - 26 * u, r: 30 * u, fill: '#ffc9a8' }, f);   // head
    el('circle', { cx: fx + 2 * u, cy: fy - 22 * u, r: 28 * u, fill: C.night, opacity: .14 }, f);
    el('path', { d: `M${fx + 26 * u},${fy - 36 * u} q${5 * u},${-3 * u} ${9 * u},0`, fill: 'none', stroke: '#7a3d3d', 'stroke-width': 2.4 * u, 'stroke-linecap': 'round' }, f);   // closed eye
    const m = el('ellipse', { cx: fx + 33 * u, cy: fy - 16 * u, rx: 6 * u, ry: 9 * u, fill: '#7a2440' }, f);
    const mouth = rig(m, fx + 33 * u, fy - 16 * u, { sy: .12 });
    return { g: w, mouth, f, head: [fx + 14 * u, fy - 26 * u], u };
  }
  // a front-facing head (yawning face); centre (x,y), radius r. Returns the mouth rig.
  function face(p, x, y, r, { skin = '#f2b48c', hair = '#2a1d4f' } = {}) {
    const h = g(p);
    el('rect', { x: x - r * .35, y: y + r * .7, width: r * .7, height: r * .6, rx: r * .2, fill: skin }, h);
    el('rect', { x: x - r * 1.1, y: y + r * 1.15, width: r * 2.2, height: r * .9, rx: r * .45, fill: C.teal }, h);
    el('circle', { cx: x, cy: y, r, fill: skin }, h);
    el('path', { d: `M${x - r},${y - r * .1} A${r},${r} 0 0 1 ${x + r},${y - r * .1} Q${x},${y - r * .75} ${x - r},${y - r * .1}Z`, fill: hair }, h);
    el('path', { d: `M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r} Z`, fill: C.night, opacity: .16 }, h);
    for (const dx of [-.38, .38]) el('path', { d: `M${x + dx * r - r * .16},${y - r * .05} q${r * .16},${r * .1} ${r * .32},0`, fill: 'none', stroke: C.ink, 'stroke-width': r * .07, 'stroke-linecap': 'round' }, h);
    const m = el('ellipse', { cx: x, cy: y + r * .42, rx: r * .26, ry: r * .34, fill: '#6b1d3a' }, h);
    el('ellipse', { cx: x + r * .4, cy: y - r * .45, rx: r * .16, ry: r * .09, fill: '#fff', opacity: .3 }, h);
    return { g: h, mouth: rig(m, x, y + r * .1, { sy: .12 }) };
  }
  // a side-view head facing right with a hinged jaw; (x,y) = centre of the skull, s = scale. Returns the jaw group rig.
  function profile(p, x, y, s, skin = '#f2b48c') {
    const h = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -40, y: 70, width: 70, height: 120, rx: 26, fill: skin }, h);                  // neck
    el('rect', { x: -140, y: 160, width: 260, height: 80, rx: 40, fill: C.teal }, h);               // shoulders
    el('path', { d: 'M10,36 L112,28 L112,80 L10,70 Z', fill: '#6b1d3a' }, h);                      // mouth cavity (shows when the jaw drops)
    const jaw = g(h);
    el('path', { d: 'M-60,40 L90,40 Q118,44 112,72 L100,96 Q60,120 -30,104 Z', fill: skin }, jaw);
    el('path', { d: 'M-60,40 L-10,40 L-10,108 Q-40,104 -60,90Z', fill: C.night, opacity: .14 }, jaw);
    el('circle', { cx: -110, cy: -10, r: 0.1, fill: skin }, h);
    el('path', { d: 'M-110,10 C-120,-80 -50,-130 20,-125 C90,-120 125,-70 122,-10 L128,8 L112,24 Q118,40 100,46 L-60,48 Q-110,40 -110,10 Z', fill: skin }, h);   // skull + face
    el('path', { d: 'M-110,10 C-120,-80 -50,-130 20,-125 C-40,-110 -70,-40 -60,48 Q-110,40 -110,10Z', fill: C.night, opacity: .14 }, h);
    el('path', { d: 'M-112,-20 C-118,-90 -40,-140 30,-128 C100,-118 120,-80 118,-60 C60,-90 -40,-80 -112,-20Z', fill: '#2a1d4f' }, h);   // hair
    el('ellipse', { cx: -20, cy: -5, rx: 16, ry: 22, fill: '#e39c76' }, h);                          // ear
    el('path', { d: 'M70,-30 q12,6 24,0', fill: 'none', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, h);   // closed eye
    return { g: h, jaw: rig(jaw, -40, 40) };
  }
  // a flat side-view brain facing right; centre (x,y), scale s
  function brain(p, x, y, s, col = '#f7a8c4') {
    const b = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    const out = 'M-170,10 C-190,-60 -150,-130 -80,-150 C-20,-175 60,-170 120,-130 C175,-95 190,-30 170,25 C155,70 110,85 60,80 C30,110 -10,115 -40,95 C-90,105 -150,80 -170,10 Z';
    el('path', { d: out, fill: col }, b);
    for (const d of ['M-110,-110 Q-60,-80 -90,-30', 'M-30,-150 Q-10,-90 30,-120', 'M40,-140 Q70,-90 120,-100', 'M-120,0 Q-60,20 -20,-20 Q20,-60 80,-30', 'M100,-40 Q130,0 160,10', 'M-60,60 Q0,40 50,60'])
      el('path', { d, fill: 'none', stroke: '#d9739a', 'stroke-width': 9, 'stroke-linecap': 'round' }, b);
    el('path', { d: 'M-170,10 C-190,-60 -150,-130 -80,-150 C-60,-60 -70,40 -40,95 C-90,105 -150,80 -170,10Z', fill: C.night, opacity: .16 }, b);
    return b;
  }
  // a flat rodent facing right; nose at about (x+95s, y), s = scale
  function rodent(p, x, y, s, col = '#b9b0d6') {
    const r = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-90,20 C-160,30 -190,-10 -220,-40', fill: 'none', stroke: '#f2a7c0', 'stroke-width': 8, 'stroke-linecap': 'round' }, r);
    el('ellipse', { cx: -20, cy: 0, rx: 90, ry: 55, fill: col }, r);
    el('ellipse', { cx: -50, cy: 5, rx: 60, ry: 50, fill: C.night, opacity: .14 }, r);
    el('path', { d: 'M40,-40 Q100,-30 110,0 Q100,22 40,30 Z', fill: col }, r);
    el('circle', { cx: 110, cy: 0, r: 8, fill: '#f27fa5' }, r);
    el('circle', { cx: 40, cy: -45, r: 24, fill: '#d8d0f2' }, r); el('circle', { cx: 42, cy: -45, r: 13, fill: '#f2a7c0' }, r);
    el('circle', { cx: 72, cy: -14, r: 6, fill: C.ink }, r);
    for (const dx of [-60, 10]) el('rect', { x: dx, y: 44, width: 18, height: 18, rx: 8, fill: '#f2a7c0' }, r);
    return r;
  }
  function molecule(p, x, y, r, kind) {         // O2: two red balls; CO2: grey ball between two red
    const m = g(p);
    const ball = (cx, col) => { el('circle', { cx, cy: y, r, fill: col }, m); el('circle', { cx: cx - r * .3, cy: y + r * .05, r: r * .85, fill: C.night, opacity: .16 }, m); el('circle', { cx: cx + r * .35, cy: y - r * .35, r: r * .25, fill: '#fff', opacity: .4 }, m); };
    if (kind === 'o2') { ball(x - r * .7, '#ff4d6d'); ball(x + r * .7, '#ff4d6d'); }
    else { ball(x - r * 1.3, '#ff4d6d'); ball(x + r * 1.3, '#ff4d6d'); ball(x, '#5d5a75'); }
    return m;
  }
  function tank(p, x, y, h, col = '#2fe6ff') {   // gas cylinder, base centre (x,y)
    const t = g(p);
    el('rect', { x: x - h * .16, y: y - h, width: h * .32, height: h, rx: h * .14, fill: col }, t);
    el('rect', { x: x - h * .16, y: y - h, width: h * .13, height: h, rx: h * .1, fill: C.night, opacity: .2 }, t);
    el('rect', { x: x - h * .05, y: y - h - h * .1, width: h * .1, height: h * .12, rx: 4, fill: '#9d97d8' }, t);
    return t;
  }
  function thermometer(p, x, y, h, level, col = C.red) {   // bulb at (x,y); returns the fill rect (level 0..1)
    const t = g(p);
    el('rect', { x: x - h * .07, y: y - h, width: h * .14, height: h, rx: h * .07, fill: '#ece9ff' }, t);
    el('circle', { cx: x, cy: y, r: h * .13, fill: col }, t);
    const f = el('rect', { x: x - h * .035, y: y - h * level, width: h * .07, height: h * level, rx: h * .035, fill: col }, t);
    return { g: t, f };
  }
  function cactus(p, x, y, h) {
    const c = g(p);
    el('rect', { x: x - h * .1, y: y - h, width: h * .2, height: h, rx: h * .1, fill: '#3fd28f' }, c);
    el('rect', { x: x - h * .34, y: y - h * .65, width: h * .14, height: h * .35, rx: h * .07, fill: '#3fd28f' }, c);
    el('rect', { x: x - h * .34, y: y - h * .38, width: h * .3, height: h * .12, rx: h * .06, fill: '#3fd28f' }, c);
    el('rect', { x: x + h * .2, y: y - h * .8, width: h * .14, height: h * .4, rx: h * .07, fill: '#3fd28f' }, c);
    el('rect', { x: x + h * .04, y: y - h * .5, width: h * .3, height: h * .12, rx: h * .06, fill: '#3fd28f' }, c);
    el('rect', { x: x - h * .1, y: y - h, width: h * .09, height: h, rx: h * .05, fill: C.night, opacity: .18 }, c);
    return c;
  }
  // stopwatch; returns the hand rig (rotate r)
  function stopwatch(p, x, y, r, col = '#ece9ff') {
    const s = g(p);
    el('rect', { x: x - r * .14, y: y - r * 1.32, width: r * .28, height: r * .26, rx: 6, fill: '#9d97d8' }, s);
    el('circle', { cx: x, cy: y, r: r * 1.08, fill: '#5b52b5' }, s);
    el('circle', { cx: x, cy: y, r, fill: col }, s);
    el('path', { d: `M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r} Z`, fill: C.night, opacity: .12 }, s);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; el('line', { x1: x + Math.sin(a) * r * .8, y1: y - Math.cos(a) * r * .8, x2: x + Math.sin(a) * r * .92, y2: y - Math.cos(a) * r * .92, stroke: '#3b3285', 'stroke-width': 6, 'stroke-linecap': 'round' }, s); }
    const hand = g(s); el('line', { x1: x, y1: y + r * .1, x2: x, y2: y - r * .78, stroke: C.pink, 'stroke-width': 9, 'stroke-linecap': 'round' }, hand);
    el('circle', { cx: x, cy: y, r: r * .08, fill: C.pink }, s);
    return rig(hand, x, y);
  }
  function bubbles(p, x0, x1, y0, y1, t0, t1, n = 10) {   // fluid bubbles drifting up
    for (let i = 0; i < n; i++) {
      const x = x0 + K.rnd() * (x1 - x0), r = 5 + K.rnd() * 9, b = el('circle', { cx: x, cy: y1, r, fill: '#fff', opacity: .35 }, p);
      const st = rig(b, x, y1, { y: -K.rnd() * (y1 - y0) * .6 }); mv(st, { y: -(y1 - y0) }, t0, t1 - t0 + .3, 'none');
    }
  }
  function cross(p, x, y, s, t) {               // a red cross-out that pops at t
    const c = g(p);
    el('circle', { cx: x, cy: y, r: s, fill: 'none', stroke: C.red, 'stroke-width': s * .16 }, c);
    el('line', { x1: x - s * .7, y1: y + s * .7, x2: x + s * .7, y2: y - s * .7, stroke: C.red, 'stroke-width': s * .16, 'stroke-linecap': 'round' }, c);
    pop(c, x, y, t); return c;
  }

  // ---------- S1 (and the loop): the womb, the fetus yawns ----------
  function s1(c, t0, t1, first) {
    const W = womb(c, 540, 640, 330);
    bubbles(c, 300, 780, 360, 900, t0, t1, 12);
    yawn(W.mouth, t0 + (first ? .15 : .3), 1.6);
    return W;
  }
  {
    const T1 = L(1), { c } = scene(0, T1, { bg: 'body' });
    s1(c, 0, T1, true);
    const air = g(c); el('circle', { cx: 930, cy: 220, r: 66, fill: '#cfeeff', opacity: .9 }, air); K.label(air, 930, 236, 'air', { size: 42, fill: '#2f5f9e' });
    pop(air, 930, 220, at('breath') - .25);
    cross(c, 930, 220, 78, at('breath') + .05);
  }

  // ---- S2: closer on the fetus; eleven weeks ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { bg: 'body', enter: 'zoom', focus: [560, 560] });
    const W = womb(c, 540, 640, 330);
    bubbles(c, 300, 780, 360, 900, T0, T1, 10);
    mv(cm, cam(580, 600, 1.12, 540, 620), T0, 1.2, 'power2.inOut');
    yawn(W.mouth, at('yawning') - .1, 1.4);
    pill('11 weeks', C.teal, 540, 1420, at('eleven') - .05, T1);
    pill('Womb', C.pink, 540, 200, at('womb') - .05, T1);
  }

  // ---- S3: lungs full of fluid; oxygen comes from the placenta ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { bg: 'body', enter: 'wipe' });
    const lung = (x, flip) => {
      const l = g(c, { transform: `translate(${x} 700) scale(${flip} 1)` });
      el('path', { d: 'M20,-260 C100,-250 170,-120 170,60 C170,200 120,250 60,250 C20,250 10,200 10,120 L10,-240 Z', fill: '#ff8fb1' }, l);
      const fl = el('path', { d: 'M20,-120 L170,-120 L170,60 C170,200 120,250 60,250 C20,250 10,200 10,120 L10,-120 Z', fill: '#4fb3ff', opacity: .85 }, l);
      fin(fl, at('fluid') - .3, .4, .85);
      return l;
    };
    el('rect', { x: 528, y: 280, width: 24, height: 170, rx: 12, fill: '#ffb3c9' }, c);
    lung(560, 1); lung(520, -1);
    el('path', { d: 'M520,450 C520,500 470,520 470,520 M560,450 C560,500 610,520 610,520', fill: 'none', stroke: '#ffb3c9', 'stroke-width': 22, 'stroke-linecap': 'round' }, c);
    el('path', { d: 'M350,420 L350,980 L180,980 L180,420 Z', fill: C.night, opacity: 0 }, c);
    bubbles(c, 380, 700, 600, 940, T0, T1, 8);
    pill('Lungs: fluid', '#2f8cff', 540, 1500, at('fluid') - .05, T1);
    // placenta and an oxygen stream arriving from it
    const pl = g(c); el('ellipse', { cx: 150, cy: 1400, rx: 110, ry: 70, fill: '#c2185b' }, pl); el('ellipse', { cx: 165, cy: 1395, rx: 70, ry: 42, fill: '#e04a83' }, pl);
    pop(pl, 150, 1400, at('placenta') - .4);
    for (let k = 0; k < 3; k++) { const m = molecule(c, 0, 0, 14, 'o2'); const st = rig(m, 0, 0, { x: 230, y: 1360, s: 0 }); mv(st, { s: 1 }, at('oxygen') + k * .25, .2); mv(st, { x: 470 + k * 40, y: 1000 - k * 60 }, at('oxygen') + k * .25, 1.1, 'power1.inOut'); }
    pill('Placenta', C.pink, 230, 1650, at('placenta') - .05, T1);
  }

  // ---- S5: the popular idea: a yawn pulls oxygen into the blood (shown as an idea, then tested) ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'wipe' });
    const F = face(c, 540, 700, 190);
    yawn(F.mouth, at('yawn', 2) - .2, 1.6);
    for (let k = 0; k < 6; k++) { const m = molecule(c, 0, 0, 16, 'o2'); const sx = k % 2 ? 960 : 120, sy = 380 + k * 70; const st = rig(m, 0, 0, { x: sx, y: sy, s: 0 }); mv(st, { s: 1 }, at('oxygen', 2) - .5 + k * .1, .25); mv(st, { x: 540, y: 790, s: .3 }, at('oxygen', 2) - .2 + k * .12, .7, 'power2.in'); }
    pill('Popular idea', C.violet, 540, 330, at('popular') - .05, T1);
    pill('More oxygen?', C.pink, 540, 1480, at('oxygen', 2) - .05, T1);
  }

  // ---- S6: the test: pure oxygen, yawning unchanged ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const F = face(c, 430, 700, 170);
    el('path', { d: 'M430,790 C560,800 640,900 700,980', fill: 'none', stroke: '#9d97d8', 'stroke-width': 14, 'stroke-linecap': 'round' }, c);
    el('ellipse', { cx: 430, cy: 785, rx: 70, ry: 48, fill: '#bff2ff', opacity: .55 }, c);
    tank(c, 760, 1020, 330);
    pill('100% oxygen', '#1aa6c9', 820, 560, at('pure') - .05, T1);
    pill('Study, 1987', C.teal, 280, 380, T0 + .3, T1);
    const tA = at('kept'); yawn(F.mouth, tA - .4, .6, .35); yawn(F.mouth, at('before', 2) - .3, .5, .35);
    pill('Yawns: same', C.pink, 540, 1500, at('often') - .05, T1);
  }

  // ---- S7: carbon dioxide: faster breathing, no extra yawns ----
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'wipe' });
    for (let k = 0; k < 5; k++) { const m = molecule(c, 180 + k * 180, 330 + (k % 2) * 90, 22, 'co2'); pop(m, 180 + k * 180, 330 + (k % 2) * 90, T0 + .1 + k * .08); }
    // two gauges: breathing (rises), yawns (flat)
    const gauge = (x, lab, col) => { const gg = g(c); el('rect', { x: x - 70, y: 560, width: 140, height: 420, rx: 26, fill: '#2a2170' }, gg); K.label(gg, x, 1030, lab, { size: 40, fill: '#ece9ff' }); const bar = el('rect', { x: x - 50, y: 860, width: 100, height: 100, rx: 18, fill: col }, gg); return bar; };
    const b1 = gauge(360, 'breathing', C.cyan), b2 = gauge(720, 'yawns', C.pink);
    tl.fromTo(b1, { attr: { y: 860, height: 100 } }, { attr: { y: 610, height: 350 }, duration: .9, ease: 'back.out(1.4)', immediateRender: false }, at('sped') - .1);
    K.arrow(c, 360, 540, 360, 470, at('sped'), { col: C.yellow, w: 9 });
    pill('CO₂', '#5d5a75', 540, 1440, at('carbon') - .05, T1);
    ping(c, 720, 910, 30, 120, C.pink, at('yawns') - .05, .6, 5);
  }

  // ---- S8: exercise doubles breathing; yawns unchanged ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 800] });
    el('rect', { x: 60, y: 1000, width: 960, height: 14, rx: 7, fill: '#7a6fd6', opacity: .7 }, c);
    const runner = g(c); const P = K.person(runner, 470, 1000, 520, { shirt: C.orange });
    const rr = rig(P.body, 470, 760); mv(rr, { r: 10 }, T0, .4);
    K.loop(T0, T1, .5, q => { runner.setAttribute('transform', `translate(0 ${(-14 * Math.abs(Math.sin(Math.PI * q))).toFixed(1)})`); });
    for (let k = 0; k < 4; k++) el('rect', { x: 180 - k * 30, y: 600 + k * 70, width: 120 - k * 20, height: 12, rx: 6, fill: '#ece9ff', opacity: .5 }, c);
    pill('Exercise', C.orange, 280, 300, T0 + .1, at('unchanged') - .1, { out: true });
    pill('Breathing × 2', C.cyan, 760, 420, at('doubled') - .05, T1, { fg: C.ink });
    pill('Oxygen idea ✗', C.red, 280, 300, at('unchanged') + .2, T1);
    pill('Yawns: unchanged', C.pink, 540, 1480, at('unchanged') - .1, T1);
  }

  // ---- S9: the turn: heat ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'wipe' });
    const glow = el('circle', { cx: 540, cy: 700, r: 330, fill: C.orange, opacity: 0, filter: 'url(#glow)' }, c);
    fade(glow, 0, .55, at('heat') - .3, .5);
    brain(c, 520, 720, 1.6);
    const T = thermometer(c, 880, 980, 380, .3);
    tl.fromTo(T.f, { attr: { y: 980 - 380 * .3, height: 380 * .3 } }, { attr: { y: 980 - 380 * .75, height: 380 * .75 }, duration: .8, ease: 'power2.out', immediateRender: false }, at('heat') - .2);
    pill('Leading idea', C.violet, 540, 300, at('leading') - .05, T1);
    pill('Heat', C.orange, 540, 1440, at('heat') - .05, T1);
  }

  // ---- S10: jaw stretches wide, a deep breath comes in ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'zoom', focus: [560, 700] });
    const H = profile(c, 480, 600, 1.8);
    mv(H.jaw, { r: 18 }, at('stretches') - .1, .6, 'power2.out');
    mv(H.jaw, { r: 22 }, at('deep') - .1, .5, 'sine.inOut');
    for (let k = 0; k < 3; k++) { const a = el('path', { d: `M1030,${640 + k * 40} C920,${650 + k * 30} 800,${670 + k * 10} 712,${690}`, fill: 'none', stroke: '#bff2ff', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': '30 22', opacity: 0 }, c); fade(a, 0, .9, at('draws') - .1 + k * .1, .3); tl.fromTo(a, { attr: { 'stroke-dashoffset': 0 } }, { attr: { 'stroke-dashoffset': 260 }, duration: T1 - at('draws') + .3, ease: 'none', immediateRender: false }, at('draws')); }
    pill('Jaw stretch', C.teal, 280, 300, at('jaw') - .05, T1);
    pill('Deep breath', '#1aa6c9', 780, 1480, at('breath', 2) - .05, T1);
  }

  // ---- S11: warm blood out of the skull, cooler blood in ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'fade' });
    const H = profile(c, 480, 600, 1.8); mv(H.jaw, { r: 20 }, T0, .3);
    brain(c, 495, 515, .62, '#f7a8c4');
    const flow = (d, col, t) => { const f = el('path', { d, fill: 'none', stroke: col, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-dasharray': '26 26', opacity: 0 }, c); fade(f, 0, 1, t, .3); tl.fromTo(f, { attr: { 'stroke-dashoffset': 0 } }, { attr: { 'stroke-dashoffset': -400 }, duration: T1 - t + .3, ease: 'none', immediateRender: false }, t); };
    flow('M440,560 C415,660 425,780 435,960', C.red, at('warm') - .1);
    flow('M515,960 C525,780 545,660 540,560', '#4fb3ff', at('cooler') - .1);
    pill('Warm blood out', C.red, 270, 230, at('warm') - .05, T1);
    pill('Cooler blood in', '#2f8cff', 800, 1480, at('cooler') - .05, T1);
  }

  // ---- S12: rats with brain thermometers: up before the yawn, down after ----
  {
    const T0 = L(10), T1 = L(12), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const rat = g(c); rodent(rat, 470, 420, 1.6);
    slideIn(rat, 470, 420, T0 + .05, -700, 0, .6);
    el('line', { x1: 540, y1: 330, x2: 540, y2: 220, stroke: '#ece9ff', 'stroke-width': 6 }, rat);
    el('rect', { x: 500, y: 170, width: 80, height: 56, rx: 12, fill: '#5b52b5' }, rat);
    // schematic graph: brain temperature over time
    const GX = 140, GY = 900, GW = 800, GH = 260;
    el('line', { x1: GX, y1: GY, x2: GX + GW, y2: GY, stroke: '#9d97d8', 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
    el('line', { x1: GX, y1: GY, x2: GX, y2: GY - GH - 40, stroke: '#9d97d8', 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
    K.label(c, GX + 20, GY - GH - 50, 'brain temperature', { size: 32, fill: '#d6cdff', anchor: 'start' });
    const YX = GX + GW * .55;
    const line = el('path', { d: `M${GX},${GY - 70} L${GX + GW * .25},${GY - 80} C${GX + GW * .4},${GY - 100} ${GX + GW * .5},${GY - 200} ${YX},${GY - 220} C${GX + GW * .65},${GY - 210} ${GX + GW * .72},${GY - 90} ${GX + GW * .8},${GY - 80} L${GX + GW},${GY - 76}`, fill: 'none', stroke: C.orange, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': 1400, 'stroke-dashoffset': 1400 }, c);
    tl.fromTo(line, { attr: { 'stroke-dashoffset': 1400 } }, { attr: { 'stroke-dashoffset': 700 }, duration: at('yawned') - at('temperature') + .2, ease: 'none', immediateRender: false }, at('temperature') - .1);
    tl.fromTo(line, { attr: { 'stroke-dashoffset': 700 } }, { attr: { 'stroke-dashoffset': 0 }, duration: at('celsius', 1, true) - at('brought'), ease: 'none', immediateRender: false }, at('brought'));
    const mk = g(c); el('line', { x1: YX, y1: GY, x2: YX, y2: GY - GH - 20, stroke: C.pink, 'stroke-width': 4, 'stroke-dasharray': '10 10' }, mk); K.label(mk, YX, GY + 50, 'yawn', { size: 36, fill: C.pink });
    fin(mk, at('yawned') - .1);
    pill('Before: up', C.orange, 300, 1440, at('climbed') - .05, at('brought') - .05, { out: true });
    pill('After: −0.1 °C', '#2f8cff', 700, 1440, at('tenth') - .05, T1);
    mv(cm, cam(540, 960, 1.04), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S13: Arizona, passers-by shown pictures of yawning faces ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { bg: 'sky', enter: 'zoom', focus: [540, 760] });
    el('rect', { x: 0, y: 1000, width: 1080, height: 920, fill: '#e3a76b' }, c);
    el('rect', { x: 0, y: 1000, width: 1080, height: 40, fill: '#c98a50' }, c);
    cactus(c, 140, 1040, 300); cactus(c, 970, 1030, 220);
    K.sun(c, 900, 260, 70);
    const P = K.person(c, 360, 1020, 500, { shirt: C.violet });
    const card = g(c);
    el('rect', { x: 560, y: 400, width: 300, height: 360, rx: 24, fill: '#ffffff' }, card);
    el('rect', { x: 560, y: 400, width: 110, height: 360, rx: 20, fill: C.night, opacity: .08 }, card);
    const F = face(card, 710, 540, 80);
    slideIn(card, 710, 580, at('pictures') - .4, 600, 0, .5);
    yawn(F.mouth, at('yawning', 3) - .2, 1.2);
    pill('Arizona', C.orange, 540, 300, at('arizona') - .05, T1);
  }

  // ---- S14: winter vs summer: nearly twice as many yawned ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'wipe' });
    const GY = 1000, PX = 13;                       // 13 px per percentage point (true ratio 45 : 23.8)
    el('rect', { x: 120, y: GY, width: 840, height: 10, rx: 5, fill: '#7a6fd6', opacity: .7 }, c);
    const bar = (x, v, col, t) => { const b = el('rect', { x: x - 110, y: GY, width: 220, height: 0, rx: 22, fill: col }, c); tl.fromTo(b, { attr: { y: GY, height: 0 } }, { attr: { y: GY - v * PX, height: v * PX }, duration: .8, ease: 'back.out(1.3)', immediateRender: false }, t); };
    bar(330, 45.0, '#4fb3ff', at('winter') - .2);
    bar(750, 23.8, C.orange, at('summer') - .2);
    // season icons, lit from the right
    const flake = g(c); for (let k = 0; k < 3; k++) el('line', { x1: 330, y1: 260 - 60, x2: 330, y2: 260 + 60, stroke: '#e6f6ff', 'stroke-width': 12, 'stroke-linecap': 'round', transform: `rotate(${k * 60} 330 260)` }, flake);
    pop(flake, 330, 260, at('winter') - .1);
    const sn = g(c); K.sun(sn, 750, 560, 60); pop(sn, 750, 560, at('summer') - .1);
    pill('Winter 45%', '#2f8cff', 330, 1440, at('winter') - .05, T1);
    pill('22 °C', '#2a2170', 330, 1540, at('winter') + .1, T1, { size: 34 });
    pill('Summer 24%', C.orange, 750, 1440, at('summer') - .05, T1);
    pill('37 °C', '#2a2170', 750, 1540, at('heat', 2) - .05, T1, { size: 34 });
    pill('Nearly × 2', C.pink, 540, 1650, at('twice') - .05, T1);
  }

  // ---- S15: bigger brains, longer yawns ----
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const B = [[200, 760, .3], [470, 760, .6], [800, 740, 1.05]];
    B.forEach(([x, y, s], k) => { const b = g(c); brain(b, x, y, s); pop(b, x, y, at('brains') - .3 + k * .25, 0, .45); });
    K.arrow(c, 160, 1000, 940, 1000, at('longer'), { col: C.yellow, w: 10, d: .6 });
    pill('Bigger brain', C.pink, 540, 380, at('bigger') - .05, T1);
    pill('Mammals and birds', C.violet, 540, 1560, at('mammals') - .05, T1, { size: 34 });
    pill('Longer yawn', C.teal, 540, 1440, at('longer') - .05, T1);
  }

  // ---- S16: the timers: mouse under a second, people about six and a half ----
  {
    const T0 = L(15), T1 = L(17), { c } = scene(T0, T1, { enter: 'wipe' });
    const ms = g(c); rodent(ms, 260, 560, .9); slideIn(ms, 260, 560, T0 + .05, -500, 0, .5);
    const h1 = stopwatch(c, 270, 900, 130);
    const tA = at('under') - .3, tB = at('second', 1, true);
    mv(h1, { r: 0.8 * 36 }, tA, tB - tA, 'none');
    counter(270, 1440, T0 + .1, T1, 0, 0.8, tA, tB, v => v.toFixed(1) + ' s', C.teal);
    const pp = g(c); const F = face(pp, 790, 450, 110); slideIn(pp, 790, 500, at('people', 2) - .4, 500, 0, .5);
    yawn(F.mouth, at('people', 2) - .1, 1.6);
    const h2 = stopwatch(c, 800, 900, 130);
    const tC = at('takes') - .1, tD = at('seconds', 1, true);
    mv(h2, { r: 6.5 * 36 }, tC, tD - tC, 'none');
    counter(800, 1440, at('people', 2) - .2, T1, 0, 6.5, tC, tD, v => v.toFixed(1) + ' s', C.pink);
  }

  // ---- S17: critics: the mother's body sets the baby's temperature ----
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { bg: 'body', enter: 'wipe' });
    const W = womb(c, 600, 680, 300);
    yawn(W.mouth, T0 + .3, 1.2);
    const T = thermometer(c, 170, 1000, 420, .55);
    pop(T.g, 170, 800, at('mothers') - .2, 0, .45);
    K.arrow(c, 230, 760, 330, 700, at('keeps'), { col: C.yellow, w: 9 });
    pill('Critics', C.violet, 540, 260, at('critics') - .05, T1);
    pill("Mother sets the temperature", '#2a2170', 540, 1460, at('temperature', 2) - .3, T1, { size: 36 });
  }

  // ---- S18: supporters: the womb yawn as practice for later ----
  {
    const T0 = L(18), T1 = L(19), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const wg = g(c); const W = womb(wg, 290, 700, 200);
    yawn(W.mouth, at('womb', 3) - .2, 1.0, .4);
    K.arrow(c, 520, 700, 640, 700, at('practice') - .1, { col: C.yellow, w: 10 });
    const ad = g(c); const F = face(ad, 820, 640, 130);
    pop(ad, 820, 700, at('job') - .3, 0, .45);
    yawn(F.mouth, at('birth') - .3, 1.2);
    pill('Supporters', C.teal, 540, 260, at('supporters') - .05, T1);
    pill('Practice?', C.pink, 540, 1460, at('practice') - .05, T1);
  }

  // ---- S19 loop: back to the womb; still debated ----
  {
    const T0 = L(19), { c } = scene(T0, END, { bg: 'body', enter: 'zoom', focus: [540, 640] });
    s1(c, T0, END, false);
    pill('Still debated', C.violet, 540, 1460, at('settled') - .05, END + 1);
    const air = g(c); el('circle', { cx: 930, cy: 220, r: 66, fill: '#cfeeff', opacity: .9 }, air); K.label(air, 930, 236, 'air', { size: 42, fill: '#2f5f9e' });
    pop(air, 930, 220, at('breath', 4) - .25);
    cross(c, 930, 220, 78, at('breath', 4) + .05);
  }
})();
