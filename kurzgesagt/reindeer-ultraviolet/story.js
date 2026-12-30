// Explainer Atlas "What Can a Reindeer See in the Snow?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a
// narration word or line start. Frame 0..1080 x 0..1920; pills kept out of the caption band 1060-1240.
// Light comes from the right everywhere (dark side left). "UV view" = how the scene looks in ultraviolet: snow bright,
// UV-absorbing things (plants, lichen, white wolf fur) dark (Tyler et al. 2014 photos; Hogg et al. 2011).
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, scene, C } = K;
  const END = K.dur, tl = K.tl;
  K.emph('lens', 'answered', 'unknown', 'twilight', 'eighty', 'absorb', 'lichen', 'dark');
  const UVC = '#9b6bff', SNOW = '#eef3ff', SNOWD = '#c3cdee', UVDARK = '#231944', UVSNOW = '#f6f0ff';
  let gid = 0;

  // ---- local drawings ----
  function lin(p, cols, vertical = true) {          // a linear gradient id
    const id = 'rg' + (gid++), lg = el('linearGradient', vertical ? { id, x1: 0, y1: 0, x2: 0, y2: 1 } : { id, x1: 0, y1: 0, x2: 1, y2: 0 }, p);
    cols.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, lg));
    return `url(#${id})`;
  }
  function twilightSky(p, top = '#0f1450', bot = '#4a5fc4') {   // Arctic twilight: deep blue sky, glow at the horizon
    el('rect', { width: 1080, height: 1920, fill: lin(p, [[0, top], [.55, bot], [.62, '#8f8fe0']]) }, p);
    for (let i = 0; i < 30; i++) el('circle', { cx: (K.rnd() * 1080).toFixed(0), cy: (K.rnd() * 700).toFixed(0), r: (1 + K.rnd() * 2).toFixed(1), fill: '#fff', opacity: (.3 + K.rnd() * .5).toFixed(2) }, p);
  }
  function snowGround(p, y, uv = false) {          // rolling snow from y down; lit from the right
    const grp = g(p);
    const f = uv ? lin(p, [[0, UVSNOW], [(60 / (1960 - y)), UVSNOW], [(150 / (1960 - y)), '#9c88dc'], [1, '#5b48a6']]) : lin(p, [[0, SNOW], [(60 / (1960 - y)), SNOW], [(150 / (1960 - y)), '#8794d0'], [1, '#4a559e']]);
    el('path', { d: `M-20,${y + 40} Q260,${y - 30} 560,${y + 10} T1100,${y - 20} L1100,1940 L-20,1940 Z`, fill: f }, grp);
    return grp;
  }
  // reindeer: feet at (x,y), scale s (about 330*s tall to the antler tips), facing right; returns { g, head }
  function reindeer(p, x, y, s, uv = false) {
    const R = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    const fur = uv ? '#4a3a6e' : '#8a5a3c', lit = uv ? '#5d4c84' : '#ab7650', cream = uv ? '#6b5c90' : '#eadcc0', ant = uv ? '#5a4b80' : '#d8c49a';
    el('ellipse', { cx: 0, cy: 4, rx: 120, ry: 12, fill: C.ink, opacity: .22 }, R);
    for (const [lx, sh] of [[-72, 1], [-44, 0], [48, 1], [76, 0]]) {
      el('rect', { x: lx - 8, y: -100, width: 16, height: 100, rx: 7, fill: sh ? fur : lit }, R);
      el('rect', { x: lx - 9, y: -12, width: 18, height: 12, rx: 4, fill: '#3a2a22', opacity: uv ? .6 : 1 }, R);
    }
    el('ellipse', { cx: 0, cy: -125, rx: 100, ry: 48, fill: lit }, R);
    el('ellipse', { cx: -35, cy: -125, rx: 70, ry: 46, fill: fur }, R);            // shade on the left
    el('ellipse', { cx: 10, cy: -92, rx: 70, ry: 14, fill: cream, opacity: .5 }, R);  // belly
    el('ellipse', { cx: -98, cy: -140, rx: 14, ry: 10, fill: cream }, R);            // tail
    el('path', { d: 'M62,-150 L92,-238 L128,-226 L104,-120 Z', fill: lit }, R);       // neck
    el('path', { d: 'M70,-130 Q88,-170 98,-210 L112,-150 Q100,-110 70,-110 Z', fill: cream }, R);   // mane
    const head = g(R), hr = rig(head, 108, -232);
    el('ellipse', { cx: 132, cy: -236, rx: 40, ry: 23, fill: lit, transform: 'rotate(18 132 -236)' }, head);
    el('ellipse', { cx: 166, cy: -222, rx: 13, ry: 11, fill: '#3a2a22' }, head);     // nose
    el('ellipse', { cx: 102, cy: -250, rx: 12, ry: 7, fill: fur, transform: 'rotate(-30 102 -250)' }, head);   // ear
    el('circle', { cx: 134, cy: -244, r: 5, fill: '#120a1a' }, head);
    el('path', { d: 'M110,-256 Q96,-300 70,-330 M96,-292 Q74,-296 60,-286 M84,-314 Q96,-338 92,-360 M118,-258 Q132,-300 150,-334 M136,-298 Q156,-300 170,-292 M146,-322 Q140,-346 150,-366',
      fill: 'none', stroke: ant, 'stroke-width': 9, 'stroke-linecap': 'round' }, head);
    return { g: R, head: hr };
  }
  // wolf: feet at (x,y), scale s, facing left (towards the reindeer); white fur, or dark in UV view
  function wolf(p, x, y, s, uv = false) {
    const W = g(p, { transform: `translate(${x} ${y}) scale(${-s} ${s})` });   // drawn facing right, mirrored
    const fur = uv ? UVDARK : '#f4f6ff', sh = uv ? '#181033' : '#d3daf0';
    el('ellipse', { cx: 0, cy: 4, rx: 95, ry: 10, fill: C.ink, opacity: .18 }, W);
    for (const lx of [-58, -36, 40, 62]) el('rect', { x: lx - 7, y: -80, width: 14, height: 80, rx: 6, fill: fur }, W);
    el('path', { d: 'M-80,-110 Q-140,-120 -150,-70 Q-120,-95 -78,-88 Z', fill: fur }, W);     // tail
    el('ellipse', { cx: 0, cy: -100, rx: 84, ry: 34, fill: fur }, W);
    el('path', { d: 'M60,-118 L98,-160 L120,-140 L84,-90 Z', fill: fur }, W);                  // neck
    el('path', { d: 'M92,-150 L150,-140 L160,-128 L100,-122 Z', fill: fur }, W);               // snout
    el('ellipse', { cx: 104, cy: -150, rx: 26, ry: 20, fill: fur }, W);
    el('path', { d: 'M94,-166 L98,-192 L110,-168 Z', fill: fur }, W);                          // ear
    el('circle', { cx: 160, cy: -133, r: 5, fill: uv ? '#0d0820' : '#2a2440' }, W);
    el('circle', { cx: 112, cy: -154, r: 3.5, fill: uv ? '#6c5aa8' : '#2a2440' }, W);
    // the mirrored drawing faces left, so its right-hand (lit) side is the drawing's back: shade the side away from the light
    el('ellipse', { cx: 40, cy: -100, rx: 52, ry: 30, fill: sh, opacity: .7 }, W);
    return W;
  }
  function drift(p, x, y, w, h, uv = false) {      // a snow drift mound (hides the wolf's legs)
    el('ellipse', { cx: x, cy: y, rx: w, ry: h, fill: uv ? UVSNOW : '#f7f9ff' }, p);
    el('ellipse', { cx: x - w * .35, cy: y + h * .1, rx: w * .6, ry: h * .8, fill: uv ? '#e4dafc' : SNOWD, opacity: .55 }, p);
  }
  function twig(p, x, y, s, col) {                  // a dwarf birch twig sticking out of snow, base at (x,y)
    const T = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M0,0 Q-6,-60 4,-120 Q10,-170 -4,-220 M2,-70 Q30,-96 58,-104 M4,-130 Q-26,-150 -54,-152 M-2,-180 Q20,-200 40,-224 M30,-92 Q40,-120 36,-140 M-30,-148 Q-40,-170 -36,-188',
      fill: 'none', stroke: col, 'stroke-width': 9, 'stroke-linecap': 'round' }, T);
    for (const [lx, ly] of [[58, -104], [-54, -152], [40, -224], [36, -140], [-36, -188]]) el('ellipse', { cx: lx, cy: ly, rx: 12, ry: 8, fill: col, opacity: .9 }, T);
    return T;
  }
  function lichen(p, x, y, s, col, col2) {          // a low clumpy patch of lichen on snow
    const P = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    for (const [dx, dy, r] of [[-60, 0, 30], [-25, -14, 36], [15, -8, 32], [50, 2, 28], [-5, 10, 26], [80, 8, 18], [-90, 8, 18]]) {
      el('circle', { cx: dx, cy: dy, r, fill: col }, P);
      el('circle', { cx: dx + r * .3, cy: dy - r * .3, r: r * .45, fill: col2, opacity: .8 }, P);
    }
    return P;
  }
  // a cross-section of an eye facing right (light enters from the right); returns positions
  function eyeSection(p, cx, cy, r, { white = '#f3eefc', iris = '#4a7bd6', lensCol = '#cdeeff' } = {}) {
    const E = g(p);
    el('circle', { cx, cy, r: r * 1.04, fill: '#d9cff2' }, E);
    el('circle', { cx, cy, r, fill: white }, E);
    el('circle', { cx: cx - r * .06, cy, r: r * .9, fill: '#ebe4fb' }, E);
    el('path', { d: `M${cx + r * .78},${cy - r * .6} Q${cx + r * 1.22},${cy} ${cx + r * .78},${cy + r * .6}`, fill: '#e6f6ff', stroke: '#bfe2ff', 'stroke-width': 6 }, E);  // cornea
    el('rect', { x: cx + r * .74, y: cy - r * .62, width: r * .06, height: r * .34, fill: iris }, E);
    el('rect', { x: cx + r * .74, y: cy + r * .28, width: r * .06, height: r * .34, fill: iris }, E);
    const lens = el('ellipse', { cx: cx + r * .64, cy, rx: r * .14, ry: r * .3, fill: lensCol, stroke: '#9fd2f0', 'stroke-width': 4 }, E);
    const ret = el('path', { d: `M${cx - r * .5},${cy - r * .75} A${r * .9},${r * .9} 0 0 0 ${cx - r * .5},${cy + r * .75}`, fill: 'none', stroke: '#ff8fb5', 'stroke-width': 18, 'stroke-linecap': 'round' }, E);
    el('rect', { x: cx - r * 1.5, y: cy - r * .1, width: r * .5, height: r * .2, rx: r * .08, fill: '#e9a7c4' }, E);   // optic nerve
    el('ellipse', { cx: cx - r * .5, cy, rx: r * .62, ry: r * 1.0, fill: C.night, opacity: .12 }, E);           // dark side left
    return { g: E, lens, ret, lensX: cx + r * .64, retX: cx - r * .9 };
  }
  // a violet wave travelling right-to-left from x0 to x1 at height y, drawn on between t and t+d
  function uvWave(p, x0, x1, y, t, d, { amp = 16, per = 46, col = UVC, w = 7 } = {}) {
    let dd = `M${x0},${y}`; const n = Math.ceil(Math.abs(x0 - x1) / per * 4);
    for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; dd += ` L${x.toFixed(1)},${(y + Math.sin(i * Math.PI / 2) * amp).toFixed(1)}`; }
    const len = Math.abs(x0 - x1) * 1.35;
    const w0 = el('path', { d: dd, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': len, 'stroke-dashoffset': len }, p);
    tl.fromTo(w0, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: d, ease: 'none', immediateRender: false }, t);
    return w0;
  }
  function ray(p, x0, y0, x1, y1, t, col = UVC, d = .35) { return K.arrow(p, x0, y0, x1, y1, t, { col, w: 8, d, head: 24 }); }
  function uvIn(U, t) { K.gsap.set(U, { opacity: 0 }); fade(U, 0, 1, t, .45); }   // the UV-view layer, hidden until t
  function uvBadge(t0, t1) { return pill('UV view', '#6b3fd6', 540, 220, t0, t1); }

  // ---- S1 (and the loop): reindeer on twilight snow; a white wolf behind a drift on the right ----
  function s1(c, t0, t1, uvAt) {
    const N = g(c); twilightSky(N); snowGround(N, 1000);
    const rd = reindeer(N, 330, 1010, 1.25);
    drift(N, 820, 1000, 210, 70);
    const wN = g(N); wolf(wN, 830, 960, .9); drift(wN, 800, 1000, 170, 55);
    mv(rd.head, { r: -8 }, t0 + .1, .6, 'sine.inOut'); mv(rd.head, { r: 4 }, t0 + .9, (t1 - t0) * .5, 'sine.inOut');
    const wr = rig(wN, 830, 960); mv(wr, { x: -14 }, t0, t1 - t0, 'sine.inOut');
    if (uvAt != null) {
      const U = g(c); twilightSky(U, '#120a33', '#3c2a78'); snowGround(U, 1000, true);
      reindeer(U, 330, 1010, 1.25, true); drift(U, 820, 1000, 210, 70, true);
      const wU = g(U); wolf(wU, 816, 960, .9, true); drift(wU, 800, 1000, 170, 55, true);
      uvIn(U, uvAt);
    }
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1);
    s1(c, 0, T1);
    mv(cm, cam(560, 900, 1.08, 540, 900), 0, T1, 'sine.inOut');
    twinkle(c, 860, 900, 26, at('snow') + .05, '#ffffff');
    pill('?', C.pink, 820, 760, at('cant') - .05, T1, { out: true });
  }

  // ---- S2: the light we see: a spectrum bar with the 400 nm edge ----
  const SX = nm => 140 + (nm - 300) * 2;           // 2 px per nanometre: 400 nm at x 340, 700 nm at x 940
  {
    const T0 = L(1), T1 = L(2), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const eye = g(g(c, { transform: 'translate(540 470)' }));          // a front-view eye
    el('path', { d: 'M-170,0 Q0,-120 170,0 Q0,120 -170,0 Z', fill: '#f3eefc' }, eye);
    el('circle', { cx: 0, cy: 0, r: 62, fill: '#4a7bd6' }, eye); el('circle', { cx: 0, cy: 0, r: 28, fill: '#120a3a' }, eye);
    el('circle', { cx: 20, cy: -20, r: 12, fill: '#fff' }, eye);
    el('path', { d: 'M-170,0 Q0,-120 0,-90 L0,90 Q0,120 -170,0 Z', fill: C.night, opacity: .14 }, eye);
    pop(eye, 0, 0, T0 + .05, .3, .45);
    const bar = g(c);
    el('rect', { x: SX(300), y: 720, width: SX(400) - SX(300), height: 110, rx: 0, fill: '#2a1f55' }, bar);
    el('rect', { x: SX(400), y: 720, width: SX(700) - SX(400), height: 110, fill: lin(c, [[0, '#7a3cff'], [.17, '#2f6bff'], [.4, '#21d07a'], [.62, '#ffe23b'], [.8, '#ff8a3d'], [1, '#ff3d4d']], false) }, bar);
    el('rect', { x: SX(300), y: 720, width: SX(700) - SX(300), height: 110, rx: 18, fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: .9 }, bar);
    slideIn(bar, 540, 775, T0 + .25, 0, 300, .55);
    K.label(c, (SX(400) + SX(700)) / 2, 900, 'what you see', { size: 40, fill: '#fff' });
    const edge = el('rect', { x: SX(400) - 4, y: 690, width: 8, height: 170, rx: 4, fill: C.yellow }, c);
    pop(edge, SX(400), 775, at('four') - .05, 0, .3);
    pill('400 nm', C.yellow, SX(400), 640, at('four') - .05, T1, { fg: '#2a1d4f' });
    K.arrow(c, SX(400) - 30, 950, SX(300) + 20, 950, at('nanometres'), { col: '#9f8cff', w: 8 });
  }

  // ---- S3: your eye: ultraviolet waves arrive from the right and stop in the lens ----
  {
    const T0 = L(2), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    pill('ultraviolet', '#6b3fd6', 540, 335, at('ultraviolet') - .05, T1);
    const E = eyeSection(c, 470, 760, 240);
    const ws = [];
    for (const [k, dy] of [[0, -60], [1, 0], [2, 60]]) ws.push(uvWave(c, 1080, E.lensX + 10, 760 + dy, at('shorter') + k * .15, .9));
    const tS = at('soaks');
    tl.fromTo(E.lens, { attr: { fill: '#cdeeff' } }, { attr: { fill: '#ffe08a' }, duration: .3, immediateRender: false }, tS);
    ping(c, E.lensX, 760, 30, 160, C.yellow, tS, .6, 6);
    pill('lens', C.teal, E.lensX + 40, 470, tS - .05, T1);
    const xg = g(g(c, { transform: `translate(${E.retX + 60} 760)` }));
    el('path', { d: 'M-30,-30 L30,30 M30,-30 L-30,30', stroke: C.red, 'stroke-width': 14, 'stroke-linecap': 'round' }, xg); pop(xg, 0, 0, at('back') - .05, 0, .35);
    mv(cm, cam(560, 760, 1.08, 540, 760), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S4: 2011, Norway: a reindeer head, a lamp flashes ultraviolet into its eye ----
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    twilightSky(c, '#141a5c', '#3c4fb0');
    const rd = reindeer(c, 120, 1500, 2.6);
    const lamp = g(c);
    el('rect', { x: 860, y: 820, width: 130, height: 90, rx: 18, fill: '#d9d4f2' }, lamp);
    el('rect', { x: 920, y: 820, width: 70, height: 90, rx: 18, fill: '#f2efff' }, lamp);
    el('rect', { x: 836, y: 835, width: 30, height: 60, rx: 8, fill: UVC }, lamp);
    el('rect', { x: 910, y: 910, width: 16, height: 320, rx: 8, fill: '#9d97d8' }, lamp);
    slideIn(lamp, 920, 880, T0 + .1, 400, 0, .55);
    const tF = at('flashed');
    for (const k of [0, 1, 2]) uvWave(c, 830, 490, 866 + (k - 1) * 26, tF + k * .1, .5, { amp: 10, per: 30, w: 6 });
    ping(c, 830, 866, 20, 120, UVC, tF, .5, 6);
    ping(c, 468, 866, 14, 90, '#c9b6ff', tF + .5, .5, 5);
    pill('2011 study', C.teal, 280, 360, at('team') - .05, T1);
    pill('Norway', C.pink, 640, 360, at('norway') - .05, T1);
    mv(cm, cam(600, 760, 1.06, 540, 760), T0 + .4, T1 - T0, 'sine.inOut');
  }

  // ---- S5: inside a reindeer eye: the ultraviolet passes the lens and the retina answers ----
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'zoom', focus: [700, 700] });
    const E = eyeSection(c, 470, 760, 240, { iris: '#7a4a2c', lensCol: '#e6f6ff' });
    const tP = at('passed'), tA = at('answered');
    for (const [k, dy] of [[0, -50], [1, 0], [2, 50]]) uvWave(c, 1080, E.retX + 26, 760 + dy, tP - .3 + k * .12, Math.max(.6, tA - tP), { amp: 14, per: 42 });
    tl.fromTo(E.ret, { attr: { stroke: '#ff8fb5' } }, { attr: { stroke: '#fff27a' }, duration: .25, immediateRender: false }, tA);
    ping(c, E.retX + 30, 760, 40, 220, '#fff27a', tA, .7, 8);
    for (const dy of [-140, 0, 140]) twinkle(c, E.retX + 50, 760 + dy, 26, tA + .1, '#fff27a');
    pill('372 nm', '#6b3fd6', 540, 400, tP - .05, T1);
    pill('retina responds', C.pink, 300, 1000, tA - .05, T1);
  }

  // ---- S6: an open question: why no damage? ----
  {
    const T0 = L(6), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const E = eyeSection(c, 560, 780, 300, { iris: '#7a4a2c', lensCol: '#e6f6ff' });
    tl.set(E.ret, { attr: { stroke: '#fff27a' } }, T0);
    const sh = g(g(c, { transform: `translate(${E.retX + 70} 780)` }));
    el('path', { d: 'M0,-80 L64,-56 Q60,30 0,80 Q-60,30 -64,-56 Z', fill: C.teal }, sh);
    el('path', { d: 'M0,-80 L64,-56 Q60,30 0,80 Z', fill: '#5ff0d8', opacity: .6 }, sh);
    pop(sh, 0, 0, at('damages') - .05, 0, .4);
    pill('no damage seen', C.teal, 380, 380, at('escapes') - .1, T1);
    pill('why? unknown', C.pink, 700, 480, at('unknown') - .05, T1);
    mv(cm, cam(520, 780, 1.1, 540, 780), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S7: their home: the Arctic winter; a day dial at least half twilight ----
  {
    const T0 = L(7), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 900] });
    twilightSky(c); snowGround(c, 1060);
    { const id = 'sg' + (gid++), rg = el('radialGradient', { id }, c); el('stop', { offset: 0, 'stop-color': '#ffb36e', 'stop-opacity': .55 }, rg); el('stop', { offset: 1, 'stop-color': '#ff8a6e', 'stop-opacity': 0 }, rg);
      el('ellipse', { cx: 780, cy: 1080, rx: 420, ry: 200, fill: `url(#${id})` }, c); }        // glow of the sun below the horizon
    snowGround(c, 1060);
    reindeer(c, 200, 1070, .55); reindeer(c, 330, 1090, .62);
    const DX = 540, DY = 560, R = 190, dial = g(c);
    el('circle', { cx: DX, cy: DY, r: R + 26, fill: '#1b1452', opacity: .85 }, dial);
    el('circle', { cx: DX, cy: DY, r: R, fill: 'none', stroke: '#6f7fe0', 'stroke-width': 40, opacity: .5 }, dial);
    const circ = 2 * Math.PI * R;
    const dark = el('circle', { cx: DX, cy: DY, r: R, fill: 'none', stroke: '#2e2a7a', 'stroke-width': 40, 'stroke-dasharray': `0 ${circ}`, transform: `rotate(-90 ${DX} ${DY})` }, dial);
    const maybe = el('circle', { cx: DX, cy: DY, r: R, fill: 'none', stroke: '#5246c9', 'stroke-width': 40, 'stroke-dasharray': `0 ${circ}`, transform: `rotate(90 ${DX} ${DY})`, opacity: .8 }, dial);
    K.label(dial, DX, DY - 10, '1 day', { size: 48 }); K.label(dial, DX, DY + 50, '24 h', { size: 36, fill: '#c9c3ff' });
    pop(dial, DX, DY, L(8) - .1, 0, .45);
    tl.fromTo(dark, { attr: { 'stroke-dasharray': `0 ${circ}` } }, { attr: { 'stroke-dasharray': `${circ / 2} ${circ}` }, duration: .7, ease: 'power2.out', immediateRender: false }, at('half') - .1);
    tl.fromTo(maybe, { attr: { 'stroke-dasharray': `0 ${circ}` } }, { attr: { 'stroke-dasharray': `${circ / 2} ${circ}` }, duration: .6, ease: 'power2.out', immediateRender: false }, at('darker') - .2);
    pill('12–24 h a day', C.teal, 540, 880, at('half') - .05, T1);
    pill('1,290 hours of twilight', C.violet, 540, 230, at('twilight') - .05, T1);
    pill('vs 430 h at 40°N', '#3b3285', 540, 320, at('twilight') + .4, T1, { size: 32 });
    mv(cm, cam(540, 760, 1.04, 540, 760), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S8: dim blue light rich in ultraviolet falls on snow; snow bounces most of it back ----
  {
    const T0 = L(9), T1 = L(11), { c } = scene(T0, T1, { enter: 'wipe' });
    twilightSky(c, '#141a5c', '#5a6fd6'); snowGround(c, 960);
    const tR = at('rich'), tB = at('bounce');
    const xs = [220, 400, 580, 760, 900];
    xs.forEach((x, k) => ray(c, x - 120, 300, x, 930, tR - .2 + k * .08));
    xs.forEach((x, k) => ray(c, x + 10, 930, x + 140, 380, tB + k * .08, '#c7a8ff'));
    xs.forEach((x, k) => ping(c, x, 950, 10, 70, '#ffffff', tB + k * .08, .5, 5));
    pill('ultraviolet', '#6b3fd6', 300, 220, tR - .05, tB);
    pill('up to 80%', C.yellow, 760, 220, at('eighty') - .05, T1, { fg: '#2a1d4f' });
  }

  // ---- S9: plants do the opposite: rays vanish into a twig; then the scene in ultraviolet ----
  {
    const T0 = L(11), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 800] });
    const N = g(c); twilightSky(N, '#141a5c', '#5a6fd6'); snowGround(N, 940); twig(N, 560, 1000, 1.9, '#7a4a2c');
    const tA = at('absorb');
    for (const [k, x] of [[0, 470], [1, 600], [2, 700]]) ray(c, x + 160, 300, x, 760, tA - .4 + k * .1);
    for (const [k, x] of [[0, 470], [1, 600], [2, 700]]) ping(c, x, 760, 8, 50, UVC, tA + k * .1, .4, 5);
    const tS = at('seen'), U = g(c);
    el('rect', { width: 1080, height: 1920, fill: lin(U, [[0, '#120a33'], [.5, '#3c2a78']]) }, U);
    snowGround(U, 940, true); twig(U, 560, 1000, 1.9, UVDARK);
    uvIn(U, tS);
    uvBadge(tS, T1);
    pill('dark mark', UVDARK, 830, 560, at('dark') - .05, T1);
    mv(cm, cam(560, 800, 1.1, 540, 800), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S10: the team photographs plants in snow through an ultraviolet filter ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'wipe' });
    twilightSky(c, '#141a5c', '#5a6fd6'); snowGround(c, 980); twig(c, 300, 1010, 1.3, '#7a4a2c');
    const camG = g(c);
    el('path', { d: 'M760,820 L700,1010 M760,820 L760,1020 M760,820 L830,1010', stroke: '#9d97d8', 'stroke-width': 10, 'stroke-linecap': 'round' }, camG);
    el('rect', { x: 690, y: 690, width: 190, height: 130, rx: 20, fill: '#3b3285' }, camG);
    el('rect', { x: 780, y: 690, width: 100, height: 130, rx: 20, fill: '#574bb0' }, camG);
    el('rect', { x: 740, y: 668, width: 60, height: 28, rx: 8, fill: '#3b3285' }, camG);
    el('rect', { x: 630, y: 715, width: 70, height: 80, rx: 12, fill: '#2a2168' }, camG);   // lens, pointing left at the twig
    slideIn(camG, 760, 850, T0 + .1, 500, 0, .6);
    const filt = el('rect', { x: 606, y: 708, width: 26, height: 94, rx: 10, fill: UVC }, c);
    pop(filt, 619, 755, at('filters') - .1, 0, .4);
    K.dots(c, [600, 755], [330, 820], at('photographed'), at('photographed') + .6, { n: 14, r: 4, op: .6 });
    pill('2014 study', C.teal, 300, 380, at('later') - .05, T1);
    pill('UV filter', '#6b3fd6', 740, 540, at('filters') - .05, T1);
  }

  // ---- S11: the birch twig's contrast, without and with ultraviolet: 11.4% vs 41.5% (true ratio bars) ----
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const card = (x, uv) => {
      const k = g(c);
      el('rect', { x: x - 170, y: 260, width: 340, height: 300, rx: 22, fill: uv ? UVSNOW : '#d8dbe8' }, k);
      twig(k, x, 530, .95, uv ? UVDARK : '#b9bccb');
      el('rect', { x: x - 170, y: 260, width: 340, height: 300, rx: 22, fill: 'none', stroke: '#fff', 'stroke-width': 6 }, k);
      return k;
    };
    const kA = card(300, false), kB = card(780, true);
    pop(kA, 300, 410, T0 + .05, 0, .4); pop(kB, 780, 410, T0 + .2, 0, .4);
    K.label(c, 300, 605, 'without UV', { size: 36 }); K.label(c, 780, 605, 'UV only', { size: 36 });
    const BASE = 1040, PX = 8;                       // 8 px per percentage point of contrast
    const tA = at('stood'), tB = tA + 1.0;
    const bar = (x, v, col) => {
      const b = el('rect', { x: x - 70, y: BASE, width: 140, height: 0, rx: 14, fill: col }, c);
      tl.fromTo(b, { attr: { y: BASE, height: 0 } }, { attr: { y: BASE - v * PX, height: v * PX }, duration: Math.max(.4, tB - tA), ease: 'power2.out', immediateRender: false }, tA);
    };
    bar(300, 11.4, '#9aa3c8'); bar(780, 41.5, UVC);
    pill('11.4%', '#5c6694', 300, BASE - 11.4 * PX - 50, tB - .2, T1);
    pill('41.5%', '#6b3fd6', 780, BASE - 41.5 * PX - 50, tB - .2, T1);
    pill('nearly 4× the contrast', C.yellow, 540, 1330, at('four', 2) - .05, T1, { fg: '#2a1d4f' });
  }

  // ---- S12: lichen, their winter food, goes dark in ultraviolet ----
  {
    const T0 = L(15), T1 = L(16), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const N = g(c); twilightSky(N, '#141a5c', '#5a6fd6'); snowGround(N, 900); lichen(N, 560, 960, 2.2, '#c9d39a', '#e8eebf');
    const rd = reindeer(N, 180, 940, .9);
    const U = g(c); el('rect', { width: 1080, height: 1920, fill: lin(U, [[0, '#120a33'], [.5, '#3c2a78']]) }, U);
    snowGround(U, 900, true); lichen(U, 560, 960, 2.2, UVDARK, '#3a2c66'); reindeer(U, 180, 940, .9, true);
    pill('lichen', C.green, 600, 700, at('lichen') - .05, T1, { fg: '#0d3a24' });
    uvIn(U, at('absorbs') - .1);
    uvBadge(at('absorbs') - .1, T1);
    mv(rd.head, { r: 14 }, T0 + .2, .8, 'sine.inOut');
    mv(cm, cam(520, 880, 1.08, 540, 880), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S13: the white fur of the wolf goes dark in ultraviolet ----
  {
    const T0 = L(16), T1 = L(17), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [600, 800] });
    const N = g(c); twilightSky(N, '#141a5c', '#5a6fd6'); snowGround(N, 960); wolf(N, 600, 1000, 2.1);
    const U = g(c); el('rect', { width: 1080, height: 1920, fill: lin(U, [[0, '#120a33'], [.5, '#3c2a78']]) }, U);
    snowGround(U, 960, true); wolf(U, 600, 1000, 2.1, true);
    pill('white fur', '#e9ecff', 360, 420, at('fur') - .1, T1, { fg: '#2a1d4f' });
    uvIn(U, at('wolf') - .05);
    uvBadge(at('wolf') - .05, T1);
    pill('wolf', C.pink, 760, 520, at('wolf') - .05, T1);
    mv(cm, cam(600, 820, 1.06, 540, 820), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S14 loop: back to the first picture, now in ultraviolet: the wolf is a dark shape ----
  {
    const T0 = L(17), { c, cam: cm } = scene(T0, END, { enter: 'zoom', focus: [540, 900] });
    s1(c, T0, END, at('white', 2) - .1);
    mv(cm, cam(560, 900, 1.08, 540, 900), T0, END - T0, 'sine.inOut');
    uvBadge(at('white', 2) - .1, END + 1);
    pill('probably', C.violet, 820, 680, at('probably') - .05, END + 1);
  }
})();
