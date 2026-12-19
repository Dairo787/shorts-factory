// Explainer Atlas "The Mirror on the Moon" (engine: kurzgesagt/engine/k.js). Every time is anchored to a narration word
// or line start, never to fixed seconds. Frame coordinates 0..1080 x 0..1920; keep labels out of the caption band 1060-1240.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, note, scene, C } = K;
  const END = K.dur;
  K.emph('mirror', 'mirrors', 'laser', 'tides', 'wider');

  // ---- local drawings ----
  function dome(p, x, y, rot = 0) {                      // small observatory; base centre at (x,y); laser exit at (0,-62) local
    const d = g(p, { transform: `translate(${x} ${y}) rotate(${rot})` });
    el('rect', { x: -46, y: -30, width: 92, height: 32, rx: 6, fill: '#8f88d6' }, d);
    el('rect', { x: 10, y: -30, width: 36, height: 32, rx: 6, fill: '#b3adf0' }, d);
    el('path', { d: 'M-46,-28 A46,46 0 0 1 46,-28 Z', fill: '#ece9ff' }, d);
    el('path', { d: 'M-46,-28 A46,46 0 0 1 -6,-73 L-6,-28 Z', fill: '#c4bdf0' }, d);
    el('rect', { x: -7, y: -74, width: 14, height: 46, rx: 4, fill: '#3b3285' }, d);
    return d;
  }
  function mirrorPanel(p, x, y, s = 1) {                  // a tilted panel of round reflectors on two legs; base at (x,y)
    const m = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-60,0 L-40,-70 M60,0 L40,-70', stroke: '#9d97d8', 'stroke-width': 8, 'stroke-linecap': 'round' }, m);
    const face = g(m, { transform: 'translate(0 -110) skewX(-12)' });
    el('rect', { x: -96, y: -60, width: 192, height: 120, rx: 10, fill: '#5b52b5' }, face);
    el('rect', { x: -96, y: -60, width: 192, height: 16, rx: 8, fill: '#8f84ea' }, face);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const cx = -75 + i * 30, cy = -36 + j * 26;
      el('circle', { cx, cy, r: 11, fill: '#bfe9ff' }, face); el('circle', { cx: cx + 3, cy: cy - 3, r: 4, fill: '#fff', opacity: .85 }, face);
    }
    return m;
  }
  // a beam from A to B that shoots out over d seconds from t, then fades at t1
  function beam(p, A, B, t, t1, d = .3, col = '#3cf27a') {
    const b = el('line', { x1: A[0], y1: A[1], x2: A[0], y2: A[1], stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .9 }, p);
    const glow = el('line', { x1: A[0], y1: A[1], x2: A[0], y2: A[1], stroke: col, 'stroke-width': 22, opacity: .3, filter: 'url(#blur3)' }, p);
    for (const e of [b, glow]) { K.show(e, t, t1); K.tl.fromTo(e, { attr: { x2: A[0], y2: A[1] } }, { attr: { x2: B[0], y2: B[1] }, duration: d, ease: 'power1.in', immediateRender: false }, t); }
  }
  // a glowing pulse that travels A -> B between t and t+d
  function travel(p, A, B, t, d, cols) {
    const pg = K.pulse(p, cols), ang = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    const st = rig(pg, 0, 0, { x: A[0], y: A[1], r: ang, s: 0 });
    mv(st, { s: .8 }, t, .1, 'power2.out'); mv(st, { x: B[0], y: B[1] }, t, d, 'none'); mv(st, { s: 0 }, t + d - .05, .12, 'power2.in');
  }

  // ---- S1 (and the loop): Earth with an observatory, the Moon far off, drifting away ----
  const MOON1 = [820, 380], EXIT1 = [546, 856];
  function s1(c, t0, t1, loopEnd) {
    const E = planet(c, 330, 1450, 560, BODY.earth);
    dome(c, 521, 926, 20);
    const mg = g(c); planet(mg, MOON1[0], MOON1[1], 110, BODY.moon);
    mirrorPanel(mg, MOON1[0] - 30, MOON1[1] - 70, .28);
    const land = rig(E.land, 0, 0); mv(land, { x: -60 }, t0, t1 - t0, 'none');   // Earth turns
    const mr = rig(mg, MOON1[0], MOON1[1]); mv(mr, { x: 70, y: -45 }, t0, t1 - t0, 'sine.inOut');
    return mg;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    twinkle(c, MOON1[0] + 30, MOON1[1] - 95, 34, at('mirror') + .05, '#bff9ff');
    ping(c, MOON1[0] + 70, MOON1[1] - 45, 30, 150, '#bff9ff', at('proves'), .6, 5);
    K.dots(c, [600, 800], [870, 360], at('drifting'), at('away'), { n: 18, r: 4, op: .5 });
    pill('Moon', C.pink, 820, 600, at('moon'), T1, { out: true });
  }

  // ---- S2: on the Moon, 1969: an astronaut leaves the mirror panel ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: MOON1 });
    planet(c, 230, 330, 80, BODY.earth);
    planet(c, 540, 2150, 1150, { ...BODY.moon, haloOp: .2, night: .3 });
    const astro = g(c); K.person(astro, 300, 1030, 420, { skin: '#f4f2ff', shirt: '#e9e6ff', pants: '#cfcaf0', hair: '#7fd0ff' });
    slideIn(astro, 300, 1030, T0 + .1, -500, 0, .7);
    const panel = g(c); mirrorPanel(panel, 720, 1020, 1.25);
    pop(panel, 720, 1020, at('panel') - .1, 0, .45);
    twinkle(c, 690, 860, 30, at('mirrors') + .1, '#bff9ff');
    pill('1969', C.teal, 300, 520, at('nineteen'), T1);
    pill('Apollo 11', C.pink, 720, 640, at('apollo'), T1);
    mv(cm, cam(540, 900, 1.06, 540, 900), T0 + .8, T1 - T0, 'sine.inOut');
  }

  // ---- S3: the laser shot: dome on Earth, beam up to the Moon, pulse there and back ----
  const DOME = [300, 1296], EX3 = [300, 1222], MOON3 = [760, 330];
  {
    const T0 = L(2), T1 = L(4), { c } = scene(T0, T1, { enter: 'wipe' });
    planet(c, 300, 1800, 500, BODY.earth);
    planet(c, MOON3[0], MOON3[1], 120, BODY.moon); mirrorPanel(c, MOON3[0] - 25, MOON3[1] - 80, .3);
    const dm = g(c); dome(dm, DOME[0], DOME[1]); pop(dm, DOME[0], DOME[1], T0 + .05, 0, .4);
    beam(c, EX3, [MOON3[0] - 40, MOON3[1] + 90], at('fire'), T1 + .2, .35);
    const up = at('crosses'), hit = at('hits'), back = at('back');
    travel(c, EX3, [MOON3[0] - 40, MOON3[1] + 90], up, hit - up, ['#3cf27a', '#c9ffd9']);
    twinkle(c, MOON3[0] - 40, MOON3[1] + 60, 40, hit, '#c9ffd9'); ping(c, MOON3[0] - 40, MOON3[1] + 90, 20, 140, '#c9ffd9', hit, .6, 5);
    travel(c, [MOON3[0] - 40, MOON3[1] + 90], EX3, back - .15, T1 - back + .1, ['#3cf27a', '#c9ffd9']);
    pill('Laser', '#1fae5a', 180, 1000, at('lasers'), at('crosses') + .2, { out: true });
    pill('≈ 384,000 km', C.violet, 760, 820, at('384000'), T1);
    note(T0, T1);
  }

  // ---- S4: the round trip, timed: a clock pill counts to 2.5 s while the pulse goes there and back ----
  const E4 = [190, 760], M4 = [900, 760];
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    planet(c, E4[0], E4[1], 110, BODY.earth); planet(c, M4[0], M4[1], 34, BODY.moon);
    K.dots(c, [E4[0] + 120, E4[1]], [M4[0] - 45, M4[1]], T0, T0 + .6, { n: 26, r: 4, op: .45 });
    const tA = at('round'), tB = at('seconds', 1, true);
    travel(c, [E4[0] + 115, E4[1] - 8], [M4[0] - 38, M4[1] - 8], tA, (tB - tA) / 2, ['#3cf27a', '#c9ffd9']);
    travel(c, [M4[0] - 38, M4[1] + 8], [E4[0] + 115, E4[1] + 8], tA + (tB - tA) / 2, (tB - tA) / 2, ['#3cf27a', '#c9ffd9']);
    counter(540, 480, T0 + .05, T1, 0, 2.5, tA, tB, v => v.toFixed(1) + ' s', C.teal);
    note(T0, T1);
  }

  // ---- S5: close on the mirror; millimetre precision ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    planet(c, 540, 2300, 1400, { ...BODY.moon, haloOp: .2, night: .3 });
    mirrorPanel(c, 610, 1010, 3.2);
    const tick = g(c, { transform: 'translate(250 400)' });
    el('rect', { x: 0, y: -10, width: 580, height: 20, rx: 10, fill: '#ffc93b' }, tick);
    for (let i = 0; i <= 20; i++) el('rect', { x: i * 29 - 2, y: i % 5 ? 10 : 10, width: 4, height: i % 5 ? 26 : 46, fill: '#ffc93b' }, tick);
    slideIn(tick, 540, 400, at('distance') - .2, 0, -300, .5);
    pill('Accurate to millimetres', C.pink, 540, 250, at('millimetres') - .05, T1);
    mv(cm, cam(540, 700, 1.08, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S6: the distance grows by 3.8 cm a year ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'wipe' });
    planet(c, 170, 760, 120, BODY.earth);
    const mg = g(c); planet(mg, 860, 760, 40, BODY.moon);
    const line = el('line', { x1: 300, y1: 880, x2: 860, y2: 880, stroke: '#fff', 'stroke-width': 5, 'stroke-dasharray': '2 18', 'stroke-linecap': 'round', opacity: .7 }, c);
    const mr = rig(mg, 860, 760); mv(mr, { x: 110 }, at('growing') - .2, T1 - at('growing') + .2, 'power1.inOut');
    K.upd(() => line.setAttribute('x2', (860 + mr.x).toFixed(1)));
    K.arrow(c, 900, 640, 1020, 640, at('growing'), { col: C.yellow, w: 9 });
    counter(540, 480, at('growing') - .1, T1, 0, 3.8, at('by'), at('year', 1, true), v => '+' + v.toFixed(1) + ' cm', C.violet);
    pill('every year', C.teal, 540, 1000, at('every') - .05, T1);
    note(T0, T1);
  }

  // ---- S7: since 1969: more than two metres, taller than a person ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'fade' });
    planet(c, 880, 300, 70, BODY.moon);
    const GY = 1020, PX = 2.7;                            // px per cm: a 170 cm person, a 217 cm bar
    el('rect', { x: 80, y: GY, width: 920, height: 10, rx: 5, fill: '#7a6fd6', opacity: .7 }, c);
    K.person(c, 380, GY, 170 * PX / 1.01, { shirt: C.teal });   // person() is 1.01 h tall
    const bar = el('rect', { x: 620, y: GY, width: 120, height: 0, rx: 14, fill: C.yellow }, c);
    const tA = at('since') + .1, tB = at('metres', 1, true);
    K.tl.fromTo(bar, { attr: { y: GY, height: 0 } }, { attr: { y: GY - 217 * PX, height: 217 * PX }, duration: tB - tA, ease: 'power1.inOut', immediateRender: false }, tA);
    counter(540, 260, T0 + .05, T1, 1969, 2026, tA, tB, v => String(Math.round(v)), C.teal);
    pill('> 2 m', C.pink, 820, 450, at('two', 2) - .05, T1);
  }

  // ---- S8: why: the ocean bulge the Moon raises pulls back on it; the orbit widens ----
  {
    const T0 = L(8), T1 = L(10), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const ER = [540, 760];
    const orbit = g(c); el('circle', { cx: ER[0], cy: ER[1], r: 400, fill: 'none', stroke: '#8f84ea', 'stroke-width': 4, 'stroke-dasharray': '6 20', opacity: .7 }, orbit);
    const orb = rig(orbit, ER[0], ER[1]);
    const bulge = g(c); el('ellipse', { cx: ER[0], cy: ER[1], rx: 310, ry: 232, fill: '#5fdcff', opacity: .4, transform: `rotate(-32 ${ER[0]} ${ER[1]})` }, bulge);
    const bg = rig(bulge, ER[0], ER[1], { sx: .75, sy: .97 });
    planet(c, ER[0], ER[1], 220, BODY.earth);
    const MA = -12 * Math.PI / 180, mx = ER[0] + 400 * Math.cos(MA), my = ER[1] + 400 * Math.sin(MA);
    const mg = g(c); planet(mg, mx, my, 50, BODY.moon);
    const mr = rig(mg, mx, my);
    mv(bg, { sx: 1.12, sy: 1 }, at('tides') - .2, .7, 'back.out(1.6)');
    pill('Ocean tides', C.teal, 280, 420, at('ocean') - .05, at('tug') - .1, { out: true });
    K.arrow(c, ER[0] + 235, ER[1] - 150, mx - 70, my - 40, at('tug'), { col: C.yellow, w: 9, d: .4 });
    mv(orb, { s: 1.1 }, at('nudge') - .1, at('orbit', 1, true) - at('nudge') + .3, 'power2.inOut');
    mv(mr, { x: 40 * Math.cos(MA), y: 40 * Math.sin(MA) }, at('nudge') - .1, at('orbit', 1, true) - at('nudge') + .3, 'power2.inOut');
    pill('Wider orbit', C.pink, 820, 300, at('wider') - .05, T1);
    note(T0, T1);
  }

  // ---- S9 loop: back to the first composition; the laser fires again, a little further ----
  {
    const T0 = L(10), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 900] });
    s1(c, T0, END);
    beam(c, EXIT1, [MOON1[0] + 20, MOON1[1] - 10], at('laser') - .05, END + 1, .35);
    pill('+3.8 cm', C.violet, 820, 640, at('further', 2) - .05, END + 1);
  }
})();
