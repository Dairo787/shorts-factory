// Explainer Atlas "How Many Times Has the Moon Been Hit?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills and key drawings stay out of the
// caption band 1060-1240. Light from the right on every object (dark side left). No characters, no logos, no insignia.
'use strict';
(() => {
  const { at, lineStart: L, lineEnd: LE, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur, tl = K.tl;
  K.emph('researcher', 'lava', 'plates', 'air', 'flash', 'splotches', 'scars');

  const NIGHT = '#170f4a', DUST = '#bcb5d8', DUST_D = '#8d86b0', MARE = '#6e6796';
  const MOONP = { ...BODY.moon, draw: null, night: .45 };

  // ---- local drawings ----
  // a flat crater: lit from the right, so the inner LEFT wall is bright and the inner right wall is in shadow
  function crater(p, x, y, r, { rim = true } = {}) {
    const c = g(p);
    if (rim) el('circle', { cx: x, cy: y, r: r * 1.18, fill: '#e9e5fb', opacity: .45 }, c);
    el('circle', { cx: x, cy: y, r, fill: '#7f78a6' }, c);
    el('circle', { cx: x - r * .22, cy: y, r: r * .8, fill: '#aaa3cc' }, c);
    return c;
  }
  // crater positions inside a disc of radius R (deterministic)
  function spots(n, R, minr, maxr) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = K.rnd() * Math.PI * 2, d = Math.sqrt(K.rnd()) * R * .92, r = minr + Math.pow(K.rnd(), 2.2) * (maxr - minr);
      out.push([Math.cos(a) * d, Math.sin(a) * d, r]);
    }
    return out;
  }
  // the Moon with craters that pop in one by one between t0 and t1; returns { pl, land }
  function crateredMoon(c, cx, cy, r, list, t0, t1, { pre = 0 } = {}) {
    const pl = planet(c, cx, cy, r, MOONP);
    list.forEach(([dx, dy, rr], i) => {
      const k = crater(pl.land, cx + dx * r, cy + dy * r, rr * r);
      if (i >= pre) pop(k, cx + dx * r, cy + dy * r, t0 + (t1 - t0) * (i - pre) / Math.max(1, list.length - pre), 0, .3);
    });
    return pl;
  }
  // a streaking space rock from A to B arriving at time t
  function streak(p, A, B, t, d = .45, col = '#ffe2a8') {
    const grp = g(p), ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    const tail = el('path', { d: 'M-120,0 L-8,-9 L-8,9 Z', fill: col, opacity: .55 }, grp);
    el('circle', { cx: 0, cy: 0, r: 11, fill: '#d8cbb0' }, grp); el('circle', { cx: -3, cy: 2, r: 8, fill: '#8f8170' }, grp);
    const st = rig(grp, 0, 0, { x: A[0], y: A[1], r: ang, s: 0 });
    mv(st, { s: 1 }, t - d, .08); mv(st, { x: B[0], y: B[1] }, t - d, d, 'power1.in'); mv(st, { s: 0 }, t, .06);
    return grp;
  }
  function dome(p, x, y, s = 1) {                       // a plain telescope dome (no markings); base centre at (x,y)
    const d = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -50, y: -34, width: 100, height: 36, rx: 6, fill: '#6f68b8' }, d);
    el('rect', { x: 10, y: -34, width: 40, height: 36, rx: 6, fill: '#9d96e0' }, d);
    el('path', { d: 'M-50,-32 A50,50 0 0 1 50,-32 Z', fill: '#e4e0ff' }, d);
    el('path', { d: 'M-50,-32 A50,50 0 0 1 -8,-81 L-8,-32 Z', fill: '#b3acde' }, d);
    el('rect', { x: -6, y: -96, width: 14, height: 60, rx: 4, fill: '#3b3285', transform: 'rotate(28 0 -40)' }, d);
    return d;
  }
  function orbiter(p, x, y, s = 1) {                    // a plain box spacecraft with one solar panel and a camera barrel
    const o = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -170, y: -18, width: 110, height: 36, rx: 4, fill: '#3e5bd6' }, o);
    for (let i = 0; i < 4; i++) el('rect', { x: -166 + i * 27, y: -14, width: 22, height: 28, rx: 2, fill: '#5b7cff' }, o);
    el('rect', { x: -60, y: -4, width: 20, height: 8, fill: '#9d96c0' }, o);
    el('rect', { x: -40, y: -40, width: 80, height: 80, rx: 10, fill: '#d8d2f2' }, o);
    el('rect', { x: -40, y: -40, width: 34, height: 80, rx: 8, fill: NIGHT, opacity: .25 }, o);
    el('rect', { x: -14, y: 38, width: 28, height: 26, rx: 6, fill: '#4a4380' }, o);
    el('circle', { cx: 0, cy: 66, r: 9, fill: '#7fe9ff' }, o);
    return o;
  }
  function ground(p, y, col = DUST, dark = DUST_D) {    // grey lunar ground from y down, a faint far horizon band
    const grp = g(p);
    el('rect', { x: -60, y, width: 1200, height: 1960 - y, fill: col }, grp);
    el('rect', { x: -60, y, width: 1200, height: 26, fill: '#d8d2ee' }, grp);
    for (const [x, yy, r] of [[120, y + 160, 40], [860, y + 110, 28], [400, y + 380, 55], [980, y + 520, 44], [200, y + 640, 30]]) el('ellipse', { cx: x, cy: yy, rx: r, ry: r * .35, fill: dark, opacity: .55 }, grp);
    return grp;
  }

  // ---- S1 (and the loop): the Moon, craters popping onto its face ----
  const M1 = [540, 700], R1 = 330, LIST1 = spots(46, 1, .03, .13);
  function s1(c, t0, t1) {
    const pl = crateredMoon(c, M1[0], M1[1], R1, LIST1, t0 + .1, t1 - .2);
    const land = rig(pl.land, 0, 0); mv(land, { x: -26 }, t0, t1 - t0, 'none');   // the Moon turns slowly
    return pl;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    for (const [k, tt] of [[0, .3], [1, .75], [2, 1.2]]) streak(c, [1100, 120 + k * 90], [700 - k * 60, 560 + k * 120], tt + .4);
    pill('hits: ?', C.pink, 540, 250, Math.max(1.05, at('moon')), T1, { out: true });
  }

  // ---- S2: one researcher traces rims by hand ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: M1 });
    const pl = planet(c, 540, 2100, 1500, { ...MOONP, haloOp: .2, night: .25 });
    const CR = [[330, 760, 120], [720, 700, 90], [560, 930, 70], [840, 900, 55], [200, 980, 60]];
    CR.forEach(([x, y, r]) => crater(pl.land, x, y + 0, r));
    // dashed tracing rings that draw themselves, with a pen dot running round each rim
    const t0 = at('tracing') - .3, t1 = LE(1);
    CR.slice(0, 4).forEach(([x, y, r], i) => {
      const a = t0 + (t1 - t0) * i / 4, d = (t1 - t0) / 4, circ = 2 * Math.PI * r * 1.2;
      const ring = el('circle', { cx: x, cy: y, r: r * 1.2, fill: 'none', stroke: C.yellow, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': `${circ} ${circ}`, 'stroke-dashoffset': circ, transform: `rotate(-90 ${x} ${y})` }, c);
      tl.fromTo(ring, { attr: { 'stroke-dashoffset': circ } }, { attr: { 'stroke-dashoffset': 0 }, duration: d, ease: 'none', immediateRender: false }, a);
      const pen = el('circle', { cx: x, cy: y - r * 1.2, r: 13, fill: '#fff' }, c); K.show(pen, a, a + d);
      const p = { q: 0 }; tl.fromTo(p, { q: 0 }, { q: 1, duration: d, ease: 'none', immediateRender: false, onUpdate: () => { const an = -Math.PI / 2 + p.q * Math.PI * 2; pen.setAttribute('cx', (x + Math.cos(an) * r * 1.2).toFixed(1)); pen.setAttribute('cy', (y + Math.sin(an) * r * 1.2).toFixed(1)); } }, a);
    });
    pill('Robbins, 2019', C.teal, 540, 330, at('researcher') - .05, T1);
    pill('traced by hand', C.pink, 760, 480, at('hand') - .05, T1);
    mv(cm, cam(540, 850, 1.06, 540, 800), T0 + .4, T1 - T0, 'sine.inOut');
  }

  // ---- S3: the census fills the Moon with rings; 1.3 million, then past 2 million ----
  {
    const T0 = L(2), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const LIST3 = spots(150, 1, .018, .09), SMALL = spots(220, 1, .006, .018);
    const pl = crateredMoon(c, 540, 720, 310, LIST3, at('holds'), at('craters', 2, true));
    SMALL.forEach(([dx, dy, rr], i) => {
      const x = 540 + dx * 310, y = 720 + dy * 310, k = crater(pl.land, x, y, rr * 310, { rim: false });
      pop(k, x, y, at('smaller') + (LE(3) - at('smaller')) * i / SMALL.length, 0, .25);
    });
    counter(540, 260, T0 + .05, L(3), 0, 1.3e6, at('holds'), at('million', 1, true), v => (v / 1e6).toFixed(1) + ' million', C.teal);
    pill('≥ 1 km wide', C.violet, 820, 420, at('large') - .05, L(3), { out: true });
    counter(540, 260, L(3), T1, 1.3e6, 2e6, at('smaller'), at('million', 2, true), v => Math.round(v).toLocaleString('en-US') + (v >= 2e6 - 1 ? '+' : ''), C.pink);
    pill('smaller ones too', C.violet, 280, 420, at('smaller') - .05, T1);
    mv(cm, cam(600, 640, 1.35, 540, 700), L(3), T1 - L(3), 'sine.inOut');
  }

  // ---- S4: ancient lava flooded over old craters (ghost rings under the dark seas) ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const pl = planet(c, 540, 700, 330, MOONP);
    spots(40, 1, .03, .1).forEach(([dx, dy, rr]) => crater(pl.land, 540 + dx * 330, 700 + dy * 330, rr * 330));
    const GH = [[440, 600, 60], [520, 690, 45], [640, 560, 50], [600, 800, 40], [420, 800, 36]];
    const maria = g(pl.land);
    GH.forEach(([x, y, r]) => crater(maria, x, y, r));
    const lava = g(pl.land);
    for (const [x, y, rx, ry] of [[470, 640, 130, 95], [630, 600, 95, 80], [540, 790, 150, 80]]) el('ellipse', { cx: x, cy: y, rx, ry, fill: MARE }, lava);
    const lv = rig(lava, 540, 700, { s: 0 }); mv(lv, { s: 1 }, at('ancient') - .2, at('buried') - at('ancient') + .4, 'power2.out');
    const ghosts = g(pl.land);
    GH.forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#d9d4f5', 'stroke-width': 4, 'stroke-dasharray': '10 12', opacity: .75 }, ghosts));
    K.show(ghosts, at('buried'), T1 + .3);
    pill('buried by lava', C.orange, 540, 250, at('lava') - .05, T1);
  }

  // ---- S5: Earth is the bigger target (Moon drawn under a third of Earth's width); under 200 craters known ----
  {
    const T0 = L(5), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const E = [470, 760], ER = 300, MR = 81, MP = [900, 330];
    planet(c, E[0], E[1], ER, BODY.earth);
    planet(c, MP[0], MP[1], MR, BODY.moon);
    for (let k = 0; k < 6; k++) streak(c, [-60 + k * 30, 200 + k * 110], [E[0] - 120 + k * 30, E[1] - 180 + k * 70], at('target') + .1 + k * .28);
    pill('bigger target', C.teal, 470, 330, at('target') - .05, L(6), { out: true });
    const SITES = [[-.5, -.3], [.2, -.55], [.55, .1], [-.2, .35], [.35, .5], [-.65, .2], [.0, -.05]];
    SITES.forEach(([dx, dy], i) => { const x = E[0] + dx * ER, y = E[1] + dy * ER, d = el('circle', { cx: x, cy: y, r: 13, fill: C.yellow, stroke: '#fff', 'stroke-width': 4 }, c); pop(d, x, y, at('fewer') + i * .12, 0, .3); });
    pill('< 200 known', C.pink, 540, 200, at('hundred') - .05, T1);
    mv(cm, cam(E[0], E[1], 1.18, 540, 700), L(6) - .1, .9, 'power2.inOut');
  }

  // ---- S6: weather and water wear an Earth crater down ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 800], bg: 'sky' });
    el('rect', { x: -60, y: 760, width: 1200, height: 1200, fill: '#4fb86a' }, c);
    el('rect', { x: -60, y: 760, width: 1200, height: 24, fill: '#73d487' }, c);
    const bowl = g(c);
    el('path', { d: 'M120,800 Q250,650 380,760 L700,760 Q830,650 960,800 Z', fill: '#5cc277' }, bowl);
    el('ellipse', { cx: 540, cy: 840, rx: 400, ry: 110, fill: '#3c8f52' }, bowl);
    el('ellipse', { cx: 500, cy: 846, rx: 330, ry: 82, fill: '#2f7a45' }, bowl);
    const bw = rig(bowl, 540, 800); mv(bw, { sy: .25, sx: 1.08 }, at('wear') - .3, T1 - at('wear') + .2, 'power1.inOut');
    for (const [x, y, s] of [[300, 360, 1.3], [760, 300, 1.1]]) {
      const cl = g(c);
      for (const [dx, dy, r] of [[-60, 10, 44], [0, -12, 60], [64, 8, 46], [10, 26, 46]]) el('circle', { cx: x + dx * s, cy: y + dy * s, r: r * s, fill: '#eef3ff' }, cl);
      for (const [dx, dy, r] of [[-60, 18, 40], [0, 4, 48]]) el('circle', { cx: x + dx * s, cy: y + dy * s, r: r * s, fill: '#c7d3ef', opacity: .6 }, cl);
      slideIn(cl, x, y, T0 + .05, x > 540 ? 500 : -500, 0, .6);
      const drops = g(c);
      for (let i = 0; i < 14; i++) el('line', { x1: x - 90 + (i % 7) * 30, y1: y + 80 + (i > 6 ? 60 : 0), x2: x - 100 + (i % 7) * 30, y2: y + 120 + (i > 6 ? 60 : 0), stroke: '#8fd0ff', 'stroke-width': 6, 'stroke-linecap': 'round' }, drops);
      K.loop(at('water') - .1, T1 + .3, .5, q => drops.setAttribute('transform', `translate(${(-8 * q).toFixed(1)} ${(120 * q).toFixed(1)})`));
      K.show(drops, at('water') - .1, T1 + .3);
    }
    pill('erosion', C.teal, 540, 560, at('weather') + .05, T1);
  }

  // ---- S7: Earth's shifting crust carries the ground (and the crater) down ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -60, y: 820, width: 1200, height: 1100, fill: '#e0663c' }, c);          // hot rock below
    el('rect', { x: -60, y: 820, width: 1200, height: 40, fill: '#ff8a3d', opacity: .6 }, c);
    const left = g(c);
    el('rect', { x: -400, y: 640, width: 960, height: 180, rx: 12, fill: '#8a5a3c' }, left);
    el('rect', { x: -400, y: 640, width: 960, height: 24, rx: 10, fill: '#4fb86a' }, left);
    el('ellipse', { cx: 300, cy: 650, rx: 90, ry: 20, fill: '#2f7a45' }, left);
    el('path', { d: 'M196,646 Q222,616 250,640 L350,640 Q378,616 404,646 Z', fill: '#5cc277' }, left);
    const right = g(c);
    el('rect', { x: 560, y: 600, width: 700, height: 220, rx: 12, fill: '#a06a44' }, right);
    el('rect', { x: 560, y: 600, width: 700, height: 24, rx: 10, fill: '#4fb86a' }, right);
    el('rect', { x: 560, y: 600, width: 30, height: 220, fill: NIGHT, opacity: .2 }, right);
    const lr = rig(left, 540, 730); mv(lr, { x: 260, y: 150, r: 14 }, at('drifting') - .2, T1 - at('drifting') + .3, 'power1.inOut');
    K.arrow(c, 180, 520, 420, 560, at('drifting'), { col: C.yellow, w: 10 });
    pill('drifting plates', C.violet, 540, 330, at('plates') - .05, T1);
    pill('recycled', C.pink, 800, 470, at('recycle') - .05, T1);
  }

  // ---- S8: the Moon: no air, so no wind or rain ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    ground(c, 900);
    crater(c, 300, 1400, 90); crater(c, 780, 1550, 130);
    planet(c, 840, 300, 70, BODY.earth);
    const icons = [[330, 620, 'wind'], [750, 620, 'cloud']];
    icons.forEach(([x, y, kind], i) => {
      const ic = g(c);
      el('circle', { cx: x, cy: y, r: 120, fill: '#2a1f6e', stroke: '#fff', 'stroke-width': 6, opacity: .95 }, ic);
      if (kind === 'cloud') {
        for (const [dx, dy, r] of [[-34, 0, 30], [0, -16, 40], [36, 2, 30]]) el('circle', { cx: x + dx, cy: y + dy, r, fill: '#eef3ff' }, ic);
        for (let k = 0; k < 3; k++) el('line', { x1: x - 30 + k * 30, y1: y + 44, x2: x - 38 + k * 30, y2: y + 74, stroke: '#8fd0ff', 'stroke-width': 7, 'stroke-linecap': 'round' }, ic);
      } else {
        for (let k = 0; k < 3; k++) el('path', { d: `M${x - 70},${y - 36 + k * 36} L${x + 30},${y - 36 + k * 36} q30,0 30,-22`, fill: 'none', stroke: '#eef3ff', 'stroke-width': 9, 'stroke-linecap': 'round' }, ic);
      }
      el('line', { x1: x - 85, y1: y + 85, x2: x + 85, y2: y - 85, stroke: C.red, 'stroke-width': 16, 'stroke-linecap': 'round' }, ic);
      pop(ic, x, y, (i ? at('rain') : at('wind')) - .05, 0, .4);
    });
    pill('no air', C.pink, 540, 330, at('air') - .05, T1);
  }

  // ---- S9: no plates drift beneath the Moon's surface: one whole shell, no seams ----
  {
    const T0 = L(10), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const P = [540, 720], R = 320;
    const pl = planet(c, P[0], P[1], R, MOONP);
    spots(36, 1, .03, .1).forEach(([dx, dy, rr]) => crater(pl.land, P[0] + dx * R, P[1] + dy * R, rr * R));
    // a small Earth beside it with plate seams, for contrast
    const eg = g(c); const ep = planet(eg, 230, 300, 85, BODY.earth);
    for (const d of ['M150,270 Q220,290 310,260', 'M200,220 Q230,310 210,390', 'M250,330 Q290,350 320,320']) el('path', { d, fill: 'none', stroke: C.yellow, 'stroke-width': 5, 'stroke-dasharray': '10 8' }, ep.land);
    pop(eg, 230, 300, T0 + .1, 0, .4);
    ping(c, P[0], P[1], R * .9, R * 1.15, '#eeeaff', at('plates', 2), .8, 8);
    pill('no plates', C.teal, 540, 1330, at('plates', 2) - .05, T1);
    mv(cm, cam(560, 760, 1.08, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S10: a dent lands and stays put while time spins by ----
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    ground(c, 700);
    const x = 540, y = 900, k = crater(c, x, y, 150);
    pop(k, x, y, at('dent') - .05, 0, .35); ping(c, x, y, 40, 260, '#fff', at('dent') - .05, .6, 6);
    const dialO = g(c), dial = g(dialO, { transform: 'translate(540 420)' });
    el('circle', { cx: 0, cy: 0, r: 110, fill: '#2a1f6e', stroke: '#fff', 'stroke-width': 8 }, dial);
    for (let i = 0; i < 12; i++) el('rect', { x: -4, y: -100, width: 8, height: 18, rx: 4, fill: '#fff', transform: `rotate(${i * 30})` }, dial);
    const hand = el('rect', { x: -6, y: -86, width: 12, height: 92, rx: 6, fill: C.yellow }, dial);
    K.loop(at('stays') - .2, T1 + .3, .4, q => hand.setAttribute('transform', `rotate(${(q * 360).toFixed(1)})`));
    pop(dialO, 540, 420, T0 + .1, 0, .4);
    pill('stays put', C.pink, 820, 640, at('stays') - .05, T1);
  }

  // ---- S11: footprints in the grey dust, still there ----
  {
    const T0 = L(12), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    ground(c, 520);
    const boot = (x, y, rot, t) => {
      const bo = g(c), b = g(bo, { transform: `translate(${x} ${y}) rotate(${rot})` });
      el('rect', { x: -34, y: -80, width: 68, height: 160, rx: 32, fill: '#8d86b0' }, b);
      for (let i = 0; i < 7; i++) el('rect', { x: -26, y: -66 + i * 20, width: 52, height: 8, rx: 4, fill: '#a7a0c8' }, b);
      el('rect', { x: 8, y: -80, width: 26, height: 160, rx: 12, fill: '#6f6896', opacity: .5 }, b);   // shadowed inner right wall
      pop(bo, x, y, t, 0, .3);
    };
    const t0 = T0 + .2, t1 = at('still') - .1;
    [[300, 1740, -14], [460, 1590, -8], [360, 1430, -14], [520, 960, -8], [420, 810, -14], [580, 660, -8]].forEach(([x, y, r], i) => boot(x, y, r, t0 + (t1 - t0) * i / 6));
    pill('paths still seen', C.teal, 780, 420, at('still') - .05, T1);
    mv(cm, cam(480, 1000, 1.08, 540, 900), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S12: the hits have not stopped (rocks streak at the Moon), then 2013: a telescope on Earth sees a flash on its night side ----
  {
    const T0 = L(13), T1 = L(15), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const earth = g(c); planet(earth, 540, 2250, 1250, { ...BODY.earth, night: .85 });
    const er = rig(earth, 540, 1500, { y: 700 }); mv(er, { y: 0 }, L(14) - .1, .7, 'power2.out');
    const dm = g(c); dome(dm, 480, 1010, 1.5); pop(dm, 480, 1010, L(14) + .35, 0, .4);
    const mp = planet(c, 700, 420, 190, MOONP);
    spots(20, 1, .04, .12).forEach(([dx, dy, rr]) => crater(mp.land, 700 + dx * 190, 420 + dy * 190, rr * 190));
    for (let k = 0; k < 5; k++) {
      const B = [700 + 120 * Math.cos(-1.2 + k * .55), 420 + 120 * Math.sin(-1.2 + k * .55)];
      streak(c, [1120, 900 + k * 60], B, at('hits') + .15 + k * .22);
      ping(c, B[0], B[1], 8, 60, '#fff3c4', at('hits') + .15 + k * .22, .5, 5);
    }
    mv(cm, cam(700, 560, 1.35, 540, 700), T0, 0.01); mv(cm, cam(540, 760, 1, 540, 760), L(14) - .2, .8, 'power2.inOut');
    const F = [610, 470];
    K.dots(c, [505, 880], [F[0] - 10, F[1] + 40], at('telescope'), at('flash') - .1, { n: 20, r: 4, op: .5 });
    const fl = g(c); el('circle', { cx: F[0], cy: F[1], r: 60, fill: '#fff6c8', opacity: .55, filter: 'url(#glow)' }, fl); el('circle', { cx: F[0], cy: F[1], r: 16, fill: '#fff' }, fl);
    const fr = rig(fl, F[0], F[1], { s: 0 }); mv(fr, { s: 1.3 }, at('flash') - .05, .2, 'power3.out'); mv(fr, { s: .5 }, at('flash') + .4, .8, 'power2.out');
    twinkle(c, F[0], F[1], 50, at('flash'), '#fff6c8');
    pill('2013', C.teal, 300, 300, at('twenty') - .05, T1);
    pill('night side', C.violet, 820, 700, at('night') - .05, T1);
  }

  // ---- S13: a small space rock slams in; months later an orbiting camera finds the fresh crater, 18 m wide ----
  {
    const T0 = L(15), T1 = L(17), { c } = scene(T0, T1, { enter: 'zoom', focus: [610, 470] });
    ground(c, 760);
    const X = [540, 960], hit = at('slammed') + .15;
    const rays = g(c);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; el('line', { x1: X[0], y1: X[1], x2: X[0] + Math.cos(a) * 330, y2: X[1] + Math.sin(a) * 110, stroke: '#eeeaff', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: .55 }, rays); }
    fade(rays, 0, 1, hit, .3);
    streak(c, [1100, 120], X, hit, .6);
    ping(c, X[0], X[1], 20, 320, '#fff6c8', hit, .7, 8); twinkle(c, X[0], X[1] - 20, 70, hit, '#fff6c8');
    const k = crater(c, X[0], X[1], 80); pop(k, X[0], X[1], hit, 0, .3);
    pill('30–40 cm rock', C.orange, 540, 330, at('rock') - .05, L(16), { out: true });
    const ob = g(c); orbiter(ob, 0, 0, 1.2);
    const os = rig(ob, 0, 0, { x: -260, y: 330 }); mv(os, { x: 1300, y: 300 }, L(16), T1 - L(16) + .2, 'none');
    const beamL = el('path', { d: `M0,0 L-70,600 L70,600 Z`, fill: '#7fe9ff', opacity: .16 }, c);
    K.upd(() => beamL.setAttribute('transform', `translate(${os.x.toFixed(1)} ${(os.y + 80).toFixed(1)})`));
    K.show(beamL, at('camera') - .1, at('wide') + .3);
    ping(c, X[0], X[1], 60, 200, C.yellow, at('fresh'), .6, 6);
    pill('18 m wide', C.pink, 540, 560, at('eighteen') - .05, T1);
  }

  // ---- S14: before-and-after photo pairs ----
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 960] });
    const frame = (x, after) => {
      const f = g(c);
      el('rect', { x: x - 200, y: 500, width: 400, height: 400, rx: 18, fill: '#fff' }, f);
      el('rect', { x: x - 184, y: 516, width: 368, height: 368, rx: 8, fill: DUST }, f);
      for (const [dx, dy, r] of [[-90, -100, 30], [80, 90, 44], [110, -80, 20], [-100, 110, 24]]) crater(f, x + dx, 700 + dy, r, { rim: false });
      if (after) { const k = crater(f, x + 10, 690, 26); pop(k, x + 10, 690, at('same') - .1, 0, .35); ping(c, x + 10, 690, 10, 90, C.yellow, at('same') - .1, .6, 6); }
      label(f, x, 960, after ? 'after' : 'before');
      slideIn(f, x, 700, T0 + (after ? .3 : .1), after ? 700 : -700, 0, .55);
    };
    const label = (p, x, y, t) => K.label(p, x, y, t, { size: 46, weight: 700 });
    frame(300, false); frame(780, true);
  }

  // ---- S15: 222 brand-new craters ----
  {
    const T0 = L(18), T1 = L(19), { c } = scene(T0, T1, { enter: 'wipe' });
    const P = [540, 720], R = 300, pl = planet(c, P[0], P[1], R, MOONP);
    spots(30, 1, .03, .1).forEach(([dx, dy, rr]) => crater(pl.land, P[0] + dx * R, P[1] + dy * R, rr * R));
    const NEW = spots(60, 1, .012, .012), tA = at('found', 2), tB = LE(18);
    NEW.forEach(([dx, dy], i) => { const x = P[0] + dx * R, y = P[1] + dy * R, d = el('circle', { cx: x, cy: y, r: 7, fill: C.yellow }, c); pop(d, x, y, tA + (tB - tA) * i / NEW.length, 0, .25); });
    counter(540, 250, T0 + .05, T1, 0, 222, tA, tB, v => Math.round(v) + ' new craters', C.pink);
    pill('about 7 years of photos', C.violet, 540, 1320, at('brandnew') - .05, T1);
  }

  // ---- S16: blasts throw out debris: faint splotches around a new crater ----
  {
    const T0 = L(19), T1 = L(20), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    ground(c, 560);
    const X = [540, 900];
    crater(c, X[0], X[1], 70);
    const tD = at('debris') - .1;
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + .1, d = 180 + (i % 3) * 110, x = X[0] + Math.cos(a) * d, y = X[1] + Math.sin(a) * d * .55;
      const pt = el('circle', { cx: X[0], cy: X[1], r: 8, fill: '#f4f1ff' }, c);
      tl.fromTo(pt, { attr: { cx: X[0], cy: X[1] }, opacity: 1 }, { attr: { cx: x, cy: y }, opacity: 0, duration: .6, ease: 'power2.out', immediateRender: false }, tD + (i % 3) * .08);
      const sp = el('ellipse', { cx: x, cy: y, rx: 34 + (i % 4) * 8, ry: 14 + (i % 3) * 4, fill: '#eeeaff', opacity: 0 }, c);
      tl.fromTo(sp, { opacity: 0 }, { opacity: .45, duration: .3, immediateRender: false }, at('splotches') - .3 + (i % 5) * .06);
    }
    pill('47,000+ splotches', C.teal, 540, 330, at('splotches') - .05, T1);
  }

  // ---- S17: the spray of debris stirs the top layer: top 2 cm in about 81,000 years ----
  {
    const T0 = L(20), T1 = L(21), { c } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -60, y: 620, width: 1200, height: 1400, fill: '#6f6896' }, c);      // deeper soil
    const top = g(c);
    el('rect', { x: -60, y: 560, width: 1200, height: 180, fill: DUST }, top);
    for (let i = 0; i < 44; i++) {
      const x = 20 + (i * 97) % 1040, y = 590 + (i * 53) % 130, r = 9 + (i % 4) * 4;
      const gr = el('circle', { cx: x, cy: y, r, fill: i % 3 ? '#d8d2ee' : '#9d96c0' }, top);
      K.loop(at('stirs') - .1, T1 + .3, 1.1 + (i % 5) * .2, q => gr.setAttribute('transform', `translate(${(14 * Math.sin(q * Math.PI * 2)).toFixed(1)} ${(-18 * Math.abs(Math.sin(q * Math.PI * 2 + i))).toFixed(1)})`), (i % 7) * .1);
    }
    el('line', { x1: -60, y1: 740, x2: 1140, y2: 740, stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '14 14', opacity: .7 }, c);
    for (let k = 0; k < 10; k++) { const x = 80 + k * 100; el('line', { x1: x + 60, y1: 200, x2: x, y2: 520, stroke: '#eeeaff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '4 30', opacity: .6 }, c); }
    pill('top 2 cm', C.violet, 820, 860, at('top') - .05, T1);
    counter(540, 300, at('top') - .05, T1, 0, 81000, at('about', 2), at('years', 1, true), v => Math.round(v).toLocaleString('en-US') + ' years', C.teal);
  }

  // ---- S18 loop: back to the first picture, craters still popping; 2,000,000+ and a fresh one ----
  {
    const T0 = L(21), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 760] });
    s1(c, T0, END);
    pill('2,000,000+ counted', C.pink, 540, 250, at('scars') - .05, END + 1);
    streak(c, [1100, 200], [660, 560], at('collecting') - .2);
    ping(c, 660, 560, 10, 120, '#fff3c4', at('collecting') - .2, .6, 6);
    pill('new craters: dozens a year', C.teal, 540, 1330, at('keeps') - .05, END + 1);
  }
})();
