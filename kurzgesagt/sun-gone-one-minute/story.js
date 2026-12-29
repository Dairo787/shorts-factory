// Explainer Atlas "What If the Sun Vanished for One Minute?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; labels stay out of the caption band 1060-1240.
// Light always comes from the right: the Sun is placed on the right of every frame it is in.
'use strict';
(() => {
  const { at, lineStart: L, lineEnd: LE, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, sun, BODY, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('vanished', 'nothing', 'gravity', 'together', 'black', 'straight', 'Neptune', 'vanish');

  // ---- local drawings ----
  function ghostSun(p, x, y, r) {                       // where the Sun was: a dotted outline
    const gg = g(p);
    el('circle', { cx: x, cy: y, r, fill: '#ffd36e', opacity: .06 }, gg);
    el('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#ffd36e', 'stroke-width': 5, 'stroke-dasharray': '4 16', 'stroke-linecap': 'round', opacity: .8 }, gg);
    return gg;
  }
  function darkOver(p, x, y, r, t, d = .5, op = .78) {  // the lit side goes dark: a night disc fades in over a planet
    const o = el('circle', { cx: x, cy: y, r: r * 1.01, fill: C.night, opacity: 0 }, p);
    fade(o, 0, op, t, d); return o;
  }
  function travel(p, A, B, t, d, cols) {                // a glowing pulse that travels A -> B between t and t+d
    const pg = K.pulse(p, cols), ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    const st = rig(pg, 0, 0, { x: A[0], y: A[1], r: ang, s: 0 });
    mv(st, { s: .8 }, t, .1, 'power2.out'); mv(st, { x: B[0], y: B[1] }, t, d, 'none'); mv(st, { s: 0 }, t + d - .05, .12, 'power2.in');
  }
  // light still on its way: dots emitted before t0 stream from A to B; no new ones, so the tail moves toward B and ends at tEnd
  function lastLight(p, A, B, t0, tEnd, gap = .09) {
    const grp = g(p), n = Math.ceil((tEnd - t0) / gap) + 2, v = 1 / (tEnd - t0), ds = [];
    for (let i = 0; i < n; i++) ds.push(el('circle', { r: 7, fill: '#ffe49a', opacity: 0 }, grp));
    K.upd(t => ds.forEach((d, i) => {
      const q = (t - (t0 - i * gap)) * v;            // fraction of the way from A to B for the dot emitted at t0 - i*gap
      if (q < 0 || q > 1 || t < t0 - .2) { d.setAttribute('opacity', 0); return; }
      d.setAttribute('cx', (A[0] + (B[0] - A[0]) * q).toFixed(1)); d.setAttribute('cy', (A[1] + (B[1] - A[1]) * q).toFixed(1));
      d.setAttribute('opacity', .9);
    }));
    return grp;
  }
  // light that keeps coming: dots leave A from tStart onward, one every `gap` s, and travel to B in `dur` s (used when the Sun is back)
  function stream(p, A, B, tStart, tStop, dur = .9, gap = .07) {
    const grp = g(p), n = Math.ceil((tStop - tStart) / gap) + 1, ds = [];
    for (let i = 0; i < n; i++) ds.push(el('circle', { r: 7, fill: '#ffe49a', opacity: 0 }, grp));
    K.upd(t => ds.forEach((d, i) => {
      const q = (t - (tStart + i * gap)) / dur;
      if (q < 0 || q > 1) { d.setAttribute('opacity', 0); return; }
      d.setAttribute('cx', (A[0] + (B[0] - A[0]) * q).toFixed(1)); d.setAttribute('cy', (A[1] + (B[1] - A[1]) * q).toFixed(1));
      d.setAttribute('opacity', .9);
    }));
    return grp;
  }
  function ripples(p, x, y, t, dir = 180, col = C.cyan) {   // three gravity ripple arcs leaving (x,y), opening toward dir
    for (let k = 0; k < 3; k++) {
      const a = el('path', { d: `M${x + 40 * Math.cos((dir - 50) * Math.PI / 180)},${y + 40 * Math.sin((dir - 50) * Math.PI / 180)} A40,40 0 0 1 ${x + 40 * Math.cos((dir + 50) * Math.PI / 180)},${y + 40 * Math.sin((dir + 50) * Math.PI / 180)}`,
        fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, p);
      const st = rig(a, x, y, { s: .4 });
      K.tl.fromTo(a, { opacity: .95 }, { opacity: 0, duration: 1.3, ease: 'power1.in', immediateRender: false }, t + k * .3);
      mv(st, { s: 4.5 }, t + k * .3, 1.3, 'power1.out');
    }
  }

  // ---- S1 (and the loop): the Sun at the right, a planet lit from the right; the Sun winks out on the cue word ----
  function s1(c, t0, t1, { body = BODY.earth, sunR = 130, sunAt = [850, 470], P = [300, 820], pr = 170, vanishAt, moon = true, dim = false } = {}) {
    const pl = planet(c, P[0], P[1], pr, body);
    if (body === BODY.earth) { const land = rig(pl.land, 0, 0); mv(land, { x: -50 }, t0, t1 - t0 + .3, 'none'); }
    if (moon) planet(c, 110, 560, 36, BODY.moon);
    ghostSun(c, sunAt[0], sunAt[1], sunR);
    const sg = g(c); sun(sg, sunAt[0], sunAt[1], sunR);
    const ss = rig(sg, sunAt[0], sunAt[1]);
    mv(ss, { s: 1.06 }, t0, Math.max(.3, vanishAt - t0 - .1), 'sine.inOut');
    mv(ss, { s: 0 }, vanishAt - .05, .3, 'back.in(1.6)');
    ping(c, sunAt[0], sunAt[1], sunR * .6, sunR * 2.2, '#fff3c4', vanishAt + .15, .7, 6);
    if (dim) darkOver(c, P[0], P[1], pr, vanishAt + .2, .6, .55);   // only in the loop (Neptune sees its dark minute then); Earth sees nothing at first
    return pl;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1, { vanishAt: at('vanished') });
    pill('1 minute', C.pink, 850, 300, Math.max(1.05, at('minute')), T1, { out: true });
  }

  // ---- S2: the pretend: only a dotted outline where the Sun should be ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [850, 470] });
    ghostSun(c, 540, 600, 230);
    const q = el('text', { x: 540, y: 640, 'text-anchor': 'middle', 'font-family': 'Poppins', 'font-weight': 700, 'font-size': 120, fill: '#ffd36e', opacity: .55 }, c);
    q.textContent = '?'; pop(q, 540, 600, at('play') - .1, 0, .4);
    pill('pretend', C.violet, 540, 930, at('play') - .05, T1);
    mv(cm, cam(540, 640, 1.06, 540, 640), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S3: nothing at first: the last light still streams in from the empty spot; 8 min 20 s on its way ----
  const E3 = [230, 700], SUN3 = [910, 700];
  {
    const T0 = L(2), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    planet(c, E3[0], E3[1], 140, BODY.earth);
    planet(c, 360, 520, 26, BODY.moon);
    ghostSun(c, SUN3[0], SUN3[1], 90);
    lastLight(c, [SUN3[0] - 100, SUN3[1]], [E3[0] + 145, E3[1]], T0 - .2, LE(4));
    counter(540, 330, at('sunlight') - .05, T1, 0, 500, at('eight'), at('seconds', 1, true), v => { const s = Math.round(v); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; }, C.teal);
    pill('light in transit', C.pink, 560, 960, at('light') - .05, T1);
    mv(cm, cam(540, 700, 1.1, 540, 700), at('light'), T1 - at('light'), 'sine.inOut');
  }

  // ---- S4: the pull is late too: gravity ripples and a light pulse race side by side at the same speed ----
  {
    const T0 = L(5), T1 = L(7), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    planet(c, 200, 700, 110, BODY.earth);
    ghostSun(c, 930, 700, 80);
    ripples(c, 860, 640, at('pull'), 180);
    travel(c, [850, 640], [330, 640], at('gravity') - .1, at('light', 2) - at('gravity') + .4, [C.cyan, '#b4fcff']);
    travel(c, [850, 770], [330, 770], at('gravity') - .1, at('light', 2) - at('gravity') + .4, ['#ffc93b', '#fff3c4']);
    const lg = K.label(c, 590, 590, 'gravity', { size: 38, fill: '#b4fcff' }), ll = K.label(c, 590, 850, 'light', { size: 38, fill: '#ffe49a' });
    fade(lg, 0, 1, at('gravity'), .3); fade(ll, 0, 1, at('gravity'), .3);
    pill('speed of light', C.teal, 540, 350, at('speed') - .05, T1);
    ripples(c, 860, 640, at('faster') - .2, 180);
  }

  // ---- S5: the proof: two dead stars spiral and collide; ripples and flash arrive almost together, after 130 million years ----
  const CR = [300, 470], E5 = [830, 900];
  {
    const T0 = L(7), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe' });
    const pair = g(c), a1 = K.star(pair, CR[0] + 90, CR[1], 14, '#bfe9ff'), a2 = K.star(pair, CR[0] - 90, CR[1], 14, '#bfe9ff');
    const pr = rig(pair, CR[0], CR[1]);
    const tc = at('collided');
    mv(pr, { r: 900, s: .05 }, T0, tc - T0, 'power2.in');
    twinkle(c, CR[0], CR[1], 90, tc, '#fff'); ping(c, CR[0], CR[1], 20, 260, '#bfe9ff', tc, .8, 8); ping(c, CR[0], CR[1], 20, 180, '#ffc93b', tc + .1, .7, 6);
    planet(c, E5[0], E5[1], 70, BODY.earth);
    pill('seen 2017', C.teal, 300, 260, tc - .05, T1);
    const tR = at('gravity', 2) - .1, d = Math.max(.8, at('almost') - tR + .2);
    travel(c, [CR[0] + 40, CR[1] + 50], [E5[0] - 70, E5[1] - 60], tR, d, [C.cyan, '#b4fcff']);
    travel(c, [CR[0] + 10, CR[1] + 80], [E5[0] - 90, E5[1] - 30], tR + .25, d, ['#ffc93b', '#fff3c4']);
    pill('1.7 s apart', C.pink, 800, 1010, at('almost') - .05, T1);
    counter(540, 1400, at('raced') - .1, T1, 0, 130, at('raced'), at('years', 1, true), v => Math.round(v) + ' million years', C.violet);
  }

  // ---- S6: the dark minute arrives: a shadow edge sweeps over Earth; the day side turns black; then the Moon dims ----
  const E6 = [520, 640], M6 = [880, 300];
  {
    const T0 = L(10), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    planet(c, E6[0], E6[1], 270, BODY.earth);
    planet(c, M6[0], M6[1], 55, BODY.moon);
    const edge = g(c);
    el('rect', { x: 0, y: 0, width: 1400, height: 1920, fill: '#05031a', opacity: .55 }, edge);
    el('rect', { x: 0, y: 0, width: 16, height: 1920, fill: '#b69cff', opacity: .7 }, edge);
    const es = rig(edge, 0, 0, { x: 1180 });
    mv(es, { x: -300 }, at('darkness') - .1, at('moment', 1, true) - at('darkness') + .4, 'power1.inOut');
    fade(edge, 1, 0, at('moment', 1, true) + .3, .3);
    darkOver(c, E6[0], E6[1], 270, at('same') - .1, .8, .8);
    pill('1 minute dark', C.pink, 540, 980, at('black') - .1, L(12) - .1, { out: true });
    mv(cm, cam(M6[0], M6[1], 2.2, 540, 620), L(12) - .2, .9, 'power2.inOut');
    darkOver(c, M6[0], M6[1], 55, at('dark') + .1, .6, .8);
    pill('reflected sunlight', C.teal, 540, 960, at('moonlight') - .05, T1);
  }

  // ---- S7: Earth coasts straight off its curve: 30 km/s, about 1,800 km in the minute, only about 10 m off (magnified) ----
  const P0 = [430, 960], TOP = 330, RC = 7000;          // orbit drawn with exaggerated curvature (schematic; the real drift would be invisible); x = x0 + d^2 / 2R
  {
    const T0 = L(13), T1 = L(16), { c } = scene(T0, T1, { enter: 'wipe' });
    const ox = d => P0[0] + d * d / (2 * RC);
    let dpath = ''; for (let k = -6; k <= 26; k++) { const d = k * 30, y = P0[1] - d; dpath += (dpath ? ' L' : 'M') + `${(P0[0] + Math.sign(d) * d * d / (2 * RC) * (d < 0 ? -1 : 1)).toFixed(1)},${y}`; }
    el('path', { d: dpath, fill: 'none', stroke: '#b69cff', 'stroke-width': 6, 'stroke-dasharray': '4 18', 'stroke-linecap': 'round', opacity: .8 }, c);
    K.label(c, 600, 840, 'usual path', { size: 34, fill: '#d9ccff' });
    const line = el('line', { x1: P0[0], y1: P0[1], x2: P0[0], y2: P0[1], stroke: '#ffc93b', 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
    const eg = g(c); planet(eg, P0[0], P0[1], 48, { ...BODY.earth, night: .9 });
    const er = rig(eg, P0[0], P0[1], { y: 180, x: ox(-180) - P0[0] + 2 * (ox(-180) - P0[0]) * 0 });
    er.x = (P0[0] + 180 * 180 / (2 * RC)) - P0[0]; er._last.x = er.x; er._f();
    const ts = at('stop');                                // arrives at the departure point on "stop", then goes straight up
    mv(er, { x: 0, y: 0 }, T0, ts - T0, 'sine.out');
    mv(er, { y: -(P0[1] - TOP) }, at('coast') - .1, at('path', 1, true) - at('coast') + .1, 'none');
    K.upd(t => { const yy = P0[1] + Math.min(0, er.y); line.setAttribute('y2', yy.toFixed(1)); });
    pill('30 km/s', C.teal, 220, 600, at('coast') - .05, T1);
    pill('≈1,800 km', C.violet, 220, 720, at('end') - .05, T1);
    // magnifier at the top: the straight line and the usual path, a hair apart
    const mg = g(c), MX = 760, MY = 330;
    el('circle', { cx: MX, cy: MY, r: 150, fill: '#1b1250', stroke: '#fff', 'stroke-width': 8 }, mg);
    el('line', { x1: MX - 60, y1: MY + 140, x2: MX - 60, y2: MY - 140, stroke: '#ffc93b', 'stroke-width': 8, 'stroke-linecap': 'round' }, mg);
    el('path', { d: `M${MX - 58},${MY + 140} Q${MX - 40},${MY} ${MX + 40},${MY - 135}`, fill: 'none', stroke: '#b69cff', 'stroke-width': 8, 'stroke-dasharray': '4 16', 'stroke-linecap': 'round' }, mg);
    el('line', { x1: MX - 52, y1: MY - 40, x2: MX + 6, y2: MY - 40, stroke: '#fff', 'stroke-width': 4 }, mg);
    el('line', { x1: P0[0] + 30, y1: TOP + 10, x2: MX - 150, y2: MY + 20, stroke: '#fff', 'stroke-width': 4, opacity: .7 }, mg);
    pop(mg, MX, MY, at('ten') - .35, 0, .45);
    pill('off by ≈10 m', C.pink, 760, 560, at('ten') - .05, T1);
  }

  // ---- S8: light and pull return together; the Sun is back and Earth curves around it again ----
  const SUN8 = [880, 560];
  {
    const T0 = L(16), T1 = L(17), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] }); // S8
    el('circle', { cx: SUN8[0], cy: SUN8[1], r: 640, fill: 'none', stroke: '#b69cff', 'stroke-width': 5, 'stroke-dasharray': '4 18', opacity: .6 }, c);
    const sg = g(c); sun(sg, SUN8[0], SUN8[1], 120); pop(sg, SUN8[0], SUN8[1], at('return') - .1, 0, .5);
    const arm = g(c); const ex = SUN8[0] - 640 * Math.cos(.35), ey = SUN8[1] + 640 * Math.sin(.35);
    const ep = planet(arm, ex, ey, 60, BODY.earth);
    const night = darkOver(arm, ex, ey, 60, T0 - .3, .01, .8); fade(night, .8, 0, at('return') + .1, .5);
    const ar = rig(arm, SUN8[0], SUN8[1]);
    mv(ar, { r: 14 }, at('curve') - .2, T1 - at('curve') + .4, 'sine.inOut');
    stream(arm, [SUN8[0] - 125, SUN8[1] + 30], [ex + 70, ey - 25], at('return') + .1, T1 + .5);   // light flows from the Sun again (review round 3)
  }

  // ---- S9: the dark minute spreads past every planet (true-scale distances, Sun at the right) and reaches Neptune in about 4 hours ----
  const SX = 1040, SY = 720, PX = 30.5;                // px per astronomical unit (NASA planetary fact sheet ratios); Neptune 30.18
  {
    const T0 = L(17), T1 = L(19), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [900, 720] });
    sun(c, SX, SY, 18);
    const PL = [[1.0, 7, BODY.earth], [1.52, 5, BODY.mars], [5.20, 20, BODY.jupiter], [9.57, 17, BODY.saturn], [19.17, 13, BODY.uranus], [30.18, 13, BODY.neptune]];
    const pls = PL.map(([au, r, b]) => { const x = SX - au * PX, pg = g(c); planet(pg, x, SY, r, b); return { x, pg }; });
    const ring = g(c), core = el('circle', { cx: SX, cy: SY, r: 1, fill: 'none', stroke: '#05031a', 'stroke-width': 16, opacity: .9 }, ring);
    const e1 = el('circle', { cx: SX, cy: SY, r: 1, fill: 'none', stroke: '#b69cff', 'stroke-width': 2.5, opacity: .9 }, ring);
    const e2 = el('circle', { cx: SX, cy: SY, r: 1, fill: 'none', stroke: '#b69cff', 'stroke-width': 2.5, opacity: .9 }, ring);
    const tA = L(17) + .3, tB = at('vanished', 2, true), r0 = PX * 1.0, r1 = PX * 30.18;
    const R = t => t <= tA ? r0 : t >= tB ? r1 : r0 + (r1 - r0) * (t - tA) / (tB - tA);
    K.upd(t => {
      const r = R(t); core.setAttribute('r', r.toFixed(1)); e1.setAttribute('r', (r + 9).toFixed(1)); e2.setAttribute('r', Math.max(1, r - 9).toFixed(1));
      ring.setAttribute('opacity', t < T0 - .1 ? 0 : 1);
      pls.forEach(p => p.pg.setAttribute('opacity', Math.abs((SX - p.x) - r) < 12 ? .35 : 1));
    });
    mv(cm, cam(SX - 30, SY, 3.2, 700, 720), T0 - .2, .01);
    mv(cm, cam(560, SY, 1, 540, 720), at('spreading') - .2, 1.4, 'power2.inOut');
    counter(540, 330, at('spreading') - .1, T1, 8 / 60, 4.17, tA, tB, v => v < 1 ? Math.round(v * 60) + ' minutes' : v >= 4.1 ? '≈4 hours' : v.toFixed(1) + ' hours', C.violet, { ease: 'none' });
    pill('Neptune', C.teal, SX - 30.18 * PX + 60, 880, at('neptune') - .05, T1);
    pill('Sun', '#e8a93a', 960, 880, T0 + .3, at('spreading'), { out: true });
  }

  // ---- S10 loop: the first composition again, seen from Neptune: hours later, the far-off Sun vanishes for one minute ----
  {
    const T0 = L(19), { c } = scene(T0, END, { enter: 'zoom', focus: [300, 820] });
    s1(c, T0, END, { body: BODY.neptune, sunR: 26, vanishAt: at('vanish'), moon: false, dim: true });
    pill('4 hours later', C.violet, 300, 520, T0 + .1, END + 1);
  }
})();
