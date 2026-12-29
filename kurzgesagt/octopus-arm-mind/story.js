// Explainer Atlas "How Much of an Octopus's Mind Lives in Its Arms?" (engine: kurzgesagt/engine/k.js).
// Every time is anchored to a narration word or line start. Frame 0..1080 x 0..1920; caption band 1060-1240 kept clear.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C, tl } = K;
  const END = K.dur;
  K.emph('arms', 'brain', 'cord', 'taste', 'alone', 'maze', 'learning', 'clever');

  // ---------- helpers ----------
  // tween plain numbers on a state object (drawn every frame by K.upd); call in time order per object
  function anim(st, to, t, d, ease = 'power2.inOut') {
    st._last = st._last || {};
    const from = {}; for (const k in to) from[k] = k in st._last ? st._last[k] : st[k];
    Object.assign(st._last, to);
    tl.fromTo(st, from, { ...to, duration: Math.max(.01, d), ease, immediateRender: false }, t);
  }
  let OCN = 0;
  const SKIN = '#ff7a6b', SKIN_D = '#c9506a', SKIN_L = '#ff9d86', SUCK = '#ffd9c9', NERVE = '#8ff8ff';

  // ---------- the octopus: mantle up, eight tapered arms below; lit from the right ----------
  // returns { st, arms[k].{a0,curl,L,sway}, pts(k,t) } ; st.glow = nerve lines in the arms, st.head = brain glow
  function octopus(p, cx, cy, s, o = {}) {
    const grp = g(p), st = { glow: o.glow ?? .12, head: o.head ?? 0, sway: o.sway ?? 1 }, N = 24;
    const arms = [];
    for (let k = 0; k < 8; k++) {
      const left = k < 4;
      arms.push({ k, bx: cx + (-78 + k * 22.3) * s, by: cy + 112 * s, a0: (152 - k * 17.7) * Math.PI / 180,
        curl: (left ? 1 : -1) * (1.25 + (k % 3) * .25), L: (330 + ((k * 37) % 5) * 14) * s, sway: 1, ph: k * 1.7, glow: 0 });
    }
    const pts = (k, t) => {
      const A = arms[k], out = []; let x = A.bx, y = A.by; const seg = A.L / N;
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = A.a0 + A.curl * u * u + st.sway * A.sway * .32 * Math.sin(t * 1.4 + A.ph + u * 2.6) * u;
        out.push([x, y, a]); x += Math.cos(a) * seg; y += Math.sin(a) * seg;
      }
      return out;
    };
    const order = [0, 7, 1, 6, 2, 5, 3, 4], parts = [];
    for (const k of order) {
      const ag = g(grp), left = k < 4;
      const body = el('path', { fill: left ? SKIN_D : SKIN }, ag);
      const sk = []; for (let i = 3; i < N; i += 2) sk.push(el('circle', { r: 1, fill: SUCK, opacity: .9 }, ag));
      const ng = el('path', { fill: 'none', stroke: NERVE, 'stroke-width': 16 * s, 'stroke-linecap': 'round', opacity: 0, filter: 'url(#blur3)' }, ag);
      const nl = el('path', { fill: 'none', stroke: NERVE, 'stroke-width': 5 * s, 'stroke-linecap': 'round', opacity: 0 }, ag);
      parts[k] = { body, sk, ng, nl };
    }
    // mantle (head) with night side on the left
    const id = 'oc' + (++OCN);
    const cp = el('clipPath', { id }, grp); el('ellipse', { cx, cy, rx: 118 * s, ry: 148 * s }, cp);
    const mg = g(grp, { 'clip-path': `url(#${id})` });
    el('ellipse', { cx, cy, rx: 118 * s, ry: 148 * s, fill: SKIN }, mg);
    for (const [dx, dy, r] of [[30, -70, 14], [-20, -30, 10], [50, 10, 9], [5, -105, 8], [-45, -85, 7]]) el('circle', { cx: cx + dx * s, cy: cy + dy * s, r: r * s, fill: SKIN_L, opacity: .7 }, mg);
    el('ellipse', { cx: cx - 70 * s, cy: cy + 10 * s, rx: 120 * s, ry: 175 * s, fill: C.night, opacity: .32 }, mg);
    el('circle', { cx: cx + 50 * s, cy: cy - 75 * s, r: 34 * s, fill: '#fff', opacity: .22 }, mg);
    const brain = el('ellipse', { cx, cy: cy + 40 * s, rx: 62 * s, ry: 50 * s, fill: NERVE, opacity: 0, filter: 'url(#blur3)' }, grp);
    const brainCore = el('ellipse', { cx, cy: cy + 40 * s, rx: 40 * s, ry: 30 * s, fill: '#d9fdff', opacity: 0 }, grp);
    for (const ex of [-46, 46]) {   // eyes, pupils as horizontal bars
      el('ellipse', { cx: cx + ex * s, cy: cy + 96 * s, rx: 22 * s, ry: 20 * s, fill: '#fff4ec' }, grp);
      el('rect', { x: cx + (ex - 11) * s, y: cy + 92 * s, width: 22 * s, height: 8 * s, rx: 4 * s, fill: C.ink }, grp);
    }
    const draw = t => {
      for (let k = 0; k < 8; k++) {
        const P = pts(k, t), A = arms[k], Lf = [], Rt = [];
        P.forEach(([x, y, a], i) => { const u = i / N, w = (25 - 21 * u) * s, nx = -Math.sin(a), ny = Math.cos(a); Lf.push([x + nx * w, y + ny * w]); Rt.push([x - nx * w, y - ny * w]); });
        const tip = P[N];
        const d = 'M' + Lf.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L') + ` Q${(tip[0] + Math.cos(tip[2]) * 6 * s).toFixed(1)},${(tip[1] + Math.sin(tip[2]) * 6 * s).toFixed(1)} ` + Rt.reverse().map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L') + 'Z';
        const pr = parts[k]; pr.body.setAttribute('d', d);
        const side = A.curl > 0 ? 1 : -1;   // suckers on the inner side of the curl
        pr.sk.forEach((c, j) => { const i = 3 + j * 2, [x, y, a] = P[i], u = i / N, w = (25 - 21 * u) * s * .62; c.setAttribute('cx', (x - Math.sin(a) * w * side).toFixed(1)); c.setAttribute('cy', (y + Math.cos(a) * w * side).toFixed(1)); c.setAttribute('r', ((9 - 7 * u) * s).toFixed(1)); });
        const nd = 'M' + P.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L');
        pr.nl.setAttribute('d', nd); pr.ng.setAttribute('d', nd);
        const gl = Math.min(1, st.glow + A.glow);
        pr.nl.setAttribute('opacity', gl.toFixed(3)); pr.ng.setAttribute('opacity', (gl * .55).toFixed(3));
      }
      brain.setAttribute('opacity', (st.head * .8).toFixed(3)); brainCore.setAttribute('opacity', (st.head * .9).toFixed(3));
    };
    K.upd(draw); draw(0);
    return { g: grp, st, arms, pts, brainAt: [cx, cy + 40 * s] };
  }
  // a glowing dot that runs along a list of points between t and t+d
  function runner(p, P, t, d, col = '#ffffff', r = 12) {
    const grp = g(p); el('circle', { r: r * 2.4, fill: col, opacity: .45, filter: 'url(#blur3)' }, grp); el('circle', { r, fill: '#fff' }, grp);
    const st = { q: 0 }; K.show(grp, t, t + d + .05);
    tl.fromTo(st, { q: 0 }, { q: 1, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
    const f = () => { const P2 = typeof P === 'function' ? P() : P, x = st.q * (P2.length - 1), i = Math.min(P2.length - 2, Math.floor(x)), f2 = x - i; grp.setAttribute('transform', `translate(${(P2[i][0] + (P2[i + 1][0] - P2[i][0]) * f2).toFixed(1)} ${(P2[i][1] + (P2[i + 1][1] - P2[i][1]) * f2).toFixed(1)})`); };
    K.upd(f); f();
    return grp;
  }
  const rev = P => P.slice().reverse();

  // ---------- S1 (and the loop): the octopus drifts, arms curling; nerve lines brighten on "arms" ----------
  const O1 = [540, 500, 1.1];
  function s1(c, t0, t1, glowAt) {
    const o = octopus(c, O1[0], O1[1], O1[2], { glow: .14 });
    const r = rig(o.g, O1[0], O1[1]); mv(r, { y: -18 }, t0, (t1 - t0) / 2, 'sine.inOut'); mv(r, { y: 0 }, t0 + (t1 - t0) / 2, (t1 - t0) / 2, 'sine.inOut');
    anim(o.st, { glow: .95 }, glowAt, .5, 'power2.out');
    return o;
  }
  {
    const T1 = L(1), { c } = scene(0, T1, { bg: 'ocean' });
    s1(c, 0, T1, at('arms') - .1);
  }

  // ---------- S2: about 500 million nerve cells: dots stream into the body, a counter runs ----------
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', bg: 'ocean', focus: [540, 560] });
    const o = octopus(c, 540, 560, 1.0, { glow: .1, sway: .25 });
    const P = []; for (let k = 0; k < 8; k++) P.push(o.pts(k, 0));
    const tA = at('500') - .3, tB = at('cells', 1, true);
    for (let i = 0; i < 150; i++) {
      let x, y; const q = K.rnd();
      if (i % 3 === 0) { const a = K.rnd() * Math.PI * 2, rr = Math.sqrt(K.rnd()); x = 540 + Math.cos(a) * 95 * rr; y = 560 + Math.sin(a) * 120 * rr; }
      else { const k = Math.floor(K.rnd() * 8), j = 2 + Math.floor(K.rnd() * 20); [x, y] = P[k][j]; }
      const d = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 5, fill: i % 3 === 0 ? '#fff' : C.yellow, opacity: 0 }, c);
      tl.fromTo(d, { opacity: 0 }, { opacity: .95, duration: .15, immediateRender: false }, tA + q * (tB - tA));
    }
    counter(540, 220, T0 + .1, T1, 0, 500, tA, tB, v => '≈ ' + Math.round(v) + ' million', C.violet);
    pill('nerve cells', C.teal, 540, 1000, at('nerve') - .05, T1);
    mv(cm, cam(540, 600, 1.05, 540, 620), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---------- S3: a third in the brain, two-thirds in the arms (true-ratio bar) ----------
  {
    const T0 = L(2), T1 = L(4), { c } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    const o = octopus(c, 540, 470, 1.05, { glow: .08 });
    const tb = at('third'), ta = at('twothirds');
    anim(o.st, { head: 1 }, at('brain') - .3, .5);
    anim(o.st, { glow: 1 }, ta - .1, .6);
    pill('brain ≈ 1/3', C.pink, 820, 230, tb - .05, T1);
    pill('arms ≈ 2/3', C.teal, 230, 230, ta - .05, T1);
    // bar: 1/3 pink, 2/3 teal, 780 px wide
    const bx = 150, bw = 780, by = 1400;
    el('rect', { x: bx, y: by, width: bw, height: 60, rx: 30, fill: '#ffffff', opacity: .12 }, c);
    const b1 = el('rect', { x: bx, y: by, width: 0, height: 60, rx: 30, fill: C.pink }, c);
    const b2 = el('rect', { x: bx + bw / 3, y: by, width: 0, height: 60, rx: 0, fill: C.teal }, c);
    tl.fromTo(b1, { attr: { width: 0 } }, { attr: { width: bw / 3 + 30 }, duration: .5, ease: 'power2.out', immediateRender: false }, tb);
    tl.fromTo(b2, { attr: { width: 0 } }, { attr: { width: bw * 2 / 3 }, duration: .7, ease: 'power2.out', immediateRender: false }, ta);
    const lb1 = K.label(c, bx + bw / 6, by + 125, 'brain', { size: 42, fill: '#ffd0e2' }); K.show(lb1, tb + .2, T1 + 1);
    const lb2 = K.label(c, bx + bw * 2 / 3, by + 125, 'arms', { size: 42, fill: '#bff7ef' }); K.show(lb2, ta + .3, T1 + 1);
    pill('8 arms', C.violet, 540, 1680, at('spread') - .05, T1);
  }

  // ---------- S4: inside one arm: a thick cord down the middle, a knot beside every sucker ----------
  {
    const T0 = L(4), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', bg: 'ocean', focus: [300, 700] });
    const X0 = 40, X1 = 1060, Y = 640, W0 = 190, W1 = 70, n = 9;
    const yAt = x => Y + 30 * Math.sin((x - X0) / 300), wAt = x => W0 + (W1 - W0) * (x - X0) / (X1 - X0);
    const top = [], bot = []; for (let x = X0; x <= X1; x += 20) { top.push([x, yAt(x) - wAt(x) / 2]); bot.push([x, yAt(x) + wAt(x) / 2]); }
    el('path', { d: 'M' + top.map(q => q.join(',')).join(' L') + ' L' + bot.reverse().map(q => q.join(',')).join(' L') + 'Z', fill: SKIN }, c);
    el('path', { d: 'M' + top.map(q => [q[0], q[1] + 8].join(',')).join(' L') + ` L${X1},${yAt(X1) - wAt(X1) / 2 + 30} L${X0},${yAt(X0) - W0 / 2 + 40}Z`, fill: '#fff', opacity: .14 }, c);   // lit top edge (light from upper right)
    // cut-away window
    const win = el('rect', { x: X0, y: Y - 70, width: X1 - X0, height: 140, rx: 50, fill: '#5a1f3e', opacity: 0 }, c);
    fade(win, 0, .55, at('middle') - .2, .4);
    const cordPts = []; for (let x = X0; x <= X1; x += 20) cordPts.push([x, yAt(x)]);
    const cd = 'M' + cordPts.map(q => q.join(',')).join(' L');
    const cordG = el('path', { d: cd, fill: 'none', stroke: NERVE, 'stroke-width': 40, opacity: 0, filter: 'url(#blur3)' }, c);
    const cord = el('path', { d: cd, fill: 'none', stroke: C.yellow, 'stroke-width': 24, 'stroke-linecap': 'round', 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, c);
    tl.fromTo(cord, { attr: { 'stroke-dashoffset': 1200 } }, { attr: { 'stroke-dashoffset': 0 }, duration: .8, ease: 'power2.out', immediateRender: false }, at('runs') - .1);
    fade(cordG, 0, .6, at('cord') - .1, .4);
    // suckers along the bottom edge, each with its own knot
    for (let i = 0; i < n; i++) {
      const x = 120 + i * 108, w = wAt(x), y = yAt(x) + w / 2, r = 38 - i * 2.6;
      el('ellipse', { cx: x, cy: y + r * .55, rx: r, ry: r * .62, fill: SUCK }, c);
      el('ellipse', { cx: x, cy: y + r * .55, rx: r * .5, ry: r * .3, fill: SKIN_D }, c);
      const ky = yAt(x) + w * .3, kn = g(c);
      el('line', { x1: x, y1: yAt(x) + 10, x2: x, y2: y + r * .2, stroke: C.yellow, 'stroke-width': 5, opacity: .8 }, kn);
      el('circle', { cx: x, cy: ky, r: 13 - i * .6, fill: C.yellow }, kn);
      const tk = at('sucker') + i * .09;
      pop(kn, x, ky, tk, 0, .35);
      ping(c, x, ky, 8, 34, '#fff3b0', tk + .1, .5, 4);
    }
    pill('nerve cord', C.violet, 300, 380, at('cord') - .05, T1);
    pill('1,000+ suckers', C.teal, 680, 940, at('knot') - .05, T1);
    mv(cm, cam(540, 650, 1.0, 540, 650), T0, .01);
    mv(cm, cam(700, 650, 1.18, 540, 650), at('every') - .3, T1 - at('every') + .3, 'sine.inOut');
  }

  // ---------- S5: a sucker under an arm presses on a crab shell; sensors in its lining light up for prey and for ink ----------
  {
    const T0 = L(6), T1 = L(8), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    const SX = 560, SY = 470;
    // crab shell (flat, lit from the right)
    const crab = g(c), CY = 720;
    for (const [dx, dy, a] of [[-150, 30, 20], [-170, 70, 30], [150, 30, -20], [170, 70, -30]]) el('rect', { x: SX + dx - 55, y: CY + dy, width: 110, height: 22, rx: 11, fill: '#e2552f', transform: `rotate(${a} ${SX + dx} ${CY + dy})` }, crab);
    el('ellipse', { cx: SX, cy: CY, rx: 200, ry: 110, fill: '#f06a3c' }, crab);
    el('ellipse', { cx: SX - 60, cy: CY + 20, rx: 160, ry: 100, fill: C.night, opacity: .22 }, crab);
    el('ellipse', { cx: SX + 60, cy: CY - 40, rx: 70, ry: 32, fill: '#ffa070', opacity: .7 }, crab);
    slideIn(crab, SX, CY, T0 + .05, 0, 500, .55);
    // the arm band across the top and one sucker hanging from it
    const sk = g(c);
    const top = [], bot = []; for (let x = -40; x <= 1120; x += 40) { const w = 230 - 120 * (x + 40) / 1160, y = 230 + 25 * Math.sin(x / 260); top.push([x, y - w / 2]); bot.push([x, y + w / 2]); }
    el('path', { d: 'M' + top.map(q => q.join(',')).join(' L') + ' L' + bot.slice().reverse().map(q => q.join(',')).join(' L') + 'Z', fill: SKIN }, sk);
    el('path', { d: 'M' + bot.map(q => q.join(',')).join(' L') + ' L' + bot.slice().reverse().map(q => [q[0], q[1] - 40].join(',')).join(' L') + 'Z', fill: C.night, opacity: .18 }, sk);
    el('path', { d: 'M' + top.map(q => q.join(',')).join(' L') + ' L' + top.slice().reverse().map(q => [q[0], q[1] + 26].join(',')).join(' L') + 'Z', fill: '#fff', opacity: .16 }, sk);
    for (const x of [140, 960]) { el('ellipse', { cx: x, cy: 345 + (x > 500 ? -10 : 10), rx: 60, ry: 22, fill: SUCK }, sk); el('ellipse', { cx: x, cy: 345 + (x > 500 ? -10 : 10), rx: 28, ry: 10, fill: SKIN_D }, sk); }
    const cup = g(sk);
    el('path', { d: `M${SX - 95},300 L${SX + 95},300 L${SX + 130},${SY} L${SX - 130},${SY}Z`, fill: SKIN }, cup);
    el('path', { d: `M${SX - 95},300 L${SX - 40},300 L${SX - 70},${SY} L${SX - 130},${SY}Z`, fill: C.night, opacity: .2 }, cup);
    el('ellipse', { cx: SX, cy: SY, rx: 140, ry: 44, fill: SUCK }, cup);
    el('ellipse', { cx: SX, cy: SY, rx: 78, ry: 22, fill: SKIN_D }, cup);
    const skr = rig(cup, SX, SY, { sy: .7 }); mv(skr, { sy: 1.45 }, at('touch') - .45, .45, 'power2.in');
    // sensor cells in the rim (they ride with the cup)
    const sens = [];
    for (let i = 0; i < 13; i++) { const a = Math.PI * (i / 12), x = SX - Math.cos(a) * 112, y = SY + Math.sin(a) * 34; sens.push(el('circle', { cx: x, cy: y, r: 9, fill: '#fff', opacity: .35 }, cup)); }
    sens.forEach((d, i) => { const t = at('sensors') + i * .04; tl.fromTo(d, { attr: { fill: '#ffffff' }, opacity: .35 }, { attr: { fill: C.green }, opacity: 1, duration: .2, immediateRender: false }, t); });
    for (let i = 0; i < 5; i++) twinkle(c, SX - 120 + i * 60, 640 + (i % 2) * 20, 22, at('taste') + .1 + i * .07, '#fff6c8');
    pill('taste by touch', C.pink, 540, 960, at('taste') - .05, at('lining') - .1, { out: true });
    pill('taste sensors', C.green, 540, 960, at('sensors') - .05, T1);
    ping(c, SX, CY, 60, 260, '#ffd6a0', at('prey') - .05, .7, 6);
    // a puff of ink drifts in from the left, below the caption band
    const ink = g(c); for (const [dx, dy, r] of [[0, 0, 70], [60, -30, 55], [-50, 25, 50], [30, 40, 45]]) el('circle', { cx: 260 + dx, cy: 1450 + dy, r, fill: '#1a1033', opacity: .85 }, ink);
    const ir = rig(ink, 260, 1450, { x: -380, s: .6 }); mv(ir, { x: 60, s: 1 }, at('ink') - .5, .7, 'power2.out');
    pill('ink', '#3a2a6a', 330, 1620, at('ink') - .05, T1);
    mv(cm, cam(560, 600, 1.0, 560, 600), T0, .01); mv(cm, cam(560, 620, 1.06, 560, 620), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---------- S6: the arm checks its catch while the brain stays dim ----------
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'zoom', bg: 'ocean', focus: [800, 800] });
    const o = octopus(c, 400, 420, .95, { glow: .05, sway: .5 });
    const crab = g(c); el('ellipse', { cx: 840, cy: 930, rx: 80, ry: 48, fill: '#f06a3c' }, crab); el('ellipse', { cx: 815, cy: 940, rx: 64, ry: 44, fill: C.night, opacity: .22 }, crab);
    const A = o.arms[6]; A.a0 = 50 * Math.PI / 180; A.curl = -1.2; A.L = 470;
    anim(A, { a0: 20 * Math.PI / 180, curl: 2.2 }, T0 + .1, 1.0, 'power2.inOut');
    anim(A, { glow: 1 }, at('tell') - .2, .4);
    for (let i = 0; i < 4; i++) twinkle(c, 780 + i * 40, 880 + (i % 2) * 40, 18, at('touching') + i * .1, '#c9ffd9');
    pill('arm checks what it holds', C.teal, 700, 1420, at('tell') - .05, T1);
    const dz = K.label(c, 400, 250, '· · ·', { size: 60, fill: '#bfe9ff', opacity: .6 }); K.show(dz, at('waiting'), T1 + 1);
  }

  // ---------- S7: an arm in a dish, its link to the brain cut; a touch still makes it reach out ----------
  function looseArm(p, A, s = 1) {   // a single tapered arm with suckers and a nerve line; A: bx,by,a0,curl,L,glow
    const N = 24, ag = g(p), body = el('path', { fill: SKIN }, ag), sk = []; for (let i = 3; i < N; i += 2) sk.push(el('circle', { r: 1, fill: SUCK, opacity: .9 }, ag));
    const shade = el('path', { fill: C.night, opacity: .16 }, ag);
    const nl = el('path', { fill: 'none', stroke: NERVE, 'stroke-width': 6 * s, 'stroke-linecap': 'round', opacity: 0 }, ag);
    const f = t => {
      const P = []; let x = A.bx, y = A.by; const seg = A.L / N;
      for (let i = 0; i <= N; i++) { const u = i / N, a = A.a0 + A.curl * u * u + .06 * Math.sin(t * 1.3 + u * 3) * u; P.push([x, y, a]); x += Math.cos(a) * seg; y += Math.sin(a) * seg; }
      const Lf = [], Rt = [], Sh = [];
      P.forEach(([x, y, a], i) => { const u = i / N, w = (34 - 29 * u) * s, nx = -Math.sin(a), ny = Math.cos(a); Lf.push([x + nx * w, y + ny * w]); Rt.push([x - nx * w, y - ny * w]); Sh.push([x + nx * w * .2, y + ny * w * .2]); });
      const j = q => q.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' L');
      const b = P[0];
      body.setAttribute('d', `M${j(Lf)} L${j(Rt.slice().reverse())} Q${(b[0] - 40 * s).toFixed(1)},${b[1].toFixed(1)} ${Lf[0][0].toFixed(1)},${Lf[0][1].toFixed(1)}Z`);
      shade.setAttribute('d', `M${j(Lf)} L${j(Sh.slice().reverse())}Z`);
      sk.forEach((cc, k) => { const i = 3 + k * 2, [x, y, a] = P[i], u = i / N, w = (34 - 29 * u) * s * .62; cc.setAttribute('cx', (x + Math.sin(a) * w).toFixed(1)); cc.setAttribute('cy', (y - Math.cos(a) * w).toFixed(1)); cc.setAttribute('r', ((11 - 8 * u) * s).toFixed(1)); });
      nl.setAttribute('d', 'M' + j(P)); nl.setAttribute('opacity', A.glow.toFixed(3));
    };
    K.upd(f); f(0); return ag;
  }
  {
    const T0 = L(9), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    // a plain lab dish
    el('ellipse', { cx: 560, cy: 820, rx: 450, ry: 140, fill: '#cfd8ff', opacity: .18 }, c);
    el('ellipse', { cx: 560, cy: 805, rx: 430, ry: 122, fill: 'none', stroke: '#e3e8ff', 'stroke-width': 6, opacity: .5 }, c);
    const A = { bx: 230, by: 800, a0: -.15, curl: -3.6, L: 600, glow: .15 };
    looseArm(c, A, 1);
    // the brain, drawn as a glowing knot, with a dashed link down to the arm's base
    const br = g(c); el('ellipse', { cx: 200, cy: 330, rx: 90, ry: 66, fill: NERVE, opacity: .45, filter: 'url(#blur3)' }, br); el('ellipse', { cx: 200, cy: 330, rx: 62, ry: 44, fill: '#d9fdff' }, br);
    const bl = K.label(c, 200, 450, 'brain', { size: 40, fill: '#d9fdff' });
    const link = el('path', { d: 'M215,380 Q300,560 215,760', fill: 'none', stroke: NERVE, 'stroke-width': 8, 'stroke-dasharray': '14 12', opacity: .95 }, c);
    const gap = g(c); el('circle', { cx: 278, cy: 570, r: 30, fill: '#0f2f5a' }, gap);
    el('path', { d: 'M262,554 l32,32 M294,554 l-32,32', stroke: C.red, 'stroke-width': 8, 'stroke-linecap': 'round' }, gap);
    pop(gap, 278, 570, at('cut'), 0, .35);
    tl.to([link, br, bl], { opacity: .2, duration: .3, immediateRender: false }, at('cut') + .15);
    pill('link cut', C.red, 760, 330, at('cut') - .05, at('touch', 2) - .1, { out: true });
    // a rounded probe taps the arm from above; then the arm extends
    const pr = g(c); el('rect', { x: 543, y: 300, width: 34, height: 330, rx: 17, fill: '#d8d3f5' }, pr); el('rect', { x: 560, y: 300, width: 12, height: 330, rx: 6, fill: '#fff', opacity: .5 }, pr);
    const prr = rig(pr, 560, 630, { y: -500 }); mv(prr, { y: 30 }, at('touch', 2) - .45, .4, 'power2.out'); mv(prr, { y: -500 }, at('reach', 1) + .3, .5, 'power2.in');
    ping(c, 560, 680, 10, 70, '#ffffff', at('touch', 2) + .05, .5, 5);
    anim(A, { curl: -.2, a0: -.05 }, at('reach', 1) - .1, 1.0, 'power2.out');
    anim(A, { glow: .9 }, at('reach', 1) - .1, .4);
    pill('almost normal reach', C.teal, 560, 1420, at('normal') - .3, T1);
    mv(cm, cam(540, 760, 1.0, 540, 760), T0, .01); mv(cm, cam(560, 760, 1.05, 560, 760), T0 + .4, T1 - T0, 'sine.inOut');
  }
  // ---------- S8: the reaching program lives in the arm: a loop of signal runs inside the arm ----------
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', bg: 'ocean', focus: [700, 760] });
    const X0 = 60, X1 = 1040, Y = 660;
    const yA = x => Y - 60 * Math.sin((x - X0) / 330), wA = x => 160 - 100 * (x - X0) / (X1 - X0);
    const top = [], bot = []; for (let x = X0; x <= X1; x += 20) { top.push([x, yA(x) - wA(x) / 2]); bot.push([x, yA(x) + wA(x) / 2]); }
    el('path', { d: 'M' + top.map(q => q.join(',')).join(' L') + ' L' + bot.reverse().map(q => q.join(',')).join(' L') + 'Z', fill: SKIN }, c);
    el('path', { d: 'M' + top.map(q => [q[0], q[1] + 10].join(',')).join(' L') + ` L${X1},${yA(X1) - wA(X1) / 2 + 26} L${X0},${yA(X0) - 40}Z`, fill: '#fff', opacity: .14 }, c);
    const cp = []; for (let x = X0; x <= X1; x += 20) cp.push([x, yA(x)]);
    el('path', { d: 'M' + cp.map(q => q.join(',')).join(' L'), fill: 'none', stroke: C.yellow, 'stroke-width': 18, 'stroke-linecap': 'round', opacity: .9 }, c);
    // the stored program: a small loop of three steps that keeps cycling (symbolic)
    const LX = 620, LY = yA(620), lp = g(c);
    el('ellipse', { cx: LX, cy: LY, rx: 130, ry: 60, fill: 'none', stroke: NERVE, 'stroke-width': 8, 'stroke-dasharray': '18 14' }, lp);
    pop(lp, LX, LY, at('program') - .1, 0, .45);
    const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ring.push([LX + Math.cos(a) * 130, LY + Math.sin(a) * 60]); }
    runner(c, ring, at('reaching'), .9, NERVE, 12); runner(c, ring, at('built'), .9, NERVE, 12); runner(c, ring, at('itself'), Math.max(.5, T1 - at('itself') + .2), NERVE, 12);
    pill('reach program', C.violet, 620, 380, at('program') - .05, T1);
    pill('in the arm', C.teal, 620, 960, at('arm', 4) - .05, T1);
  }

  // ---------- S9: but the arms do not work alone: the brain lights, lines run to every arm ----------
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'zoom', bg: 'ocean', focus: [540, 520] });
    const o = octopus(c, 540, 470, 1.1, { glow: .9, head: 0 });
    anim(o.st, { head: 1 }, T0 + .1, .4, 'power2.out');
    const tA = at('alone') - .4;
    for (let k = 0; k < 8; k++) runner(c, () => o.pts(k, tl.time()), tA + k * .04, .7, NERVE, 9);
    pill('brain + arms', C.pink, 540, 1420, at('alone') - .05, T1);
  }

  // ---------- S10-S11: the one-arm maze (opaque box, two paths, food behind one) ----------
  const MZ = { x: 300, y: 300, w: 720, h: 700 };
  const JX = 470, UP = 430, DN = 870, FX = 900;      // junction x, upper and lower path y, chambers at x 900
  const routeIn = [[175, 650], [300, 650], [JX, 650]];
  const routeUp = [...routeIn, [JX, UP], [FX - 60, UP]], routeDn = [...routeIn, [JX, DN], [FX - 60, DN]];
  function maze(c, lidAt) {
    const m = g(c);
    el('rect', { x: MZ.x, y: MZ.y, width: MZ.w, height: MZ.h, rx: 30, fill: '#2b2f6b' }, m);
    el('rect', { x: MZ.x + MZ.w - 120, y: MZ.y, width: 120, height: MZ.h, rx: 30, fill: '#fff', opacity: .06 }, m);
    const ch = (pts) => el('path', { d: 'M' + pts.map(q => q.join(',')).join(' L'), fill: 'none', stroke: '#141a46', 'stroke-width': 92, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, m);
    ch([[MZ.x - 10, 650], [JX, 650]]); ch([[JX, 650], [JX, UP], [FX, UP]]); ch([[JX, 650], [JX, DN], [FX, DN]]);
    for (let x = JX + 50; x < FX - 40; x += 34) for (const dy of [-26, 0, 26]) el('circle', { cx: x + (dy ? 12 : 0), cy: UP + dy, r: 6, fill: '#6d74c9' }, m);   // rough path (upper)
    el('line', { x1: JX + 50, y1: DN, x2: FX - 40, y2: DN, stroke: '#3a428c', 'stroke-width': 10, 'stroke-linecap': 'round' }, m);  // smooth path (lower)
    // chambers: upper has food behind a net, lower has food open
    for (const [y, net] of [[UP, true], [DN, false]]) {
      const sh = g(m); el('ellipse', { cx: FX + 10, cy: y, rx: 34, ry: 22, fill: '#f06a3c' }, sh); el('ellipse', { cx: FX + 2, cy: y + 4, rx: 26, ry: 18, fill: C.night, opacity: .22 }, sh);
      if (net) { const n = g(m); for (let i = -2; i <= 2; i++) { el('line', { x1: FX - 40, y1: y + i * 14, x2: FX - 10 + 28, y2: y + i * 14, stroke: '#e9e6ff', 'stroke-width': 3 }, n); } for (let i = 0; i < 4; i++) el('line', { x1: FX - 36 + i * 16, y1: y - 34, x2: FX - 36 + i * 16, y2: y + 34, stroke: '#e9e6ff', 'stroke-width': 3 }, n); }
    }
    const lid = el('rect', { x: MZ.x, y: MZ.y, width: MZ.w, height: MZ.h, rx: 30, fill: '#4a4f96', opacity: 0 }, c);
    if (lidAt) fade(lid, 0, .5, lidAt, .4);
    return { m, lid };
  }
  function mazeArm(c, pts, t, d, col = SKIN, w = 30, band) {
    let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const dd = 'M' + pts.map(q => q.join(',')).join(' L');
    const a = el('path', { d: dd, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': len + 2, 'stroke-dashoffset': len }, c);
    tl.fromTo(a, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
    if (band) { const b = el('path', { d: dd, fill: 'none', stroke: band, 'stroke-width': w + 8, 'stroke-dasharray': `14 ${len + 40}`, 'stroke-dashoffset': -10, opacity: 0 }, c); fade(b, 0, 1, t, .2); }
    return { a, len };
  }
  function mazeOcto(c) {
    const o = octopus(c, 165, 480, .45, { glow: .15, sway: .4 });
    return o;
  }
  {
    const T0 = L(13), T1 = L(16), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    const mz = maze(c, at('see') - .2);
    mazeOcto(c);
    pop(mz.m, 660, 650, T0 + .05, .3, .45);
    // the arm feels the upper (blocked) path, pulls back, then takes the lower path to the food
    const tr1 = mazeArm(c, routeUp, at('room') - .1, 1.1);
    tl.to(tr1.a, { attr: { 'stroke-dashoffset': tr1.len }, duration: .6, ease: 'power1.in' }, at('side') - .2);
    const tr2 = mazeArm(c, routeDn, at('get') - .2, 1.0);
    pill('one arm only', C.violet, 660, 210, at('one') - .05, at('see') - .1, { out: true });
    pill("can't see inside", '#4a4f96', 660, 210, at('see') - .05, at('food') + .6, { out: true });
    pill('food', C.orange, 900, 960, at('food') - .05, at('most') - .1, { out: true });
    pill('5 of 6 learned', C.teal, 660, 1420, at('most') - .05, T1);
    mv(cm, cam(560, 650, 1.0, 560, 650), T0, .01); mv(cm, cam(600, 650, 1.06, 600, 650), T0 + .3, T1 - T0, 'sine.inOut');
  }
  {
    const T0 = L(16), T1 = L(17), { c } = scene(T0, T1, { enter: 'fade', bg: 'ocean' });
    const mz = maze(c); fade(mz.lid, .5, .5, T0, .01); mz.lid.setAttribute('opacity', .5);
    mazeOcto(c);
    mazeArm(c, routeDn, at('arms', 5) - .1, 1.1, SKIN_L, 30, C.yellow);
    twinkle(c, FX + 10, DN - 30, 34, at('arms', 5) + 1.05, '#fff6c8');
    pill('a fresh arm', C.yellow, 660, 210, at('arms', 5) - .05, T1, { fg: C.ink });
    pill('finds the food', C.teal, 660, 1420, at('inside', 2) - .05, T1);
  }

  // ---------- S12: the arm feels, a signal runs up to the brain, then out to every arm ----------
  {
    const T0 = L(17), T1 = L(18), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', bg: 'ocean', focus: [540, 600] });
    const o = octopus(c, 540, 450, 1.1, { glow: .1, sway: .6 });
    const A = o.arms[5]; anim(A, { glow: 1 }, at('feels') - .2, .3);
    const tip = () => o.pts(5, tl.time()); twinkle(c, 760, 920, 26, at('feels'), '#c9ffd9');
    runner(c, () => rev(tip()), at('way') - .1, .7, NERVE, 13);
    anim(o.st, { head: 1 }, at('learning') - .1, .4, 'power2.out');
    pill('learning: in the brain?', C.pink, 540, 1420, at('learning') - .05, T1);
    const tO = at('happen');
    for (let k = 0; k < 8; k++) runner(c, () => o.pts(k, tl.time()), tO + k * .05, .8, NERVE, 9);
    anim(o.st, { glow: .9 }, tO + .3, .5);
    mv(cm, cam(540, 600, 1.0, 540, 600), T0, .01); mv(cm, cam(540, 560, 1.07, 540, 560), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---------- S13 loop: back to the first composition, every arm glowing, the brain lit ----------
  {
    const T0 = L(18), { c } = scene(T0, END, { enter: 'zoom', bg: 'ocean', focus: [540, 600] });
    const o = s1(c, T0, END, at('arms', 6) - .1);
    anim(o.st, { head: 1 }, at('brain', 5) - .1, .4, 'power2.out');
    pill('one brain', C.pink, 300, 1420, at('brain', 5) - .05, END + 1);
    pill('8 clever arms', C.teal, 760, 1420, at('clever') - .05, END + 1);
    pill('Tamar Gutnick, 2020 study', '#3a2a6a', 540, 1560, at('researcher') - .05, END + 1, { size: 34 });
  }
})();
