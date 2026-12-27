// Explainer Atlas "What Does a Black Hole Sound Like?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 1080 x 1920; pills and key drawings stay out of the
// caption band (y 1060-1240). Light comes from the right on every object (dark side left).
// True-scale pieces: S15 Earth-Sun bar (150 million km = 750 px) and the hearing distance (0.7 au = 525 px), ledger C17/C18.
// Symbolic pieces: the keyboard scroll (57 octaves would be 399 white keys; the counter carries the number), the chirp
// waveform shape (a rising sweep, not the data), the proton bar (drawn 3 px wide = under 1/100 of a 520 px proton).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('gas', 'flat', 'space', 'light', 'chirp', 'faint', 'Sun', 'click');

  // ---------- local drawings ----------
  let gid = 0;
  // a black hole: glowing disc (bright on the right, where the light comes from), black shadow, thin photon ring
  function blackHole(p, cx, cy, r, { tilt = -10 } = {}) {
    const grp = g(p), id = 'bh' + (gid++);
    const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, grp);
    el('stop', { offset: 0, 'stop-color': '#7a2b8c' }, lg); el('stop', { offset: .55, 'stop-color': '#ff5f8f' }, lg); el('stop', { offset: 1, 'stop-color': '#ffd27a' }, lg);
    const tr = `rotate(${tilt} ${cx} ${cy})`;
    el('circle', { cx, cy, r: r * 2.1, fill: '#ff7aa8', opacity: .12, filter: 'url(#glow)' }, grp);
    el('ellipse', { cx, cy, rx: r * 2.3, ry: r * .62, fill: 'none', stroke: `url(#${id})`, 'stroke-width': r * .42, opacity: .55, transform: tr }, grp);   // back of the disc
    el('circle', { cx, cy, r: r * 1.08, fill: 'none', stroke: '#ffd9a8', 'stroke-width': r * .07, opacity: .9 }, grp);                                      // photon ring
    el('circle', { cx, cy, r, fill: '#05020f' }, grp);
    const front = g(grp, { transform: tr });
    el('path', { d: `M${cx - r * 2.3},${cy} A${r * 2.3},${r * .62} 0 0 0 ${cx + r * 2.3},${cy}`, fill: 'none', stroke: `url(#${id})`, 'stroke-width': r * .42, 'stroke-linecap': 'round' }, front);
    el('path', { d: `M${cx + r * .6},${cy + r * .5} A${r * 1.9},${r * .45} 0 0 0 ${cx + r * 2.1},${cy + r * .05}`, fill: 'none', stroke: '#fff3c4', 'stroke-width': r * .1, 'stroke-linecap': 'round', opacity: .8 }, front);
    return grp;
  }
  // a soft cloud of hot gas (overlapping blobs), lit from the right
  function gasCloud(p, cx, cy, s, col = '#b05bd6', hi = '#e9a2ff') {
    const grp = g(p);
    for (const [dx, dy, r] of [[-1.6, .2, .9], [-.8, -.55, 1.0], [.2, -.75, 1.05], [1.2, -.35, .95], [1.6, .45, .8], [.6, .7, 1.0], [-.6, .75, .95], [0, 0, 1.3]])
      el('circle', { cx: cx + dx * s, cy: cy + dy * s, r: r * s, fill: col, opacity: .55 }, grp);
    for (const [dx, dy, r] of [[.9, -.6, .55], [1.5, .1, .45], [.4, -.95, .45]]) el('circle', { cx: cx + dx * s, cy: cy + dy * s, r: r * s, fill: hi, opacity: .35 }, grp);
    return grp;
  }
  function speaker(p, x, y, s) {                  // a flat loudspeaker facing right; cone centre (x,y)
    const grp = g(p);
    el('rect', { x: x - 80 * s, y: y - 60 * s, width: 70 * s, height: 120 * s, rx: 14 * s, fill: '#5b52b5' }, grp);
    el('path', { d: `M${x - 12 * s},${y - 40 * s} L${x + 50 * s},${y - 100 * s} L${x + 50 * s},${y + 100 * s} L${x - 12 * s},${y + 40 * s} Z`, fill: '#8f84ea' }, grp);
    el('path', { d: `M${x + 20 * s},${y - 72 * s} L${x + 50 * s},${y - 100 * s} L${x + 50 * s},${y + 100 * s} L${x + 20 * s},${y + 72 * s} Z`, fill: '#c4bdf0' }, grp);
    return grp;
  }
  // a rising sweep: frequency and height grow from left to right; returns the path element (draw it with dash offsets)
  function chirpPath(p, x0, x1, y, h, col = C.cyan, cycles = 13) {
    let d = ''; const N = 700;
    for (let i = 0; i <= N; i++) {
      const q = i / N, ph = 2 * Math.PI * cycles * Math.pow(q, 2.4), a = h * (.25 + .75 * Math.pow(q, 1.6)) * (q > .93 ? Math.max(0, 1 - (q - .93) / .07 * .9) : 1);
      d += (i ? 'L' : 'M') + (x0 + (x1 - x0) * q).toFixed(1) + ',' + (y - a * Math.sin(ph)).toFixed(1);
    }
    return el('path', { d, fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, p);
  }
  function drawOn(path, t, d) {
    const len = path.getTotalLength(); path.setAttribute('stroke-dasharray', `${len} ${len}`);
    K.tl.fromTo(path, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: Math.max(.05, d), ease: 'none', immediateRender: false }, t);
    path.setAttribute('stroke-dashoffset', len);
  }
  // a flat L-shaped detector seen from above at an angle: corner building, two long arms
  function detector(p, x, y, armX, armY) {
    const grp = g(p);
    el('rect', { x, y: y - 14, width: armX, height: 28, rx: 14, fill: '#dcd7ff' }, grp);
    el('rect', { x, y: y - 14, width: armX, height: 10, rx: 5, fill: '#ffffff', opacity: .7 }, grp);
    el('rect', { x: x - 14, y: y - armY, width: 28, height: armY, rx: 14, fill: '#c4bdf0' }, grp);
    el('rect', { x: x + 2, y: y - armY, width: 12, height: armY, rx: 6, fill: '#ffffff', opacity: .55 }, grp);
    for (const [ex, ey] of [[x + armX, y], [x, y - armY]]) { el('rect', { x: ex - 34, y: ey - 30, width: 68, height: 60, rx: 10, fill: '#8f88d6' }, grp); el('rect', { x: ex, y: ey - 30, width: 34, height: 60, rx: 10, fill: '#b3adf0' }, grp); }
    el('rect', { x: x - 60, y: y - 50, width: 120, height: 100, rx: 14, fill: '#8f88d6' }, grp);
    el('rect', { x, y: y - 50, width: 60, height: 100, rx: 14, fill: '#b3adf0' }, grp);
    return grp;
  }
  // a big head in profile (facing right) with the inner ear (a glowing spiral) inside
  function head(p, cx, cy, r) {
    const grp = g(p);
    el('rect', { x: cx - r * .45, y: cy + r * .55, width: r * .7, height: r * .9, rx: r * .2, fill: '#e09a74' }, grp);    // neck
    el('rect', { x: cx - r * 1.1, y: cy + r * 1.25, width: r * 2.1, height: r * .9, rx: r * .4, fill: C.teal }, grp);      // shoulders
    el('rect', { x: cx - r * 1.1, y: cy + r * 1.25, width: r * .9, height: r * .9, rx: r * .4, fill: C.night, opacity: .25 }, grp);
    el('circle', { cx, cy, r, fill: '#f2b48c' }, grp);
    el('ellipse', { cx: cx + r * .95, cy: cy + r * .12, rx: r * .16, ry: r * .2, fill: '#f2b48c' }, grp);                // nose
    el('path', { d: `M${cx - r},${cy - r * .1} A${r},${r} 0 0 1 ${cx + r * .9},${cy - r * .45} Q${cx + r * .1},${cy - r * .7} ${cx - r * .55},${cy + r * .1} Z`, fill: '#2a1d4f' }, grp);  // hair
    el('circle', { cx: cx - r * .3, cy, r: r * .98, fill: C.night, opacity: .14 }, grp);                                   // shade (left)
    el('circle', { cx: cx + r * .55, cy: cy - r * .12, r: r * .07, fill: C.ink }, grp);                                    // eye
    el('ellipse', { cx: cx - r * .12, cy: cy + r * .1, rx: r * .14, ry: r * .22, fill: '#e09a74' }, grp);                // outer ear
    return grp;
  }
  function cochlea(p, cx, cy, s, col = C.yellow) {
    let d = ''; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 5, rr = s * (1 - i / 140); d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1); }
    return el('path', { d, fill: 'none', stroke: col, 'stroke-width': s * .16, 'stroke-linecap': 'round' }, p);
  }
  function pair(p, cx, cy, sep, r) {               // two black holes; spin(t0, t1, turns, endSep) orbits them without turning the drawings
    const grp = g(p), a = g(grp), b = g(grp);
    blackHole(a, 0, 0, r, { tilt: -6 }); blackHole(b, 0, 0, r * .9, { tilt: -14 });
    const place = (ang, d) => { a.setAttribute('transform', `translate(${(cx - d * Math.cos(ang)).toFixed(1)} ${(cy - d * .55 * Math.sin(ang)).toFixed(1)})`);
      b.setAttribute('transform', `translate(${(cx + d * Math.cos(ang)).toFixed(1)} ${(cy + d * .55 * Math.sin(ang)).toFixed(1)})`); };
    place(0, sep);
    grp.spin = (t0, t1, turns, endSep = sep, ease = q => q) => K.upd(t => { const q = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), e = ease(q); place(e * turns * 2 * Math.PI, sep + (endSep - sep) * e); });
    return grp;
  }

  // ---------- S1 (and the loop): one black hole, sound rings fading out into silence ----------
  const BH = [540, 640];
  function s1(c, t0, t1) {
    const b = g(c); blackHole(b, BH[0], BH[1], 120);
    const st = rig(b, BH[0], BH[1], { s: .92 }); mv(st, { s: 1.04 }, t0, t1 - t0, 'sine.inOut');
    return b;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    for (const [k, t] of [[0, .1], [1, .7], [2, 1.3]]) ping(c, BH[0], BH[1], 150, 420 - k * 60, '#ffffff', t, 1.1, 5);
  }

  // ---- S2: L02, no air: a speaker in empty space, its sound rings die at once ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: BH });
    const sp = g(c); speaker(sp, 380, 640, 1.6); slideIn(sp, 380, 640, T0 + .05, -600, 0, .6);
    for (const k of [0, 1, 2]) ping(c, 470, 640, 60, 170, '#ffffff', at('air') - .3 + k * .45, .5, 6);
    pill('Almost no air', C.violet, 540, 330, at('air') - .05, T1);
    mv(cm, cam(540, 700, 1.06, 540, 700), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---- S3: L03, the Perseus black hole inside a vast cloud of hot gas ----
  {
    const T0 = L(2), T1 = L(3), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const cl = g(c); gasCloud(cl, 540, 650, 210); pop(cl, 540, 650, at('cloud') - .25, .3, .6, 'back.out(1.4)');
    blackHole(c, 540, 650, 55);
    pill('Perseus cluster', C.teal, 540, 250, at('perseus') - .05, T1);
    pill('Hot gas', C.pink, 820, 960, at('gas') - .05, T1);
    mv(cm, cam(540, 650, 1.0, 540, 650), T0, .01); mv(cm, cam(540, 650, .9, 540, 650), T0 + .2, T1 - T0, 'sine.inOut');
  }

  // ---- S4: L04, outbursts blow bubbles in the gas and send ripples through it ----
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    gasCloud(c, 540, 650, 260, '#9a4fc9', '#e3a0ff');
    for (const dy of [-1, 1]) {
      const b = g(c);
      el('ellipse', { cx: 540, cy: 650 + dy * 210, rx: 120, ry: 100, fill: '#2a1660', opacity: .85 }, b);
      el('ellipse', { cx: 580, cy: 650 + dy * 210 - 20, rx: 70, ry: 50, fill: '#3d2484', opacity: .7 }, b);
      const st = rig(b, 540, 650 + dy * 210, { s: .2 }); mv(st, { s: 1 }, T0 + .05, 1.2, 'power2.out');
      const jet = el('path', { d: `M528,650 L540,${650 + dy * 330} L552,650 Z`, fill: '#bff9ff', opacity: .9 }, c);
      const js = rig(jet, 540, 650, { sy: 0 }); mv(js, { sy: 1 }, T0, .35, 'power2.out');
    }
    blackHole(c, 540, 650, 50);
    for (let k = 0; k < 5; k++) ping(c, 540, 650, 90, 560, '#f7d6ff', at('ripples') - .1 + k * ((T1 - at('ripples')) / 5), 1.4, 9);
    pill('Outbursts', C.teal, 820, 300, at('outbursts') - .05, at('ripples') + .3, { out: true });
    pill('Pressure waves, like sound', C.violet, 540, 960, at('ripples') + .3, T1, { size: 36 });
    mv(cm, cam(540, 650, 1.06, 540, 650), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S5: L05 first half, the note: a big B flat ----
  const T57 = at('57') - .25;
  {
    const T0 = L(4), T1 = T57, { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    const n = g(c);
    el('ellipse', { cx: 470, cy: 760, rx: 95, ry: 70, fill: C.yellow, transform: 'rotate(-22 470 760)' }, n);
    el('ellipse', { cx: 450, cy: 775, rx: 55, ry: 38, fill: '#e0a520', opacity: .6, transform: 'rotate(-22 470 760)' }, n);
    el('rect', { x: 548, y: 400, width: 22, height: 360, rx: 11, fill: C.yellow }, n);
    el('path', { d: 'M570,400 C640,440 700,470 690,600 C670,520 630,500 570,480 Z', fill: C.yellow }, n);
    pop(n, 560, 600, T0 + .1, 0, .5);
    pill('B♭', C.pink, 800, 360, at('flat') - .05, T1, { size: 64 });
  }

  // ---- S6: L05-L06, 57 octaves below middle C: a keyboard scrolling far off to the left; too deep to hear ----
  {
    const T0 = T57, T1 = L(6), { c } = scene(T0, T1, { enter: 'wipe' });
    const kb = g(c), KW = 46, KY = 560, KH = 300, N = 160;
    for (let i = 0; i < N; i++) {
      const x = 540 - (N - 30) * KW + i * KW;
      el('rect', { x, y: KY, width: KW - 4, height: KH, rx: 6, fill: '#f4f2ff' }, kb);
      el('rect', { x: x + KW * .55, y: KY, width: KW * .4, height: KH, rx: 6, fill: '#ffffff' }, kb);
      if ([0, 1, 3, 4, 5].includes(((i % 7) + 7) % 7)) el('rect', { x: x + KW * .62, y: KY, width: KW * .62, height: KH * .6, rx: 5, fill: '#1c1450' }, kb);
    }
    const midX = 540 + 3 * KW;
    el('circle', { cx: midX + KW / 2 - 2, cy: KY + KH - 40, r: 14, fill: C.yellow }, kb);
    const kst = rig(kb, 540, 960); mv(kst, { x: (N - 34) * KW }, at('below') - .1, at('c', 1, true) - at('below') + 1.0, 'power2.in');
    pill('Middle C', C.teal, midX + 20, 470, T0 + .1, at('below') + .2, { out: true });
    counter(540, 330, T0 + .05, T1, 0, 57, at('57') - .1, at('c', 1, true) + .6, v => '−' + Math.round(v) + ' octaves', C.violet);
    pill('Too deep for human ears', C.pink, 540, 960, at('deep') - .1, T1, { size: 38 });
  }

  // ---- S7: L07-L08, two black holes spiral together and shake space ----
  {
    const T0 = L(6), T1 = L(8), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    const grid = g(c);
    for (let i = 0; i < 14; i++) el('circle', { cx: 540, cy: 650, r: 60 + i * 55, fill: 'none', stroke: '#6f5fd6', 'stroke-width': 3, opacity: .45 }, grid);
    const pr = pair(c, 540, 650, 170, 45); pr.spin(T0, T1, 4, 70, q => q * q);
    const t0 = at('shake') - .2;
    for (let k = 0; k < 7; k++) ping(c, 540, 650, 80, 640, '#bff9ff', t0 + k * .28, 1.2, 8);
    pill('Ripples in space', C.teal, 540, 250, at('space', 2) - .05, T1);
    mv(cm, cam(540, 650, 1.08, 540, 650), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S8: L09, the ripple races at the speed of light, a sound wave left behind ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'wipe' });
    pair(c, 170, 650, 45, 22);
    planet(c, 960, 650, 70, BODY.earth);
    const rp = g(c); for (const dx of [0, 26, 52]) el('path', { d: `M${dx},560 Q${dx + 40},650 ${dx},740`, fill: 'none', stroke: '#bff9ff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 1 - dx / 90 }, rp);
    const rs = rig(rp, 0, 650, { x: 230 }); mv(rs, { x: 840 }, at('races') - .1, at('light') - at('races') + .4, 'power1.in');
    const sw = g(c); for (const dx of [0, 22]) el('path', { d: `M${dx},610 Q${dx + 26},650 ${dx},690`, fill: 'none', stroke: '#ffffff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .5 }, sw);
    const ss = rig(sw, 0, 650, { x: 230 }); mv(ss, { x: 270 }, at('races') - .1, T1 - at('races'), 'none');
    pill('Speed of light', C.teal, 700, 420, at('light') - .05, T1);
    pill('Speed of sound', '#6d63b8', 330, 880, at('sound', 4) - .1, T1);
  }

  // ---- S9: L10, 2015: an L-shaped detector on Earth catches it ----
  {
    const T0 = L(9), T1 = L(10), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 700], bg: 'sky' });
    el('rect', { x: -200, y: 620, width: 1480, height: 1500, fill: '#3fae6f' }, c);
    el('rect', { x: -200, y: 620, width: 1480, height: 30, fill: '#62c98a' }, c);
    el('path', { d: 'M260,880 L560,690', stroke: '#c4bdf0', 'stroke-width': 26, 'stroke-linecap': 'round' }, c);
    el('path', { d: 'M266,870 L564,682', stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: .5 }, c);
    el('rect', { x: 530, y: 660, width: 64, height: 54, rx: 10, fill: '#8f88d6' }, c); el('rect', { x: 562, y: 660, width: 32, height: 54, rx: 10, fill: '#b3adf0' }, c);
    detector(c, 260, 880, 640, 0);
    for (let k = 0; k < 3; k++) ping(c, 560, 780, 40, 380, '#ffffff', at('detectors') + .2 + k * .3, 1.0, 6);
    pill('2015', C.pink, 300, 330, at('thousand') - .05, T1);
    pill('Left 1.3 billion years ago', C.violet, 540, 470, at('caught') - .1, T1, { size: 36 });
    mv(cm, cam(540, 860, 1.05, 540, 860), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S10: L11, the wave climbs in pitch, into the low notes we hear ----
  const WX0 = 110, WX1 = 970, WY = 650;
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'wipe' });
    const band = el('rect', { x: 60, y: WY - 260, width: 960, height: 520, rx: 30, fill: '#2fe6ff', opacity: 0 }, c);
    fade(band, 0, .12, at('low') - .1, .4);
    const pth = chirpPath(c, WX0, WX1, WY, 210);
    drawOn(pth, T0 + .2, at('hear', 1, true) - T0 - .2);
    const pr = g(c); pair(pr, 540, 330, 70, 20); pop(pr, 540, 330, T0 + .1, 0, .4);
    pill('35 → 250 Hz', C.violet, 540, 960, at('low') - .05, T1);
    pill('Pitch rises', C.teal, 820, 330, at('climbed') - .05, T1);
  }

  // ---- S11: L12, the whole climb takes about 0.2 seconds ----
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'fade' });
    const pth = chirpPath(c, WX0, WX1, WY, 210, '#bff9ff');
    pth.setAttribute('opacity', .35);
    const p2 = chirpPath(c, WX0, WX1, WY, 210, C.yellow);
    drawOn(p2, at('climb') - .1, at('second', 2) - at('climb') + .3);
    counter(540, 330, T0 + .05, T1, 0, .2, at('climb'), at('second', 2, true), v => v.toFixed(1) + ' s', C.teal);
  }

  // ---- S12: L13, raised in pitch and played on a speaker: a quick chirp ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    const sp = g(c); speaker(sp, 250, 650, 1.7); pop(sp, 250, 650, T0 + .05, 0, .45);
    const ch = chirpPath(c, 380, 1000, 650, 150, C.cyan, 16);
    drawOn(ch, at('chirp') - .5, .6);
    pill('Raised in pitch', C.violet, 640, 330, at('raised') - .05, at('chirp') - .2, { out: true });
    pill('Chirp', C.pink, 700, 900, at('chirp') - .05, T1, { size: 52 });
  }

  // ---- S13: L14-L15, faint at Earth: the arm moves by less than a hundredth of a proton ----
  {
    const T0 = L(13), T1 = L(15), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const det = g(c); detector(det, 200, 820, 760, 540);
    pill('4 km arms', C.teal, 620, 960, at('arms') - .4, at('arms') + .9, { out: true });
    mv(cm, cam(540, 650, 1.0, 540, 650), T0, .01);
    mv(cm, cam(960, 820, 4.5, 540, 700), at('arms') + .6, .9, 'power3.inOut');
    // proton, drawn in arm-end close-up space (camera zooms onto the arm end)
    const pz = g(c, { opacity: 0 });
    el('rect', { x: 700, y: 500, width: 600, height: 700, fill: '#120a3a' }, pz);
    el('circle', { cx: 960, cy: 800, r: 52, fill: '#ff7aa8' }, pz);
    el('circle', { cx: 948, cy: 806, r: 50, fill: C.night, opacity: .18 }, pz);
    el('circle', { cx: 978, cy: 782, r: 15, fill: '#fff', opacity: .35 }, pz);
    el('rect', { x: 1018, y: 782, width: 1.0, height: 36, fill: C.yellow }, pz);
    fade(pz, 0, 1, at('arms') + 1.2, .35);
    pill('Proton', C.pink, 300, 470, at("proton's") - .1, T1);
    pill('Change: < 1/100 of its width', C.violet, 540, 330, at('hundredth') - .05, T1, { size: 36 });
    K.arrow(c, 1046, 752, 1022, 786, at('hundredth'), { col: C.yellow, w: 1.6, head: 7 });
  }

  // ---- S14: L16-L17, closer: the wave could shake the inner ear through the skull ----
  {
    const T0 = L(15), T1 = L(17), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    const hd = g(c); head(hd, 520, 560, 200); slideIn(hd, 520, 560, T0 + .05, -700, 0, .6);
    const co = g(c); cochlea(co, 496, 580, 40); pop(co, 496, 580, at('inner') - .1, 0, .5);
    for (let k = 0; k < 4; k++) ping(c, 496, 580, 50, 330, '#bff9ff', at('shake') - .1 + k * .35, .9, 6);
    pill('Inner ear', C.yellow, 880, 760, at('inner') - .05, T1, { fg: '#120a3a' });
    pill('New estimate (2026)', C.violet, 540, 230, at('estimate') - .05, T1, { size: 36 });
    mv(cm, cam(540, 650, 1.06, 540, 650), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---- S15: L18, true scale: the hearing distance (new estimate, 0.7 au) under the Earth-Sun distance (1 au) ----
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { enter: 'wipe' });
    const AU = 750, SX = 930;
    K.sun(c, SX, 420, 70);
    planet(c, SX - AU, 420, 34, BODY.earth);
    const b1 = g(c);
    el('rect', { x: SX - AU, y: 545, width: AU, height: 10, rx: 5, fill: '#ffd36e' }, b1);
    for (const x of [SX - AU, SX]) el('rect', { x: x - 5, y: 525, width: 10, height: 50, rx: 5, fill: '#ffd36e' }, b1);
    fade(b1, 0, 1, at('roughly') - .1, .3);
    pill('Earth to Sun: 150 million km', '#c9851f', 540, 650, at('roughly') - .05, T1, { size: 34 });
    pair(c, SX, 870, 26, 13);
    const hx = SX - .7 * AU;
    const b2 = el('rect', { x: hx, y: 865, width: .7 * AU, height: 10, rx: 5, fill: C.cyan }, c);
    const b2s = rig(b2, SX, 870, { sx: 0 }); mv(b2s, { sx: 1 }, at('collision') - .1, .7, 'power2.out');
    const ear = el('circle', { cx: hx, cy: 870, r: 16, fill: C.cyan }, c); pop(ear, hx, 870, at('collision') + .6, 0, .3);
    pill('New estimate: about 0.7 of that', C.teal, 540, 980, at('sun') - .3, T1, { size: 34 });
  }

  // ---- S16 loop: back to the first picture; two black holes merge into one short click ----
  {
    const T0 = L(18), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 760] });
    const tm = at('merge');
    const pr = pair(c, BH[0], BH[1], 190, 55); pr.spin(T0, tm + .1, 2.5, 0, q => q * q);
    K.tl.set(pr, { visibility: 'hidden' }, tm + .1);
    const one = g(c); s1(one, tm, END);
    const os = rig(one, BH[0], BH[1], { s: 0 }); mv(os, { s: 1 }, tm + .05, .25, 'back.out(2)');
    ping(c, BH[0], BH[1], 140, 520, '#ffffff', tm + .05, .5, 10);
    ping(c, BH[0], BH[1], 140, 560, C.yellow, at('click'), .5, 12);
    pill('Click: under 0.1 s', C.pink, 540, 330, at('click') - .05, END + 1);
  }
})();
