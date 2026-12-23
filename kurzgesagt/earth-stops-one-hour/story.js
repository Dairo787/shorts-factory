// Explainer Atlas "If Earth Stopped Spinning for an Hour" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; labels stay out of the caption band 1060-1240.
// East is to the right: the visible face of the globe turns left to right. Light comes from the right.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('easy', 'pretend', 'gravity', 'east', 'sound', 'oceans', 'poles', 'again', 'stop');

  // ---- local drawings (flat, dark side on the left) ----
  function tree(p, x, y, h) {                      // a round-topped tree, base at (x,y)
    const t = g(p), u = h / 100;
    el('rect', { x: x - 5 * u, y: y - 45 * u, width: 10 * u, height: 45 * u, rx: 3 * u, fill: '#6b3f2a' }, t);
    el('circle', { cx: x, cy: y - 68 * u, r: 32 * u, fill: '#2fbf7a' }, t);
    el('circle', { cx: x - 10 * u, cy: y - 66 * u, r: 26 * u, fill: C.night, opacity: .22 }, t);
    el('circle', { cx: x + 12 * u, cy: y - 80 * u, r: 10 * u, fill: '#fff', opacity: .18 }, t);
    return t;
  }
  function rock(p, x, y, w) {
    const r = g(p);
    el('path', { d: `M${x - w / 2},${y} Q${x - w * .45},${y - w * .5} ${x - w * .05},${y - w * .55} Q${x + w * .45},${y - w * .5} ${x + w / 2},${y} Z`, fill: '#9c93c9' }, r);
    el('path', { d: `M${x - w / 2},${y} Q${x - w * .45},${y - w * .5} ${x - w * .05},${y - w * .55} L${x - w * .1},${y} Z`, fill: C.night, opacity: .3 }, r);
    return r;
  }
  function house(p, x, y, w) {                     // a small house, base centre at (x,y)
    const hs = g(p);
    el('rect', { x: x - w / 2, y: y - w * .7, width: w, height: w * .7, rx: 6, fill: '#f2e6c9' }, hs);
    el('rect', { x: x - w / 2, y: y - w * .7, width: w * .35, height: w * .7, fill: C.night, opacity: .2 }, hs);
    el('path', { d: `M${x - w * .62},${y - w * .66} L${x},${y - w * 1.15} L${x + w * .62},${y - w * .66} Z`, fill: C.red }, hs);
    el('rect', { x: x + w * .08, y: y - w * .38, width: w * .22, height: w * .38, rx: 4, fill: '#7a4a2e' }, hs);
    return hs;
  }
  function cloud(p, x, y, s) {
    const cg = g(p);
    for (const [dx, dy, r] of [[-40, 6, 30], [0, -10, 40], [42, 4, 30], [0, 14, 30]]) el('circle', { cx: x + dx * s, cy: y + dy * s, r: r * s, fill: '#eef2ff' }, cg);
    el('ellipse', { cx: x - 20 * s, cy: y + 18 * s, rx: 50 * s, ry: 14 * s, fill: C.night, opacity: .12 }, cg);
    return cg;
  }
  function spinArrow(p, cx, cy, rx, ry, col = C.yellow) {   // an arc over the globe, pointing east (right)
    const a = g(p);
    el('path', { d: `M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx * .92},${cy - ry * .35}`, fill: 'none', stroke: col, 'stroke-width': 12, 'stroke-linecap': 'round' }, a);
    el('path', { d: 'M0,0 L-34,-21 L-34,21 Z', fill: col, transform: `translate(${cx + rx * .98} ${cy - ry * .12}) rotate(62)` }, a);
    return a;
  }
  function equator(p, cx, cy, r) {
    return el('ellipse', { cx, cy, rx: r, ry: r * .14, fill: 'none', stroke: C.yellow, 'stroke-width': 5, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round', opacity: .85 }, p);
  }
  function streaks(p, x0, x1, ys, t0, t1, { col = '#dff6ff', len = 140, period = .7, w = 7, op = .75 } = {}) {   // wind lines flowing east
    for (const [k, y] of ys.entries()) {
      const ln = el('line', { x1: x0, y1: y, x2: x0, y2: y, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', opacity: 0 }, p);
      K.loop(t0, t1, period, q => {
        const x = x0 + (x1 - x0 + len) * q - len;
        ln.setAttribute('x1', x.toFixed(1)); ln.setAttribute('x2', (x + len).toFixed(1));
        ln.setAttribute('opacity', (op * Math.sin(Math.PI * q)).toFixed(3));
      }, (k * .37) % period);
      K.show(ln, t0, t1 + .3);
    }
  }

  // ---- S1 (and the loop): Earth turning, a tiny person on the equator; "1 hour" ----
  const E1 = [540, 680], R1 = 340;
  function s1(c, t0, t1, freezeAt) {
    const E = planet(c, E1[0], E1[1], R1, BODY.earth);
    equator(E.body, E1[0], E1[1], R1);
    const land = rig(E.land, 0, 0);
    if (freezeAt) { mv(land, { x: 70 }, t0, freezeAt - t0, 'none'); mv(land, { x: 76 }, freezeAt, .18, 'power3.out'); }
    else mv(land, { x: 60 }, t0, t1 - t0, 'none');
    spinArrow(c, E1[0], E1[1] - R1 - 40, R1 * .8, 90);
    const pg = g(E.land); K.person(pg, E1[0] + 120, E1[1] + 4, 70, { shirt: C.pink });
    return { E, land, pg };
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    const s = s1(c, 0, T1, at('easy'));
    ping(c, E1[0], E1[1], R1, R1 + 120, '#ffffff', at('easy'), .5, 6);
    pill('1 hour', C.teal, 540, 1400, at('hour'), T1, { size: 52 });
  }

  // ---- S2: the person on the equator; 1,670 km/h; the air moves along ----
  {
    const T0 = L(1), T1 = L(3), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [E1[0] + 200, E1[1] - 40] });
    // speed lines in the far background: the whole scene moves east, so the stars stream west (left)
    streaks(c, 1100, -60, [240, 330, 520, 640, 760], T0, T1 + .2, { col: '#b6aaff', len: 90, period: .55, w: 4, op: .55 });
    planet(c, 540, 2700, 1800, { ...BODY.earth, haloOp: .25, night: .35 });
    tree(c, 230, 905, 230);
    house(c, 830, 902, 150);
    K.person(c, 540, 905, 300, { shirt: C.pink });
    pill('Equator', C.violet, 540, 990, T0 + .3, T1, { size: 34 });
    counter(540, 300, at('ground') - .1, T1, 0, 1670, at('ground'), at('1670', 1, true), v => Math.round(v).toLocaleString('en-US') + ' km/h', C.teal);
    const cl = g(c); cloud(cl, 330, 500, 1.1); cloud(cl, 800, 560, .9);
    pop(cl, 540, 530, at('air') - .1, 0, .45);
    pill('Air moves with you', C.pink, 540, 420, at('air'), T1, { size: 36 });
    mv(cm, cam(540, 760, 1.05, 540, 760), T0 + .6, T1 - T0, 'sine.inOut');
  }

  // ---- S3: pretend: the solid planet freezes ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'wipe' });
    const E = planet(c, 540, 800, 330, BODY.earth);
    const land = rig(E.land, 0, 0); mv(land, { x: 50 }, T0, at('freezes') - T0, 'none'); mv(land, { x: 55 }, at('freezes'), .15, 'power3.out');
    const ice = el('circle', { cx: 540, cy: 800, r: 330, fill: '#bfe9ff', opacity: 0 }, c);
    fade(ice, 0, .32, at('freezes'), .25);
    const ring = el('circle', { cx: 540, cy: 800, r: 352, fill: 'none', stroke: '#bfe9ff', 'stroke-width': 10, opacity: 0 }, c);
    fade(ring, 0, .9, at('freezes'), .2);
    ping(c, 540, 800, 330, 470, '#bfe9ff', at('freezes'), .6, 7);
    const sa = spinArrow(c, 540, 430, 270, 80); fade(sa, 1, 0, at('freezes'), .2);
    pill('Pretend', C.violet, 540, 250, at('pretend'), T1);
    pill('Spin: 0', '#2a6fdb', 540, 1330, at('freezes') + .05, T1);
  }

  // ---- S4: nobody is thrown into space: gravity holds ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 900] });
    planet(c, 540, 1560, 560, { ...BODY.earth, haloOp: .3 });
    const pp = g(c); K.person(pp, 540, 1002, 240, { shirt: C.pink });
    const hop = rig(pp, 540, 1000); mv(hop, { y: -60 }, at('flies') - .1, .35, 'power2.out'); mv(hop, { y: 0 }, at('flies') + .25, .4, 'bounce.out');
    const up = g(c); el('line', { x1: 540, y1: 700, x2: 540, y2: 330, stroke: '#ffffff', 'stroke-width': 6, 'stroke-dasharray': '3 16', 'stroke-linecap': 'round', opacity: .6 }, up);
    el('path', { d: 'M500,370 L580,450 M580,370 L500,450', stroke: C.red, 'stroke-width': 14, 'stroke-linecap': 'round' }, up);
    fade(up, 0, 1, at('space') - .1, .2);
    for (const x of [330, 750]) K.arrow(c, x, 640, x, 930, at('gravity'), { col: C.yellow, w: 12, head: 36 });
    pill('Gravity', '#c98a00', 540, 250, at('gravity') - .05, T1);
  }

  // ---- S5: the ground stops; everything loose slides east ----
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    el('rect', { x: 0, y: 1000, width: 1080, height: 920, fill: '#3fae6a' }, c);
    el('rect', { x: 0, y: 1000, width: 1080, height: 26, fill: '#56c77f' }, c);
    const loose = g(c);
    tree(loose, 200, 1004, 300); house(loose, 470, 1002, 190); K.person(loose, 690, 1004, 260, { shirt: C.pink }); rock(loose, 880, 1004, 130);
    const sl = rig(loose, 540, 1000); mv(sl, { x: 1300, r: 0 }, at('sliding') - .1, T1 - at('sliding') + .3, 'power1.in');
    streaks(c, -60, 1100, [700, 820, 930], at('sliding'), T1, { col: '#ffffff', len: 160, period: .45, w: 6, op: .8 });
    pill('East →', C.teal, 540, 330, at('east') - .05, T1);
    pill('Old speed', C.pink, 540, 470, at('old') - .05, T1, { size: 36 });
  }

  // ---- S6: faster than sound: two bars, true to scale ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const BASE = 980, K1 = .4;
    el('rect', { x: 120, y: BASE, width: 840, height: 8, rx: 4, fill: '#7a6fd6', opacity: .7 }, c);
    const bars = [[330, 1225, C.lilac], [750, 1670, C.yellow]];
    for (const [x, v, col] of bars) {
      const b = el('rect', { x: x - 90, y: BASE, width: 180, height: 0, rx: 18, fill: col }, c);
      const t = x === 750 ? T0 + .1 : at('faster') - .1;
      K.tl.fromTo(b, { attr: { y: BASE, height: 0 } }, { attr: { y: BASE - v * K1, height: v * K1 }, duration: .6, ease: 'power2.out', immediateRender: false }, t);
    }
    pill('Equator: 1,670 km/h', C.teal, 750, BASE - 1670 * K1 - 60, T0 + .3, T1, { size: 34 });
    pill('Sound: 1,225 km/h', C.violet, 330, BASE - 1225 * K1 - 60, at('faster') + .2, T1, { size: 34 });
  }

  // ---- S7: the air keeps going: a wind about four times the record gust ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'wipe' });
    const E = planet(c, 540, 620, 280, BODY.earth);
    el('circle', { cx: 540, cy: 620, r: 280, fill: '#bfe9ff', opacity: .25 }, c);
    streaks(c, 140, 960, [420, 500, 580, 660, 740, 820], T0 + .1, T1, { col: '#ffffff', len: 190, period: .5, w: 8, op: .85 });
    const X0 = 150, KK = .45, Y1 = 1420, Y2 = 1560;   // 408 km/h unit blocks vs the 1,670 km/h bar
    for (let i = 0; i < 4; i++) {
      const b = el('rect', { x: X0 + i * 408 * KK, y: Y1 - 34, width: 408 * KK - 8, height: 68, rx: 16, fill: C.cyan }, c);
      pop(b, X0 + i * 408 * KK + 90, Y1, at('four') + i * .14, 0, .35);
    }
    const big = el('rect', { x: X0, y: Y2 - 34, width: 0, height: 68, rx: 16, fill: C.yellow }, c);
    K.tl.fromTo(big, { attr: { width: 0 } }, { attr: { width: 1670 * KK }, duration: .6, ease: 'power2.out', immediateRender: false }, at('wind') - .1);
    pill('Record gust: 408 km/h', C.violet, 540, 1320, at('strongest'), T1, { size: 34 });
    pill('Wind: 1,670 km/h', C.teal, 540, 1680, at('wind'), T1, { size: 34 });
    pill('× 4', C.pink, 880, 980, at('four'), T1, { size: 48 });
  }

  // ---- S8: the oceans keep moving east ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 900], bg: 'sky' });
    el('path', { d: 'M760,1920 L760,900 Q860,860 1080,880 L1080,1920 Z', fill: '#3fae6a' }, c);
    el('path', { d: 'M760,1920 L760,900 Q800,885 840,880 L840,1920 Z', fill: C.night, opacity: .18 }, c);
    tree(c, 950, 884, 130);
    const sea = g(c);
    el('path', { d: 'M-500,1920 L-500,1000 L80,1000 Q260,1000 380,820 Q430,740 500,760 Q560,780 600,900 Q640,1000 720,1000 L720,1920 Z', fill: '#2f8cff' }, sea);
    el('path', { d: 'M380,820 Q430,740 500,760 Q560,780 600,900 Q540,820 470,830 Q420,840 380,820 Z', fill: '#e6f6ff' }, sea);
    el('path', { d: 'M-500,1060 L720,1060 L720,1920 L-500,1920 Z', fill: '#1f5fc4', opacity: .55 }, sea);
    for (const [x, y] of [[-120, 1400], [260, 1520], [-300, 1640]]) K.arrow(sea, x, y, x + 220, y, T0 + .2, { col: '#bfe9ff', w: 10, head: 30 });
    const sw = rig(sea, 540, 960); mv(sw, { x: 160 }, T0, T1 - T0 + .3, 'power1.in');
    streaks(c, 0, 800, [700, 780], at('oceans'), T1, { col: '#ffffff', len: 140, period: .5, w: 6, op: .7 });
    pill('Oceans → east', '#1f6fe0', 540, 400, at('oceans') - .05, T1);
  }

  // ---- S9: speed by latitude: 1,670 at the equator, 837 at 60 N, near 0 at the pole ----
  {
    const T0 = L(9), T1 = L(12), CX = 540, CY = 900, R = 400, { c } = scene(T0, T1, { enter: 'wipe' });
    const E = planet(c, CX, CY, R, { ...BODY.earth, night: .6 });
    const y60 = CY - R * Math.sin(Math.PI / 3), w60 = R * Math.cos(Math.PI / 3);
    el('ellipse', { cx: CX, cy: CY, rx: R, ry: R * .12, fill: 'none', stroke: C.yellow, 'stroke-width': 5, 'stroke-dasharray': '4 14', opacity: .9 }, c);
    const l60 = el('ellipse', { cx: CX, cy: y60, rx: w60, ry: w60 * .12, fill: 'none', stroke: '#ffffff', 'stroke-width': 5, 'stroke-dasharray': '4 14', opacity: 0 }, c);
    fade(l60, 0, .9, at('sixty') - .1, .2);
    const KA = .27;                                   // arrow length per km/h, same scale for both
    K.arrow(c, CX - 1670 * KA / 2, CY - 45, CX + 1670 * KA / 2, CY - 45, T0 + .3, { col: C.yellow, w: 12, head: 34 });
    K.arrow(c, CX - 837 * KA / 2, y60 - 35, CX + 837 * KA / 2, y60 - 35, at('sixty'), { col: '#ffffff', w: 12, head: 34 });
    pill('Equator: 1,670 km/h', C.teal, CX, CY + 75, T0 + .3, T1, { size: 34 });
    pill('60° N: 837 km/h', C.violet, CX, y60 + 70, at('sixty'), T1, { size: 34 });
    const pole = g(c); K.person(pole, CX, CY - R + 4, 80, { shirt: C.pink });
    pop(pole, CX, CY - R, at('poles') - .1, 0, .4);
    pill('Pole: ≈ 0', C.pink, CX, CY - R - 150, at('poles'), T1, { size: 34 });
  }

  // ---- S10: the rest of the hour: the Sun hangs still ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'zoom', focus: [720, 520], bg: 'sky' });
    K.sun(c, 760, 520, 90);
    el('path', { d: 'M0,1460 Q300,1400 560,1440 Q820,1480 1080,1430 L1080,1920 L0,1920 Z', fill: '#3fae6a' }, c);
    tree(c, 860, 1452, 190);
    const ck = g(c, { transform: 'translate(290 520)' });
    el('circle', { r: 120, fill: '#f4f2ff' }, ck); el('circle', { r: 120, fill: 'none', stroke: '#3b3285', 'stroke-width': 10 }, ck);
    el('circle', { cx: -30, r: 112, fill: C.night, opacity: .12 }, ck);
    for (let i = 0; i < 12; i++) el('rect', { x: -4, y: -108, width: 8, height: 20, rx: 3, fill: '#3b3285', transform: `rotate(${i * 30})` }, ck);
    const hand = el('rect', { x: -6, y: -96, width: 12, height: 100, rx: 6, fill: C.pink }, ck);
    const hr = rig(hand, 0, 0); mv(hr, { r: 360 }, T0 + .1, T1 - T0, 'none');
    el('circle', { r: 12, fill: '#3b3285' }, ck);
    counter(290, 760, T0 + .1, T1, 0, 60, T0 + .1, T1 - .2, v => Math.round(v) + ' min', C.teal, { ease: 'none' });
    pill('Sun stays put', '#d98a00', 760, 760, at('sun') - .05, T1);
  }

  // ---- S11: the spin switches back on: everything at rest gets the jolt again (the stop, run backwards) ----
  {
    const T0 = L(13), T1 = L(15), { c } = scene(T0, T1, { enter: 'wipe' });
    const E = planet(c, 540, 620, 300, BODY.earth);
    const ice = el('circle', { cx: 540, cy: 620, r: 300, fill: '#bfe9ff', opacity: .3 }, c);
    fade(ice, .3, 0, at('switches'), .25);
    const land = rig(E.land, 0, 0); mv(land, { x: 70 }, at('switches'), T1 - at('switches'), 'power1.out');
    const sa = spinArrow(c, 540, 280, 250, 70); fade(sa, 0, 1, at('switches'), .2);
    const JOLT = at('jolt');
    ping(c, 540, 620, 300, 440, '#ffffff', JOLT, .6, 7);
    // ground strip: it jumps east (right) under the things resting on it, which are left behind and tip west
    const GY = 1730, gr = g(c);
    el('rect', { x: -400, y: GY, width: 1900, height: 330, fill: '#3fae6a' }, gr);
    el('rect', { x: -400, y: GY, width: 1900, height: 22, fill: '#56c77f' }, gr);
    for (let i = 0; i < 12; i++) el('rect', { x: -380 + i * 160, y: GY + 60, width: 70, height: 14, rx: 7, fill: '#2f8f57' }, gr);
    const gst = rig(gr, 540, GY); mv(gst, { x: 330 }, JOLT - .05, .5, 'power3.out');
    const ob = g(c); tree(ob, 300, GY + 4, 200); house(ob, 560, GY + 2, 140); K.person(ob, 780, GY + 4, 190, { shirt: C.pink });
    const ost = rig(ob, 540, GY); mv(ost, { r: -9, x: -40 }, JOLT, .45, 'back.out(2)');
    pill('Spin back on', C.teal, 540, 1330, at('switches'), at('same') - .1, { out: true });
    pill('Same speed: 1,670 km/h', C.violet, 540, 1330, at('same'), T1, { size: 34 });
    pill('Jolt #2', C.pink, 880, 990, at('again', 1), T1);
    pill('Stop, run backwards', C.teal, 540, 1440, at('backwards') - .1, T1, { size: 34 });
  }

  // ---- S12 loop: back to the first composition; the hour was never the problem; the stop was ----
  {
    const T0 = L(15), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 680] });
    s1(c, T0, END, at('stop', 4));
    ping(c, E1[0], E1[1], R1, R1 + 140, '#ffffff', at('stop', 4), .6, 7);
    pill('1 hour', C.teal, 540, 1400, T0 + .05, at('stop', 4) - .1, { out: true, size: 52 });
    pill('The stop', C.pink, 540, 1400, at('stop', 4), END + 1, { size: 52 });
  }
})();
