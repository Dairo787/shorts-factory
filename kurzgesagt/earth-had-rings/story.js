// Explainer Atlas "What If Earth Had Rings Like Saturn?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills kept out of the caption band 1060-1240.
// Light comes from the right everywhere (dark side on the left). No characters, no logos, no insignia.
// True scale: S3 (Earth, Moon distance and a 282,000 km ring, 1 px = 549 km). True ratio: S12 bar (30% / 70%).
// Symbolic: the ring bands and their colours, the ring particles, the stretched bodies, the ancient map and continents,
// the meteor streaks, the ring around ancient Earth (its real size is not sourced), the ice caps, the ring shadow, the ring rain.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur, tl = K.tl;
  K.emph('thick', 'roche', 'equator', 'random', 'shade', 'falling', 'fall');
  const ICE = ['#f6ead0', '#dcc596', '#b99a6a', '#f0e2bd', '#cdb486'];

  // ---- local drawings ----
  // a flat ring (bands of ellipse arcs) split into a back half (draw before the planet) and a front half (after it)
  function ringBands(p, cx, cy, rx, ry, tilt, half, { op = 1, inner = .62 } = {}) {
    const grp = g(p, { transform: `rotate(${tilt} ${cx} ${cy})`, opacity: op });
    const n = 5;
    for (let k = 0; k < n; k++) {
      const f = 1 - k * (1 - inner) / (n - 1), a = rx * f, b = ry * f, w = Math.max(2, rx * (1 - inner) / n * .9);
      const d = half === 'back' ? `M${cx - a},${cy} A${a},${b} 0 0 1 ${cx + a},${cy}` : `M${cx + a},${cy} A${a},${b} 0 0 1 ${cx - a},${cy}`;
      el('path', { d, fill: 'none', stroke: ICE[k % ICE.length], 'stroke-width': w.toFixed(1), opacity: k === 2 ? .55 : .9 }, grp);
    }
    // the left (night-side) end of the ring is darker: light from the right
    const sh = half === 'back' ? `M${cx - rx * 1.05},${cy} A${rx * 1.05},${ry * 1.05} 0 0 1 ${cx - rx * .35},${cy - ry * .96}` : `M${cx - rx * .35},${cy + ry * .96} A${rx * 1.05},${ry * 1.05} 0 0 1 ${cx - rx * 1.05},${cy}`;
    el('path', { d: sh, fill: 'none', stroke: C.night, 'stroke-width': (rx * (1 - inner) * 1.1).toFixed(1), opacity: .35 }, grp);
    return grp;
  }
  // planet with a ring: returns { back, front, P } groups; the rings open with rig sy
  function ringed(p, cx, cy, r, body, rx, ry, tilt, opts) {
    const back = g(p); ringBands(back, cx, cy, rx, ry, tilt, 'back', opts);
    const P = planet(p, cx, cy, r, body);
    const front = g(p); ringBands(front, cx, cy, rx, ry, tilt, 'front', opts);
    return { back, front, P };
  }
  const SAT = { ...BODY.saturn, rings: false };
  function chunk(p, x, y, r, col = '#e9f3ff', seed = 0) {   // an irregular ice/rock chunk lit from the right
    const grp = g(p), pts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, k = .78 + .22 * Math.abs(Math.sin(i * 2.3 + seed)); pts.push(`${(x + Math.cos(a) * r * k).toFixed(1)},${(y + Math.sin(a) * r * k).toFixed(1)}`); }
    el('polygon', { points: pts.join(' '), fill: col }, grp);
    el('ellipse', { cx: x - r * .32, cy: y + r * .05, rx: r * .6, ry: r * .82, fill: C.night, opacity: .28 }, grp);
    el('circle', { cx: x + r * .35, cy: y - r * .3, r: r * .2, fill: '#fff', opacity: .55 }, grp);
    return grp;
  }
  function house(p, x, y, h) {                               // base centre (x,y), height h
    const grp = g(p), w = h * .9;
    el('rect', { x: x - w / 2, y: y - h * .6, width: w, height: h * .6, fill: '#ff8a3d' }, grp);
    el('rect', { x: x - w / 2, y: y - h * .6, width: w * .4, height: h * .6, fill: C.night, opacity: .25 }, grp);
    el('path', { d: `M${x - w * .6},${y - h * .58} L${x},${y - h} L${x + w * .6},${y - h * .58} Z`, fill: '#ff4d6d' }, grp);
    el('rect', { x: x + w * .08, y: y - h * .32, width: w * .22, height: h * .32, fill: '#3b2f86' }, grp);
    return grp;
  }
  function rock(p, x, y, r) { return chunk(p, x, y, r, '#a59ec6', 1.7); }
  // a meteor: a bright head with a tail flying A -> B from t over d, then a flash at B
  function meteor(p, A, B, t, d, col = '#ffb15c') {
    const grp = g(p), tail = el('line', { x1: A[0], y1: A[1], x2: A[0], y2: A[1], stroke: col, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .85 }, grp);
    const head = el('circle', { cx: A[0], cy: A[1], r: 9, fill: '#fff4d6' }, grp);
    K.show(grp, t, t + d + .25);
    const q = { q: 0 }, f = () => { const x = A[0] + (B[0] - A[0]) * q.q, y = A[1] + (B[1] - A[1]) * q.q, k = Math.max(0, q.q - .35);
      head.setAttribute('cx', x.toFixed(1)); head.setAttribute('cy', y.toFixed(1));
      tail.setAttribute('x1', (A[0] + (B[0] - A[0]) * k).toFixed(1)); tail.setAttribute('y1', (A[1] + (B[1] - A[1]) * k).toFixed(1));
      tail.setAttribute('x2', x.toFixed(1)); tail.setAttribute('y2', y.toFixed(1)); };
    f(); tl.fromTo(q, { q: 0 }, { q: 1, duration: d, ease: 'power1.in', immediateRender: false, onUpdate: f }, t);
    ping(p, B[0], B[1], 6, 46, '#ffd36e', t + d, .45, 5);
    return grp;
  }
  // ancient map: a rounded panel with an equator line and the 30-degree band
  const MX = 90, MY = 400, MW = 900, MH = 520, EQ = MY + MH / 2, BAND = MH / 2 * 30 / 90;
  function mapPanel(p, { band = true } = {}) {
    const grp = g(p);
    el('rect', { x: MX, y: MY, width: MW, height: MH, rx: 34, fill: '#1f5fb8' }, grp);
    el('rect', { x: MX, y: MY, width: MW * .35, height: MH, rx: 34, fill: C.night, opacity: .18 }, grp);
    const b = el('rect', { x: MX, y: EQ - BAND, width: MW, height: 2 * BAND, fill: '#ffc93b', opacity: band ? .22 : 0 }, grp);
    el('line', { x1: MX + 20, y1: EQ, x2: MX + MW - 20, y2: EQ, stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '4 16', 'stroke-linecap': 'round', opacity: .7 }, grp);
    return { grp, band: b };
  }
  // continents for the map; craters sit on them. Final (ancient) layout: every crater inside the band.
  const LANDS = [[250, 640, 120, 70], [470, 690, 150, 60], [700, 630, 120, 80], [860, 700, 80, 50], [380, 820, 90, 40], [650, 470, 110, 40], [300, 480, 80, 30]];
  const CRAT = [[200, 620], [240, 660], [290, 610], [300, 680], [420, 690], [470, 660], [520, 710], [560, 680], [450, 730], [660, 600], [700, 650],
    [740, 610], [720, 690], [680, 700], [850, 690], [880, 720], [830, 710], [260, 700], [500, 650], [580, 700], [780, 660]];
  function lands(p, craters = true) {
    const grp = g(p);
    LANDS.forEach(([x, y, a, b]) => { el('ellipse', { cx: x, cy: y, rx: a, ry: b, fill: '#3fd28f' }, grp); el('ellipse', { cx: x - a * .35, cy: y + b * .1, rx: a * .6, ry: b * .85, fill: '#24a36a', opacity: .6 }, grp); });
    const cg = g(grp), dots = [];
    if (craters) CRAT.forEach(([x, y]) => { const d = g(cg); el('circle', { cx: x, cy: y, r: 11, fill: '#5b3a2a' }, d); el('circle', { cx: x + 2, cy: y - 2, r: 6, fill: '#ffb15c' }, d); dots.push(d); });
    return { grp, dots };
  }
  // a dashed circle around a planet: the Roche limit
  function rocheRing(p, cx, cy, r) { return el('circle', { cx, cy, r, fill: 'none', stroke: '#ff8fb8', 'stroke-width': 5, 'stroke-dasharray': '14 16', opacity: .85 }, p); }
  // a body that drifts in, stretches along its path and breaks into pieces that fly apart along the orbit
  function breakup(p, from, to, r, tIn, tStretch, tBreak, tEnd, { col = '#a59ec6', pieces = 9, spread = 160 } = {}) {
    const whole = g(p); rock(whole, 0, 0, r);
    const st = rig(whole, 0, 0, { x: from[0], y: from[1] });
    mv(st, { x: to[0], y: to[1] }, tIn, tStretch - tIn, 'power1.inOut');
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
    mv(st, { sx: 1.7, sy: .62, r: ang }, tStretch, tBreak - tStretch, 'power2.in');
    K.show(whole, tIn - .15, tBreak + .02);   // children with visibility set override the scene's hidden state, so bound them
    const bits = [];
    for (let i = 0; i < pieces; i++) {
      const b = g(p); chunk(b, 0, 0, r * (.22 + .2 * ((i * 7) % 5) / 4), col, i);
      const a = (ang + (i - (pieces - 1) / 2) * 7) * Math.PI / 180, dist = (i - (pieces - 1) / 2) * spread / pieces;
      const sb = rig(b, 0, 0, { x: to[0], y: to[1] });
      K.show(b, tBreak, tEnd + .2);
      mv(sb, { x: to[0] + Math.cos(a) * dist * 2.2, y: to[1] + Math.sin(a) * dist * 2.2 }, tBreak, 1.2, 'power2.out');
      bits.push(sb);
    }
    ping(p, to[0], to[1], 10, 120, '#ffe7c4', tBreak, .5, 5);
    return bits;
  }

  // ---- S1 (and the loop): Earth, close; a ring sweeps open around it ----
  const E1 = [540, 760];
  function s1(c, tOpen, dOpen, tClose) {
    const R = ringed(c, E1[0], E1[1], 210, BODY.earth, 470, 112, -14);
    const b = rig(R.back, E1[0], E1[1], { sy: .02, s: .5 }), f = rig(R.front, E1[0], E1[1], { sy: .02, s: .5 });
    for (const st of [b, f]) mv(st, { sy: 1, s: 1 }, tOpen, dOpen, 'back.out(1.2)');
    if (tClose !== undefined) for (const st of [b, f]) mv(st, { sy: .02, s: .5 }, tClose, END - tClose - .05, 'power2.inOut');
    const land = rig(R.P.land, 0, 0); mv(land, { x: -40 }, 0, END, 'none');
    return R;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, 1.3);
    for (let i = 0; i < 4; i++) twinkle(c, 160 + i * 250, 760 + (i % 2 ? 90 : -60) - i * 30, 22, at('saturns') + i * .12, '#fff3c4');
    pill('Earth', C.teal, 540, 420, Math.max(1.05, at('earth') + .3), T1, { out: true });
  }

  // ---- S2: Saturn's real rings, measured out to 282,000 km ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const S = [430, 800];
    ringed(c, S[0], S[1], 150, SAT, 520, 120, -10, { inner: .45 });
    pill('Saturn', C.pink, 300, 520, T0 + .15, T1);
    K.arrow(c, S[0] + 160, S[1] - 30, S[0] + 505, S[1] - 92, at('reach'), { col: C.yellow, w: 8, d: .9 });
    pill('up to 282,000 km', C.violet, 640, 1440, at('282000') - .05, T1);
    mv(cm, cam(540, 800, 1.06), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S3: true scale: that ring laid around Earth reaches more than halfway to the Moon ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const EC = [540, 1000], KM = 1 / 549;             // 1 px = 549 km: Moon 384,400 km -> 700 px, ring 282,000 km -> 514 px (more than halfway)
    const RR = 282000 * KM, MD = 384400 * KM;
    const disc = g(c);
    for (let k = 0; k < 6; k++) el('circle', { cx: EC[0], cy: EC[1], r: (RR * (1 - k * .12)).toFixed(1), fill: 'none', stroke: ICE[k % ICE.length], 'stroke-width': k ? 16 : 6, opacity: k ? .5 : .95 }, disc);
    const dr = rig(disc, EC[0], EC[1], { s: .03 }); mv(dr, { s: 1 }, at('ring') - .1, at('size', 1, true) - at('ring') + .5, 'power2.out');
    planet(c, EC[0], EC[1], 6371 * KM * 1.6, BODY.earth);   // Earth's disc drawn 1.6x so it can be seen (11.6 px -> 18.6 px)
    planet(c, EC[0], EC[1] - MD, 1737 * KM * 2.5, BODY.moon);
    K.dots(c, [EC[0], EC[1] - 30], [EC[0], EC[1] - MD + 20], at('stretch'), at('moon', 1), { n: 30, r: 4, op: .6 });
    pill('Moon', C.pink, 720, EC[1] - MD, at('moon') - .05, T1);
    pill('more than halfway', C.violet, 540, 1640, at('halfway') - .05, T1);
    ping(c, EC[0], EC[1] - RR, 8, 60, '#fff3c4', at('halfway'), .6, 5);
  }

  // ---- S4: edge-on, the main rings are only about 10 m thick ----
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const S = [540, 760];
    el('line', { x1: -200, y1: S[1], x2: 1280, y2: S[1], stroke: '#f6ead0', 'stroke-width': 3, opacity: .9 }, c);
    planet(c, S[0], S[1], 120, SAT);
    el('line', { x1: S[0] - 120, y1: S[1], x2: S[0] + 120, y2: S[1], stroke: '#f6ead0', 'stroke-width': 3 }, c);
    mv(cm, cam(900, 760, 1.4), at('main') - .1, at('thick', 1, true) - at('main') + .3, 'power2.inOut');
    pill('≈ 10 m thick', C.teal, 540, 560, at('ten') - .05, T1);
  }

  // ---- S5: what the rings are made of: dust specks to chunks as big as a house ----
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    for (let i = 0; i < 70; i++) el('circle', { cx: (K.rnd() * 1500).toFixed(0), cy: (450 + K.rnd() * 560).toFixed(0), r: (1.5 + K.rnd() * 3).toFixed(1), fill: '#f6ead0', opacity: .7 }, c);
    [[180, 560, 26], [320, 860, 44], [520, 600, 18], [640, 900, 30], [820, 520, 60], [1240, 840, 34]].forEach(([x, y, r], i) => chunk(c, x, y, r, i % 2 ? '#e9f3ff' : '#cfd6e6', i));
    const big = g(c); chunk(big, 820, 760, 150, '#e9f3ff', 3); pop(big, 820, 760, at('housesized') - .25, 0, .45);
    const hs = g(c); house(hs, 1080, 910, 300); pop(hs, 1080, 910, at('housesized') - .1, 0, .45);
    mv(cm, cam(860, 760, 1), at('dust') - .2, at('blocks', 1, true) - at('dust') + .3, 'power2.inOut');
    pill('ice and rock', C.teal, 380, 330, at('ice') - .05, at('dust') - .1, { out: true });
  }

  // ---- S6: a ring probably begins with something that strays too close ----
  const P6 = [250, 1580];
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'wipe' });
    planet(c, P6[0], P6[1], 300, SAT);
    const m = g(c); rock(m, 0, 0, 46); const sm = rig(m, 0, 0, { x: 960, y: 260 });
    mv(sm, { x: 760, y: 640 }, T0, T1 - T0 + .2, 'power1.inOut');
    K.dots(c, [960, 260], [700, 760], T0 + .3, at('close'), { n: 16, r: 4, op: .45 });
  }

  // ---- S7: inside the Roche limit, gravity tears it apart ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'cut' });
    planet(c, P6[0], P6[1], 300, SAT);
    const rr = rocheRing(c, P6[0], P6[1], 760), sr = rig(rr, P6[0], P6[1], { s: .6 }); mv(sr, { s: 1 }, at('distance') - .1, .5, 'back.out(1.6)');
    pill('Roche limit', '#d6336c', 760, 360, at('roche') - .05, T1);
    breakup(c, [760, 640], [690, 900], 46, T0, at('gravity'), at('apart'), T1, { spread: 260 });
  }

  // ---- S8: the pieces spread into a ring above the equator ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const P = [540, 760], RX = 420, RY = 100, TILT = -8;
    const back = g(c), front = g(c, {});
    const bits = [];
    for (let i = 0; i < 46; i++) {                       // pieces placed along the ring, appearing in a sweep
      const a = i / 46 * Math.PI * 2, x = P[0] + RX * Math.cos(a), y = P[1] + RY * Math.sin(a);
      const tilted = [P[0] + (x - P[0]) * Math.cos(TILT * Math.PI / 180) - (y - P[1]) * Math.sin(TILT * Math.PI / 180), P[1] + (x - P[0]) * Math.sin(TILT * Math.PI / 180) + (y - P[1]) * Math.cos(TILT * Math.PI / 180)];
      bits.push([Math.sin(a) < 0 ? back : null, tilted, i]);
    }
    for (const [isBack, pt, i] of bits) if (isBack) { const b = g(back); chunk(b, pt[0], pt[1], 9 + (i % 3) * 4, '#cfd6e6', i); pop(b, pt[0], pt[1], at('pieces') + i / 46 * 1.6, 0, .3); }
    planet(c, P[0], P[1], 170, SAT);
    for (const [isBack, pt, i] of bits) if (!isBack) { const b = g(c); chunk(b, pt[0], pt[1], 9 + (i % 3) * 4, '#e9f3ff', i); pop(b, pt[0], pt[1], at('pieces') + i / 46 * 1.6, 0, .3); }
    const eq = el('line', { x1: P[0] - 170, y1: P[1], x2: P[0] + 170, y2: P[1], stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round', opacity: 0, transform: `rotate(${TILT} ${P[0]} ${P[1]})` }, c);
    fade(eq, 0, .8, at('equator') - .1, .3);
    pill('equator', C.teal, 540, 1000, at('spread') + .2, T1);
  }

  // ---- S9: turn: Earth may already have had one ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const P = [540, 760];
    planet(c, P[0], P[1], 240, BODY.earth);
    const o = el('ellipse', { cx: P[0], cy: P[1], rx: 420, ry: 104, fill: 'none', stroke: '#fff3c4', 'stroke-width': 6, 'stroke-dasharray': '18 18', opacity: 0, transform: `rotate(-14 ${P[0]} ${P[1]})` }, c);
    fade(o, 0, .9, at('already') - .1, .3); K.blink(o, at('already') + .2, T1, .7);
    pill('Earth?', C.pink, 540, 400, at('may') - .05, T1);
  }

  // ---- S10: about 466 million years ago, a burst of meteorites ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe' });
    const P = [540, 820];
    planet(c, P[0], P[1], 260, { ...BODY.earth, base: '#2f6fe0' });
    const t = at('burst') - .2;
    [[1040, 200, 640, 700], [80, 260, 420, 640], [1000, 520, 760, 820], [900, 120, 560, 600], [150, 480, 380, 900], [1060, 900, 780, 960]].forEach(([x0, y0, x1, y1], i) => meteor(c, [x0, y0], [x1, y1], t + i * .35, .6));
    pill('466 million years ago', C.violet, 540, 340, at('466') - .05, T1);
  }

  // ---- S11: 21 craters; mapped onto the continents of that time, every one near the equator ----
  {
    const T0 = L(10), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 660] });
    const M = mapPanel(c, { band: false });
    const clip = el('clipPath', { id: 'mapclip11' }, c); el('rect', { x: MX, y: MY, width: MW, height: MH, rx: 34 }, clip);
    const holder = g(c, { 'clip-path': 'url(#mapclip11)' });
    const LD = lands(holder), lr = rig(LD.grp, 540, 660, { y: -150, x: 40, r: -5 });
    LD.dots.forEach((d, i) => pop(d, CRAT[i][0], CRAT[i][1], at('21') - .2 + i * .06, 0, .3));
    counter(540, 290, T0 + .1, L(11), 0, 21, at('21') - .2, at('21') - .2 + 21 * .06, v => Math.round(v) + ' craters', C.teal);
    mv(lr, { y: 0, x: 0, r: 0 }, at('mapped') - .05, at('time') - at('mapped') + .6, 'power2.inOut');
    fade(M.band, 0, .22, at('equator', 2) - .3, .4);
    pill('all within 30° of the equator', C.violet, 540, 1360, at('every') - .05, T1);
  }

  // ---- S12: only about 30% of the crater-keeping land lay near the equator (bar to true ratio) ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'fade' });
    const BX = 90, BY = 620, BW = 900, BH = 120;
    const a = el('rect', { x: BX, y: BY, width: 0, height: BH, rx: 20, fill: '#ffc93b' }, c);
    const b = el('rect', { x: BX + BW * .3, y: BY, width: 0, height: BH, rx: 20, fill: '#7c5cff' }, c);
    tl.fromTo(a, { attr: { width: 0 } }, { attr: { width: BW * .3 - 6 }, duration: .6, ease: 'power2.out', immediateRender: false }, at('30') - .3);
    tl.fromTo(b, { attr: { width: 0 } }, { attr: { width: BW * .7 }, duration: .6, ease: 'power2.out', immediateRender: false }, T0 + .1);
    K.label(c, BX + BW * .15, BY + BH + 70, 'near equator', { size: 38 });
    K.label(c, BX + BW * .65, BY + BH + 70, 'nearer the poles', { size: 38 });
    pill('≈ 30% of the land', C.violet, 260, 460, at('30') - .05, T1);
    pill('≈ 70%', '#5a3fd6', 720, 460, at('land') - .05, T1);
  }

  // ---- S13: random strikes would scatter all over; the real ones hug the band ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'fade' });
    mapPanel(c); const LD = lands(c);
    const ghosts = g(c);
    for (let i = 0; i < 21; i++) { const x = MX + 70 + (i % 7) * 125 + ((i * 37) % 50), y = MY + 60 + Math.floor(i / 7) * 160 + ((i * 53) % 70); el('circle', { cx: x, cy: y, r: 14, fill: '#fff', opacity: .75 }, ghosts); el('circle', { cx: x, cy: y, r: 22, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .5 }, ghosts); }
    fade(ghosts, 0, 1, at('random') - .1, .3); fade(ghosts, 1, 0, at('neatly') - .3, .4);
    pill('random', '#5a5480', 540, 300, at('random') - .05, at('neatly') - .2, { out: true });
    LD.dots.forEach((d, i) => { const st = rig(d, CRAT[i][0], CRAT[i][1]); mv(st, { s: 1.4 }, at('neatly') - .1 + i * .02, .2, 'power2.out'); mv(st, { s: 1 }, at('neatly') + .15 + i * .02, .3); });
  }

  // ---- S14: an asteroid passes too close to Earth and breaks apart ----
  const E14 = [400, 900];
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'wipe' });
    planet(c, E14[0], E14[1], 230, BODY.earth);
    rocheRing(c, E14[0], E14[1], 430);
    pill('asteroid', '#5a5480', 860, 330, at('asteroid') - .05, at('broke') - .2, { out: true });
    breakup(c, [1060, 260], [760, 560], 40, at('asteroid') - .3, at('close', 2), at('broke'), T1, { spread: 220 });
  }

  // ---- S15: its pieces formed a ring that rained down for tens of millions of years ----
  {
    const T0 = L(15), T1 = L(16), { c } = scene(T0, T1, { enter: 'fade' });
    const P = [540, 820];
    const R = ringed(c, P[0], P[1], 240, BODY.earth, 420, 96, -14, { op: .9 });
    const t0 = at('rained') - .2;
    for (let i = 0; i < 9; i++) {
      const sx = P[0] + (i % 2 ? 1 : -1) * (230 + (i * 37) % 160), sy = P[1] + (i % 2 ? -1 : 1) * 40 - (i % 3) * 10, ex = P[0] + (i % 2 ? 1 : -1) * (60 + (i * 23) % 120), ey = P[1] + ((i * 17) % 60) - 30;
      meteor(c, [sx, sy], [ex, ey], t0 + i * ((T1 - t0) / 10), .5, '#fff3c4');
    }
    const fr = rig(R.front, P[0], P[1]), bk = rig(R.back, P[0], P[1]);
    for (const st of [fr, bk]) mv(st, { s: .82, sy: .7 }, t0, T1 - t0 + .2, 'none');
    pill('tens of millions of years', C.violet, 540, 340, at('tens') - .05, T1);
  }

  // ---- S16: not everyone agrees: crater ages are hard to pin down ----
  {
    const T0 = L(16), T1 = L(17), { c } = scene(T0, T1, { enter: 'fade', bg: 'ground' });
    el('rect', { x: -100, y: 0, width: 1280, height: 640, fill: '#59b7ff' }, c);
    el('path', { d: 'M-100,640 L260,640 Q540,960 820,640 L1180,640 L1180,2000 L-100,2000 Z', fill: '#8a5236' }, c);
    el('path', { d: 'M260,640 Q540,960 820,640 Q540,860 260,640 Z', fill: '#4a2a1d', opacity: .6 }, c);
    el('path', { d: 'M200,640 Q230,600 270,640 Z M810,640 Q850,596 890,640 Z', fill: '#8a5236' }, c);
    el('path', { d: 'M820,640 Q560,900 300,700 Q540,960 820,640 Z', fill: '#c98a5a', opacity: .45 }, c);
    const tag = g(c); el('rect', { x: 630, y: 360, width: 260, height: 130, rx: 24, fill: '#fff' }, tag);
    el('rect', { x: 630, y: 360, width: 110, height: 130, rx: 24, fill: C.night, opacity: .12 }, tag);
    K.label(tag, 760, 448, 'age?', { size: 60, fill: C.ink, weight: 700 });
    el('line', { x1: 700, y1: 490, x2: 620, y2: 700, stroke: '#fff', 'stroke-width': 6 }, tag);
    const ts = rig(tag, 760, 425); ts.r = 0; mv(ts, { r: 8 }, at('ages') - .1, .2); mv(ts, { r: -8 }, at('ages') + .1, .25); mv(ts, { r: 0 }, at('pin') - .1, .3);
    pill('not everyone agrees', '#5a5480', 300, 300, at('agrees') - .3, T1);
  }

  // ---- S17: later, Earth slid into one of its largest ice ages (ice spreading from the south pole) ----
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const P = [540, 800], E = planet(c, P[0], P[1], 270, BODY.earth);
    const caps = g(E.land); el('ellipse', { cx: P[0], cy: P[1] + 270, rx: 330, ry: 150, fill: '#f2f6ff' }, caps);
    const cs = rig(caps, P[0], P[1] + 270, { s: .45 }); mv(cs, { s: 1.5 }, at('slid') - .1, T1 - at('slid') + .2, 'power1.inOut');
    pill('ice age', '#2f8cff', 540, 360, at('ice', 2) - .05, T1);
    pill('among the largest in 500 million years', C.violet, 540, 1400, at('half') - .05, T1);
  }

  // ---- S18: the ring's shadow on Earth (to be tested) ----
  {
    const T0 = L(18), T1 = L(19), { c } = scene(T0, T1, { enter: 'wipe' });
    K.sun(c, 1000, 420, 70);
    const P = [460, 900];
    const R = ringed(c, P[0], P[1], 230, BODY.earth, 400, 90, -14, { op: .9 });
    const ecl = el('clipPath', { id: 'eclip18' }, c); el('circle', { cx: P[0], cy: P[1], r: 230 }, ecl);
    const bandG = g(c, { 'clip-path': 'url(#eclip18)' });
    el('rect', { x: P[0] - 300, y: P[1] + 60, width: 600, height: 95, fill: '#07041a', opacity: .7, transform: `rotate(-14 ${P[0]} ${P[1]})` }, bandG);
    c.appendChild(R.front);                               // the ring's front half stays over its shade
    fade(bandG, 0, 1, at('shade') - .1, .5);
    pill('shade', '#3b2f86', 820, 1400, at('shade') - .05, T1);
    pill('to be tested', '#5a5480', 300, 360, at('test') - .05, T1);
  }

  // ---- S19: Saturn's own rings are raining into the planet ----
  const S19 = [540, 820];
  function saturnRain(c, t0, t1) {
    const R = ringed(c, S19[0], S19[1], 210, SAT, 500, 116, -10, { inner: .45 });
    const lines = g(c);
    for (const s of [-1, 1]) for (const k of [0, 1]) el('path', { d: `M${S19[0] + s * (270 + k * 70)},${S19[1] + 10} Q${S19[0] + s * (220 + k * 40)},${S19[1] - 220 - k * 40} ${S19[0] + s * 90},${S19[1] - 170}`, fill: 'none', stroke: '#7fd0ff', 'stroke-width': 3, 'stroke-dasharray': '6 12', opacity: .45 }, lines);
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1, k = (i >> 1) % 2, A = [S19[0] + s * (270 + k * 70), S19[1] + 10], M = [S19[0] + s * (220 + k * 40), S19[1] - 220 - k * 40], B = [S19[0] + s * 90, S19[1] - 170];
      const d = el('circle', { r: 7, fill: '#bfe9ff' }, c), q = { q: 0 };
      const f = () => { const u = q.q, x = (1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * M[0] + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * M[1] + u * u * B[1]; d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); d.setAttribute('opacity', (u < .9 ? .95 : (1 - u) * 9).toFixed(2)); };
      f(); K.loop(t0, t1, 1.6, p => { q.q = p; f(); }, (i * .1) % 1.6);
    }
    return R;
  }
  {
    const T0 = L(19), T1 = L(20), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    saturnRain(c, at('falling') - .2, T1 + .5);
    pill('ring rain', '#2f8cff', 540, 380, at('falling') - .05, T1);
  }

  // ---- S20: every half hour, enough ice to fill an Olympic pool ----
  {
    const T0 = L(20), T1 = L(21), { c } = scene(T0, T1, { enter: 'wipe' });
    const PX = 190, PY = 420, PW = 700, PH = 560;
    el('rect', { x: PX - 30, y: PY - 30, width: PW + 60, height: PH + 60, rx: 30, fill: '#e9e4ff' }, c);
    el('rect', { x: PX, y: PY, width: PW, height: PH, rx: 12, fill: '#2f8cff' }, c);
    for (let i = 1; i < 8; i++) el('line', { x1: PX + 30, y1: PY + i * PH / 8, x2: PX + PW - 30, y2: PY + i * PH / 8, stroke: '#ffc93b', 'stroke-width': 5, 'stroke-dasharray': '18 12', opacity: .8 }, c);
    el('rect', { x: PX, y: PY, width: PW * .3, height: PH, fill: C.night, opacity: .14 }, c);
    const ice = g(c), tA = at('lose') - .1, tB = at('pool', 1, true);
    for (let i = 0; i < 60; i++) { const x = PX + 30 + ((i * 113) % (PW - 70)), y = PY + 30 + ((i * 71) % (PH - 70)), b = g(ice); chunk(b, x, y, 22 + (i % 3) * 6, '#e9f3ff', i); pop(b, x, y, tA + (tB - tA) * i / 60, 0, .25); }
    counter(540, 260, T0 + .05, T1, 0, 30, T0 + .1, tB, v => Math.round(v) + ' min', C.teal);
  }

  // ---- S21: one NASA estimate: less than 100 million years left ----
  {
    const T0 = L(21), T1 = L(22), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const R = saturnRain(c, T0, T1 + .5);
    fade(R.back, 1, .25, at('estimate'), T1 - at('estimate')); fade(R.front, 1, .25, at('estimate'), T1 - at('estimate'));
    pill('< 100 million years', C.violet, 540, 380, at('100') - .05, T1);
    pill('NASA estimate', '#5a5480', 540, 1400, at('estimate') - .05, T1);
  }

  // ---- S22 loop: Earth with its ring again; the debris falls and the ring closes into the opening picture ----
  {
    const T0 = L(22), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 760] });
    s1(c, T0 - .1, .9, at('fall') - .4);
    for (let i = 0; i < 6; i++) meteor(c, [E1[0] + (i % 2 ? 1 : -1) * (300 + i * 25), E1[1] + (i % 2 ? -30 : 50)], [E1[0] + (i % 2 ? 1 : -1) * (80 + i * 12), E1[1] + (i % 3) * 20 - 20], at('watched') + i * .22, .45, '#fff3c4');
  }

  K.finish();
})();
