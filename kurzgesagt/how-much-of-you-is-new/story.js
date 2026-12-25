// Explainer Atlas "How Much of You Is New After a Year?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band
// 1060-1240. Light comes from the right everywhere (dark side left).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur, DEFS = document.getElementById('defs');
  const fin = (node, t, d = .25, to = 1) => { node.setAttribute('opacity', 0); fade(node, 0, to, t, d); };   // hidden until t
  K.emph('evenly', 'blood', 'gut', 'bomb', 'DNA', 'fat', 'heart', 'see');
  let nid = 0;

  // ---------- local drawings (flat, lit from the right) ----------
  // a person-shaped outline filled with small round cells; head centre at (x, y), height h (head top to feet)
  function body(p, x, y, h, { col = C.teal, cellCol = '#8ff5e2' } = {}) {
    const u = h / 100, grp = g(p), id = 'bdy' + (nid++);
    const parts = [
      ['circle', { cx: x, cy: y, r: 9 * u }],
      ['rect', { x: x - 15 * u, y: y + 12 * u, width: 30 * u, height: 44 * u, rx: 9 * u }],
      ['rect', { x: x - 23 * u, y: y + 13 * u, width: 8.5 * u, height: 40 * u, rx: 4.2 * u, transform: `rotate(8 ${x - 19 * u} ${y + 14 * u})` }],
      ['rect', { x: x + 14.5 * u, y: y + 13 * u, width: 8.5 * u, height: 40 * u, rx: 4.2 * u, transform: `rotate(-8 ${x + 19 * u} ${y + 14 * u})` }],
      ['rect', { x: x - 13 * u, y: y + 50 * u, width: 12 * u, height: 41 * u, rx: 6 * u }],
      ['rect', { x: x + 1 * u, y: y + 50 * u, width: 12 * u, height: 41 * u, rx: 6 * u }],
    ];
    const cp = el('clipPath', { id }, DEFS);
    for (const [t, a] of parts) el(t, a, cp);
    const glow = g(grp); for (const [t, a] of parts) el(t, { ...a, fill: col, opacity: .18, transform: (a.transform || '') }, glow);
    glow.setAttribute('filter', 'url(#blur3)');
    const inner = g(grp, { 'clip-path': `url(#${id})` });
    el('rect', { x: x - 30 * u, y: y - 12 * u, width: 60 * u, height: 106 * u, fill: col, opacity: .55 }, inner);
    const cells = [], st = 4.6 * u;
    for (let r = 0, yy = y - 9 * u; yy < y + 92 * u; yy += st * .87, r++) for (let xx = x - 26 * u + (r % 2) * st / 2; xx < x + 26 * u; xx += st) {
      const n = el('circle', { cx: xx.toFixed(1), cy: yy.toFixed(1), r: (st * .4).toFixed(1), fill: cellCol, opacity: .85 }, inner);
      cells.push({ x: xx, y: yy, n });
    }
    el('rect', { x: x - 30 * u, y: y - 12 * u, width: 26 * u, height: 106 * u, fill: C.night, opacity: .34 }, inner);   // night side
    el('circle', { cx: x + 4 * u, cy: y - 3 * u, r: 3 * u, fill: '#fff', opacity: .25 }, inner);
    return { g: grp, cells, u, inner };
  }
  // random cells of a body light up and pop (new cells) every ~0.2 s between t0 and t1; skip(c) keeps some still
  function renew(b, t0, t1, { every = .12, skip = () => false, col = '#ffffff' } = {}) {
    const pool = b.cells.filter(c => !skip(c));
    for (let t = t0 + .05, k = 0; t < t1 - .1; t += every, k++) {
      const c = pool[Math.floor(K.rnd() * pool.length)];
      const d = el('circle', { cx: c.x, cy: c.y, r: b.u * 2.6, fill: col, opacity: 0 }, b.inner);
      K.tl.fromTo(d, { opacity: 0, attr: { r: b.u * .5 } }, { opacity: 1, attr: { r: b.u * 2.4 }, duration: .18, ease: 'back.out(3)', immediateRender: false }, t);
      K.tl.to(d, { opacity: 0, duration: .5, ease: 'power1.in' }, t + .3);
    }
  }
  function redCell(p, x, y, r, rot = 0) {              // a flat red blood cell: a disc with a dimple, seen at a tilt
    const c = g(p, { transform: `translate(${x} ${y}) rotate(${rot})` });
    el('ellipse', { cx: 0, cy: 0, rx: r, ry: r * .82, fill: '#e8364f' }, c);
    el('ellipse', { cx: r * .06, cy: -r * .04, rx: r * .5, ry: r * .38, fill: '#b51f3a' }, c);
    el('ellipse', { cx: -r * .35, cy: r * .05, rx: r * .7, ry: r * .72, fill: C.night, opacity: .14 }, c);
    el('ellipse', { cx: r * .5, cy: -r * .42, rx: r * .22, ry: r * .12, fill: '#ff9aa8', opacity: .8 }, c);
    return c;
  }
  function villus(p, x, y, h, w = 70) {                 // one finger of gut lining, base at (x,y), lined with cells
    const v = g(p);
    el('path', { d: `M${x - w / 2},${y} L${x - w / 2},${y - h + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w / 2},${y - h + w / 2} L${x + w / 2},${y} Z`, fill: '#ff8fb1' }, v);
    el('path', { d: `M${x - w / 2},${y} L${x - w / 2},${y - h + w / 2} A${w / 2},${w / 2} 0 0 1 ${x},${y - h} L${x},${y} Z`, fill: C.night, opacity: .18 }, v);
    for (let k = 0; k < Math.floor(h / 26); k++) {
      el('circle', { cx: x - w / 2 + 9, cy: y - 14 - k * 26, r: 9, fill: '#ffd0de' }, v);
      el('circle', { cx: x + w / 2 - 9, cy: y - 14 - k * 26, r: 9, fill: '#ffd0de' }, v);
    }
    return v;
  }
  function fatCell(p, x, y, r) {                        // a round fat cell: a big pale droplet with a small nucleus
    const f = g(p);
    el('circle', { cx: x, cy: y, r: r * 1.08, fill: '#f7c948', opacity: .3 }, f);
    el('circle', { cx: x, cy: y, r, fill: '#ffe08a' }, f);
    el('circle', { cx: x - r * .3, cy: y + r * .1, r: r * .85, fill: C.night, opacity: .12 }, f);
    el('ellipse', { cx: x + r * .62, cy: y + r * .5, rx: r * .2, ry: r * .13, fill: '#c98a1a' }, f);
    el('circle', { cx: x + r * .4, cy: y - r * .42, r: r * .18, fill: '#fff', opacity: .6 }, f);
    return f;
  }
  function heart(p, x, y, s, col = '#ff4d6d') {         // an anatomical-ish flat heart, centre (x,y)
    const h = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -38, y: -150, width: 30, height: 70, rx: 14, fill: '#ff8a9c' }, h);
    el('rect', { x: 8, y: -165, width: 34, height: 90, rx: 16, fill: '#7c8cff' }, h);
    el('path', { d: 'M0,120 C-60,80 -120,30 -120,-30 C-120,-90 -70,-110 -30,-100 C-10,-95 0,-80 0,-80 C10,-95 40,-110 70,-100 C115,-85 125,-30 110,10 C90,60 40,95 0,120 Z', fill: col }, h);
    el('path', { d: 'M0,120 C-60,80 -120,30 -120,-30 C-120,-90 -70,-110 -30,-100 C-10,-95 0,-80 0,-80 L0,120 Z', fill: C.night, opacity: .22 }, h);
    el('path', { d: 'M10,-60 Q30,10 -10,90', fill: 'none', stroke: '#c22848', 'stroke-width': 8, 'stroke-linecap': 'round' }, h);
    el('ellipse', { cx: 62, cy: -62, rx: 22, ry: 12, fill: '#fff', opacity: .3, transform: 'rotate(-30 62 -62)' }, h);
    return h;
  }
  function brain(p, x, y, s) {                          // a side-view brain facing right (front on the right, back on the left)
    const b = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    const out = 'M-170,10 C-190,-60 -150,-130 -80,-150 C-20,-175 60,-170 120,-130 C175,-95 190,-30 170,25 C155,70 110,85 60,80 C30,110 -10,115 -40,95 C-90,105 -150,80 -170,10 Z';
    el('path', { d: out, fill: '#f7a8c4' }, b);
    const back = el('path', { d: 'M-170,10 C-190,-60 -150,-130 -80,-150 L-60,-40 L-90,95 C-130,95 -160,70 -170,10 Z', fill: '#f7a8c4' }, b);
    for (const d of ['M-110,-110 Q-60,-80 -90,-30', 'M-30,-150 Q-10,-90 30,-120', 'M40,-140 Q70,-90 120,-100', 'M-120,0 Q-60,20 -20,-20 Q20,-60 80,-30', 'M100,-40 Q130,0 160,10', 'M-60,60 Q0,40 50,60', 'M10,-90 Q40,-50 10,-10'])
      el('path', { d, fill: 'none', stroke: '#d9739a', 'stroke-width': 9, 'stroke-linecap': 'round' }, b);
    el('path', { d: 'M-40,95 C-10,115 30,110 60,80 C40,140 30,170 20,200 L-10,200 C-5,160 -15,120 -40,95 Z', fill: '#e889ab' }, b);   // stem
    el('path', { d: out, fill: C.night, opacity: .16, 'clip-path': '' , transform: 'translate(-60 0) scale(.6 1)'}, b);
    return { g: b, back };
  }
  function eye(p, x, y, r) {                            // a simple eye facing right
    const e = g(p);
    el('path', { d: `M${x - r},${y} Q${x},${y - r * .9} ${x + r},${y} Q${x},${y + r * .9} ${x - r},${y} Z`, fill: '#ffffff' }, e);
    el('circle', { cx: x + r * .15, cy: y, r: r * .42, fill: '#2f8cff' }, e);
    el('circle', { cx: x + r * .15, cy: y, r: r * .2, fill: C.ink }, e);
    el('circle', { cx: x + r * .28, cy: y - r * .12, r: r * .08, fill: '#fff' }, e);
    return e;
  }
  function dna(p, x0, x1, y, amp, { n = 2.5, t0 = 0, drawn = 0 } = {}) {   // a horizontal double helix with rungs
    const d = g(p), steps = 60, P = (k, ph) => { const q = k / steps, xx = x0 + (x1 - x0) * q; return [xx, y + amp * Math.sin(q * n * 2 * Math.PI + ph)]; };
    for (let k = 0; k <= steps; k += 3) { const [a, b] = P(k, 0), [, c] = P(k, Math.PI); el('line', { x1: a, y1: b, x2: a, y2: c, stroke: '#b69cff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .8 }, d); }
    for (const [ph, col] of [[0, '#2fe6ff'], [Math.PI, '#ff3d8b']]) {
      let s = ''; for (let k = 0; k <= steps; k++) { const [a, b] = P(k, ph); s += (k ? 'L' : 'M') + a.toFixed(1) + ',' + b.toFixed(1); }
      el('path', { d: s, fill: 'none', stroke: col, 'stroke-width': 14, 'stroke-linecap': 'round' }, d);
    }
    return d;
  }
  function clockFace(p, x, y, r, col = '#ece9ff') {     // a round clock with one hand; returns the hand rig
    const c = g(p);
    el('circle', { cx: x, cy: y, r: r * 1.06, fill: '#5b52b5' }, c);
    el('circle', { cx: x, cy: y, r, fill: col }, c);
    el('path', { d: `M${x},${y - r} A${r},${r} 0 0 0 ${x},${y + r} Z`, fill: C.night, opacity: .12 }, c);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; el('line', { x1: x + Math.sin(a) * r * .8, y1: y - Math.cos(a) * r * .8, x2: x + Math.sin(a) * r * .92, y2: y - Math.cos(a) * r * .92, stroke: '#3b3285', 'stroke-width': 8, 'stroke-linecap': 'round' }, c); }
    const hand = g(c); el('line', { x1: x, y1: y + r * .12, x2: x, y2: y - r * .75, stroke: C.pink, 'stroke-width': 12, 'stroke-linecap': 'round' }, hand);
    el('circle', { cx: x, cy: y, r: 14, fill: '#3b3285' }, c);
    return { g: c, hand: rig(hand, x, y) };
  }

  // ---------- S1 (and the loop): a body made of cells, new ones popping in everywhere ----------
  const BX = 540, BY = 400, BH = 600;                   // head centre and height: body spans y 346..946
  function s1(c, t0, t1, opts = {}) {
    const b = body(c, BX, BY, BH);
    renew(b, t0, t1, opts);
    return b;
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1);
    s1(c, 0, T1 + .3);
    counter(540, 250, 0.02, T1, 0, 120, at('makes'), at('trillion', 1, true), v => Math.round(v) + ' trillion', C.pink);
    pill('new cells a year', C.teal, 540, 1340, at('new') - .05, T1);
    mv(cm, cam(540, 700, 1.06, 540, 700), 0, T1, 'sine.inOut');
  }

  // ---- S2: that is four times the 30 trillion you are made of ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'cut' });
    const main = g(c); body(main, BX, BY, BH);
    const mr = rig(main, BX, 946); mv(mr, { s: .55, x: -340 }, T0 + .05, .5, 'power2.inOut');
    pill('you: 30 trillion cells', C.violet, 300, 1340, T0 + .35, T1);
    const xs = [380, 610, 840];
    xs.forEach((x, i) => { const o = g(c); body(o, x, 642, 330, { col: C.pink, cellCol: '#ffc2dc' }); pop(o, x, 946, at('four') + .08 + i * .14, 0, .4); });
    pill('× 4 in a year', C.pink, 610, 470, at('times') - .05, T1);
  }

  // ---- S3: 330 billion a day: a day clock sweeps while a stream of new cells flows in ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const ck = clockFace(c, 540, 680, 250);
    mv(ck.hand, { r: 720 }, T0 + .1, T1 - T0 - .1, 'none');
    for (let i = 0; i < 26; i++) {
      const y = 330 + (i * 97) % 640, cc = el('circle', { cx: 0, cy: y, r: 16, fill: '#8ff5e2' }, c), st = rig(cc, 0, y, { x: -60 });
      mv(st, { x: 1200 }, T0 + i * (T1 - T0) / 30, 1.6, 'none');
    }
    const ck2 = g(c); el('circle', { cx: 540, cy: 640, r: 0, fill: 'none' }, ck2);
    counter(540, 300, T0 + .05, T1, 0, 330, at('around'), at('day', 1, true), v => Math.round(v) + ' billion / day', C.teal);
  }

  function label(p, x, y, text, size = 40, fill = '#fff') { return K.label(p, x, y, text, { size, fill, weight: 700 }); }

  // ---- S5: but not evenly: back to the body; the new cells only go to two places ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const b = body(c, 300, 400, 600, { col: '#8f88b8', cellCol: '#c9c3ea' });
    const drop = g(c); el('path', { d: 'M820,360 C820,360 740,450 740,500 A80,80 0 0 0 900,500 C900,450 820,360 820,360 Z', fill: '#e8364f' }, drop);
    el('path', { d: 'M820,360 C820,360 740,450 740,500 A80,80 0 0 0 820,580 Z', fill: C.night, opacity: .2 }, drop);
    pop(drop, 820, 500, at('spread') - .1, 0, .4);
    const gut = g(c); for (let i = 0; i < 4; i++) villus(gut, 760 + i * 40, 900, 150 - (i % 2) * 30, 34);
    pop(gut, 820, 850, at('evenly') - .1, 0, .4);
    K.arrow(c, 430, 640, 720, 500, at('spread'), { col: C.yellow, w: 9 });
    K.arrow(c, 430, 700, 720, 820, at('evenly'), { col: C.yellow, w: 9 });
    pill('Not evenly', C.pink, 300, 250, at('evenly') - .05, T1);
  }

  // ---- S6: nearly nine in ten are blood cells: a vessel full of red cells ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'wipe', bg: 'body' });
    el('rect', { x: -100, y: 470, width: 1280, height: 420, rx: 0, fill: '#c22848' }, c);
    el('rect', { x: -100, y: 470, width: 1280, height: 40, fill: '#ff6b81' }, c);
    el('rect', { x: -100, y: 850, width: 1280, height: 40, fill: '#8e1c36' }, c);
    const flow = g(c);
    for (let i = 0; i < 22; i++) redCell(flow, -120 + i * 95 + (i % 3) * 20, 560 + ((i * 53) % 260), 44, (i * 37) % 60 - 30);
    const fr = rig(flow, 540, 680); mv(fr, { x: 520 }, T0, T1 - T0 + .3, 'none');
    counter(540, 330, at('nearly') - .05, T1, 0, 86, at('nearly'), at('cells', 1, true), v => Math.round(v) + '% of new cells: blood', C.pink);
    pill('mostly red cells', C.teal, 540, 990, at('red') - .05, T1);
  }

  // ---- S7: a red blood cell lasts about four months ----
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640], bg: 'body' });
    const old = g(c); redCell(old, 540, 640, 200, -8);
    const or = rig(old, 540, 640); fade(old, 1, .25, at('lasts'), at('replaced', 2) - at('lasts'));
    mv(or, { s: .85 }, at('lasts'), at('replaced', 2) - at('lasts'), 'none');
    const nu = g(c); redCell(nu, 540, 640, 200, -8); fin(nu, at('replaced', 2) - .05, .01);
    pop(nu, 540, 640, at('replaced', 2), 0, .45);
    twinkle(c, 700, 470, 40, at('replaced', 2) + .1);
    counter(540, 330, T0 + .05, T1, 0, 116, at('lasts'), at('months', 1, true), v => 'about ' + Math.round(v) + ' days', C.violet);
    pill('≈ 4 months', C.teal, 540, 960, at('months') - .05, T1);
    pill('Red cells: 84% of all your cells', C.pink, 540, 1340, T0 + .4, T1);
  }

  // ---- S8: almost all the rest line your gut: villi shed cells from their tips ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'wipe', bg: 'body' });
    el('rect', { x: -100, y: 900, width: 1280, height: 200, fill: '#c95b86' }, c);
    for (let i = 0; i < 7; i++) villus(c, 120 + i * 140, 910, 380 + (i % 2) * 60, 96);
    for (let i = 0; i < 7; i++) {
      const x = 120 + i * 140, y = 910 - (380 + (i % 2) * 60) - 6, d = el('circle', { cx: x, cy: y, r: 14, fill: '#ffd0de' }, c), st = rig(d, x, y);
      const t = at('gut') + i * .18; mv(st, { y: -160, x: 20 }, t, 1.4, 'power1.out'); fade(d, 1, 0, t + .8, .6);
    }
    pill('~14% gut cells', C.teal, 300, 300, at('gut') - .05, T1);
    pill('3 to 5 days', C.pink, 780, 300, at('days') - .1, T1);
  }

  // ---- S9: the slow parts were hard to time: fat, heart and brain, with a question-mark clock ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const o1 = g(c), o2 = g(c), o3 = g(c); fatCell(o1, 210, 720, 110); heart(o2, 540, 720, .95); brain(o3, 865, 700, .62);
    pop(o1, 210, 720, T0 + .05, 0, .4); pop(o2, 540, 720, at('slow') , 0, .4); pop(o3, 865, 720, at('parts'), 0, .4);
    const ck = clockFace(c, 540, 330, 110); pop(ck.g, 540, 330, at('harder') - .2, 0, .4);
    mv(ck.hand, { r: -40 }, at('harder'), .2, 'power2.out'); mv(ck.hand, { r: 40 }, at('harder') + .2, .3, 'power2.inOut'); mv(ck.hand, { r: 0 }, at('time') , .3);
    label(c, 700, 300, '?', 120, C.yellow);
  }

  // ---- S10-S11: a chart of carbon-14 in the air: it climbs until 1963, then falls ----
  {
    const T0 = L(8), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const X0 = 120, X1 = 980, Y0 = 900, Y1 = 380, yr = v => X0 + (v - 1950) / 50 * (X1 - X0);
    el('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: '#b69cff', 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
    el('line', { x1: X0, y1: Y0, x2: X0, y2: Y1 - 40, stroke: '#b69cff', 'stroke-width': 6, 'stroke-linecap': 'round' }, c);
    for (const y of [1950, 1975, 2000]) label(c, yr(y), Y0 + 56, String(y), 34, '#cfc7ff');
    // schematic shape: flat before 1955, steep rise to a 1963 peak, then an exponential-looking fall (no values claimed)
    const pts = []; for (let v = 1950; v <= 2000; v += .5) { let h = 0; if (v > 1955 && v <= 1963) h = Math.pow((v - 1955) / 8, 1.6); else if (v > 1963) h = Math.exp(-(v - 1963) / 16); pts.push([yr(v), Y0 - 20 - h * (Y0 - Y1 - 40)]); }
    const d = 'M' + pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L');
    const line = el('path', { d, fill: 'none', stroke: C.yellow, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '0 3000' }, c);
    const tA = at('raised'), tB = at('sixtythree', 1, true), tC = at('since'), tD = at('year', 3, true);
    K.tl.fromTo(line, { attr: { 'stroke-dasharray': '0 3000' } }, { attr: { 'stroke-dasharray': '560 3000' }, duration: tB - tA, ease: 'power1.inOut', immediateRender: false }, tA);
    K.tl.fromTo(line, { attr: { 'stroke-dasharray': '560 3000' } }, { attr: { 'stroke-dasharray': '1600 3000' }, duration: tD - tC, ease: 'power1.inOut', immediateRender: false }, tC);
    const pk = pts.find(q => Math.abs(q[0] - yr(1963)) < 1);
    ping(c, pk[0], pk[1], 10, 90, C.yellow, tB, .6, 6);
    pill('Cold War bomb tests', C.pink, 540, 250, at('cold') - .05, at('raised') - .1, { out: true });
    pill('Carbon-14 in the air', C.teal, 680, 250, at('carbon') - .05, T1);
    pill('1963', C.violet, pk[0], pk[1] - 90, at('nineteen') - .05, T1);
  }

  // ---- S12: each new cell locks that year's level into its DNA ----
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 650] });
    K.cell(c, 540, 650, 300, { col: '#8ff5e2', nucleus: '#14b8a6' });
    const strand = g(c); dna(strand, 220, 860, 650, 70);
    slideIn(strand, 540, 650, T0 + .1, 0, 0, .01); fin(strand, T0 + .1, .3);
    const stamp = g(c);
    el('rect', { x: 430, y: 300, width: 220, height: 130, rx: 22, fill: C.yellow }, stamp);
    el('path', { d: 'M455,400 L500,395 L530,330 L560,360 L625,385', fill: 'none', stroke: '#3b3285', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, stamp);
    el('circle', { cx: 545, cy: 345, r: 13, fill: C.pink }, stamp);
    const sr = rig(stamp, 540, 365, { y: -260, s: 1.2 }); mv(sr, { y: 230, s: 1 }, at('records') - .15, .3, 'power3.in');
    ping(c, 540, 620, 30, 220, C.yellow, at('records') + .15, .6, 7);
    pill('Birth-year stamp', C.pink, 540, 980, at('birth') - .05, T1);
  }

  // ---- S13: about one in ten fat cells is replaced each year ----
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'wipe' });
    for (let i = 0; i < 10; i++) { const x = 150 + (i % 5) * 195, y = 520 + Math.floor(i / 5) * 230; fatCell(c, x, y, 82); }
    const nu = g(c); fatCell(nu, 930, 750, 82); el('circle', { cx: 930, cy: 750, r: 92, fill: 'none', stroke: '#fff', 'stroke-width': 8 }, nu);
    fin(nu, at('ten', 2) - .02, .01); pop(nu, 930, 750, at('ten', 2), 0, .45);
    twinkle(c, 990, 660, 36, at('replaced', 3) + .05);
    pill('Fat cells', '#c98a1a', 300, 300, at('fat') - .05, T1);
    pill('≈ 10% a year', C.pink, 760, 300, at('year', 5) - .05, T1);
  }

  // ---- S14: heart muscle: about one percent a year at 25 ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'zoom', focus: [300, 650] });
    heart(c, 280, 680, 1.25);
    const grid = g(c);
    for (let i = 0; i < 100; i++) el('rect', { x: 600 + (i % 10) * 38, y: 480 + Math.floor(i / 10) * 38, width: 30, height: 30, rx: 7, fill: '#ff8a9c', opacity: .55 }, grid);
    const one = el('rect', { x: 600 + 9 * 38, y: 480 + 9 * 38, width: 30, height: 30, rx: 7, fill: '#ffffff' }, c);
    fin(one, at('slower') - .1, .15);
    ping(c, 600 + 9 * 38 + 15, 480 + 9 * 38 + 15, 10, 70, '#ffffff', at('slower'), .5, 5);
    pill('Heart muscle', '#c22848', 300, 300, at('heart') - .05, T1);
    pill('≈ 1% a year', C.violet, 790, 330, at('slower') - .1, T1);
    pill('at age 25', C.teal, 790, 950, at('age') - .05, T1);
  }

  // ---- S15: neurons at the back of the brain, where you see, are as old as you ----
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'wipe' });
    const B = brain(c, 600, 640, 1.55);
    const glow = el('path', { d: 'M-170,10 C-190,-60 -150,-130 -80,-150 L-60,-40 L-90,95 C-130,95 -160,70 -170,10 Z', fill: C.violet, opacity: 0, transform: 'translate(600 640) scale(1.55)' }, c);
    fade(glow, 0, .75, at('back') - .05, .3);
    pill('Same age as you', C.pink, 540, 260, at('old') - .05, T1);
  }

  // ---- S16 loop: back to the body: new cells everywhere except the back of the head ----
  {
    const T0 = L(15), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 700] });
    const skip = cc => Math.hypot(cc.x - (BX - 3 * BH / 100), cc.y - BY) < 9 * BH / 100;
    const b = s1(c, T0, END, { skip, every: .08 });
    const head = el('circle', { cx: BX, cy: BY, r: 9 * BH / 100 + 6, fill: 'none', stroke: C.violet, 'stroke-width': 8, opacity: 0 }, c);
    fade(head, 0, 1, at('neurons', 2) - .2, .3);
    pill('Most cells: new', C.teal, 540, 280, at('most') - .05, END + 1);
    pill('Vision neurons: as old as you', C.violet, 540, 1360, at('see') - .1, END + 1);
  }
})();
