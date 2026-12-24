// Explainer Atlas "What If Earth Stopped Spinning for One Hour?" (engine: kurzgesagt/engine/k.js). Every time is anchored
// to a narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; labels stay out of the caption
// band 1060-1240. Light comes from the right everywhere (dark side left). East is to the right of the frame.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  const fin = (node, t, d = .25, to = 1) => { node.setAttribute('opacity', 0); fade(node, 0, to, t, d); };   // hidden until t
  K.emph('everything', 'pretend', 'gravity', 'sound', 'tornado', 'west', 'clock');

  // ---------- local drawings (flat, lit from the right) ----------
  function spinArrow(p, cx, cy, r, col = '#ffffff') {    // an eastward arc across the globe's face, head on the right
    const a = g(p), x0 = cx - r * .78, x1 = cx + r * .78, y = cy + r * .18;
    el('path', { d: `M${x0},${y} Q${cx},${y + r * .36} ${x1},${y}`, fill: 'none', stroke: col, 'stroke-width': 12, 'stroke-linecap': 'round', opacity: .9 }, a);
    el('path', { d: 'M0,0 L-34,-22 L-30,22 Z', fill: col, transform: `translate(${x1 + 6} ${y - 4}) rotate(-24)` }, a);
    return a;
  }
  function tree(p, x, y, s = 1) {                         // base at (x,y)
    const t = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -7, y: -40, width: 14, height: 40, rx: 4, fill: '#7a4a2f' }, t);
    el('circle', { cx: 0, cy: -62, r: 32, fill: '#2fae6b' }, t);
    el('circle', { cx: 10, cy: -70, r: 20, fill: '#46d68a' }, t);
    el('circle', { cx: -10, cy: -58, r: 24, fill: C.night, opacity: .18 }, t);
    return t;
  }
  function rock(p, x, y, s = 1) {
    const r = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-34,0 Q-38,-26 -12,-34 Q14,-42 30,-22 Q40,-6 34,0 Z', fill: '#8f88b8' }, r);
    el('path', { d: 'M4,-38 Q22,-34 30,-22 Q40,-6 34,0 L8,0 Z', fill: '#b9b2dc' }, r);
    return r;
  }
  function crate(p, x, y, s = 1) {
    const b = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -30, y: -60, width: 60, height: 60, rx: 6, fill: '#e09a4c' }, b);
    el('rect', { x: 6, y: -60, width: 24, height: 60, rx: 6, fill: '#f4bd72' }, b);
    el('path', { d: 'M-24,-54 L24,-6 M24,-54 L-24,-6', stroke: '#a8682c', 'stroke-width': 6, 'stroke-linecap': 'round' }, b);
    return b;
  }
  function cloud(p, x, y, s = 1) {
    const c = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    for (const [dx, dy, r] of [[-50, 6, 36], [0, -14, 48], [52, 4, 38]]) el('circle', { cx: dx, cy: dy, r, fill: '#ece9ff' }, c);
    el('rect', { x: -86, y: 4, width: 172, height: 36, rx: 18, fill: '#ece9ff' }, c);
    el('rect', { x: -86, y: 22, width: 172, height: 18, rx: 9, fill: '#b8b0e6' }, c);
    return c;
  }
  function streaks(p, x, y, n, len, col = '#dff6ff', gap = 34) {   // horizontal speed lines, trailing to the left
    const s = g(p);
    for (let i = 0; i < n; i++) el('rect', { x: x - len - (i % 2) * 40, y: y + i * gap, width: len - (i % 3) * 30, height: 8, rx: 4, fill: col, opacity: .75 - (i % 3) * .15 }, s);
    return s;
  }
  function ground(p, y, col = '#2fae6b', top = '#46d68a') {        // a flat strip of land from x -400 to 1480
    const gr = g(p);
    el('rect', { x: -400, y, width: 1880, height: 1400, fill: '#6b3f2a' }, gr);
    el('rect', { x: -400, y, width: 1880, height: 40, fill: col }, gr);
    el('rect', { x: -400, y, width: 1880, height: 12, fill: top }, gr);
    return gr;
  }
  function sea(p, y) {                                             // ocean surface strip with wave crests
    const s = g(p);
    el('rect', { x: -400, y, width: 1880, height: 1400, fill: '#1f6fd6' }, s);
    el('rect', { x: -400, y: y + 60, width: 1880, height: 1340, fill: '#1557b3' }, s);
    for (let i = 0; i < 16; i++) el('path', { d: `M${-400 + i * 120},${y} q30,-34 60,0 q30,-14 60,0`, fill: '#5fb4ff' }, s);
    return s;
  }
  function clockFace(p, x, y, r) {                                  // flat clock, hands at 7 o'clock (sunrise, an hour late)
    const c = g(p);
    el('circle', { cx: x, cy: y, r: r * 1.08, fill: '#3b3285' }, c);
    el('circle', { cx: x, cy: y, r, fill: '#ffffff' }, c);
    el('circle', { cx: x - r * .2, cy: y, r: r * .92, fill: C.night, opacity: .1 }, c);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; el('rect', { x: x - 4, y: y - r * .92, width: 8, height: r * .16, rx: 3, fill: '#3b3285', transform: `rotate(${i * 30} ${x} ${y})` }, c); }
    const hr = g(c); el('rect', { x: x - 7, y: y - r * .5, width: 14, height: r * .5, rx: 7, fill: '#170f4a' }, hr);
    const mn = g(c); el('rect', { x: x - 5, y: y - r * .78, width: 10, height: r * .78, rx: 5, fill: C.pink }, mn);
    el('circle', { cx: x, cy: y, r: 10, fill: '#170f4a' }, c);
    return { g: c, hr, mn };
  }
  // the scene's Earth: globe, a tiny person on top at the equator, and the spin arrow
  const GX = 540, GY = 720, GR = 360;
  function globe(c, t0, t1, { spinUntil = t1, arrowOff = null } = {}) {
    const E = planet(c, GX, GY, GR, BODY.earth);
    const land = rig(E.land, 0, 0, { x: -70 });
    mv(land, { x: 0 }, t0, Math.max(.05, spinUntil - t0), spinUntil < t1 ? 'power3.out' : 'none');
    const ar = spinArrow(c, GX, GY, GR);
    if (arrowOff !== null) fade(ar, 1, 0, arrowOff, .25);
    return { E, ar };
  }

  // ---------- S1 (and the loop): Earth turning; it stops; everything on top keeps going east ----------
  function s1(c, t0, t1, isLoop) {
    const spinEnd = isLoop ? t1 + 1 : at('spin', 1, true);
    const { ar } = globe(c, t0, t1, { spinUntil: spinEnd, arrowOff: isLoop ? null : spinEnd - .1 });
    const top = GY - GR;
    const things = g(c); tree(things, 430, top + 8, .7); K.person(things, 540, top + 2, 120, { shirt: C.teal }); rock(things, 640, top + 6, .8);
    return { things, top, ar };
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    const { things, top } = s1(c, 0, T1, false);
    ping(c, GX, GY, GR, GR + 90, '#bff9ff', at('spin', 1, true) - .05, .6, 6);
    const th = rig(things, 540, top);
    mv(th, { x: 260 }, at('everything') - .05, T1 - at('everything') + .2, 'power1.in');
    const st = streaks(c, 380, top - 150, 4, 160); fin(st, at('everything'), .2);
    const sr = rig(st, 380, top); mv(sr, { x: 300 }, at('everything'), T1 - at('everything') + .2, 'none');
    pill('1 hour', C.pink, 540, 160, at('hour') - .05, T1, { out: true });
  }

  // ---- S2: down at the equator: the ground already carries you east at 1,670 km/h ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 360] });
    planet(c, 900, 260, 70, BODY.moon);
    const gr = ground(c, 900);
    const who = g(c); K.person(who, 420, 900, 300, { shirt: C.teal });
    tree(c, 760, 900, 1.3);
    const gq = rig(gr, 540, 900); mv(gq, { x: 120 }, T0, T1 - T0, 'none');
    pill('Equator', C.violet, 300, 300, at('equator') - .05, T1);
    K.arrow(c, 520, 990, 860, 990, at('east') - .1, { col: C.yellow, w: 12 });
    counter(640, 460, at('ground') - .05, T1, 0, 1670, at('carries'), at('1670', 1, true), v => Math.round(v).toLocaleString('en-US') + ' km/h', C.teal);
    mv(cm, cam(540, 800, 1.05, 540, 800), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---- S3: you, the air and the oceans all travel together: matching arrows ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const sq = g(c); sea(sq, 960);
    const who = g(c); K.person(who, 300, 900, 230, { shirt: C.teal });
    el('rect', { x: 140, y: 900, width: 330, height: 60, rx: 14, fill: '#46d68a' }, c);   // a little shore under the person
    el('rect', { x: 140, y: 940, width: 330, height: 20, rx: 8, fill: '#2fae6b' }, c);
    const cl = g(c); cloud(cl, 700, 420, 1.1);
    const arrows = [[230, 600, at('feel')], [620, 560, at('air')], [620, 1010, at('oceans')]];
    for (const [x, y, t] of arrows) K.arrow(c, x, y, x + 240, y, t - .05, { col: C.yellow, w: 10 });
    const clr = rig(cl, 700, 420); mv(clr, { x: 60 }, T0, T1 - T0, 'none');
    pill('All moving together', C.teal, 540, 250, at('travel') - .1, T1);
  }

  // ---- S4: the pretend: the rock freezes in an instant; gravity still holds you down ----
  {
    const T0 = L(3), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 720] });
    const { ar } = globe(c, T0, T1, { spinUntil: at('once'), arrowOff: at('freezes') });
    const ice = el('circle', { cx: GX, cy: GY, r: GR, fill: '#bfe9ff', opacity: 0 }, c);
    fade(ice, 0, .28, at('freezes'), .3); fade(ice, .28, .1, at('once', 1, true), .6);
    ping(c, GX, GY, GR, GR + 110, '#bff9ff', at('once') - .05, .7, 8);
    const top = GY - GR; K.person(c, 540, top + 2, 120, { shirt: C.teal });
    pill('Pretend', C.pink, 540, 160, at('pretend') - .05, L(4) - .1, { out: true });
    K.arrow(c, 640, top - 160, 640, top - 30, L(4), { col: C.yellow, w: 10 });
    pill('Gravity still holds', C.teal, 540, 160, L(4), T1);
  }

  // ---- S5: everything loose keeps going east at the old speed: faster than sound ----
  {
    const T0 = L(5), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    ground(c, 900);
    const loose = g(c); K.person(loose, 330, 900, 240, { shirt: C.teal }); crate(loose, 520, 900, 1.3); rock(loose, 680, 900, 1.4); tree(loose, 160, 900, 1.1);
    const lr = rig(loose, 540, 900); mv(lr, { x: 900 }, at('going') - .1, at('speed', 1, true) - at('going') + .5, 'power2.in');
    const st = g(c); streaks(st, 300, 640, 6, 260); fin(st, at('going'), .2); fade(st, 1, 0, L(6) + .2, .3);
    K.arrow(c, 340, 1000, 760, 1000, at('east', 2) - .1, { col: C.yellow, w: 12 });
    // L07: speed bars, sound vs the equator ground
    const bars = g(c); fin(bars, L(6) - .05, .2);
    const B0 = 140, PX = .45;                                   // px per km/h
    const b1 = el('rect', { x: B0, y: 470, width: 0, height: 56, rx: 28, fill: C.lilac }, bars);
    const b2 = el('rect', { x: B0, y: 640, width: 0, height: 56, rx: 28, fill: C.yellow }, bars);
    K.tl.fromTo(b1, { attr: { width: 0 } }, { attr: { width: 1225 * PX }, duration: .5, ease: 'power2.out', immediateRender: false }, L(6));
    K.tl.fromTo(b2, { attr: { width: 0 } }, { attr: { width: 1674 * PX }, duration: .6, ease: 'power2.out', immediateRender: false }, at('sound') - .1);
    pill('Sound: 1,225 km/h', C.violet, 420, 400, at('equator', 2) - .05, T1);
    pill('Ground: 1,670 km/h', C.teal, 450, 760, at('faster') - .05, T1);
  }

  // ---- S6: the air: a wind about four times the record non-tornado gust ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const cl = g(c); cloud(cl, 300, 330, .9); cloud(cl, 820, 900, .7);
    const clr = rig(cl, 540, 600); mv(clr, { x: 700 }, T0, T1 - T0, 'power1.in');
    const st = g(c); streaks(st, 700, 300, 9, 300, '#dff6ff', 46);
    const sr = rig(st, 540, 600, { x: -300 }); mv(sr, { x: 500 }, T0, T1 - T0, 'none');
    const B0 = 140, PX = .45;
    const bars = g(c);
    const b1 = el('rect', { x: B0, y: 1000 - 160, width: 0, height: 56, rx: 28, fill: C.orange }, bars);
    const b2 = el('rect', { x: B0, y: 1000 - 30, width: 0, height: 56, rx: 28, fill: C.yellow }, bars);
    K.tl.fromTo(b1, { attr: { width: 0 } }, { attr: { width: 408 * PX }, duration: .45, ease: 'power2.out', immediateRender: false }, at('strongest') - .05);
    K.tl.fromTo(b2, { attr: { width: 0 } }, { attr: { width: 1674 * PX }, duration: .7, ease: 'power2.out', immediateRender: false }, at('four') - .05);
    pill('Record gust: 408 km/h', C.orange, 470, 760, at('gust') - .05, T1, { fg: '#170f4a' });
    pill('x4', C.pink, 940, 998, at('times'), T1, { size: 52 });
    pill('Barrow Island, 1996', C.violet, 540, 200, at('recorded') - .05, T1);
  }

  // ---- S7: whole oceans slide east ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'wipe' });
    const land = g(c); el('path', { d: 'M760,1060 L820,760 Q900,640 1100,620 L1100,1060 Z', fill: '#2fae6b' }, land);
    el('path', { d: 'M820,760 Q900,640 1100,620 L1100,680 Q930,700 860,800 Z', fill: '#46d68a' }, land);
    const w = g(c); sea(w, 880);
    const wr = rig(w, 540, 880); mv(wr, { x: 120 }, T0, T1 - T0, 'none');
    const pile = el('path', { d: 'M560,880 Q720,880 790,700 Q820,880 900,880 Z', fill: '#5fb4ff' }, c);
    const pr = rig(pile, 790, 880, { sy: 0 }); mv(pr, { sy: 1 }, at('slide') - .05, T1 - at('slide'), 'power2.out');
    K.arrow(c, 160, 760, 560, 760, at('east', 3) - .1, { col: C.yellow, w: 12 });
    pill('Oceans', '#1f6fd6', 300, 400, at('oceans', 2) - .05, T1);
  }

  // ---- S8: in the sky, the Sun stops crossing the sky (normally 15 degrees an hour) ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    ground(c, 960);
    K.person(c, 300, 960, 200, { shirt: C.teal });
    tree(c, 160, 960, 1.1);
    const path = el('path', { d: 'M120,900 Q540,140 960,900', fill: 'none', stroke: '#ffffff', 'stroke-width': 6, 'stroke-dasharray': '6 20', opacity: .8 }, c);
    const sg = g(c); K.sun(sg, 0, 0, 70);
    // the Sun moves along the arc until "stops", then hangs still
    const P = q => { const t = q, x = (1 - t) * (1 - t) * 120 + 2 * (1 - t) * t * 540 + t * t * 960, y = (1 - t) * (1 - t) * 900 + 2 * (1 - t) * t * 140 + t * t * 900; return [x, y]; };
    const sp = { q: .52 }, put = () => { const [x, y] = P(sp.q); sg.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
    put(); K.tl.fromTo(sp, { q: .52 }, { q: .64, duration: Math.max(.2, at('stops') - T0), ease: 'power2.out', immediateRender: false, onUpdate: put }, T0);
    pill('Sun: 15° an hour', C.orange, 540, 1360, T0 + .2, at('stops') + .2, { out: true, fg: '#170f4a' });
    pill('Sun: still', C.pink, 540, 1360, at('stops') + .25, T1);
    const [hx, hy] = P(.64); ping(c, hx, hy, 70, 170, '#fff3c4', at('hangs') - .05, .7, 6);
  }

  // ---- S9: the hour ends; the spin switches back on; anything at rest slides west ----
  {
    const T0 = L(10), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 720] });
    const g1 = g(c);
    const E = planet(g1, GX, GY, GR, BODY.earth);
    const land = rig(E.land, 0, 0, { x: -70 }); mv(land, { x: -40 }, at('switches'), L(11) - at('switches'), 'power2.in');
    const ar = spinArrow(g1, GX, GY, GR); fin(ar, at('switches') - .05, .2);
    pill('1 hour later', C.pink, 540, 200, T0 + .05, L(11), { out: true });
    fade(g1, 1, 0, L(11) - .1, .25);
    // L13: side view: the ground runs east again under resting things; they slide west relative to it
    const side = g(c); fin(side, L(11) - .1, .25);
    const gr = ground(side, 900);
    const gq = rig(gr, 540, 900); mv(gq, { x: 300 }, L(11), T1 - L(11) + .2, 'power1.in');
    const rest = g(side); crate(rest, 600, 900, 1.3); rock(rest, 800, 900, 1.4); tree(rest, 420, 900, 1.1);
    const rr = rig(rest, 540, 900); mv(rr, { x: -900 }, at('left') - .1, T1 - at('left') + .3, 'power2.in');
    const st = g(side); streaks(st, 1000, 620, 5, 240);
    const sr = rig(st, 540, 600, { sx: -1 }); fin(st, at('left'), .2);
    K.arrow(side, 760, 1000, 340, 1000, at('west') - .1, { col: C.yellow, w: 12 });
    pill('Things at rest slide west', C.violet, 540, 300, at('rest') - .05, T1);
  }

  // ---- S10 loop: back to the first globe, turning again; sunrise now an hour behind the clock ----
  {
    const T0 = L(12), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 720] });
    s1(c, T0, END, true);
    const sun = g(c); K.sun(sun, 1000, 300, 60);
    const ck = g(c); const cf = clockFace(ck, 220, 260, 90); pop(ck, 220, 260, at('sunrise') - .05, 0, .45);
    const hr = rig(cf.hr, 220, 260, { r: 180 }); mv(hr, { r: 210 }, at('hour', 4) - .1, .5, 'back.out(2)');
    pill('Sunrise: 1 hour late', C.pink, 640, 200, at('clock') - .1, END + 1);
  }
})();
