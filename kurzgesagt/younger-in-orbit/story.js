// Explainer Atlas "Why Do Astronauts Come Home Slightly Younger?" (engine: kurzgesagt/engine/k.js). Every time is anchored to
// a narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band
// 1060-1240. Light comes from the right everywhere (dark side left). No agency insignia, no real logos.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  const fin = (node, t, d = .25, to = 1) => { node.setAttribute('opacity', 0); fade(node, 0, to, t, d); };   // hidden until t
  const arrow = (p, x0, y0, x1, y1, t, o) => { const a = K.arrow(p, x0, y0, x1, y1, t, o); fin(a, t, .05); return a; };
  K.emph('clocks', 'moving', 'gravity', 'speed', 'flips', 'GPS', 'cancel', 'younger');

  // ---------- local drawings (flat, lit from the right) ----------
  // a round clock face; returns { g, hand } where hand is a rig turning about the centre (r in degrees)
  function clock(p, x, y, r, { rim = C.teal, face = '#f4f1ff' } = {}) {
    const grp = g(p);
    el('circle', { cx: x - r * .06, cy: y + r * .08, r: r * 1.08, fill: C.ink, opacity: .35 }, grp);
    el('circle', { cx: x, cy: y, r: r * 1.08, fill: rim }, grp);
    el('circle', { cx: x, cy: y, r, fill: face }, grp);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, r0 = r * (i % 3 ? .82 : .74);
      el('line', { x1: x + Math.sin(a) * r0, y1: y - Math.cos(a) * r0, x2: x + Math.sin(a) * r * .92, y2: y - Math.cos(a) * r * .92, stroke: '#4b3f9a', 'stroke-width': Math.max(2, r * (i % 3 ? .03 : .06)), 'stroke-linecap': 'round' }, grp);
    }
    const hg = g(grp);
    el('rect', { x: x - r * .045, y: y - r * .78, width: r * .09, height: r * .86, rx: r * .045, fill: C.pink }, hg);
    el('circle', { cx: x, cy: y, r: r * .09, fill: '#2a1d6b' }, grp);
    el('path', { d: `M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r} A${r * .55},${r} 0 0 1 ${x},${y - r}Z`, fill: C.night, opacity: .14 }, grp);   // shade, left
    const hand = rig(hg, x, y);
    return { g: grp, hand };
  }
  // turn a clock hand: `deg` degrees between t and t + d (linear)
  const tick = (hand, deg, t, d) => mv(hand, { r: hand._last.r + deg }, t, d, 'none');
  // a flat space station: truss with four solar wings and a module stack; centre (x,y), width ~ 300 s
  function station(p, x, y, s = 1) {
    const st = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -150, y: -6, width: 300, height: 12, rx: 4, fill: '#cfc9f2' }, st);
    for (const sx of [-130, -95, 95, 130]) for (const sy of [-1, 1]) {
      el('rect', { x: sx - 14, y: sy < 0 ? -96 : 12, width: 28, height: 84, rx: 3, fill: '#3d5fd6' }, st);
      el('rect', { x: sx + 1, y: sy < 0 ? -96 : 12, width: 13, height: 84, rx: 3, fill: '#5f86ff' }, st);
      for (let k = 1; k < 6; k++) el('line', { x1: sx - 14, x2: sx + 14, y1: (sy < 0 ? -96 : 12) + k * 14, y2: (sy < 0 ? -96 : 12) + k * 14, stroke: '#2a3f9e', 'stroke-width': 2 }, st);
    }
    el('rect', { x: -50, y: -22, width: 100, height: 44, rx: 20, fill: '#e9e6ff' }, st);
    el('rect', { x: -50, y: -22, width: 40, height: 44, rx: 18, fill: '#b9b2e6' }, st);
    el('rect', { x: -16, y: -40, width: 32, height: 80, rx: 14, fill: '#f6f4ff' }, st);
    el('rect', { x: -16, y: -40, width: 13, height: 80, rx: 10, fill: '#c9c2ef' }, st);
    el('circle', { cx: 32, cy: 0, r: 6, fill: '#7fe7ff' }, st);
    return st;
  }
  // a flat navigation satellite: box body, two long panels, an antenna dish; centre (x,y)
  function satellite(p, x, y, s = 1) {
    const st = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -150, y: -4, width: 300, height: 8, fill: '#b9b2e6' }, st);
    for (const sx of [-1, 1]) {
      el('rect', { x: sx < 0 ? -160 : 60, y: -30, width: 100, height: 60, rx: 4, fill: '#3d5fd6' }, st);
      el('rect', { x: sx < 0 ? -160 : 60, y: -30, width: 100, height: 24, rx: 4, fill: '#5f86ff' }, st);
    }
    el('rect', { x: -42, y: -42, width: 84, height: 84, rx: 10, fill: '#ffc93b' }, st);
    el('rect', { x: -42, y: -42, width: 34, height: 84, rx: 8, fill: '#d99a1e' }, st);
    el('path', { d: 'M-20,42 Q0,74 20,42 Z', fill: '#f4f1ff' }, st);
    el('line', { x1: 0, y1: 42, x2: 0, y2: 66, stroke: '#f4f1ff', 'stroke-width': 4 }, st);
    return st;
  }
  // gravity field: faint concentric rings around a planet centre
  function field(p, cx, cy, r0, n = 5, step = 70) {
    const f = g(p);
    for (let i = 0; i < n; i++) el('circle', { cx, cy, r: r0 + (i + 1) * step, fill: 'none', stroke: '#9d8cff', 'stroke-width': 5, opacity: (.42 - i * .07).toFixed(2), 'stroke-dasharray': '4 16', 'stroke-linecap': 'round' }, f);
    return f;
  }
  function speedLines(p, x, y, t0, t1, n = 5, len = 220) {    // streaks trailing to the right of a body moving left
    for (let i = 0; i < n; i++) {
      const yy = y - 60 + i * 30, ln = el('line', { x1: x, y1: yy, x2: x + len, y2: yy, stroke: '#cfc9ff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0 }, p);
      K.loop(t0, t1, .5, q => { ln.setAttribute('opacity', (.6 * Math.sin(Math.PI * q)).toFixed(2)); ln.setAttribute('x1', (x + 40 + q * 120).toFixed(1)); ln.setAttribute('x2', (x + 40 + q * 120 + len * (1 - q * .5)).toFixed(1)); }, i * .09);
    }
  }

  // ---------- S1 (and the loop): the station over a huge Earth; a ground clock and a station clock ----------
  const ST1 = [600, 560];
  function s1(c, t0, t1) {
    planet(c, 540, 2350, 1080, BODY.earth);
    const sg = g(c); station(sg, ST1[0], ST1[1], 1.15);
    const astro = g(sg); K.person(astro, ST1[0] + 120, ST1[1] - 120, 110, { skin: '#f4f2ff', shirt: '#e9e6ff', pants: '#cfcaf0', hair: '#7fd0ff' });
    const sr = rig(sg, ST1[0], ST1[1]); mv(sr, { x: -90, r: -2 }, t0, t1 - t0, 'none');
    const ck1 = clock(c, 250, 1460, 110, { rim: C.teal }), ck2 = clock(c, 820, 860, 110, { rim: C.pink });
    K.label(c, 250, 1640, 'Earth', { size: 40 }); K.label(c, 820, 1020, 'Station', { size: 40 });
    tick(ck1.hand, (t1 - t0) * 60, t0, t1 - t0); tick(ck2.hand, (t1 - t0) * 57, t0, t1 - t0);   // station hand lags
    return { sg };
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    pill('on the station', C.violet, 540, 260, at('station'), T1, { out: true });
    pill('younger?', C.pink, 820, 640, at('younger') - .05, T1, { out: true });
  }

  // ---- S2: clocks do not tick at the same rate: three clocks, three speeds ----
  {
    const T0 = L(1), T1 = L(2), { c } = scene(T0, T1, { enter: 'zoom', focus: [820, 860] });
    const ks = [[220, 640, 52], [540, 760, 60], [860, 640, 66]].map(([x, y, rate], i) => {
      const k = clock(c, x, y, 130, { rim: [C.teal, C.violet, C.pink][i] }); pop(k.g, x, y, T0 + .05 + i * .12, 0, .4);
      tick(k.hand, (T1 - T0 + .4) * rate, T0, T1 - T0 + .4); return k;
    });
    pill('Not the same rate', C.teal, 540, 1000, at('rate') - .1, T1);
  }

  // ---- S3: a moving clock ticks slower ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: 60, y: 980, width: 960, height: 10, rx: 5, fill: '#7a6fd6', opacity: .7 }, c);
    const still = clock(c, 240, 520, 120, { rim: C.teal });
    K.label(c, 240, 700, 'still', { size: 40 });
    const mg = g(c), mov = clock(mg, 640, 820, 120, { rim: C.pink });
    el('rect', { x: 520, y: 950, width: 240, height: 26, rx: 13, fill: '#5b52b5' }, mg);
    for (const wx of [560, 720]) el('circle', { cx: wx, cy: 978, r: 18, fill: '#2a1d6b' }, mg);
    const mr = rig(mg, 640, 820, { x: 160 }); mv(mr, { x: -40 }, T0, T1 - T0 + .2, 'none');
    speedLines(g(mg), 760, 820, at('moving'), T1, 5, 160);
    tick(still.hand, (T1 - T0 + .3) * 90, T0, T1 - T0 + .3); tick(mov.hand, (T1 - T0 + .3) * 45, T0, T1 - T0 + .3);
    pill('Speed: slower', C.pink, 720, 560, at('slower') - .05, T1);
  }

  // ---- S4: gravity slows clocks too: a lower clock behind a higher one ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 900] });
    planet(c, 540, 2250, 1100, { ...BODY.earth, haloOp: .3 });
    field(c, 540, 2250, 1100, 4, 160);
    const hi = clock(c, 760, 400, 105, { rim: C.teal }), lo = clock(c, 300, 870, 105, { rim: C.pink });
    pop(hi.g, 760, 400, T0 + .1, 0, .4); pop(lo.g, 300, 870, T0 + .2, 0, .4);
    arrow(c, 460, 820, 460, 980, at('gravity') + .1, { col: '#9d8cff', w: 8, head: 24 });
    tick(hi.hand, (T1 - T0 + .3) * 80, T0, T1 - T0 + .3); tick(lo.hand, (T1 - T0 + .3) * 55, T0, T1 - T0 + .3);
    pill('Lower: slower', C.pink, 300, 680, at('lower') - .05, T1);
    pill('Higher: faster', C.teal, 760, 220, at('higher') - .05, T1);
  }

  // ---- S5: the 2010 lab test: two clocks on a bench, one lifted one foot ----
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#241a5e' }, c);
    el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: 'url(#haze)' }, c);
    el('rect', { x: 100, y: 1000, width: 880, height: 40, rx: 10, fill: '#8f88d6' }, c);
    el('rect', { x: 100, y: 1000, width: 880, height: 14, rx: 7, fill: '#b3adf0' }, c);
    for (const lx of [150, 900]) el('rect', { x: lx, y: 1040, width: 30, height: 420, fill: '#5b52b5' }, c);
    const a = clock(c, 330, 880, 100, { rim: C.teal });
    const bg2 = g(c), b = clock(bg2, 750, 880, 100, { rim: C.violet });
    el('rect', { x: 690, y: 985, width: 120, height: 15, rx: 6, fill: '#ffc93b' }, bg2);
    const br = rig(bg2, 750, 880); mv(br, { y: -230 }, at('height') - .2, .9, 'power2.inOut');
    const ruler = g(c); el('rect', { x: 900, y: 770, width: 14, height: 230, rx: 7, fill: '#ffc93b' }, ruler);
    for (let i = 0; i <= 6; i++) el('rect', { x: 880, y: 770 + i * 38, width: 20, height: 5, fill: '#ffc93b' }, ruler);
    fin(ruler, at('height'));
    tick(a.hand, (T1 - T0 + .3) * 60, T0, T1 - T0 + .3); tick(b.hand, (T1 - T0 + .3) * 66, T0, T1 - T0 + .3);
    pill('2010', C.teal, 330, 420, at('lab') + .1, T1);
    pill('33 cm ≈ 1 foot', C.pink, 800, 560, at('foot') - .1, T1);
    mv(cm, cam(540, 850, 1.05, 540, 850), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S6: the station: speed (L05-L07) ----
  {
    const T0 = L(5), T1 = L(8), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    planet(c, 540, 2150, 1000, BODY.earth);
    const sg = g(c); station(sg, 540, 620, 1.2);
    const sr = rig(sg, 540, 620, { x: 160 }); mv(sr, { x: -40 }, T0, T1 - T0, 'none');
    const ck = clock(c, 820, 900, 95, { rim: C.pink }); pop(ck.g, 820, 900, at('board') - .4, 0, .4);
    const icons = g(c);
    fin(icons, at('both'));
    pill('speed', C.pink, 300, 300, at('both'), at('races'), { out: true });
    pill('gravity', C.violet, 780, 300, at('both') + .15, at('races'), { out: true });
    speedLines(c, 760, 620, at('races'), T1, 6, 260);
    arrow(c, 420, 400, 200, 400, at('races') + .1, { col: C.yellow, w: 10 });
    pill('28,000 km/h', C.teal, 540, 300, at('28000') - .05, T1);
    tick(ck.hand, 200, at('board') - .4, at('slows', 2) - at('board') + .4); tick(ck.hand, 40, at('slows', 2), T1 - at('slows', 2) + .3);
    pill('slower', C.pink, 820, 740, at('slows', 2), T1);
    mv(cm, cam(540, 700, 1.06, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S7: close to Earth, gravity still 90%: a small push the other way (L08-L09) ----
  {
    const T0 = L(8), T1 = L(10), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    planet(c, 540, 1400, 430, BODY.earth);
    field(c, 540, 1400, 430, 3, 55);
    const orbit = el('circle', { cx: 540, cy: 1400, r: 457, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '3 14', opacity: .6 }, c);
    const sg = g(c); station(sg, 540, 943, .3);
    pill('≈ 400 km up', C.teal, 540, 800, at('close') - .05, T1);
    pill('≈ 90% gravity', C.violet, 540, 400, at('nine') - .05, T1);
    const ck = clock(c, 860, 560, 85, { rim: C.pink }); pop(ck.g, 860, 560, at('height', 2) - .3, 0, .4);
    tick(ck.hand, 30, at('height', 2) - .3, T1 - at('height', 2) + .5);
    arrow(c, 860, 760, 860, 690, at('speeds'), { col: C.teal, w: 8, head: 24 });
    pill('a little faster', C.teal, 290, 560, at('little') - .1, T1);
    mv(cm, cam(540, 900, 1.04, 540, 900), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S8: tug of war: speed wins, -25 microseconds a day (L10) ----
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const bar = g(c);
    el('rect', { x: 120, y: 720, width: 840, height: 60, rx: 30, fill: '#2a1d6b' }, bar);
    const red = el('rect', { x: 540, y: 720, width: 0, height: 60, rx: 30, fill: C.pink }, bar);
    const blue = el('rect', { x: 540, y: 720, width: 0, height: 60, rx: 30, fill: C.teal }, bar);
    K.tl.fromTo(red, { attr: { x: 540, width: 0 } }, { attr: { x: 160, width: 380 }, duration: .7, ease: 'power2.out', immediateRender: false }, at('speed', 2) - .1);
    K.tl.fromTo(blue, { attr: { width: 0 } }, { attr: { width: 52 }, duration: .7, ease: 'power2.out', immediateRender: false }, at('speed', 2) + .1);
    el('rect', { x: 534, y: 690, width: 12, height: 120, rx: 6, fill: '#fff' }, bar);
    K.label(c, 300, 660, 'speed: slower', { size: 38, fill: '#ffd1e3' }); K.label(c, 800, 660, 'gravity: faster', { size: 38, fill: '#b9fff1' });
    pop(bar, 540, 750, T0 + .05, .3, .4);
    const sg = g(c); station(sg, 540, 450, .9); pop(sg, 540, 450, T0 + .1, 0, .45);
    counter(540, 940, at('behind', 2) - .2, T1, 0, -25, at('behind', 2), at('day', 1, true), v => (v < -.5 ? '−' : '') + Math.abs(Math.round(v)) + ' µs a day', C.pink);
  }

  // ---- S10: zoom out: the result flips higher up; GPS orbit (L11-L12) ----
  const E10 = [540, 680];
  {
    const T0 = L(11), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    // true scale: Earth radius 6,371 km = 100 px; station 400 km up (r 106); GPS about 20,000 km up (r 414)
    planet(c, E10[0], E10[1], 100, BODY.earth);
    el('circle', { cx: E10[0], cy: E10[1], r: 106, fill: 'none', stroke: C.pink, 'stroke-width': 4, 'stroke-dasharray': '3 10', opacity: .9 }, c);
    const gps = el('circle', { cx: E10[0], cy: E10[1], r: 414, fill: 'none', stroke: C.yellow, 'stroke-width': 4, 'stroke-dasharray': '3 12', opacity: .85 }, c);
    fin(gps, at('climb'), .4, .85);
    const st = g(c); station(st, E10[0] + 75, E10[1] - 75, .12);
    const sat = g(c); satellite(sat, E10[0] + 250, E10[1] - 330, .6);
    const sr = rig(sat, E10[0] + 250, E10[1] - 330, { s: 0 }); mv(sr, { s: 1 }, at('gps') - .1, .45, 'back.out(2)');
    pill('flips', C.pink, 540, 1400, at('flips') - .05, at('gps') - .1, { out: true });
    pill('GPS ≈ 20,000 km up', C.yellow, 540, 1400, at('gps') - .05, T1, { fg: '#2a1d6b' });
    pill('14,000 km/h', C.teal, 860, 200, at('half') - .05, T1);
    mv(cm, cam(540, 680, 1.04, 540, 680), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S11: GPS clocks run ahead +38 microseconds a day (L13) ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'zoom', focus: [840, 500] });
    planet(c, 180, 1650, 300, BODY.earth);
    const sat = g(c); satellite(sat, 640, 500, 1.6);
    const ck = clock(c, 760, 860, 100, { rim: C.yellow }); pop(ck.g, 760, 860, T0 + .1, 0, .4);
    tick(ck.hand, (T1 - T0 + .3) * 110, T0, T1 - T0 + .3);
    pill('gravity wins', C.violet, 360, 860, at('wins', 2) - .05, T1);
    counter(540, 260, at('ahead') - .3, T1, 0, 38, at('ahead'), at('day', 2, true), v => '+' + Math.round(v) + ' µs a day', C.teal);
  }

  // ---- S12: engineers tune the satellite clocks to tick slower before launch (script line 15) ----
  {
    const T0 = L(14), T1 = L(15), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -200, y: 1000, width: 1480, height: 1200, fill: '#3b2f86' }, c);
    el('rect', { x: 300, y: 940, width: 480, height: 60, rx: 12, fill: '#8f88d6' }, c);
    el('rect', { x: 300, y: 940, width: 200, height: 60, rx: 12, fill: '#6f66c0' }, c);
    const sat = g(c); satellite(sat, 540, 640, 2.2);
    const ck = clock(c, 540, 640, 70, { rim: C.yellow });
    const dial = g(c), DX = 860, DY = 640;
    el('circle', { cx: DX, cy: DY, r: 90, fill: '#2a1d6b' }, dial);
    el('path', { d: `M${DX - 70},${DY + 30} A76,76 0 1 1 ${DX + 70},${DY + 30}`, fill: 'none', stroke: '#5b52b5', 'stroke-width': 14, 'stroke-linecap': 'round' }, dial);
    const knob = g(dial); el('circle', { cx: DX, cy: DY, r: 46, fill: '#f4f1ff' }, knob); el('rect', { x: DX - 6, y: DY - 44, width: 12, height: 38, rx: 6, fill: C.pink }, knob);
    pop(dial, DX, DY, at('engineers') - .1, 0, .4);
    const kr = rig(knob, DX, DY, { r: 40 }); mv(kr, { r: -50 }, at('tune'), .8, 'power2.inOut');
    tick(ck.hand, (T1 - T0 + .3) * 40, T0, T1 - T0 + .3);
    pill('tuned slower', C.pink, 860, 450, at('slower', 2) - .05, T1);
    pill('before launch', C.teal, 540, 1420, at('launch') - .1, T1);
    mv(cm, cam(600, 700, 1.04, 600, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S13: the break-even ring at about 3,200 km (L15-L16), true scale ----
  {
    const T0 = L(15), T1 = L(17), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const E = [540, 700], R = 200;            // 6,371 km = 200 px: station 400 km -> 213 px, 3,200 km -> 300 px
    const ring = el('circle', { cx: E[0], cy: E[1], r: R * 1.5, fill: C.yellow, opacity: 0 }, c);
    fade(ring, 0, .12, at('cancel') - .1, .4);
    planet(c, E[0], E[1], R, BODY.earth);
    const line = el('circle', { cx: E[0], cy: E[1], r: R * 1.5, fill: 'none', stroke: C.yellow, 'stroke-width': 6, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round', opacity: 0 }, c);
    fade(line, 0, 1, at('cancel') - .1, .3);
    el('circle', { cx: E[0], cy: E[1], r: R * 1.063, fill: 'none', stroke: C.pink, 'stroke-width': 3, 'stroke-dasharray': '3 10', opacity: .9 }, c);
    const st = g(c); station(st, E[0] - 150, E[1] - 150, .16);
    const sat = g(c); satellite(sat, 900, 220, .45); fin(sat, at('above', 2) - .2);
    arrow(c, E[0] + 150, E[1] + 150, E[0] + 212, E[1] + 212, at('cancel') + .2, { col: C.yellow, w: 6, head: 20 });
    pill('≈ 3,200 km up', C.yellow, 640, 1000, at('3200') - .05, T1, { fg: '#2a1d6b' });
    pill('below: behind', C.pink, 290, 1400, at('behind', 3) - .05, T1);
    pill('above: ahead', C.teal, 790, 1400, at('ahead', 2) - .05, T1);
    mv(cm, cam(540, 820, 1.02, 540, 820), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S14 loop: back to the first composition, now with the answer ----
  {
    const T0 = L(17), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 700] });
    s1(c, T0, END);
    counter(540, 260, T0 + .1, END + 1, 0, .009, at('nine', 2), at('second', 3, true), v => v.toFixed(3) + ' s younger', C.pink);
  }
})();
