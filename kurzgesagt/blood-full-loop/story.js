// Explainer Atlas "How Long Does Your Blood Take to Go Round?" (engine: kurzgesagt/engine/k.js). Every time is anchored
// to a narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band
// 1060-1240. Light comes from the right everywhere (dark side left).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur, DEFS = document.getElementById('defs');
  K.emph('fold', 'half', 'minute', 'fifteen', 'once');
  const RED = '#e8364f', PINK = '#ff9ab0', O2 = '#2fe6ff';
  let nid = 0;
  const fin = (node, t, d = .25, to = 1) => { node.setAttribute('opacity', 0); fade(node, 0, to, t, d); };   // hidden until t
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  // piecewise-linear value through [[t, v], ...]
  const lerpT = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return v0 + (v1 - v0) * (t - t0) / Math.max(1e-6, t1 - t0); } return pts[pts.length - 1][1]; };

  // ---------- local drawings (flat, lit from the right) ----------
  // a red blood cell at (0,0): a disc with a dimple, seen slightly tilted. Returns { g, dark } (dark = oxygen-poor tint)
  function redCell(p, r) {
    const c = g(p);
    el('ellipse', { cx: 0, cy: 0, rx: r, ry: r * .82, fill: RED }, c);
    el('ellipse', { cx: r * .06, cy: -r * .04, rx: r * .5, ry: r * .38, fill: '#b51f3a' }, c);
    const dark = el('ellipse', { cx: 0, cy: 0, rx: r, ry: r * .82, fill: '#4a0d2e', opacity: 0 }, c);
    el('ellipse', { cx: -r * .38, cy: r * .05, rx: r * .66, ry: r * .72, fill: C.night, opacity: .16 }, c);
    el('ellipse', { cx: r * .5, cy: -r * .42, rx: r * .22, ry: r * .12, fill: '#ffb3bf', opacity: .85 }, c);
    return { g: c, dark };
  }
  // a flat heart centred at (x,y), about 120*s wide; the viewer's right half is the heart's LEFT side
  function heart(p, x, y, s = 1) {
    const h = g(p, { transform: `translate(${x} ${y}) scale(${s})` }), id = 'ht' + (nid++);
    const d = 'M0,34 C-14,16 -62,-6 -62,-38 C-62,-70 -20,-78 0,-52 C20,-78 62,-70 62,-38 C62,-6 14,16 0,34Z';
    el('path', { d: 'M8,-56 C8,-84 34,-92 52,-86', fill: 'none', stroke: '#ff6b86', 'stroke-width': 14, 'stroke-linecap': 'round' }, h);   // the big artery out of the left side
    el('path', { d, fill: '#ff4d6d' }, h);
    const cp = el('clipPath', { id }, DEFS); el('rect', { x: -70, y: -90, width: 66, height: 140 }, cp);
    el('path', { d, fill: C.night, opacity: .26, 'clip-path': `url(#${id})` }, h);
    el('path', { d: 'M0,-46 C4,-20 -4,6 0,30', fill: 'none', stroke: '#c22a4d', 'stroke-width': 3, opacity: .6 }, h);
    el('ellipse', { cx: 34, cy: -48, rx: 14, ry: 9, fill: '#ffc2cc', opacity: .8 }, h);
    return h;
  }
  const beat = (node, x, y, t, k = .86) => { const st = rig(node, x, y); mv(st, { s: k }, t, .12, 'power2.in'); mv(st, { s: 1 }, t + .12, .3, 'back.out(3)'); };
  function heartLoop(node, x, y, t0, t1, period) { K.loop(t0, t1, period, q => { const k = q < .18 ? 1 - .14 * Math.sin(Math.PI * q / .18) : 1; node.setAttribute('transform', `translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})`); }); }
  // a flat lung lobe; mirror=true draws the right-hand lobe
  function lobe(p, cx, cy, s = 1, mirror = false) {
    const lg = g(p, { transform: `translate(${cx} ${cy}) scale(${mirror ? -s : s} ${s})` }), id = 'lb' + (nid++);
    const d = 'M40,-220 C-120,-230 -160,80 -140,230 C-60,250 60,230 110,200 C120,60 100,-120 40,-220Z';
    el('path', { d, fill: PINK }, lg);
    const cp = el('clipPath', { id }, DEFS); el('rect', mirror ? { x: -20, y: -260, width: 200, height: 520 } : { x: -200, y: -260, width: 160, height: 520 }, cp);
    el('path', { d, fill: C.night, opacity: mirror ? .1 : .26, 'clip-path': `url(#${id})` }, lg);
    for (const [x0, y0, x1, y1] of [[60, -150, -40, -40], [60, -60, -70, 90], [50, 40, -30, 170]]) el('path', { d: `M${x0},${y0} Q${(x0 + x1) / 2 + 20},${(y0 + y1) / 2} ${x1},${y1}`, fill: 'none', stroke: '#ffd0da', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .55 }, lg);
    return lg;
  }
  // the route map: a figure-eight with the heart at the crossing; lower loop = body, upper loop = lungs
  const HC = [540, 620], BC = [540, 805], BR = 185, LC = [540, 440], LR = 180;
  function routePt(q) {
    q = ((q % 1) + 1) % 1;
    if (q < .5) { const f = (-90 + 720 * q) * Math.PI / 180; return [BC[0] + BR * Math.cos(f), BC[1] + BR * Math.sin(f)]; }
    const f = (90 + 720 * (q - .5)) * Math.PI / 180; return [LC[0] + LR * Math.cos(f), LC[1] + LR * Math.sin(f)];
  }
  const bodyD = `M${BC[0]},${BC[1] - BR} A${BR},${BR} 0 1 1 ${BC[0]},${BC[1] + BR} A${BR},${BR} 0 1 1 ${BC[0]},${BC[1] - BR}`;
  const lungD = `M${LC[0]},${LC[1] + LR} A${LR},${LR} 0 1 1 ${LC[0]},${LC[1] - LR} A${LR},${LR} 0 1 1 ${LC[0]},${LC[1] + LR}`;
  function drawOn(path, t, d) { path.setAttribute('stroke-dashoffset', 1); K.tl.fromTo(path, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: Math.max(.05, d), ease: 'none', immediateRender: false }, t); }
  function routeMap(c, { bodyLit = false, lungLit = false } = {}) {
    for (const d of [bodyD, lungD]) el('path', { d, fill: 'none', stroke: '#8f84ea', 'stroke-width': 8, 'stroke-dasharray': '3 20', 'stroke-linecap': 'round', opacity: .7 }, c);
    const mk = (d, col, lit) => el('path', { d, fill: 'none', stroke: col, 'stroke-width': 12, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': lit ? 0 : 1, opacity: .9 }, c);
    const bodyP = mk(bodyD, '#b03a8a', bodyLit), lungP = mk(lungD, '#ff4d6d', lungLit);
    lobe(c, 490, 445, .38); lobe(c, 590, 445, .38, true);                       // lungs inside the upper loop
    for (const [x, y, r] of [[475, 800, 30], [560, 765, 27], [605, 840, 32], [500, 880, 26], [585, 915, 22]]) K.cell(c, x, y, r, { col: '#ffb3c7', nucleus: '#a0305a' });   // body tissue in the lower loop
    const hg = g(c); heart(hg, HC[0], HC[1], .62);
    return { bodyP, lungP, hg };
  }
  // a red cell that follows the route; qOf(t) gives its position (0 = leaving the heart's left side, .5 = back at the
  // heart, 1 = home again). It darkens on the body loop (oxygen given away) and brightens in the lungs.
  function rider(c, r, qOf) {
    const outer = g(c), rc = redCell(outer, r);
    K.upd(t => {
      const q = qOf(t), [x, y] = routePt(q), qq = ((q % 1) + 1) % 1;
      outer.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const dk = qq < .5 ? clamp((qq - .12) / .25) : 1 - clamp((qq - .62) / .14);
      rc.dark.setAttribute('opacity', (dk * .6).toFixed(3));
    });
    return outer;
  }

  // ---- S1 (and the loop): a person, a heart on the chest, one red cell circling the body ----
  const PX = 470, PY = 1045, PH = 830, HX = 505, HY = 520, EC = [505, 780], ERX = 130, ERY = 260;
  function s1(c, t0, t1) {
    K.person(c, PX, PY, PH, { shirt: C.teal, pants: '#3b2f86', skin: '#f2b48c', hair: '#2a1d4f' });
    el('ellipse', { cx: EC[0], cy: EC[1], rx: ERX, ry: ERY, fill: 'none', stroke: '#ffd0da', 'stroke-width': 7, 'stroke-dasharray': '3 18', 'stroke-linecap': 'round', opacity: .85 }, c);
    const hg = g(c); heart(hg, HX, HY, .5); heartLoop(hg, HX, HY, t0, t1, .9);
    const outer = g(c), rc = redCell(outer, 20);
    K.upd(t => {
      const f = (-90 + 360 * (t - t0) / 3.2) * Math.PI / 180;
      outer.setAttribute('transform', `translate(${(EC[0] + ERX * Math.cos(f)).toFixed(1)} ${(EC[1] + ERY * Math.sin(f)).toFixed(1)})`);
      rc.dark.setAttribute('opacity', (.3 * (1 - Math.cos(f + Math.PI / 2)) / 2 + 0).toFixed(3));
    });
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1);
    s1(c, 0, T1);
    pill('1 full loop = ?', C.pink, 540, 1390, Math.max(1.0, at('take')), T1, { out: true });
    mv(cm, cam(505, 700, 1.04, 520, 700), 0, T1, 'sine.inOut');
  }

  // ---- S2: inside the heart: the left side squeezes the cell out ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [HX, HY] });
    const hg = g(c); heart(hg, 540, 640, 3.4);
    const cg = g(c), rc = redCell(cg, 26), st = rig(cg, 0, 0, { x: 640, y: 660, s: 0 });
    mv(st, { s: 1 }, T0 + .2, .35, 'back.out(2)');
    const tS = at('pushed'), tB = at('beat');
    beat(hg, 540, 640, tS);
    mv(st, { x: 575, y: 420 }, tS, .4, 'power2.in');
    mv(st, { x: 880, y: 300 }, tS + .4, Math.max(.3, tB - tS), 'power1.out');
    mv(st, { x: 1180, y: 330 }, tB + .3, .5, 'power2.in');
    ping(c, 600, 500, 40, 260, '#ffc2cc', tS, .6, 6);
    ping(c, 600, 500, 40, 260, '#ffc2cc', tB, .6, 6);
    pill('left side', C.teal, 790, 860, at('left'), T1);
    mv(cm, cam(560, 620, 1.06, 550, 620), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S3: the pipes branch and narrow, again and again; the cell rides down to a tip ----
  {
    const T0 = L(2), T1 = L(3), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const lv = [[240, 44], [420, 28], [580, 16], [740, 9], [880, 5], [1000, 3]], seg = [];
    let xs = [540];
    const tA = T0 + .2, tZ = at('again', 2, true) - .2;
    for (let k = 1; k < lv.length; k++) {
      const nx = [], dx = 230 / Math.pow(2, k - 1), tk = tA + (tZ - tA) * (k - 1) / (lv.length - 2);
      for (const x of xs) {
        const kids = k === 1 ? [x] : [x - dx, x + dx];
        for (const x2 of kids) {
          const ln = el('line', { x1: x, y1: lv[k - 1][0], x2: x, y2: lv[k - 1][0], stroke: k < 3 ? '#ff4d6d' : '#ff7a95', 'stroke-width': lv[k - 1][1], 'stroke-linecap': 'round' }, c);
          ln.setAttribute('opacity', 0); K.tl.set(ln, { attr: { opacity: 1 } }, tk);
          K.tl.fromTo(ln, { attr: { x2: x, y2: lv[k - 1][0] } }, { attr: { x2, y2: lv[k][0] }, duration: .35, ease: 'power2.out', immediateRender: false }, tk);
          el('line', { x1: x - lv[k - 1][1] * .25, y1: lv[k - 1][0], x2: x2 - lv[k - 1][1] * .25, y2: lv[k][0], stroke: C.night, 'stroke-width': lv[k - 1][1] * .45, opacity: 0, 'stroke-linecap': 'round' }, c);
          nx.push(x2);
        }
      }
      xs = nx;
    }
    // the cell's path: trunk, then right, left, right, left
    const pth = [[540, 240], [540, 420]]; let x = 540;
    [1, -1, 1, -1].forEach((sg, i) => { x += sg * 230 / Math.pow(2, i + 1); pth.push([x, lv[i + 2][0]]); });
    const tt = pth.map((_, i) => T0 + .1 + (T1 - T0 - .1) * i / (pth.length - 1));
    const outer = g(c), rc = redCell(outer, 16);
    K.upd(t => { const px = lerpT(t, pth.map((p, i) => [tt[i], p[0]])), py = lerpT(t, pth.map((p, i) => [tt[i], p[1]])); outer.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`); });
    mv(cm, cam(540, 520, 1.0, 540, 520), T0, .01);
    mv(cm, cam(x, 900, 1.7, 540, 760), T0 + .4, T1 - T0 - .2, 'power1.inOut');
  }

  // ---- S4: a capillary barely wide enough; the cell folds to fit ----
  const TY0 = 600, TY1 = 760;
  function tube(c) {
    el('rect', { x: -60, y: TY0, width: 1200, height: TY1 - TY0, fill: '#8a2350', opacity: .6 }, c);
    for (const [y0, y1] of [[TY0 - 90, TY0], [TY1, TY1 + 90]]) {
      el('rect', { x: -60, y: y0, width: 1200, height: y1 - y0, fill: '#ff8fb1' }, c);
      el('rect', { x: -60, y: y0, width: 1200, height: 12, fill: '#ffc2d3', opacity: .7 }, c);
      for (let k = 0; k < 6; k++) el('ellipse', { cx: 90 + k * 190, cy: (y0 + y1) / 2, rx: 26, ry: 14, fill: '#d9668f', opacity: .7 }, c);
    }
  }
  {
    const T0 = L(3), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760], bg: 'body' });
    tube(c);
    const cg = g(c), rc = redCell(cg, 100), st = rig(cg, 0, 0, { x: -160, y: 680 });
    mv(st, { x: 220 }, T0 + .1, Math.max(.4, at('barely') - T0), 'power2.out');
    const tF = at('fold');
    mv(st, { sx: 1.38, sy: .7 }, tF - .05, .45, 'back.out(1.6)');
    mv(st, { x: 700 }, tF + .3, T1 - tF - .1, 'power1.inOut');
    const brk = g(c); fin(brk, at('barely'));
    K.arrow(brk, 900, 690, 900, TY0 + 6, at('barely'), { col: C.yellow, w: 6, head: 18, d: .25 });
    K.arrow(brk, 900, 670, 900, TY1 - 6, at('barely'), { col: C.yellow, w: 6, head: 18, d: .25 });
    pill('capillary 5–10 µm', C.violet, 640, 430, at('tips'), T1);
    pill('red cell 7–8 µm', RED, 300, 960, at('red', 2), T1);
    mv(cm, cam(500, 690, 1.1, 520, 690), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---- S5: the flow slows; oxygen leaves the cell for the tissue around it ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'fade', bg: 'body' });
    tube(c);
    const tissue = [[180, 410], [420, 400], [660, 410], [900, 400], [200, 960], [440, 970], [680, 960], [910, 970]];
    for (const [x, y] of tissue) K.cell(c, x, y, 52, { col: '#ffb3c7', nucleus: '#a0305a' });
    const cg = g(c), rc = redCell(cg, 100), st = rig(cg, 0, 0, { x: 120, y: 680, sx: 1.38, sy: .7 });
    mv(st, { x: 620 }, T0, T1 - T0 + .2, 'power1.out');
    const tU = at('unload');
    rc.dark.setAttribute('opacity', 0); fade(rc.dark, 0, .6, tU, at('oxygen', 1, true) - tU + .6);
    tissue.forEach(([x, y], i) => {
      const t = tU + i * .09, sx = 330 + (i % 4) * 70, sy = 680, d = el('circle', { cx: 0, cy: 0, r: 12, fill: O2 }, c), s2 = rig(d, 0, 0, { x: sx, y: sy, s: 0 });
      mv(s2, { s: 1 }, t, .15, 'back.out(3)'); mv(s2, { x, y: y + (y < 680 ? 50 : -50) }, t + .1, .7, 'power2.out'); mv(s2, { s: 0 }, t + .9, .25, 'power2.in');
    });
    pill('slow flow', C.teal, 260, 250, at('slows'), T1);
    pill('O₂ out', '#0f8fb0', 790, 250, tU, T1);
    mv(cm, cam(560, 680, 1.05, 550, 680), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S6: the route map: back through the veins to the heart: only half done ----
  {
    const T0 = L(6), T1 = L(8), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const m = routeMap(c);
    const tH = at('heart');
    drawOn(m.bodyP, T0 + .05, tH - T0);
    rider(c, 22, t => lerpT(t, [[T0, .02], [tH, .5]]));
    ping(c, HC[0], HC[1], 40, 200, '#ffc2cc', tH, .6, 6);
    pill('body', '#b03a8a', 860, 930, T0 + .3, T1);
    pill('half done', C.pink, 860, 250, at('half'), T1);
    mv(cm, cam(540, 620, 1.0, 540, 620), T0, .01); mv(cm, cam(540, 600, 1.03, 540, 600), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S7: the right side sends it to the lungs: three quarters of a second to load oxygen ----
  {
    const T0 = L(8), T1 = L(10), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: HC });
    el('rect', { x: 522, y: 150, width: 36, height: 200, rx: 16, fill: '#ffc2d3' }, c);
    el('path', { d: 'M540,340 L430,400 M540,340 L650,400', stroke: '#ffc2d3', 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none' }, c);
    lobe(c, 380, 560, 1); lobe(c, 700, 560, 1, true);
    const hg = g(c); heart(hg, 540, 930, .95);
    // a lung capillary through the left-hand lobe
    const CY = 560;
    el('path', { d: `M240,${CY} C300,${CY - 30} 380,${CY + 30} 460,${CY}`, fill: 'none', stroke: '#c2365e', 'stroke-width': 34, 'stroke-linecap': 'round' }, c);
    const vein = el('path', { d: `M520,880 C480,780 420,700 240,${CY}`, fill: 'none', stroke: '#8a2350', 'stroke-width': 20, 'stroke-linecap': 'round' }, c);
    const tP = at('pumps'), tLg = at('lungs'), tS = at('spends'), tA = at('three'), tZ = at('second', 1, true), tO = at('oxygen', 2, true);
    beat(hg, 540, 930, tP);
    fade(hg, 1, 0, tS - .1, .4); fade(vein, 1, 0, tS - .1, .4);
    const outer = g(c), rc = redCell(outer, 16); rc.dark.setAttribute('opacity', .6);
    const P = [[520, 900], [500, 820], [440, 720], [240, CY], [460, CY], [560, CY - 10]];
    const TT = [T0, tP, tP + (tLg - tP) * .5, tLg + .2, tZ, tO + .4];
    K.upd(t => { outer.setAttribute('transform', `translate(${lerpT(t, P.map((p, i) => [TT[i], p[0]])).toFixed(1)} ${lerpT(t, P.map((p, i) => [TT[i], p[1]])).toFixed(1)})`); rc.dark.setAttribute('opacity', (.6 * (1 - clamp((t - tA) / Math.max(.2, tZ - tA)))).toFixed(3)); });
    for (let i = 0; i < 6; i++) { const d = el('circle', { cx: 0, cy: 0, r: 7, fill: O2 }, c), s2 = rig(d, 0, 0, { x: 260 + i * 36, y: CY - 120 + (i % 2) * 240, s: 0 }); const t = tA + i * .1; mv(s2, { s: 1 }, t, .12, 'back.out(3)'); mv(s2, { x: 300 + i * 30, y: CY }, t + .1, .45, 'power2.in'); mv(s2, { s: 0 }, t + .5, .1); }
    pill('right side', C.teal, 300, 940, at('right'), tLg + .4, { out: true });
    pill('lung capillary', '#c2365e', 540, 250, tLg, tS, { out: true });
    counter(540, 250, tS + .05, T1, 0, .75, tA, tZ, v => v.toFixed(2) + ' s', C.violet);
    mv(cm, cam(540, 640, 1.0, 540, 640), T0, .01); mv(cm, cam(360, CY, 1.6, 540, 720), tS - .1, .9, 'power2.inOut');
  }

  // ---- S8: back at the left side: one full loop, twice through the heart ----
  {
    const T0 = L(10), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    const m = routeMap(c, { bodyLit: true });
    const tE = at('started');
    drawOn(m.lungP, T0, tE - T0);
    rider(c, 22, t => lerpT(t, [[T0, .5], [tE, 1]]));
    ping(c, HC[0], HC[1], 40, 240, '#ffc2cc', tE, .7, 7); twinkle(c, HC[0] + 50, HC[1] - 50, 30, tE + .05, '#ffe0e6');
    pill('1 full loop', C.pink, 860, 250, tE - .05, T1);
    mv(cm, cam(540, 620, 1.04, 540, 620), T0, .01); mv(cm, cam(540, 620, 1.0, 540, 620), T0 + .1, T1 - T0, 'sine.inOut');
  }

  // ---- S9: each minute the heart pumps about as much as all your blood ----
  function jug(p, x, yTop, yBot, w) {
    const j = g(p), id = 'jg' + (nid++);
    const cp = el('clipPath', { id }, DEFS); el('rect', { x: x - w / 2, y: yTop, width: w, height: yBot - yTop, rx: 34 }, cp);
    el('rect', { x: x - w / 2, y: yTop, width: w, height: yBot - yTop, rx: 34, fill: '#ffffff', opacity: .1 }, j);
    const fill = el('rect', { x: x - w / 2, y: yBot, width: w, height: 0, fill: RED, 'clip-path': `url(#${id})` }, j);
    el('rect', { x: x - w / 2, y: yTop, width: w * .3, height: yBot - yTop, fill: C.night, opacity: .25, 'clip-path': `url(#${id})` }, j);
    el('rect', { x: x - w / 2, y: yTop, width: w, height: yBot - yTop, rx: 34, fill: 'none', stroke: '#d8d2ff', 'stroke-width': 8 }, j);
    el('rect', { x: x + w / 2 - 34, y: yTop + 30, width: 12, height: (yBot - yTop) * .55, rx: 6, fill: '#fff', opacity: .35 }, j);
    return fill;
  }
  {
    const T0 = L(11), T1 = L(12), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const Y0 = 500, Y1 = 1010, LV = 600;
    const f1 = jug(c, 300, Y0, Y1, 300), f2 = jug(c, 780, Y0, Y1, 300);
    f1.setAttribute('y', LV); f1.setAttribute('height', Y1 - LV);
    const hg = g(c); heart(hg, 780, 410, .62); heartLoop(hg, 780, 410, T0, T1, .9);
    const stream = el('rect', { x: 772, y: 440, width: 16, height: Y1 - 440, rx: 8, fill: RED, opacity: .9 }, c); K.show(stream, T0 + .1, at('holds', 1, true) + .1);
    const tA = T0 + .2, tB = at('holds', 1, true);
    K.tl.fromTo(f2, { attr: { y: Y1, height: 0 } }, { attr: { y: LV, height: Y1 - LV }, duration: tB - tA, ease: 'none', immediateRender: false }, tA);
    const eq = el('line', { x1: 120, y1: LV, x2: 960, y2: LV, stroke: C.yellow, 'stroke-width': 6, 'stroke-dasharray': '14 14' }, c); fin(eq, tB - .1);
    pill('1 minute: ≈ 5 L', C.violet, 780, 290, at('minute'), T1);
    pill('your blood: ≈ 5 L', C.teal, 300, 400, at('whole', 2), T1);
    mv(cm, cam(540, 700, 1.04, 540, 700), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S10: so a full loop takes about a minute on average ----
  {
    const T0 = L(12), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: HC });
    routeMap(c, { bodyLit: true, lungLit: true });
    const tA = T0 + .2, tB = at('minute', 2, true);
    rider(c, 22, t => lerpT(t, [[tA, 0], [tB, 1]]));
    counter(540, 1390, T0 + .05, T1, 0, 60, tA, tB, v => Math.round(v) + ' s', C.violet);
    pill('on average ≈ 1 minute', C.pink, 540, 1510, at('minute', 2), T1);
    mv(cm, cam(540, 620, 1.0, 540, 620), T0, .01); mv(cm, cam(540, 620, 1.03, 540, 620), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S11: in hard exercise the heart pumps about four times as much: a loop in about fifteen seconds ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'wipe' });
    for (let i = 0; i < 7; i++) { const ln = el('rect', { x: 0, y: 560 + i * 60, width: 120 + (i % 3) * 50, height: 8, rx: 4, fill: '#fff', opacity: .3 }, c); K.loop(T0, T1, .5, q => ln.setAttribute('x', (700 - q * 900 + (i * 137) % 300).toFixed(1)), i * .07); }
    const pg = g(c); K.person(pg, 300, 1000, 560, { shirt: C.orange, pants: '#3b2f86' });
    K.loop(T0, T1, .36, q => pg.setAttribute('transform', `translate(0 ${(-18 * Math.abs(Math.sin(Math.PI * q))).toFixed(1)}) rotate(9 300 1000)`));
    const hg = g(c); heart(hg, 318, 640, .42); heartLoop(hg, 318, 640, T0, T1, .38);
    pill('≈ 4×', C.pink, 760, 560, at('speeds'), T1);
    counter(760, 400, T0 + .1, T1, 60, 15, at('loop', 2), at('seconds', 1, true), v => Math.round(v) + ' s', C.violet);
  }

  // ---- S12: a red cell lasts about four months, then the body replaces it ----
  {
    const T0 = L(14), T1 = L(15), { c, cam: cm } = scene(T0, T1, { enter: 'fade' });
    const tA = T0 + .15, tB = at('months', 1, true) + .2;
    for (let i = 0; i < 120; i++) {
      const col = i % 12, row = Math.floor(i / 12), x = 204 + col * 56, y = 330 + row * 56;
      el('rect', { x, y, width: 46, height: 46, rx: 10, fill: '#3a2f8a', opacity: .8 }, c);
      const on = el('rect', { x, y, width: 46, height: 46, rx: 10, fill: RED }, c); fin(on, tA + (tB - tA) * i / 119, .08);
      el('rect', { x: x + 30, y: y + 6, width: 10, height: 10, rx: 4, fill: '#fff', opacity: .25 }, c);
    }
    pill('≈ 120 days', C.violet, 540, 230, at('months') - .1, T1);
    const tR = at('replaced');
    const old = g(c), rcO = redCell(old, 70), so = rig(old, 0, 0, { x: 540, y: 1460 }); rcO.dark.setAttribute('opacity', .55);
    mv(so, { s: 0, r: -40 }, tR, .45, 'back.in(1.6)');
    const nw = g(c); redCell(nw, 70); const sn = rig(nw, 0, 0, { x: 540, y: 1460, s: 0 }); mv(sn, { s: 1 }, tR + .4, .45, 'back.out(2.2)');
    twinkle(c, 600, 1400, 34, tR + .55, '#ffe0e6');
    mv(cm, cam(540, 800, 1.0, 540, 800), T0, .01); mv(cm, cam(540, 800, 1.04, 540, 800), T0 + .2, T1 - T0, 'sine.inOut');
  }

  // ---- S13: at about a loop a minute: roughly 170,000 loops ----
  {
    const T0 = L(15), T1 = L(16), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: HC });
    const mg = g(c); routeMap(mg, { bodyLit: true, lungLit: true });
    rider(mg, 22, t => (t - T0) / .7);
    for (let i = 0; i < 16; i++) { const a = i * .9, rr = 120 + i * 26; ping(c, 540 + rr * Math.cos(a), 620 + rr * .8 * Math.sin(a), 6, 40, '#ff8aa0', T0 + .3 + i * (T1 - T0 - .6) / 16, .7, 4); }
    counter(540, 1390, T0 + .05, T1, 0, 170000, T0 + .3, at('170000', 1, true), v => Math.round(v).toLocaleString('en-US') + ' loops', C.violet);
    mv(cm, cam(540, 620, 1.0, 540, 620), T0, .01); mv(cm, cam(540, 620, .85, 540, 620), T0 + .2, T1 - T0, 'sine.inOut');
  }

  // ---- S14 loop: back to the first picture; in the time of this video, about one loop ----
  {
    const T0 = L(16), { c, cam: cm } = scene(T0, END, { enter: 'zoom', focus: [HX, HY] });
    s1(c, T0, END);
    pill('≈ 1 loop', C.pink, 540, 1390, at('once') - .05, END + 1);
    mv(cm, cam(505, 700, 1.0, 505, 700), T0, END - T0, 'sine.inOut');
  }
})();
