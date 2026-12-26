// Explainer Atlas "How Does a Desert Ant Know How Far It Is From Home?" (engine: kurzgesagt/engine/k.js).
// Every time is anchored to a narration word or line start. Frame 1080 x 1920; pills and key drawings stay out of the
// caption band (y 1060-1240). Light comes from the right: highlights on the right, shadows and dark sides on the left.
// Channel scenes are drawn to scale along the channel: 50 px per metre (ledger C09, C14, C16).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('landmark', 'compass', 'puzzle', 'steps', 'bristles', 'past', 'literally', 'measure');

  const SAND = '#e9b866', SAND_D = '#d29c4c', SAND_L = '#f6d48f', ANT = '#4a2318', ANT_L = '#8c4a2e', ANT_D = '#2c120c';

  // ---- local drawings ----
  function sandTop(p) {                                  // top-down desert floor, wider than the frame for camera moves
    const s = g(p);
    el('rect', { x: -900, y: -900, width: 2880, height: 3720, fill: SAND }, s);
    for (let i = 0; i < 40; i++) {
      const x = -700 + K.rnd() * 2500, y = -700 + K.rnd() * 3300, w = 60 + K.rnd() * 160;
      el('path', { d: `M${x},${y} q${w / 2},-14 ${w},0`, fill: 'none', stroke: i % 2 ? SAND_D : SAND_L, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .55 }, s);
    }
    for (let i = 0; i < 70; i++) el('circle', { cx: (-700 + K.rnd() * 2500).toFixed(0), cy: (-700 + K.rnd() * 3300).toFixed(0), r: (3 + K.rnd() * 6).toFixed(1), fill: K.rnd() < .5 ? SAND_D : '#c48b3e', opacity: .6 }, s);
    return s;
  }
  function sideWorld(p, groundY = 1000) {                // daylight sky with the Sun on the right, flat sand to the horizon
    const s = g(p);
    K.sun(s, 900, 260, 70);
    el('rect', { x: -900, y: groundY, width: 2880, height: 1800, fill: SAND }, s);
    el('rect', { x: -900, y: groundY, width: 2880, height: 14, fill: SAND_L }, s);
    for (let i = 0; i < 14; i++) { const y = groundY + 60 + i * 70, x = -200 + K.rnd() * 1400; el('rect', { x, y, width: 120 + K.rnd() * 200, height: 8, rx: 4, fill: SAND_D, opacity: .5 }, s); }
    return s;
  }
  function nestTop(p, x, y, s = 1) {                     // a nest entrance seen from above: a sand ring around a dark hole
    const n = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('ellipse', { cx: -8, cy: 4, rx: 76, ry: 70, fill: SAND_D, opacity: .7 }, n);
    el('circle', { cx: 0, cy: 0, r: 70, fill: '#f0c97c' }, n);
    el('circle', { cx: 14, cy: -14, r: 40, fill: SAND_L, opacity: .8 }, n);
    el('circle', { cx: 0, cy: 0, r: 28, fill: '#2a140c' }, n);
    el('circle', { cx: -8, cy: 3, r: 22, fill: '#1a0a06' }, n);
    return n;
  }
  function crumb(p, x, y, s = 1) {
    const c = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('ellipse', { cx: -4, cy: 4, rx: 20, ry: 15, fill: SAND_D, opacity: .7 }, c);
    el('path', { d: 'M-18,-4 L-6,-16 L14,-12 L20,4 L6,16 L-14,12 Z', fill: '#f4ecd2' }, c);
    el('path', { d: 'M6,-14 L14,-12 L20,4 L6,16 Z', fill: '#fffaf0' }, c);
    return c;
  }
  // top-down ant facing +x at local (0,0), about 150 units long; returns {g, legs: [groupA, groupB]}; stilts = longer legs
  function antTop(p, { stilts = false, heading = 0 } = {}) {
    const a = g(p), k = stilts ? 1.45 : 1;
    const hx = Math.cos(heading * Math.PI / 180), hy = -Math.sin(heading * Math.PI / 180);   // screen-right in local coords
    el('ellipse', { cx: -12, cy: 0, rx: 80, ry: 34, fill: '#8a5a24', opacity: .25 }, a);      // soft contact shadow (centred, so it stays right when the ant turns)
    const A = g(a), B = g(a);
    const LEGS = [[22, 8, 40, 30, 58, 44], [12, 9, 14, 34, 10, 54], [2, 8, -20, 32, -42, 50]];
    LEGS.forEach(([x0, y0, x1, y1, x2, y2], i) => {
      for (const sgn of [1, -1]) {
        const grp = ((i === 1) === (sgn === 1)) ? A : B;
        const lg = g(grp);
        const fx = x0 + (x2 - x0) * k, fy = y0 + (y2 - y0) * k;
        el('path', { d: `M${x0},${sgn * y0} L${x0 + (x1 - x0)},${sgn * y1} L${fx},${sgn * fy}`, fill: 'none', stroke: ANT_D, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, lg);
        if (stilts) el('line', { x1: x0 + (x2 - x0), y1: sgn * (y0 + (y2 - y0)), x2: fx, y2: sgn * fy, stroke: '#fff4c8', 'stroke-width': 5, 'stroke-linecap': 'round' }, lg);
      }
    });
    el('ellipse', { cx: -38, cy: 0, rx: 30, ry: 22, fill: ANT }, a);
    el('circle', { cx: -6, cy: 0, r: 6, fill: ANT }, a);
    el('ellipse', { cx: 13, cy: 0, rx: 19, ry: 10, fill: ANT }, a);
    el('ellipse', { cx: 43, cy: 0, rx: 14, ry: 13, fill: ANT }, a);
    for (const sgn of [1, -1]) el('path', { d: `M50,${sgn * 7} Q66,${sgn * 26} 86,${sgn * 22}`, fill: 'none', stroke: ANT_D, 'stroke-width': 4, 'stroke-linecap': 'round' }, a);
    for (const [cx, rx, ry] of [[-38, 30, 22], [13, 19, 10], [43, 14, 13]]) el('ellipse', { cx: cx + hx * rx * .35, cy: hy * ry * .35, rx: rx * .55, ry: ry * .55, fill: ANT_L, opacity: .75 }, a);
    return { g: a, legs: [A, B] };
  }
  function walkTop(ant, t0, t1, period = .22, amp = 14) {   // alternating tripods
    K.loop(t0, t1, period, q => { const r = Math.sin(q * 2 * Math.PI) * amp; ant.legs[0].setAttribute('transform', `rotate(${r.toFixed(2)} 12 0)`); ant.legs[1].setAttribute('transform', `rotate(${(-r).toFixed(2)} 12 0)`); });
  }
  // place a top-down ant: returns its rig (x, y, r) so it can be moved; heading in degrees (0 = right, 90 = up)
  function putAnt(p, x, y, heading, s = 1, o = {}) {
    const ant = antTop(p, { ...o, heading });
    const st = rig(ant.g, 0, 0, { x, y, r: -heading, s });
    return { ant, st };
  }
  // walk a placed ant through waypoints [[x,y],...] from t0 to t1, turning to face each leg of the path
  function walkPath(A, pts, t0, t1) {
    const segs = [], total = pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
    let t = t0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), dt = (t1 - t0) * d / total;
      let ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) * 180 / Math.PI;
      const cur = A.st._last.r; while (ang - cur > 180) ang -= 360; while (ang - cur < -180) ang += 360;
      mv(A.st, { r: ang }, t, Math.min(.15, dt * .4), 'power1.out');
      mv(A.st, { x: pts[i][0], y: pts[i][1] }, t, dt, 'none');
      segs.push(t); t += dt;
    }
    walkTop(A.ant, t0, t1);
  }
  // side-view ant facing right, feet on y = 0 at local (0,0); lift raises the body on bristle stilts
  function antSide(p, { stilts = false } = {}) {
    const a = g(p), lift = stilts ? 30 : 0;
    el('ellipse', { cx: -14, cy: 2, rx: 84, ry: 8, fill: '#8a5a24', opacity: .3 }, a);
    const far = g(a), A = g(a), B = g(a);
    const HIPS = [[24, 34, 22], [12, 6, 4], [0, -22, -30]];   // hip x, knee dx, foot dx
    const leg = (parent, hx, kx, fx, col, dx = 0) => {
      const lg = g(parent);
      el('path', { d: `M${hx + dx},${-30 - lift} L${hx + kx + dx},${-50 - lift} L${hx + fx + dx},${-lift}`, fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, lg);
      if (stilts) el('line', { x1: hx + fx + dx, y1: -lift, x2: hx + fx * 1.25 + dx, y2: 0, stroke: '#fff4c8', 'stroke-width': 5, 'stroke-linecap': 'round' }, lg);
      return lg;
    };
    HIPS.forEach(([hx, kx, fx], i) => { leg((i === 1) ? A : B, hx, kx * .8, fx * .8 + 8, '#3a1a12', -8); leg((i === 1) ? B : A, hx, kx, fx, ANT_D); });
    const body = g(a);
    el('ellipse', { cx: -40, cy: -40 - lift, rx: 32, ry: 22, fill: ANT }, body);
    el('ellipse', { cx: -26, cy: -46 - lift, rx: 14, ry: 10, fill: ANT_L, opacity: .7 }, body);
    el('circle', { cx: -6, cy: -36 - lift, r: 6, fill: ANT }, body);
    el('ellipse', { cx: 13, cy: -38 - lift, rx: 21, ry: 11, fill: ANT }, body);
    el('ellipse', { cx: 22, cy: -42 - lift, rx: 9, ry: 5, fill: ANT_L, opacity: .7 }, body);
    el('circle', { cx: 46, cy: -46 - lift, r: 14, fill: ANT }, body);
    el('circle', { cx: 52, cy: -51 - lift, r: 6, fill: ANT_L, opacity: .7 }, body);
    el('circle', { cx: 50, cy: -49 - lift, r: 3, fill: '#120a06' }, body);
    el('path', { d: `M52,${-56 - lift} Q66,${-82 - lift} 84,${-78 - lift}`, fill: 'none', stroke: ANT_D, 'stroke-width': 4, 'stroke-linecap': 'round' }, body);
    return { g: a, legs: [A, B], lift };
  }
  function walkSide(ant, t0, t1, period = .3, amp = 9) {
    K.loop(t0, t1, period, q => { const r = Math.sin(q * 2 * Math.PI) * amp; ant.legs[0].setAttribute('transform', `rotate(${r.toFixed(2)} 12 ${-30 - ant.lift})`); ant.legs[1].setAttribute('transform', `rotate(${(-r).toFixed(2)} 12 ${-30 - ant.lift})`); });
  }
  // a straight test channel seen from above, from x0 to x1 at centre y
  function channel(p, x0, x1, y, h = 110) {
    const c = g(p);
    el('rect', { x: x0 - 8, y: y - h / 2 - 14, width: x1 - x0 + 16, height: h + 28, rx: 14, fill: '#9aa6c4' }, c);
    el('rect', { x: x0 - 8, y: y - h / 2 - 14, width: x1 - x0 + 16, height: 10, rx: 5, fill: '#c9d2ea' }, c);
    el('rect', { x: x0, y: y - h / 2, width: x1 - x0, height: h, rx: 8, fill: '#f0c97c' }, c);
    el('rect', { x: x0, y: y - h / 2, width: x1 - x0, height: 12, fill: SAND_D, opacity: .6 }, c);
    return c;
  }
  function scaleBar(p, x0, x1, y, col = C.yellow) {
    const r = g(p);
    el('rect', { x: x0, y: y - 4, width: x1 - x0, height: 8, rx: 4, fill: col }, r);
    for (const x of [x0, x1]) el('rect', { x: x - 4, y: y - 22, width: 8, height: 44, rx: 4, fill: col }, r);
    return r;
  }
  // show a child drawing from t0 to t1 with opacity (never visibility: a visible child shows through a hidden scene)
  function appear(node, t0, t1) {
    K.gsap.set(node, { opacity: t0 <= 0 ? 1 : 0 });
    if (t0 > 0) K.tl.set(node, { opacity: 1 }, t0);
    if (t1 < END) K.tl.set(node, { opacity: 0 }, t1);
  }
  const PXM = 50;                                         // channel scale: 50 px per metre

  // ---- S1 (and the loop): top-down sand, the ant at a crumb, the nest far away ----
  const NEST1 = [230, 880], ANT1 = [800, 430];
  function s1(c, t0, t1, home) {
    sandTop(c);
    nestTop(c, NEST1[0], NEST1[1]);
    const cr = crumb(c, ANT1[0] + 60, ANT1[1] + 6, 1.4);
    const A = putAnt(c, ANT1[0], ANT1[1], 210, 1.7);
    if (!home) { walkTop(A.ant, t0, t1, .5, 6); return A; }
    const tGo = t0 + .5;
    appear(cr, 0, tGo); const carried = g(A.ant.g); crumb(carried, 72, 0, .9); appear(carried, tGo, END + 1);
    walkPath(A, [ANT1, [NEST1[0] + 70, NEST1[1] - 40]], tGo, t1 - .6);
    K.dots(c, [ANT1[0] - 20, ANT1[1] + 14], [NEST1[0] + 80, NEST1[1] - 46], tGo, t1 - .6, { n: 20, r: 6, col: '#fff', op: .7 });
    return A;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1, false);
    K.dots(c, [ANT1[0] - 60, ANT1[1] + 30], [NEST1[0] + 80, NEST1[1] - 46], .2, at('far'), { n: 22, r: 6, col: '#fff', op: .8 });
    pill('?', C.pink, 520, 560, at('far'), T1, { size: 56 });
    pill('Desert ant', C.violet, 800, 270, at('ant') - .05, T1);
  }

  // ---- S2: the outbound search: a zigzag trail out of the nest ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'cut' });
    sandTop(c); nestTop(c, NEST1[0], NEST1[1]);
    const P = [[NEST1[0] + 40, NEST1[1] - 40], [420, 720], [330, 560], [560, 600], [520, 380], [760, 470], [700, 300], [860, 360]];
    for (let i = 1; i < P.length; i++) {
      const tA = at('zigzags') - .3 + (i - 1) * .55;
      K.dots(c, P[i - 1], P[i], tA, tA + .55, { n: 8, r: 5, col: '#fff', op: .75 });
    }
    const A = putAnt(c, P[0][0], P[0][1], 60, 1.5);
    walkPath(A, P, T0 + .2, at('zigzags') - .3 + (P.length - 1) * .55);
    pill('Searching for food', C.teal, 540, 980, at('looking') - .05, T1);
    mv(cm, cam(540, 640, 1.05, 540, 640), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S3: side view: one small ant on flat sand to the horizon, nothing to steer by ----
  {
    const T0 = L(2), T1 = L(3), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    sideWorld(c, 900);
    const a = antSide(c), st = rig(a.g, 0, 0, { x: 360, y: 900, s: .55 });
    mv(st, { x: 520 }, T0, T1 - T0, 'none'); walkSide(a, T0, T1);
    pill('Often no landmarks', C.pink, 540, 560, at('landmark') - .1, T1);
    mv(cm, cam(540, 900, .9, 540, 900), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S4: top-down: it picks up a crumb and runs straight home ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'zoom', focus: [800, 430] });
    sandTop(c); nestTop(c, NEST1[0], NEST1[1]);
    const P = [[400, 720], [330, 560], [560, 600], [520, 380], [760, 470]];
    for (let i = 1; i < P.length; i++) K.dots(c, P[i - 1], P[i], T0, T0 + .2, { n: 8, r: 4, col: '#fff', op: .35 });
    const cr = crumb(c, ANT1[0] + 50, ANT1[1] + 4, 1.1);
    const A = putAnt(c, 760, 470, 30, 1.5);
    const tm = at('meal'), tr = at('straight');
    mv(A.st, { x: ANT1[0], y: ANT1[1] }, T0 + .1, tm - T0 - .1, 'power1.inOut'); walkTop(A.ant, T0 + .1, tm);
    appear(cr, 0, tm + .1);
    const carried = g(A.ant.g); crumb(carried, 72, 0, .9); appear(carried, tm + .1, END + 1);
    walkPath(A, [ANT1, [NEST1[0] + 70, NEST1[1] - 50]], tr - .2, T1 - .1);
    K.arrow(c, ANT1[0] - 40, ANT1[1] + 40, NEST1[0] + 110, NEST1[1] - 80, tr - .1, { col: C.yellow, w: 10, d: .5 });
    pill('Straight home', C.teal, 760, 1000, at('back') - .05, T1);
  }

  // ---- S5: side view: the Sun and a compass in the sky ----
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    sideWorld(c, 1000);
    const a = antSide(c), st = rig(a.g, 0, 0, { x: 420, y: 1000, s: 2.4 }); walkSide(a, T0, T1, .4, 4);
    const comp = g(c), CX = 600, CY = 520;
    el('circle', { cx: CX, cy: CY, r: 170, fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: .9 }, comp);
    for (let i = 0; i < 8; i++) { const a2 = i * Math.PI / 4, r1 = i % 2 ? 140 : 120; el('line', { x1: CX + Math.cos(a2) * r1, y1: CY + Math.sin(a2) * r1, x2: CX + Math.cos(a2) * 168, y2: CY + Math.sin(a2) * 168, stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round' }, comp); }
    const needle = g(comp);
    el('path', { d: `M${CX},${CY - 120} L${CX + 22},${CY} L${CX - 22},${CY} Z`, fill: C.red }, needle);
    el('path', { d: `M${CX},${CY + 120} L${CX + 22},${CY} L${CX - 22},${CY} Z`, fill: '#f6f2ff' }, needle);
    el('circle', { cx: CX, cy: CY, r: 14, fill: '#3b2f86' }, needle);
    pop(comp, CX, CY, at('sky') - .1, 0, .5);
    const nr = rig(needle, CX, CY, { r: -50 }); mv(nr, { r: 35 }, at('sky') + .2, .9, 'elastic.out(1, .45)');
    el('line', { x1: 860, y1: 300, x2: 640, y2: 900, stroke: '#fff3c4', 'stroke-width': 6, 'stroke-dasharray': '4 22', 'stroke-linecap': 'round', opacity: .7 }, c);
    pill('Sky compass', C.violet, 540, 820, at('compass') - .1, T1);
  }

  // ---- S6: top-down: but how far? a ruler with a question mark ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    sandTop(c); nestTop(c, 200, 640, .9); crumb(c, 870, 646, 1);
    const A = putAnt(c, 830, 640, 180, 1.4); walkTop(A.ant, T0, T1, .5, 5);
    const rb = scaleBar(c, 280, 740, 760); slideIn(rb, 510, 760, at('distance') - .1, 0, 200, .5);
    pill('? m', C.pink, 510, 470, at('distance'), T1, { size: 52 });
    pill('How far?', C.teal, 510, 920, at('puzzle') - .1, T1);
    mv(cm, cam(520, 660, 1.08, 520, 660), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S7: legs stepping, close; an old idea: a step counter (1904) ----
  {
    const T0 = L(6), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -600, y: 900, width: 2300, height: 900, fill: '#3b2a6e' }, c);
    el('rect', { x: -600, y: 900, width: 2300, height: 10, fill: '#7c6ad6' }, c);
    const a = antSide(c), st = rig(a.g, 0, 0, { x: 480, y: 900, s: 4.2 }); walkSide(a, T0, T1, .5, 10);
    counter(540, 330, at('counts') - .1, T1, 1, 12, at('counts'), T1 - .3, v => 'step ' + Math.round(v), C.teal);
    pill('Idea from 1904', C.violet, 540, 470, at('century') - .2, T1);
    mv(cm, cam(540, 760, 1.06, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S8 + S9: 2006: the test channel, nest to feeder over 10 m ----
  const CH = { x0: 110, x1: 970, y: 640 }, NX = 180, FX = 900;   // nest and feeder positions on the channel (10 m = 720 px here)
  {
    const T0 = L(7), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    sandTop(c);
    const ch = g(c); channel(ch, CH.x0, CH.x1, CH.y); nestTop(ch, NX, CH.y, .62);
    const fd = g(ch); el('rect', { x: FX - 34, y: CH.y - 30, width: 68, height: 60, rx: 12, fill: '#3fd28f' }, fd); el('rect', { x: FX - 2, y: CH.y - 30, width: 36, height: 60, rx: 12, fill: '#7ff0b8' }, fd); crumb(fd, FX, CH.y, .8);
    slideIn(ch, 540, CH.y, T0 + .1, 0, 500, .6);
    pill('2006', C.pink, 540, 380, at('two') - .05, at('trained') - .05, { out: true, size: 52 });
    const A = putAnt(c, NX + 40, CH.y, 0, .9);
    appear(A.ant.g, at('trained'), END + 1);
    walkPath(A, [[NX + 40, CH.y], [FX - 50, CH.y]], at('trained'), at('feeder', 1, true));
    const sb = scaleBar(c, NX, FX, CH.y + 150); pop(sb, 540, CH.y + 150, at('10') - .2, 0, .4);
    pill('10 m', C.teal, 540, CH.y + 250, at('10'), T1, { size: 48 });
    pill('Nest', '#7a4a2a', NX + 30, CH.y - 140, at('nest', 3) - .05, T1);
    pill('Feeder', '#1fae5a', FX - 40, CH.y - 140, at('feeder') - .05, T1);
    mv(cm, cam(540, 700, 1.0, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S10: zoom on the ant's footprints: roughly 770 strides of about 13 mm ----
  {
    const T0 = L(9), T1 = L(10), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    sandTop(c); channel(c, -200, 1300, 700, 360);
    const A = putAnt(c, 120, 700, 0, 2.2);
    walkPath(A, [[120, 700], [880, 700]], T0 + .1, T1);
    for (let i = 0; i < 12; i++) { const x = 130 + i * 62; for (const sg of [1, -1]) { const d = el('ellipse', { cx: x + (sg > 0 ? 0 : 31), cy: 700 + sg * 120, rx: 9, ry: 6, fill: SAND_D }, c); appear(d, T0 + .1 + (T1 - T0 - .1) * i / 12, END + 1); } }
    counter(540, 340, T0 + .05, T1, 0, 770, T0 + .3, at('strides', 1, true), v => '≈ ' + Math.round(v) + ' strides', C.teal);
    pill('≈ 13 mm a stride', C.violet, 540, 960, at('normal') - .05, T1);
    mv(cm, cam(540, 700, 1.04, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S11: at the feeder: pig bristles glued on as stilts ----
  {
    const T0 = L(10), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -600, y: 920, width: 2300, height: 900, fill: '#3b2a6e' }, c);
    el('rect', { x: -600, y: 920, width: 2300, height: 10, fill: '#7c6ad6' }, c);
    const n = antSide(c), sn = rig(n.g, 0, 0, { x: 540, y: 920, s: 4.6 });
    const s = antSide(c, { stilts: true }), ss = rig(s.g, 0, 0, { x: 540, y: 920, s: 4.6 });
    appear(n.g, 0, at('stilts') - .05); appear(s.g, at('stilts') - .05, END + 1);
    for (const [x, d] of [[560, 0], [640, .15], [460, .3]]) {
      const b = el('line', { x1: x, y1: 380, x2: x + 26, y2: 520, stroke: '#fff4c8', 'stroke-width': 14, 'stroke-linecap': 'round' }, c);
      appear(b, at('pig') - .1, at('stilts') - .05);
      const st = rig(b, x, 450, { y: -300 }); mv(st, { y: 0 }, at('pig') - .1 + d, .45, 'back.out(1.4)');
    }
    ping(c, 540, 860, 20, 220, '#fff4c8', at('stilts') - .05, .6, 6);
    pill('Pig-bristle stilts', C.pink, 540, 300, at('bristles') - .05, T1);
    mv(cm, cam(540, 760, 1.05, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S12: stride lengths: 13.0 mm normal, 14.8 mm on stilts (bars to scale with each other) ----
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const rows = [[430, false, 13.0, '13.0 mm', C.teal], [860, true, 14.8, '14.8 mm', C.pink]];
    for (const [y, stilts, mm, txt, col] of rows) {
      el('rect', { x: 60, y, width: 960, height: 8, rx: 4, fill: '#7c6ad6', opacity: .8 }, c);
      const a = antSide(c, { stilts }); rig(a.g, 0, 0, { x: 210, y, s: 1.9 }); walkSide(a, T0, T1, .35, 8);
      const w = mm * 40, bar = el('rect', { x: 380, y: y - 40, width: 0, height: 26, rx: 13, fill: col }, c);
      const t = stilts ? at('longer') - .2 : T0 + .2;
      K.tl.fromTo(bar, { attr: { width: 0 } }, { attr: { width: w }, duration: .6, ease: 'power2.out', immediateRender: false }, t);
      pill(txt, col, 380 + w / 2, y - 120, t + .3, T1);
    }
  }

  // ---- S13: the test: the stilt ant runs home past the nest's place and searches about 15 m out ----
  const REL = 940, N10 = REL - 10 * PXM, N15 = REL - 15.3 * PXM, CY13 = 700;
  {
    const T0 = L(12), T1 = L(14), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    sandTop(c); channel(c, 80, 1000, CY13);
    const ring = el('circle', { cx: N10, cy: CY13, r: 42, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '10 12' }, c);
    pill('Nest should be here', '#7a4a2a', N10, CY13 - 150, at('ran') - .05, at('searched') - .1, { out: true, size: 36 });
    const A = putAnt(c, REL, CY13, 180, .8, { stilts: true });
    const tP = at('past'), tS = at('searched');
    walkPath(A, [[REL, CY13], [N10, CY13], [N15 + 10, CY13]], at('ran') - .2, tS);
    ping(c, N10, CY13, 30, 120, '#fff', tP, .6, 5);
    const loops = [[N15 + 10, CY13], [N15 - 20, CY13 - 30], [N15 + 30, CY13 - 25], [N15 + 10, CY13 + 30], [N15 - 25, CY13 + 15], [N15 + 15, CY13 - 10]];
    walkPath(A, loops, tS, L(14) - .1);
    const sb = scaleBar(c, N15, REL, CY13 + 160, C.pink); pop(sb, (N15 + REL) / 2, CY13 + 160, at('15') - .2, 0, .4);
    pill('≈ 15 m', C.pink, (N15 + REL) / 2, CY13 + 260, at('15'), T1, { size: 48 });
    const sb2 = scaleBar(c, N10, REL, CY13 - 110, '#fff'); pop(sb2, (N10 + REL) / 2, CY13 - 110, at('15') + .6, 0, .4);
    pill('10 m', '#7a4a2a', (N10 + REL) / 2, CY13 - 190, at('15') + .7, T1, { size: 40 });
    pill('Release', C.violet, REL - 60, CY13 + 130, at('ran'), at('searched'), { out: true, size: 34 });
    mv(cm, cam(540, CY13, 1.0, 540, CY13), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S14: what a step counter predicts: the same number of strides, each longer ----
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const rows = [[440, 52, C.teal, 'Normal legs'], [800, 59, C.pink, 'Stilts']];   // spacing ratio 14.8 / 13.0 (C12)
    for (const [y, step, col, txt] of rows) {
      el('rect', { x: 60, y: y + 30, width: 960, height: 6, rx: 3, fill: '#7c6ad6', opacity: .7 }, c);
      for (let i = 0; i <= 12; i++) { const d = el('circle', { cx: 100 + i * step, cy: y, r: 13, fill: col }, c); appear(d, T0 + .05 + i * .15, END + 1); pop(d, 100 + i * step, y, T0 + .05 + i * .15, 0, .25); }
      pill(txt, col, 220, y - 90, T0 + .05, T1, { size: 36 });
    }
    pill('Same count', C.violet, 540, 620, at('would') - .05, T1);
    K.arrow(c, 100 + 12 * 52 + 20, 940, 100 + 12 * 59 + 20, 940, at('further') - .2, { col: C.yellow, w: 9 });
    pill('Further', C.yellow, 860, 1010, at('further') - .05, T1, { fg: '#2a1a5e', size: 36 });
  }

  // ---- S15: later: out and back on stilts, and it stops at about 10 m ----
  {
    const T0 = L(15), T1 = L(17), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    sandTop(c); channel(c, 80, 1000, CY13);
    el('circle', { cx: N10, cy: CY13, r: 42, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '10 12' }, c);   // where the nest should be (the test channel has none)
    const fd = g(c); el('rect', { x: REL - 34, y: CY13 - 30, width: 68, height: 60, rx: 12, fill: '#3fd28f' }, fd); el('rect', { x: REL - 2, y: CY13 - 30, width: 36, height: 60, rx: 12, fill: '#7ff0b8' }, fd);
    const A = putAnt(c, N10 + 30, CY13, 0, .8, { stilts: true });
    const tOut = T0 + .2, tBack = at('back', 2) + .1, tStop = at('stopped');
    walkPath(A, [[N10 + 30, CY13], [REL - 50, CY13]], tOut, tBack);
    walkPath(A, [[REL - 50, CY13], [N10 + 20, CY13]], tBack, tStop + .3);
    pill('Stilts both ways', C.violet, 540, CY13 - 200, at('walked') - .05, at('time') - .05, { out: true });
    ping(c, N10, CY13, 30, 140, '#fff', tStop + .3, .6, 6);
    const sb = scaleBar(c, N10, REL, CY13 + 160); pop(sb, (N10 + REL) / 2, CY13 + 160, at('10', 2) - .2, 0, .4);
    pill('≈ 10.6 m', C.teal, (N10 + REL) / 2, CY13 + 260, at('10', 2), T1, { size: 48 });
    pill('On target', C.pink, N10, CY13 - 200, at('metres', 3), T1);
    mv(cm, cam(560, CY13, 1.05, 560, CY13), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S16: out and back tallies match ----
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const rows = [[480, 'Out', C.teal], [800, 'Back', C.pink]];
    rows.forEach(([y, txt, col], k) => {
      pill(txt, col, 170, y, T0 + .1 + k * .4, T1, { size: 40 });
      for (let i = 0; i < 10; i++) {
        const x = 300 + i * 66, tk = el('rect', { x: x - 8, y: y - 50, width: 16, height: 100, rx: 8, fill: col }, c);
        pop(tk, x, y, T0 + .2 + k * .4 + i * .12, 0, .25); appear(tk, T0 + .2 + k * .4 + i * .12, END + 1);
      }
    });
    pill('Same legs, same count', C.violet, 540, 330, at('ground') - .1, T1);
  }

  // ---- S17: not counting in numbers: digits float up and fade ----
  {
    const T0 = L(18), T1 = L(19), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('rect', { x: -600, y: 920, width: 2300, height: 900, fill: '#3b2a6e' }, c);
    el('rect', { x: -600, y: 920, width: 2300, height: 10, fill: '#7c6ad6' }, c);
    const a = antSide(c), st = rig(a.g, 0, 0, { x: 470, y: 920, s: 4.2 }); walkSide(a, T0, T1, .45, 8);
    ['1', '2', '3', '4'].forEach((d, i) => {
      const x = 330 + i * 130, tx = K.label(c, x, 420, d, { size: 110, fill: C.yellow, weight: 700 });
      appear(tx, T0 + .2 + i * .35, END + 1); const r = pop(tx, x, 380, T0 + .2 + i * .35, 0, .35);
      fade(tx, 1, 0, at('not') + i * .1, .5);
      mv(r, { y: -60 }, at('not') + i * .1, .6, 'power1.in');
    });
    pill('Probably not literally counting', C.pink, 540, 200, at('literally') - .1, T1, { size: 36 });
    mv(cm, cam(540, 720, 1.05, 540, 720), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S18 loop: back to the first picture; the ant runs straight home ----
  {
    const T0 = L(19), { c } = scene(T0, END, { enter: 'zoom', focus: [800, 430] });
    s1(c, T0, END, true);
    ping(c, NEST1[0], NEST1[1], 40, 200, '#fff', at('home', 3), .7, 7);
    pill('Legs measure the way', C.teal, 540, 300, at('legs', 2) - .05, END + 1, { size: 38 });
  }

})();
