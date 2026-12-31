// Explainer Atlas "How Many Bacteria Live on Your Skin?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills and key drawings stay out of the
// caption band (y 1060-1240). Light comes from the right on every object (dark side left).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, pop, slideIn, ping, twinkle, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('oily', 'kinds', 'follicles', 'colon', 'percent');

  const SKIN = '#f2b48c', SKIN_D = '#d98d6b', EPI = '#e79a7c', DERM = '#c4626f', DERM_D = '#a84e62';
  const BUGC = ['#14b8a6', '#b69cff', '#ffc93b', '#2fe6ff', '#3fd28f', '#ff8a3d', '#7c5cff', '#ff3d8b'];

  // ---- local drawings ----
  // one bacterium: kind 0 = rod, 1 = round, 2 = chain of rounds, 3 = short curved rod; lit from the right
  function bug(p, x, y, kind, col, s = 1, rot = 0) {
    const b = g(p, { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` });
    if (kind === 0) {
      el('rect', { x: -26, y: -10, width: 52, height: 20, rx: 10, fill: col }, b);
      el('rect', { x: -26, y: -10, width: 24, height: 20, rx: 10, fill: C.night, opacity: .22 }, b);
      el('rect', { x: 6, y: -6, width: 14, height: 5, rx: 2.5, fill: '#fff', opacity: .45 }, b);
    } else if (kind === 1) {
      el('circle', { r: 13, fill: col }, b);
      el('path', { d: 'M0,-13 A13,13 0 0 0 0,13 A7,13 0 0 1 0,-13Z', fill: C.night, opacity: .22 }, b);
      el('circle', { cx: 5, cy: -5, r: 3.5, fill: '#fff', opacity: .5 }, b);
    } else if (kind === 2) {
      for (const dx of [-22, 0, 22]) {
        el('circle', { cx: dx, r: 10, fill: col }, b);
        el('circle', { cx: dx - 3, r: 8, fill: C.night, opacity: .18 }, b);
        el('circle', { cx: dx + 4, cy: -4, r: 2.6, fill: '#fff', opacity: .5 }, b);
      }
    } else {
      el('path', { d: 'M-24,6 Q0,-20 24,6', fill: 'none', stroke: col, 'stroke-width': 16, 'stroke-linecap': 'round' }, b);
      el('path', { d: 'M-24,6 Q-14,-6 -4,-6', fill: 'none', stroke: C.night, 'stroke-width': 16, 'stroke-linecap': 'round', opacity: .2 }, b);
    }
    return b;
  }
  // a drifting crowd of bacteria inside a box; returns the group. kinds: list of kinds to pick from
  function crowd(p, x0, y0, x1, y1, n, t0, t1, { kinds = [0, 1], cols = BUGC.slice(0, 3), s = 1, popAt = null, popSpan = .8, drift = 26 } = {}) {
    const grp = g(p);
    for (let i = 0; i < n; i++) {
      const x = x0 + K.rnd() * (x1 - x0), y = y0 + K.rnd() * (y1 - y0);
      const kind = kinds[Math.floor(K.rnd() * kinds.length)], col = cols[Math.floor(K.rnd() * cols.length)];
      const holder = g(grp), b = bug(holder, 0, 0, kind, col, s * (.75 + K.rnd() * .5), K.rnd() * 360);
      const st = rig(holder, 0, 0, { x, y, s: popAt == null ? 1 : 0 });
      if (popAt != null) mv(st, { s: 1 }, popAt + (i / n) * popSpan, .3, 'back.out(2)');
      const dx = (K.rnd() - .5) * 2 * drift, dy = (K.rnd() - .5) * drift;
      mv(st, { x: x + dx, y: y + dy, r: (K.rnd() - .5) * 60 }, Math.max(t0, popAt == null ? t0 : popAt + popSpan), t1 - t0 + .4, 'sine.inOut');
    }
    return grp;
  }
  // skin block seen from the side: surface at y, layers below, follicle openings at xs; extends to yBot
  function skinBlock(p, y, yBot, xs = []) {
    const grp = g(p);
    el('rect', { x: -60, y: y + 70, width: 1200, height: yBot - y - 70, fill: DERM }, grp);
    el('rect', { x: -60, y: y + 70, width: 420, height: yBot - y - 70, fill: DERM_D, opacity: .55 }, grp);
    let d = `M-60,${y + 80} L-60,${y}`;
    for (let x = -60; x <= 1140; x += 120) d += ` Q${x + 60},${y - 14} ${x + 120},${y}`;
    d += ` L1140,${y + 80} Z`;
    el('path', { d, fill: EPI }, grp);
    let d2 = `M-60,${y + 22} L-60,${y}`;
    for (let x = -60; x <= 1140; x += 120) d2 += ` Q${x + 60},${y - 14} ${x + 120},${y}`;
    d2 += ` L1140,${y + 22} Z`;
    el('path', { d: d2, fill: SKIN }, grp);
    el('rect', { x: -60, y: y - 14, width: 360, height: 110, fill: C.night, opacity: .12 }, grp);
    for (const fx of xs) {
      el('path', { d: `M${fx - 22},${y - 6} L${fx - 14},${y + 300} Q${fx},${y + 330} ${fx + 14},${y + 300} L${fx + 22},${y - 6} Z`, fill: '#8e3a55' }, grp);
      el('rect', { x: fx - 7, y: y - 330, width: 14, height: 640, rx: 7, fill: '#3a2340', transform: `rotate(6 ${fx} ${y})` }, grp);
      el('rect', { x: fx - 1, y: y - 330, width: 5, height: 640, rx: 2.5, fill: '#6b4a72', transform: `rotate(6 ${fx} ${y})` }, grp);
    }
    return grp;
  }

  // ---- S1 (and the loop): close-up skin surface with drifting bacteria ----
  function s1(c, t0, t1) {
    skinBlock(c, 700, 1500, [300, 790]);
    crowd(c, 80, 668, 1000, 690, 16, t0, t1, { kinds: [0, 1, 2, 3], cols: BUGC.slice(0, 5), s: 1.4, drift: 40 });
    crowd(c, 280, 720, 320, 900, 3, t0, t1, { kinds: [0, 1], cols: [BUGC[1], BUGC[0]], s: 1, drift: 8 });
    crowd(c, 770, 720, 810, 900, 3, t0, t1, { kinds: [0, 1], cols: [BUGC[2], BUGC[1]], s: 1, drift: 8 });
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1, { bg: 'body' });
    s1(c, 0, T1);
    mv(cm, cam(540, 760, 1.08, 540, 780), 0, T1, 'sine.inOut');
    pill('bacteria: ?', C.violet, 540, 330, Math.max(1.05, at('skin') - .1), T1, { out: true });
  }

  // ---- S2: the skin laid flat next to a person, true scale (400 px a metre) ----
  {
    const T0 = L(1), T1 = L(2), { c } = scene(T0, T1, { enter: 'wipe' });
    const GY = 1000, PX = 400;
    el('rect', { x: 60, y: GY, width: 960, height: 10, rx: 5, fill: '#7a6fd6', opacity: .7 }, c);
    const ps = g(c); K.person(ps, 230, GY, 1.7 * PX / 1.01, { shirt: C.teal });
    slideIn(ps, 230, GY, T0 + .05, -500, 0, .6);
    const side = Math.sqrt(1.8) * PX, sx = 430;
    const sheet = g(c);
    el('rect', { x: sx, y: GY - side, width: side, height: side, rx: 10, fill: SKIN }, sheet);
    el('rect', { x: sx, y: GY - side, width: side * .4, height: side, rx: 10, fill: C.night, opacity: .14 }, sheet);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) el('circle', { cx: sx + 45 + i * 90 + (j % 2) * 30, cy: GY - side + 45 + j * 90, r: 6, fill: SKIN_D, opacity: .55 }, sheet);
    const sh = rig(sheet, sx + side / 2, GY, { sy: 0.02 });
    mv(sh, { sy: 1 }, at('flat') - .1, at('covers') - at('flat') + .5, 'back.out(1.2)');
    pill('≈ 1.8 m²', C.pink, sx + side / 2, GY - side - 70, at('two') - .05, T1);
  }

  // ---- S3: one square centimetre fills, then the whole-skin ceiling counts up ----
  {
    const T0 = L(2), T1 = L(3), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const X0 = 320, Y0 = 400, S = 440;
    const tile = g(c);
    el('rect', { x: X0, y: Y0, width: S, height: S, rx: 18, fill: SKIN }, tile);
    el('rect', { x: X0, y: Y0, width: S * .4, height: S, rx: 18, fill: C.night, opacity: .14 }, tile);
    el('rect', { x: X0, y: Y0, width: S, height: S, rx: 18, fill: 'none', stroke: C.yellow, 'stroke-width': 6, 'stroke-dasharray': '18 12' }, tile);
    crowd(c, X0 + 30, Y0 + 30, X0 + S - 30, Y0 + S - 30, 70, T0, T1, { kinds: [0, 1, 2], cols: BUGC.slice(0, 5), s: .8, popAt: at('multiply'), popSpan: at('patch', 1, true) - at('multiply'), drift: 14 });
    pill('< 10 million per cm²', C.violet, 540, 300, at('patch') - .05, T1);
    mv(cm, cam(540, 620, .78, 540, 560), at('estimate') - .1, .7, 'power2.inOut');
    const fmt = v => v >= 1e9 ? Math.round(v / 1e9) + ' billion' : Math.round(v / 1e6).toLocaleString('en-US') + ' million';
    counter(540, 920, at('estimate') - .05, T1, 1e7, 1e11, at('tops'), at('billion', 1, true), fmt, C.teal, { ease: 'power2.in' });
    pill('upper limit', C.pink, 540, 1010, at('near') - .05, T1, { size: 34 });
  }

  // ---- S4: the crowd mapped on a body: thick on the forehead; thin on the lower back and forearm ----
  const P4 = { x: 540, y: 1040, h: 840 };
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'wipe' });
    const u = P4.h / 100;
    K.person(c, P4.x, P4.y, P4.h, { shirt: SKIN, pants: SKIN_D, skin: SKIN, hair: '#3a2340' });
    const spots = [   // [x, y, spread, n]: dense on the forehead (oily); sparse on the lower back and forearm
      [P4.x + 7.5 * u, P4.y - 94 * u, 2.6 * u, 34], [P4.x - 15 * u, P4.y - 48 * u, 2 * u, 3], [P4.x + 8 * u, P4.y - 52 * u, 2 * u, 4]];
    el('rect', { x: P4.x + 3 * u, y: P4.y - 76 * u, width: 9 * u, height: 32 * u, rx: 4.5 * u, fill: 'none', stroke: SKIN_D, 'stroke-width': 5 }, c);   // the arm
    let i = 0;
    for (const [sx, sy, sp, n] of spots) for (let k = 0; k < n; k++, i++) {
      const d = el('circle', { cx: (sx + (K.rnd() - .5) * 2 * sp).toFixed(1), cy: (sy + (K.rnd() - .5) * 2 * sp).toFixed(1), r: 7, fill: BUGC[(k + i) % 6] }, c);
      K.fade(d, 0, 1, T0 + .2 + (i % 40) * .03, .2);
    }
    pill('forehead: crowded', C.pink, 840, P4.y - 96 * u, at('crowd') - .05, T1, { size: 30 });
    pill('lower back: sparse', C.teal, 205, P4.y - 48 * u, at('spread') - .05, T1, { size: 26 });
    pill('forearm: sparse', C.violet, 830, P4.y - 52 * u, at('evenly') - .2, T1, { size: 26 });
  }

  // ---- S5: zoom into the forehead: oily, damp, crowded ----
  {
    const T0 = L(4), T1 = at('grew'), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [P4.x + 50, 230], bg: 'body' });
    skinBlock(c, 760, 1500, [220, 860]);
    for (const [x, y, r] of [[420, 730, 34], [640, 742, 26], [140, 745, 22], [930, 738, 30]]) {   // oil and sweat drops
      const dr = g(c);
      el('ellipse', { cx: x, cy: y, rx: r * 1.3, ry: r * .8, fill: '#ffe9a8', opacity: .85 }, dr);
      el('ellipse', { cx: x - r * .35, cy: y + 2, rx: r * .7, ry: r * .6, fill: C.night, opacity: .1 }, dr);
      el('ellipse', { cx: x + r * .45, cy: y - r * .3, rx: r * .3, ry: r * .18, fill: '#fff', opacity: .8 }, dr);
      pop(dr, x, y, T0 + .2 + (x / 1080) * .4, 0, .35);
    }
    crowd(c, 60, 728, 1020, 752, 70, T0, T1, { kinds: [0, 1, 2], cols: BUGC.slice(0, 3), s: 1.1, popAt: T0 + .1, popSpan: T1 - T0 - .2, drift: 20 });
    pill('oily forehead', C.violet, 540, 330, at('oily') - .05, T1);
    mv(cm, cam(540, 700, 1.1, 540, 680), T0 + .6, T1 - T0, 'sine.inOut');
  }

  // ---- S6: swab counts, bars at true ratio (4,900 vs 220 per cm²) ----
  {
    const T0 = at('grew'), T1 = L(5), { c } = scene(T0, T1, { enter: 'wipe' });
    const GY = 1000, MAX = 680, hA = MAX, hB = MAX * 224 / 4898;
    el('rect', { x: 80, y: GY, width: 920, height: 10, rx: 5, fill: '#7a6fd6', opacity: .7 }, c);
    const bar = (x, h, col, t) => {
      const b = el('rect', { x, y: GY, width: 200, height: 0, rx: 16, fill: col }, c);
      const s = el('rect', { x, y: GY, width: 80, height: 0, rx: 16, fill: C.night, opacity: .2 }, c);
      for (const e of [b, s]) K.tl.fromTo(e, { attr: { y: GY, height: 0 } }, { attr: { y: GY - h, height: h }, duration: .7, ease: 'power2.out', immediateRender: false }, t);
    };
    bar(210, hA, C.yellow, T0 + .1);
    bar(650, hB, C.teal, at('twenty') + .2);
    pill('forehead ≈ 4,900 colonies / cm²', C.violet, 400, GY - hA - 60, T0 + .3, T1, { size: 30 });
    pill('lower back ≈ 220 colonies / cm²', C.teal, 700, GY - hB - 70, at('lower') + .1, T1, { size: 30 });
    pill('≈ 20×', C.pink, 750, 560, at('twenty') - .05, T1, { size: 52 });
  }

  // ---- S7: the forearm: fewer bacteria, many different kinds ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'body' });
    const arm = g(c);
    el('rect', { x: -80, y: 520, width: 900, height: 420, rx: 200, fill: SKIN, transform: 'rotate(-10 540 730)' }, arm);
    el('rect', { x: -80, y: 520, width: 900, height: 160, rx: 80, fill: C.night, opacity: .1, transform: 'rotate(-10 540 730)' }, arm);
    el('rect', { x: -80, y: 840, width: 900, height: 100, rx: 50, fill: SKIN_D, opacity: .6, transform: 'rotate(-10 540 730)' }, arm);
    const hd = g(arm, { transform: 'rotate(-10 540 730)' });   // the hand at the right end
    el('rect', { x: 720, y: 560, width: 260, height: 340, rx: 120, fill: SKIN }, hd);
    for (let k = 0; k < 4; k++) el('rect', { x: 900, y: 560 + k * 80, width: 150, height: 66, rx: 33, fill: SKIN }, hd);
    for (let k = 0; k < 3; k++) el('line', { x1: 900, y1: 627 + k * 80, x2: 1040, y2: 627 + k * 80, stroke: SKIN_D, 'stroke-width': 5 }, hd);
    slideIn(arm, 540, 730, T0 + .05, 0, 300, .6);
    const spots = [[170, 700], [300, 640], [420, 760], [520, 610], [610, 720], [720, 590], [820, 680], [160, 610], [250, 800], [640, 800], [560, 840], [380, 650]];
    spots.forEach(([x, y], i) => { const b = g(c); bug(b, x, y, i % 4, BUGC[i % BUGC.length], 1.3, i * 37); pop(b, x, y, at('fewer') - .2 + i * .07, 0, .3); });
    pill('forearm: 44 kinds', C.violet, 540, 300, at('forearm') - .05, T1);
    pill('most kinds of 20 sites', C.teal, 540, 395, at('more', 2) - .05, T1, { size: 32 });
    mv(cm, cam(540, 720, 1.06, 540, 730), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S8 (turn): cut-away: a hair follicle going down, bacteria inside it ----
  {
    const T0 = L(6), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 500], bg: 'body' });
    const Y = 470, FX = 540;
    el('rect', { x: -60, y: Y + 60, width: 1200, height: 1100, fill: DERM }, c);
    el('rect', { x: -60, y: Y + 60, width: 420, height: 1100, fill: DERM_D, opacity: .55 }, c);
    el('rect', { x: -60, y: Y, width: 1200, height: 70, fill: EPI }, c);
    el('rect', { x: -60, y: Y, width: 1200, height: 20, fill: SKIN }, c);
    crowd(c, 60, Y - 28, 1020, Y - 14, 12, T0, T1, { kinds: [0, 1], cols: BUGC.slice(0, 3), s: 1.1, drift: 30 });
    const fol = g(c);
    el('path', { d: `M${FX - 70},${Y - 4} L${FX - 50},${Y + 520} Q${FX},${Y + 600} ${FX + 50},${Y + 520} L${FX + 70},${Y - 4} Z`, fill: '#8e3a55' }, fol);
    el('path', { d: `M${FX - 70},${Y - 4} L${FX - 50},${Y + 520} Q${FX - 30},${Y + 560} ${FX},${Y + 575} L${FX},${Y - 4} Z`, fill: C.night, opacity: .15 }, fol);
    const gl = g(fol);   // a gland opening into the follicle
    el('ellipse', { cx: FX + 150, cy: Y + 220, rx: 90, ry: 70, fill: '#f0c46a' }, gl);
    el('ellipse', { cx: FX + 120, cy: Y + 225, rx: 55, ry: 55, fill: C.night, opacity: .12 }, gl);
    el('rect', { x: FX + 50, y: Y + 205, width: 60, height: 26, rx: 12, fill: '#f0c46a' }, gl);
    el('rect', { x: FX - 13, y: Y - 380, width: 26, height: 930, rx: 13, fill: '#3a2340' }, fol);
    el('rect', { x: FX + 1, y: Y - 380, width: 8, height: 930, rx: 4, fill: '#6b4a72' }, fol);
    el('ellipse', { cx: FX, cy: Y + 540, rx: 42, ry: 34, fill: '#5a2d4a' }, fol);
    crowd(c, FX - 52, Y + 30, FX - 18, Y + 470, 9, T0, T1, { kinds: [0, 1], cols: [BUGC[1], BUGC[0], BUGC[2]], s: .9, popAt: at('inside'), popSpan: .9, drift: 6 });
    crowd(c, FX + 18, Y + 30, FX + 52, Y + 470, 9, T0, T1, { kinds: [0, 1], cols: [BUGC[2], BUGC[1]], s: .9, popAt: at('inside') + .2, popSpan: .9, drift: 6 });
    crowd(c, FX + 110, Y + 190, FX + 200, Y + 250, 4, T0, T1, { kinds: [1], cols: [BUGC[1]], s: .9, popAt: at('follicles'), popSpan: .4, drift: 4 });
    mv(cm, cam(540, 760, 1.0, 540, 760), T0, .01);
    mv(cm, cam(540, 820, 1.08, 540, 700), at('sight'), T1 - at('sight'), 'sine.inOut');
    pill('hair follicle', C.violet, 300, 260, at('follicles') - .05, T1);
    pill('≈ 5 million of them', C.teal, 760, 260, at('follicles') + .4, T1, { size: 34 });
  }

  // ---- S9: hidden surface: 2 m² grows to at least 30 m² (true side ratio √15 = 3.87) ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'wipe' });
    const BIG = 740, X0 = 170, YB = 1000, small = BIG * Math.sqrt(1.8 / 30);
    const bg = g(c);
    el('rect', { x: X0, y: YB - BIG, width: BIG, height: BIG, rx: 12, fill: '#c4626f' }, bg);
    el('rect', { x: X0, y: YB - BIG, width: BIG * .35, height: BIG, rx: 12, fill: C.night, opacity: .16 }, bg);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) el('rect', { x: X0 + 40 + i * 78, y: YB - BIG + 40 + j * 78, width: 14, height: 40, rx: 7, fill: '#8e3a55', opacity: .7 }, bg);
    const grow = rig(bg, X0, YB, { s: Math.sqrt(1.8 / 30) });
    mv(grow, { s: 1 }, at('walls') - .1, at('30') - at('walls') + .1, 'power2.inOut');
    const sm = g(c);
    el('rect', { x: X0, y: YB - small, width: small, height: small, rx: 8, fill: SKIN }, sm);
    el('rect', { x: X0, y: YB - small, width: small * .35, height: small, rx: 8, fill: C.night, opacity: .14 }, sm);
    pop(sm, X0 + small / 2, YB - small / 2, T0 + .05, 0, .4);
    pill('≈ 1.8 m² outside', C.pink, X0 + small / 2 + 110, YB - small - 60, T0 + .2, at('walls') + .4, { out: true, size: 34 });
    pill('≥ 30 m²', C.yellow, 540, 560, at('30') - .05, T1, { fg: C.ink, size: 56 });
  }

  // ---- S10: the skin's crowd vs the one inside ----
  const P10 = { x: 540, y: 1040, h: 840 };
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'wipe' });
    const u = P10.h / 100;
    K.person(c, P10.x, P10.y, P10.h, { shirt: SKIN, pants: SKIN_D, skin: SKIN, hair: '#3a2340' });
    for (let i = 0; i < 26; i++) {   // a thin sprinkle on the skin
      const d = el('circle', { cx: P10.x - 15 * u + K.rnd() * 30 * u, cy: P10.y - 100 * u + K.rnd() * 95 * u, r: 5, fill: BUGC[i % 3] }, c);
      K.fade(d, 0, 1, T0 + .15 + i * .02, .2);
    }
    const gut = g(c);
    el('circle', { cx: P10.x, cy: P10.y - 52 * u, r: 13 * u, fill: C.orange, opacity: .45, filter: 'url(#glow)' }, gut);
    el('circle', { cx: P10.x, cy: P10.y - 52 * u, r: 9 * u, fill: '#ff7aa8' }, gut);
    for (let i = 0; i < 60; i++) { const a = K.rnd() * 6.283, r = Math.sqrt(K.rnd()) * 8 * u; el('circle', { cx: P10.x + r * Math.cos(a), cy: P10.y - 52 * u + r * Math.sin(a), r: 4, fill: BUGC[i % 4] }, gut); }
    pop(gut, P10.x, P10.y - 52 * u, at('inside', 3) - .15, 0, .5);
    pill('skin surface count', C.teal, 840, P10.y - 72 * u, at('surface', 2) - .05, T1, { size: 30 });
    pill('inside', C.orange, 860, P10.y - 52 * u, at('inside', 3) - .05, T1);
  }

  // ---- S11: the colon fills: about 38 trillion ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 600], bg: 'body' });
    const d = 'M300,960 L300,520 Q300,420 400,420 L680,420 Q780,420 780,520 L780,960';
    el('path', { d, fill: 'none', stroke: '#ff7aa8', 'stroke-width': 150, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c);
    el('path', { d: 'M260,960 L260,520 Q262,440 330,430', fill: 'none', stroke: C.night, 'stroke-width': 60, 'stroke-linecap': 'round', opacity: .15 }, c);
    for (let k = 0; k < 7; k++) el('line', { x1: 228, y1: 560 + k * 60, x2: 372, y2: 560 + k * 60, stroke: '#e0608e', 'stroke-width': 6 }, c);
    for (let k = 0; k < 7; k++) el('line', { x1: 708, y1: 560 + k * 60, x2: 852, y2: 560 + k * 60, stroke: '#e0608e', 'stroke-width': 6 }, c);
    const pts = [];
    for (let i = 0; i < 140; i++) {
      const q = K.rnd(), side = (K.rnd() - .5) * 110;
      let x, y;
      if (q < .38) { x = 300 + side; y = 960 - q / .38 * 460; } else if (q < .62) { x = 360 + (q - .38) / .24 * 360; y = 420 + side; } else { x = 780 + side; y = 500 + (q - .62) / .38 * 460; }
      pts.push([x, y]);
    }
    pts.forEach(([x, y], i) => { const dd = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 6, fill: BUGC[i % 5] }, c); K.fade(dd, 0, 1, at('colon') + (i / 140) * (at('trillion', 1, true) - at('colon')), .15); });
    const fmt = v => v >= 1e12 ? Math.round(v / 1e12) + ' trillion' : Math.round(v / 1e9) + ' billion';
    counter(540, 270, T0 + .1, T1, 1e11, 3.8e13, at('holds'), at('trillion', 1, true), fmt, C.orange, { ease: 'power2.in' });
    pill('colon', C.pink, 540, 640, at('colon') - .05, T1);
  }

  // ---- S12: a 10 × 10 grid of your bacteria; the skin's share is a sliver of one square ----
  const TSK = at('skin', 5);
  {
    const T0 = L(10), { c } = scene(T0, TSK, { enter: 'wipe' });
    const X0 = 184, Y0 = 300, Q = 64, GAP = 8;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
      const sq = el('rect', { x: X0 + i * (Q + GAP), y: Y0 + j * (Q + GAP), width: Q, height: Q, rx: 10, fill: C.orange }, c);
      el('rect', { x: X0 + i * (Q + GAP), y: Y0 + j * (Q + GAP), width: Q * .35, height: Q, rx: 10, fill: C.night, opacity: .18 }, c);
      K.fade(sq, .15, 1, T0 + .1 + ((i + j) / 18) * (at('bacteria', 4, true) - T0), .2);
    }
    pill('all your bacteria', C.orange, 540, 210, T0 + .2, TSK);
  }

  // ---- S13 loop: back to the skin surface; less than one percent ----
  {
    const { c, cam: cm } = scene(TSK, END, { enter: 'zoom', focus: [540, 700], bg: 'body' });
    s1(c, TSK, END);
    mv(cm, cam(540, 760, 1.08, 540, 780), TSK, END - TSK, 'sine.inOut');
    pill('skin (surface count): < 1%', C.violet, 540, 450, at('percent') - .3, END + 1);
  }

})();
