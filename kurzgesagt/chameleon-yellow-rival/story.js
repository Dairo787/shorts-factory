// Explainer Atlas "Why Does a Chameleon Turn Yellow at a Rival?" (engine: kurzgesagt/engine/k.js). Every time is anchored
// to a narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills stay out of the caption band
// 1060-1240. Light comes from the right on every object (dark side left). Chameleons, microscope and dish are flat and
// generic, no insignia. The crystal grid, light arrows and colour chips are diagrams (ledger C06-C16).
'use strict';
(() => {
  const { at, lineStart: L, lineWords, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur, tl = K.tl;
  K.emph('microscope', 'tight', 'spread', 'signals', 'seen');   // plus 130, 30, 21: 8 yellow words

  // W(i, 'word', n): start of the n-th matching word inside line i (0-based), so repeated words are safe
  const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9$%]/g, '');
  function W(i, w, n = 1, end = false) {
    let k = 0; for (const x of lineWords(i)) if (nrm(x.w) === nrm(w) && ++k === n) return end ? x.e : x.s;
    throw new Error(`word "${w}" #${n} not in line ${i}`);
  }
  const GREEN = '#5cc96b', YELLOW = '#ffd23f', ORANGE = '#ff9a3c', BAR = '#3a78e8', BARW = '#eef3ff', RIVAL = '#48b596';

  // ---------- local drawings ----------
  // a flat chameleon, feet on (x,y), scale s; faces right (flip: faces left). Light always from the right of the frame.
  // returns { g, body: [fill els], strokes: [stroke els], head, bars: [els] }
  function cham(p, x, y, s = 1, { col = GREEN, head = null, bars = true, flip = false, casque = 0 } = {}) {
    const root = g(p, { transform: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})` });
    const id = 'ch' + Math.floor(K.rnd() * 1e9), o = { g: root, body: [], strokes: [], bars: [] };
    const sh = flip ? 1 : -1;   // local x sign of the frame's left side (shade side)
    const leg = (d, far) => { const e = el('path', { d, stroke: col, 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none' }, root); o.strokes.push(e);
      if (far) el('path', { d, stroke: C.night, 'stroke-width': 22, 'stroke-linecap': 'round', fill: 'none', opacity: .35 }, root); };
    leg('M78,-50 L96,-6', true); leg('M-82,-50 L-98,-6', true);
    const tail = el('path', { d: 'M-160,-58 C-250,-52 -300,8 -272,60 C-248,102 -196,88 -200,52 C-203,26 -232,30 -228,48', stroke: col, 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' }, root);
    o.strokes.push(tail);
    const bodyD = 'M-172,-62 Q-120,-196 40,-188 Q150,-182 176,-112 Q190,-62 150,-46 Q20,-30 -172,-46 Z';
    const cp = el('clipPath', { id }, root); el('path', { d: bodyD }, cp);
    const bd = el('path', { d: bodyD, fill: col }, root); o.body.push(bd);
    const inner = g(root, { 'clip-path': `url(#${id})` });
    if (bars) for (const bx of [-96, -24, 48]) o.bars.push(el('rect', { x: bx, y: -200, width: 26, height: 150, rx: 13, fill: BAR, opacity: .9 }, inner));
    el('path', { d: 'M-160,-50 Q0,-38 150,-52', stroke: '#fff', 'stroke-width': 9, fill: 'none', opacity: .4 }, inner);
    el('ellipse', { cx: sh * 120, cy: -100, rx: 190, ry: 130, fill: C.night, opacity: .24 }, inner);
    el('ellipse', { cx: -sh * 70, cy: -170, rx: 70, ry: 13, fill: '#fff', opacity: .28 }, inner);
    const headD = casque ? `M128,-150 Q110,${-225 - casque} 175,${-228 - casque} Q232,${-200 - casque / 2} 286,-90 Q250,-54 172,-54 Z` : 'M138,-150 Q168,-216 205,-192 Q262,-142 286,-90 Q250,-54 172,-54 Z';
    const hd = el('path', { d: headD, fill: head || col }, root); o.head = hd;
    el('path', { d: headD, fill: C.night, opacity: .12 }, root);
    el('path', { d: 'M200,-72 Q242,-70 282,-88', stroke: C.ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: .6 }, root);
    const eye = el('circle', { cx: 214, cy: -118, r: 26, fill: head || col }, root); o.body.push(eye);
    el('circle', { cx: 214, cy: -118, r: 26, fill: 'none', stroke: C.ink, 'stroke-width': 3, opacity: .35 }, root);
    el('circle', { cx: 222, cy: -118, r: 9, fill: C.ink }, root);
    el('circle', { cx: 225, cy: -121, r: 3, fill: '#fff' }, root);
    leg('M112,-50 L136,-6', false); leg('M-112,-50 L-132,-6', false);
    for (const fx of [136, -132]) el('ellipse', { cx: fx, cy: -2, rx: 18, ry: 9, fill: C.ink, opacity: .45 }, root);
    if (head) o.body.splice(o.body.indexOf(eye), 1);
    o.col = col; o.headCol = head || col;
    return o;
  }
  // tint a chameleon: body and strokes to `to`, head to `headTo`, bars to `barTo`
  function tint(o, to, t, d = 1.2, { headTo = null, barTo = null } = {}) {
    for (const e of o.body) tl.fromTo(e, { attr: { fill: o.col } }, { attr: { fill: to }, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
    for (const e of o.strokes) tl.fromTo(e, { attr: { stroke: o.col } }, { attr: { stroke: to }, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
    const h = headTo || (o.headCol === o.col ? to : null);
    if (h) tl.fromTo(o.head, { attr: { fill: o.headCol } }, { attr: { fill: h }, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
    if (barTo) for (const e of o.bars) tl.fromTo(e, { attr: { fill: BAR } }, { attr: { fill: barTo }, duration: d, ease: 'power1.inOut', immediateRender: false }, t);
    o.col = to; if (h) o.headCol = h;
  }
  function branch(p, y0, y1, { w = 34 } = {}) {   // a flat branch across the frame, lit from above right
    el('path', { d: `M-200,${y0} L1280,${y1}`, stroke: '#6b3f26', 'stroke-width': w, 'stroke-linecap': 'round' }, p);
    el('path', { d: `M-200,${y0 - w * .28} L1280,${y1 - w * .28}`, stroke: '#a0653d', 'stroke-width': w * .3, 'stroke-linecap': 'round' }, p);
    for (const [x, up] of [[120, 1], [760, -1], [1010, 1]]) {
      const yy = y0 + (y1 - y0) * (x + 200) / 1480;
      el('ellipse', { cx: x, cy: yy + up * 48, rx: 26, ry: 52, fill: '#2f9e57', transform: `rotate(${up * 35} ${x} ${yy + up * 48})` }, p);
      el('ellipse', { cx: x + 6, cy: yy + up * 48, rx: 12, ry: 44, fill: '#46c06e', transform: `rotate(${up * 35} ${x} ${yy + up * 48})` }, p);
    }
  }
  const yOn = (x, y0, y1) => y0 + (y1 - y0) * (x + 200) / 1480;   // branch top surface height at x
  function microscope(p, x, y, s = 1) {            // plain flat microscope, base centre at (x,y)
    const m = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -150, y: -40, width: 300, height: 40, rx: 14, fill: '#8f88d6' }, m);
    el('rect', { x: 10, y: -40, width: 140, height: 40, rx: 14, fill: '#b3adf0' }, m);
    el('path', { d: 'M60,-40 Q110,-200 40,-330 L0,-310 Q60,-200 20,-40 Z', fill: '#c4bdf0' }, m);
    el('rect', { x: -120, y: -150, width: 190, height: 18, rx: 8, fill: '#ece9ff' }, m);
    const tube = g(m, { transform: 'rotate(-24 -20 -300)' });
    el('rect', { x: -60, y: -420, width: 70, height: 230, rx: 16, fill: '#ece9ff' }, tube);
    el('rect', { x: -60, y: -420, width: 30, height: 230, rx: 14, fill: C.night, opacity: .16 }, tube);
    el('rect', { x: -48, y: -190, width: 46, height: 40, rx: 8, fill: '#5b52b5' }, tube);
    el('rect', { x: -66, y: -440, width: 82, height: 30, rx: 10, fill: '#5b52b5' }, tube);
    el('rect', { x: -42, y: -160, width: 40, height: 14, rx: 5, fill: '#7fe0c0' }, m);  // sample slide
    return m;
  }
  // triangular lattice of crystals centred at (cx,cy); spacing a at k = 1; returns { set(k) } and a tweenable state
  function lattice(p, cx, cy, { cols = 9, rows = 9, a = 64, r = 20, k0 = 1, clipR = 330 } = {}) {
    const id = 'lt' + Math.floor(K.rnd() * 1e9), cp = el('clipPath', { id }, p);
    el('circle', { cx, cy, r: clipR }, cp);
    const bgc = el('circle', { cx, cy, r: clipR, fill: '#2a2170' }, p);
    const grp = g(p, { 'clip-path': `url(#${id})` }), pts = [];
    for (let j = -rows; j <= rows; j++) for (let i = -cols; i <= cols; i++) {
      const lx = (i + (j & 1 ? .5 : 0)) * a, ly = j * a * .866;
      const cg = g(grp);
      el('circle', { cx: 0, cy: 0, r, fill: '#dcebff' }, cg);
      el('circle', { cx: -r * .3, cy: 0, r: r * .85, fill: C.night, opacity: .18 }, cg);
      el('circle', { cx: r * .35, cy: -r * .35, r: r * .3, fill: '#fff', opacity: .9 }, cg);
      pts.push([cg, lx, ly]);
    }
    el('circle', { cx, cy, r: clipR, fill: 'none', stroke: '#9d97d8', 'stroke-width': 8 }, p);
    const st = { k: k0 };
    const set = () => { for (const [e, lx, ly] of pts) e.setAttribute('transform', `translate(${(cx + lx * st.k).toFixed(1)} ${(cy + ly * st.k).toFixed(1)})`); };
    set();
    const to = (k, t, d = 1.2) => { tl.fromTo(st, { k: st._k ?? k0 }, { k, duration: d, ease: 'power2.inOut', immediateRender: false, onUpdate: set }, t); st._k = k; };
    return { st, set, to, bg: bgc };
  }
  function chip(p, x, y, col, s = 1) {              // a rounded colour swatch
    const c = g(p);
    el('rect', { x: x - 80 * s, y: y - 80 * s, width: 160 * s, height: 160 * s, rx: 34 * s, fill: col }, c);
    el('rect', { x: x - 80 * s, y: y - 80 * s, width: 60 * s, height: 160 * s, rx: 30 * s, fill: C.night, opacity: .14 }, c);
    el('circle', { cx: x + 40 * s, cy: y - 42 * s, r: 14 * s, fill: '#fff', opacity: .4 }, c);
    return c;
  }
  const sym = (p, x, y, t) => K.label(p, x, y + 26, t, { size: 90, weight: 700 });
  function lightIn(p, cx, cy, t, col = '#fff') { return K.arrow(p, cx + 330, cy - 420, cx + 40, cy - 60, t, { col, w: 14, head: 40 }); }
  function lightOut(p, cx, cy, t, col) { return K.arrow(p, cx - 40, cy - 60, cx - 330, cy - 420, t, { col, w: 14, head: 40 }); }

  // ---------- S1 (and the loop): two males on a branch; the first warms toward yellow, the rival arrives ----------
  const BY0 = 1010, BY1 = 900;
  function s1(c, t0, t1, { yellowT, rivalT }) {
    branch(c, BY0, BY1);
    const ag = g(c), A = cham(ag, 330, yOn(330, BY0, BY1) - 14, 1.0);
    const ar = rig(ag, 330, 900, { x: -70 }); mv(ar, { x: 0 }, t0, Math.min(2.2, t1 - t0), 'power1.out');
    if (yellowT != null) tint(A, YELLOW, yellowT, 1.2, { headTo: '#ffb43a', barTo: BARW });
    if (rivalT == null) return { A };
    const bg2 = g(c), B = cham(bg2, 860, yOn(860, BY0, BY1) - 14, .8, { col: RIVAL, flip: true });
    slideIn(bg2, 860, 900, rivalT - .1, 520, 0, .7);
    return { A, B };
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1, {});
    pill('?', C.pink, 820, 620, W(0, 'rival') - .05, T1, { size: 56 });
    K.twinkle(c, 560, 700, 34, W(0, 'yellow'), '#ffe27a');
  }

  // ---------- S2: close on the first male: mostly green, a panther chameleon from Madagascar ----------
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [360, 900] });
    branch(c, 900, 860, { w: 46 });
    const A = cham(c, 560, yOn(560, 900, 860) - 20, 1.6);
    pill('Panther chameleon', C.teal, 540, 420, W(1, 'panther') - .05, T1);
    pill('Madagascar', C.violet, 540, 1420, W(1, 'madagascar') - .05, T1);
    pill('Mostly green', '#2f9e57', 540, 1560, W(1, 'green') - .05, T1);
    mv(cm, cam(520, 800, 1.05, 540, 800), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---------- S3: a second male comes into view ----------
  let A3;
  const BY3a = 930, BY3b = 870;
  function pair(c, T0) {
    branch(c, BY3a, BY3b, { w: 40 });
    const A = cham(c, 250, yOn(250, BY3a, BY3b) - 16, .85);
    const bg2 = g(c), B = cham(bg2, 830, yOn(830, BY3a, BY3b) - 16, .8, { col: RIVAL, flip: true });
    return { A, B, bg2 };
  }
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const { A, bg2 } = pair(c, T0); A3 = A;
    slideIn(bg2, 830, 900, W(2, 'male') - .15, 600, 0, .7);
    ping(c, 900, 720, 30, 200, '#e9e4ff', W(2, 'view'), .6, 5);
    pill('Rival male', C.pink, 820, 560, W(2, 'male') + .2, T1);
  }

  // ---------- S4: within a minute or two the green turns yellow and orange; blue bars go whitish ----------
  {
    const T0 = L(3), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'cut' });
    const { A } = pair(c, T0);
    mv(cm, cam(540, 820, 1.04, 540, 820), T0, .9, 'power2.inOut');
    const tT = W(3, 'turns');
    tint(A, YELLOW, tT - .2, 1.1, { headTo: '#ffb43a', barTo: BARW });
    K.twinkle(c, 380, 700, 30, W(3, 'orange'), '#fff3c4');
    pill('1–2 minutes', C.teal, 540, 380, W(3, 'minute') - .05, T1);
    pill('Yellow or orange', C.orange, 540, 1420, W(3, 'yellow') - .05, T1);
  }

  // ---------- S5: the old idea: dark pigment spreading and clumping inside skin cells ----------
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'zoom', focus: [420, 800], bg: 'body' });
    for (const [x, y] of [[270, 660], [580, 600], [860, 700], [430, 880], [740, 880]]) {
      el('circle', { cx: x, cy: y, r: 130, fill: '#f0a6c8' }, c);
      el('circle', { cx: x - 30, cy: y + 10, r: 118, fill: C.night, opacity: .14 }, c);
      el('circle', { cx: x + 10, cy: y, r: 30, fill: '#b0306e' }, c);
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * Math.PI * 2, d = el('circle', { cx: x + 10, cy: y, r: 9, fill: '#3b1d2f' }, c);
        const st = rig(d, x + 10, y);
        K.loop(T0, T1, 1.8, q => { const rr = 18 + 78 * Math.abs(Math.sin(q * Math.PI)); d.setAttribute('cx', (x + 10 + rr * Math.cos(a)).toFixed(1)); d.setAttribute('cy', (y + rr * Math.sin(a)).toFixed(1)); }, (k % 3) * .1);
      }
    }
    pill('Old idea: moving pigment', C.violet, 540, 420, W(4, 'usual') - .05, T1);
    pill('?', C.pink, 900, 560, W(4, 'cells') - .1, T1);
  }

  // ---------- S6: a team at the University of Geneva looks closer with an electron microscope ----------
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const m = g(c); microscope(m, 560, 960, 1.35);
    pop(m, 560, 960, T0 + .05, .2, .5, 'back.out(1.6)');
    pill('University of Geneva', C.teal, 540, 330, W(5, 'university') - .05, T1);
    pill('Teyssier et al., 2015', C.violet, 540, 1400, W(5, 'microscope') - .05, T1);
    mv(cm, cam(540, 640, 1.12, 540, 760), W(5, 'closer'), T1 - W(5, 'closer') + .2, 'power2.inOut');
  }

  // ---------- S7: inside the skin, a thick layer of cells packed with tiny crystals ----------
  {
    const T0 = L(6), T1 = L(7), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 420], bg: 'body' });
    el('rect', { x: -100, y: 330, width: 1280, height: 90, fill: GREEN }, c);
    el('rect', { x: -100, y: 330, width: 1280, height: 18, fill: '#8fe39a' }, c);
    const layer = g(c);
    el('rect', { x: -100, y: 430, width: 1280, height: 430, fill: '#3a2a7a' }, layer);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) {
      const x = 40 + i * 185 + (j ? 90 : 0), y = 450 + j * 205;
      el('rect', { x, y, width: 170, height: 190, rx: 40, fill: '#5a4bb0' }, layer);
      el('rect', { x, y, width: 60, height: 190, rx: 30, fill: C.night, opacity: .18 }, layer);
      for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) el('circle', { cx: x + 32 + q * 36 + (r & 1) * 18, cy: y + 40 + r * 36, r: 9, fill: '#dcebff' }, layer);
    }
    fade(layer, 0, 1, W(6, 'layer') - .2, .4);
    el('rect', { x: -100, y: 870, width: 1280, height: 160, fill: '#7a1d52' }, c);
    pill('Skin surface', '#2f9e57', 540, 270, T0 + .1, T1);
    pill('Crystal-filled cells', C.teal, 540, 1400, W(6, 'crystals') - .05, T1);
    mv(cm, cam(300, 550, 1.6, 540, 640), W(6, 'crystals'), T1 - W(6, 'crystals') + .2, 'power2.inOut');
  }

  // ---------- S8: each crystal is only about 130 nanometers across: the grid close up ----------
  const GX = 540, GY = 720, GY2 = 700;
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [300, 550] });
    const lt = lattice(c, GX, GY, { clipR: 310 });
    const bar = g(c); el('rect', { x: GX - 32, y: 1430, width: 64, height: 14, rx: 7, fill: C.yellow }, bar);
    el('rect', { x: GX - 34, y: 1416, width: 6, height: 42, fill: C.yellow }, bar); el('rect', { x: GX + 28, y: 1416, width: 6, height: 42, fill: C.yellow }, bar);
    fade(bar, 0, 1, W(7, '130') - .1, .3);
    pill('≈ 130 nm each', C.teal, 540, 1560, W(7, '130') - .05, T1);
    pill('Guanine crystals', C.violet, 540, 290, T0 + .3, T1);
    K.twinkle(c, GX + 20, GY - 30, 34, W(7, 'across'), '#fff');
  }

  // ---------- S9: calm: the grid is tight and reflects blue light ----------
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'fade' });
    const lt = lattice(c, GX, GY2, { a: 56, clipR: 300 });
    lightIn(c, GX, GY2, W(8, 'tight'));
    lightOut(c, GX, GY2, W(8, 'reflects'), '#4f8dff');
    pill('Calm', C.teal, 300, 1420, W(8, 'calm') - .05, T1);
    pill('Reflects blue', BAR, 700, 1420, W(8, 'blue') - .05, T1);
  }

  // ---------- S10: the skin also holds cells full of yellow pigment ----------
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe' });
    const b = chip(c, 300, 760, BAR, 1.3); pop(b, 300, 760, T0 + .05);
    const y = g(c);
    el('circle', { cx: 780, cy: 760, r: 140, fill: '#ffe27a' }, y); el('circle', { cx: 755, cy: 770, r: 126, fill: C.night, opacity: .12 }, y);
    for (let k = 0; k < 18; k++) el('circle', { cx: 780 + 90 * Math.cos(k * 2.4) * ((k % 5) / 5 + .2), cy: 760 + 90 * Math.sin(k * 2.4) * ((k % 5) / 5 + .2), r: 14, fill: '#f2b705' }, y);
    pop(y, 780, 760, W(9, 'yellow') - .1);
    pill('Blue light', BAR, 300, 1420, T0 + .2, T1);
    pill('Yellow pigment', '#d9a400', 780, 1420, W(9, 'yellow') - .05, T1, { fg: C.ink });
  }

  // ---------- S11: blue and yellow together give the resting green ----------
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'fade' });
    chip(c, 190, 560, BAR, .9); sym(c, 335, 560, '+'); chip(c, 480, 560, YELLOW, .9); sym(c, 625, 560, '=');
    const gc = chip(c, 800, 560, GREEN, 1.1); pop(gc, 800, 560, W(10, 'green') - .25);
    const A = g(c); cham(A, 540, 1500, 1.0); pop(A, 540, 1400, W(10, 'resting') - .1, 0, .45);
    pill('Resting green', '#2f9e57', 800, 340, W(10, 'green') - .05, T1);
  }

  // ---------- S12: excited: the crystals spread apart ----------
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    const lt = lattice(c, GX, GY, { a: 56, clipR: 310 });
    lt.to(1.43, W(11, 'spread') - .1, 1.3);
    const ig = g(c); el('circle', { cx: 860, cy: 1450, r: 150, fill: '#2a2170' }, ig);
    const A = cham(ig, 840, 1500, .42); tint(A, YELLOW, W(11, 'excited'), 1.2, { headTo: '#ffb43a', barTo: BARW });
    pill('Excited', C.pink, 300, 1420, W(11, 'excited') - .05, T1);
    pill('Spread apart', C.teal, 540, 290, W(11, 'spread') - .05, T1);
  }

  // ---------- S13: at rest they sit about 30 percent closer together ----------
  {
    const T0 = L(12), T1 = L(13), { c } = scene(T0, T1, { enter: 'wipe' });
    lattice(c, 280, 760, { a: 40, r: 14, clipR: 210, k0: 1 });
    lattice(c, 800, 760, { a: 40, r: 14, clipR: 210, k0: 1.43 });
    K.label(c, 280, 1030, 'at rest', { size: 44 }); K.label(c, 800, 1030, 'excited', { size: 44 });
    pill('30% closer at rest', C.teal, 540, 380, W(12, '30') - .05, T1);
  }

  // ---------- S14: the wider grid stops reflecting blue and sends back longer, redder light ----------
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'fade' });
    lattice(c, GX, GY2, { a: 56, k0: 1.43, clipR: 300 });
    lightIn(c, GX, GY2, T0 + .1);
    const blue = lightOut(c, GX, GY2, T0 + .3, '#4f8dff');
    fade(blue, 1, 0, W(13, 'stops') + .3, .4);
    lightOut(c, GX, GY2, W(13, 'redder') - .1, '#ff6a3d');
    pill('Longer, redder light', '#e0552b', 540, 1420, W(13, 'redder') - .05, T1);
  }

  // ---------- S15: add the yellow pigment, and that's probably yellow or orange skin ----------
  {
    const T0 = L(14), T1 = L(15), { c } = scene(T0, T1, { enter: 'fade' });
    chip(c, 190, 560, '#ff6a3d', .9); sym(c, 335, 560, '+'); chip(c, 480, 560, YELLOW, .9); sym(c, 625, 560, '=');
    const oc = chip(c, 800, 560, ORANGE, 1.1); pop(oc, 800, 560, W(14, 'probably') - .1);
    const ag = g(c), A = cham(ag, 540, 1500, 1.0, { col: GREEN });
    tint(A, YELLOW, W(14, 'yellow', 2) - .2, 1.0, { headTo: '#ffb43a', barTo: BARW });
    pill('Yellow or orange', C.orange, 800, 340, W(14, 'orange') - .05, T1);
  }

  // ---------- S16: to test it, skin soaked in extra-salty water ----------
  {
    const T0 = L(15), T1 = L(16), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    el('ellipse', { cx: 540, cy: 900, rx: 380, ry: 120, fill: '#9d97d8' }, c);
    el('ellipse', { cx: 540, cy: 880, rx: 360, ry: 100, fill: '#7fd0ff', opacity: .55 }, c);
    el('ellipse', { cx: 470, cy: 880, rx: 300, ry: 86, fill: C.night, opacity: .1 }, c);
    const s = g(c); el('rect', { x: 470, y: 850, width: 140, height: 60, rx: 18, fill: '#ffe07a' }, s);
    el('rect', { x: 470, y: 850, width: 50, height: 60, rx: 16, fill: C.night, opacity: .12 }, s);
    pop(s, 540, 880, W(15, 'pieces') - .1);
    const tS = W(15, 'extrasalty') - .1;
    for (let k = 0; k < 16; k++) {
      const x = 380 + (k * 53) % 320, q = el('rect', { x: x - 8, y: 340, width: 16, height: 16, rx: 3, fill: '#fff', transform: `rotate(${k * 23} ${x} 348)` }, c);
      K.show(q, tS + (k % 6) * .12, END + 1);
      const st = rig(q, x, 348, { y: -60 }); mv(st, { y: 500 + (k % 4) * 18 }, tS + (k % 6) * .12, .7, 'power1.in');
    }
    pill('Extra-salty water', C.teal, 540, 1420, W(15, 'extrasalty') - .05, T1);
    mv(cm, cam(540, 860, 1.12, 540, 820), T0 + .4, T1 - T0, 'sine.inOut');
  }

  // ---------- S17: the reflection slides back toward blue, as a tighter grid should ----------
  {
    const T0 = L(16), T1 = L(17), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 880] });
    const lt = lattice(c, GX, GY2, { a: 56, k0: 1.43, clipR: 300 });
    lt.to(1.0, W(16, 'slid') - .2, 1.2);
    lightIn(c, GX, GY2, T0 + .05);
    const red = lightOut(c, GX, GY2, T0 + .15, '#ff6a3d');
    fade(red, 1, 0, W(16, 'blue') - .2, .3);
    lightOut(c, GX, GY2, W(16, 'blue') - .1, '#4f8dff');
    pill('Back toward blue', BAR, 540, 1420, W(16, 'blue') - .05, T1);
  }

  // ---------- S18: that explains how, but not why ----------
  {
    const T0 = L(17), T1 = L(18), { c } = scene(T0, T1, { enter: 'wipe' });
    const { A } = pair(c, T0);
    tint(A, YELLOW, T0 - 1, .01, { headTo: '#ffb43a', barTo: BARW });
    pill('How ✓', C.teal, 330, 420, W(17, 'how') - .05, T1);
    pill('Why?', C.pink, 750, 420, W(17, 'why') - .05, T1);
  }

  // ---------- S19-S20: 21 kinds of dwarf chameleon; the biggest changers carry the boldest signals (one drawn animal) ----------
  {
    const T0 = L(18), T1 = L(20), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    branch(c, 930, 880);
    const mg = g(c), o = cham(mg, 520, yOn(520, 930, 880) - 14, 1.0, { col: '#6c9a6a', bars: false });
    const tA = W(18, '21') - .1, tB = W(18, 'chameleon', 1, true);
    const dull = ['#7d8f5a', '#6f9a7a', '#8a8a5e', '#5f8f6a', '#799c62'];
    dull.forEach((col, n) => tint(o, col, tA + (tB - tA) * n / dull.length, .25));
    counter(540, 300, T0 + .1, L(19), 0, 21, tA, tB + .4, v => Math.round(v) + ' kinds', C.teal);
    pill('Southern Africa', C.violet, 540, 1420, W(18, 'southern') - .05, L(19));
    const bright = ['#ff5a8a', '#ffd23f', '#2fe6ff', '#ff9a3c'], tC = W(19, 'biggest');
    bright.forEach((col, n) => { tint(o, col, tC + n * .45, .25); ping(c, 560, 740, 30, 260, col, tC + n * .45, .6, 6); });
    pill('Bigger change = bolder signal', C.pink, 540, 300, W(19, 'boldest') - .05, T1);
    mv(cm, cam(540, 820, 1.12, 540, 820), tC - .2, 1.0, 'sine.inOut');
  }

  // ---------- S21: blending into the background did not explain it ----------
  {
    const T0 = L(20), T1 = L(21), { c } = scene(T0, T1, { enter: 'wipe' });
    for (let k = 0; k < 9; k++) {
      const x = 80 + k * 120, y = 900 + (k % 3) * 40;
      el('ellipse', { cx: x, cy: y, rx: 90, ry: 180, fill: k % 2 ? '#2f9e57' : '#46c06e', transform: `rotate(${(k % 3 - 1) * 25} ${x} ${y})` }, c);
    }
    branch(c, 930, 880);
    cham(c, 540, yOn(540, 930, 880) - 14, 1.0, { col: '#56b866', bars: false });
    const bdg = g(c);
    el('rect', { x: 240, y: 330, width: 600, height: 110, rx: 55, fill: C.violet }, bdg);
    K.label(bdg, 540, 403, 'Background matching', { size: 46 });
    const strike = el('line', { x1: 250, y1: 400, x2: 250, y2: 370, stroke: C.red, 'stroke-width': 9, 'stroke-linecap': 'round' }, bdg);
    pop(bdg, 540, 385, W(20, 'background') - .1);
    tl.fromTo(strike, { attr: { x2: 250, y2: 400 } }, { attr: { x2: 830, y2: 370 }, duration: .35, ease: 'power2.out', immediateRender: false }, W(20, 'not') - .05);
    pill('Not the explanation', C.red, 540, 1420, W(20, 'explain') - .05, T1);
  }

  // ---------- S22: veiled chameleons: brighter, faster heads tended to win (no retreat drawn) ----------
  {
    const T0 = L(21), T1 = L(22), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 800] });
    branch(c, 920, 920, { w: 40 });
    const ag = g(c), A = cham(ag, 270, 902, .95, { col: '#5dbb6a', head: '#4f9e5c', casque: 40, bars: false });
    const bg2 = g(c), B = cham(bg2, 830, 902, .95, { col: '#62b07a', head: '#4f9e5c', casque: 40, flip: true, bars: false });
    tint(A, '#5dbb6a', W(21, 'brighter') - .2, .5, { headTo: '#d9ff7a' });
    tint(B, '#62b07a', W(21, 'faster') + .1, 1.4, { headTo: '#8fd08a' });
    const ar = rig(ag, 270, 900); mv(ar, { x: 25 }, W(21, 'win') - .2, .5, 'back.out(1.6)');
    pill('Veiled chameleons', C.teal, 540, 380, W(21, 'veiled') - .05, T1);
    pill('Brighter, faster: won more', C.pink, 540, 1420, W(21, 'tended') - .05, T1);
  }

  // ---------- S23: chameleons blend in a little, within a limited range of colors ----------
  {
    const T0 = L(22), T1 = L(23), { c } = scene(T0, T1, { enter: 'wipe' });
    const hues = ['#ff4d6d', '#ff9a3c', '#ffd23f', '#a8d84a', '#3fd28f', '#14b8a6', '#2fe6ff', '#2f8cff', '#7c5cff', '#d65cff'];
    hues.forEach((h, i) => el('rect', { x: 90 + i * 90, y: 420, width: 90, height: 110, fill: h }, c));
    el('rect', { x: 90, y: 420, width: 900, height: 110, rx: 10, fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: .6 }, c);
    const br = el('rect', { x: 260, y: 396, width: 300, height: 158, rx: 22, fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: 0 }, c);
    fade(br, 0, 1, W(22, 'limited') - .1, .3);
    branch(c, 930, 880);
    const A = cham(c, 540, yOn(540, 930, 880) - 14, 1.0, { col: '#56b866', bars: false });
    tint(A, '#8cc24f', W(22, 'blend') - .1, 1.0);
    pill('A limited range', C.teal, 540, 290, W(22, 'limited') - .05, T1);
  }

  // ---------- S25 loop: back to the first picture; the yellow the rival sees is a crystal grid spread apart ----------
  {
    const T0 = L(23), { c } = scene(T0, END, { enter: 'zoom', focus: [540, 900] });
    s1(c, T0, END, { yellowT: W(23, 'yellow') - .1, rivalT: T0 + .1 });
    const ig = g(c), lt = lattice(ig, 360, 470, { a: 30, r: 10, clipR: 160 });
    pop(ig, 360, 470, W(23, 'grid') - .15);
    lt.to(1.43, W(23, 'spread') - .1, 1.0);
    pill('Seen', C.pink, 760, 470, W(23, 'seen') - .05, END + 1);
  }
})();
