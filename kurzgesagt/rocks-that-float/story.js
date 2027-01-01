// Explainer Atlas "Why Do Some Rocks Float?" (engine: kurzgesagt/engine/k.js). Every time is anchored to a narration word
// or line start, never to fixed seconds. Frame 0..1080 x 0..1920; pills and key drawings stay out of the caption band 1060-1240.
// Light from the right on every object (dark side left). No characters, no logos, no insignia.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, pill, counter, scene, C } = K;
  const END = K.dur, tl = K.tl;
  K.emph('pumice', 'holes', 'bottle', 'trapped', 'tension', 'afloat', 'sinks', 'Reef');

  const STONE = '#ddd5c0', STONE_D = '#a99f88', HOLE = '#7d745f', NIGHT = '#170f4a', SEA = '#1f6fd1', SEA_D = '#0b3f8f';
  const WATER = '#3aa0ff', GAS = '#ffd24a';

  // ---- local drawings ----
  // a lumpy pumice stone centred at (x,y), radius r; holes drawn; night side left; returns { g, holes: [[cx,cy,rr,node]] }
  const HOLES = [[-.45, -.2, .11], [-.15, -.5, .08], [.2, -.35, .12], [.5, -.05, .09], [.05, .05, .14], [-.4, .3, .1],
    [.3, .4, .1], [-.05, .55, .07], [.62, .35, .06], [-.65, -.02, .07], [.35, .1, .06], [-.2, .28, .06], [.0, -.22, .06]];
  function blobPath(x, y, r, sx = 1, sy = .82) {
    const n = 16, pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, k = 1 + .09 * Math.sin(3 * a + .6) + .06 * Math.cos(5 * a + 1.3);
      pts.push([x + Math.cos(a) * r * k * sx, y + Math.sin(a) * r * k * sy]);
    }
    let d = '';
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (i === 0 ? `M${((pts[n - 1][0] + p[0]) / 2).toFixed(1)},${((pts[n - 1][1] + p[1]) / 2).toFixed(1)} ` : '') + `Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)} `;
    }
    return d + 'Z';
  }
  let pid = 0;
  function pumice(p, x, y, r, { holeCol = HOLE, sx = 1, sy = .82 } = {}) {
    const grp = g(p), id = 'pm' + (pid++), d = blobPath(x, y, r, sx, sy);
    const cp = el('clipPath', { id }, grp); el('path', { d }, cp);
    const body = g(grp, { 'clip-path': `url(#${id})` });
    el('path', { d, fill: STONE }, body);
    const holes = HOLES.map(([dx, dy, a]) => {
      const cx = x + dx * r * sx, cy = y + dy * r * sy, rr = a * r;
      const h = el('circle', { cx, cy, r: rr, fill: holeCol }, body);
      el('circle', { cx: cx - rr * .25, cy: cy - rr * .25, r: rr * .7, fill: '#000', opacity: .12 }, body);
      return [cx, cy, rr, h];
    });
    el('ellipse', { cx: x - r * .75, cy: y, rx: r * .85, ry: r * 1.2, fill: NIGHT, opacity: .34 }, body);   // night side (left)
    el('circle', { cx: x + r * .4, cy: y - r * .35, r: r * .35, fill: '#fff', opacity: .18 }, body);
    return { g: grp, holes };
  }
  // sea surface at height y (water below), with a rolling wave edge; waves shift between t0 and t1
  function sea(p, y, t0, t1, { col = SEA, deep = SEA_D } = {}) {
    const grp = g(p), id = 'sea' + (pid++);
    const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, grp);
    el('stop', { offset: 0, 'stop-color': col }, lg); el('stop', { offset: 1, 'stop-color': deep }, lg);
    const wave = el('path', { fill: `url(#${id})` }, grp);
    const crest = el('path', { fill: 'none', stroke: '#9fd6ff', 'stroke-width': 6, opacity: .7 }, grp);
    const draw = q => {
      let d = `M-40,1960 L-40,${y}`, c = `M-40,${y}`;
      for (let x = -40; x <= 1120; x += 20) { const yy = y + 14 * Math.sin((x / 180 + q) * Math.PI * 2); d += ` L${x},${yy.toFixed(1)}`; c += ` L${x},${yy.toFixed(1)}`; }
      wave.setAttribute('d', d + ' L1120,1960 Z'); crest.setAttribute('d', c);
    };
    K.loop(t0, t1, 2.4, draw);
    return grp;
  }
  // a gentle bob for a node (rotation and lift), phase-locked to time
  function bob(node, ox, oy, t0, t1, amp = 12, per = 2.4) {
    K.loop(t0, t1, per, q => node.setAttribute('transform', `translate(0 ${(amp * Math.sin(q * Math.PI * 2)).toFixed(2)}) rotate(${(3 * Math.sin(q * Math.PI * 2 + 1)).toFixed(2)} ${ox} ${oy})`));
  }
  function cloud(p, x, y, s) {
    const c = g(p);
    for (const [dx, dy, r] of [[-50, 10, 38], [0, -10, 52], [55, 8, 40], [10, 22, 40]]) el('circle', { cx: x + dx * s, cy: y + dy * s, r: r * s, fill: '#fff', opacity: .9 }, c);
    return c;
  }

  // ---- S1 (and the loop): a pumice stone bobbing on the sea; the Sun arcs over (time passing) ----
  function s1(c, t0, t1, { sunAt = null, reef = false } = {}) {
    cloud(c, 230, 420, 1.2); cloud(c, 820, 300, .9);
    sea(c, 880, t0, t1);
    if (reef) {                                   // a low reef under the water, lower right
      const rf = g(c);
      for (const [x, h, col] of [[790, 120, '#ff7a9a'], [850, 170, '#ff9f5a'], [910, 110, '#c27cff'], [970, 190, '#ff7a9a'], [1030, 140, '#ffb35a']]) {
        el('rect', { x: x - 26, y: 1020 - h, width: 52, height: h + 60, rx: 26, fill: col }, rf);
        el('rect', { x: x - 26, y: 1020 - h, width: 20, height: h + 60, rx: 10, fill: NIGHT, opacity: .25 }, rf);
      }
    }
    if (reef) { el('ellipse', { cx: 920, cy: 1050, rx: 240, ry: 36, fill: '#f0d68c' }, c); el('rect', { x: 0, y: 900, width: 1080, height: 200, fill: SEA, opacity: .35 }, c); }

    const bg2 = g(c); const st = g(bg2);
    pumice(st, 540, 850, 190);
    bob(st, 540, 850, t0, t1);
    if (sunAt) {
      const sg = g(c); K.sun(sg, 0, 0, 60);
      const s = rig(sg, 0, 0, { x: 120, y: 700 });
      mv(s, { x: 540, y: 250 }, sunAt, .9, 'sine.out'); mv(s, { x: 960, y: 700 }, sunAt + .9, .9, 'sine.in');
    }
    return st;
  }
  {
    const T1 = L(1), { c } = scene(0, T1, { bg: 'sky' });
    s1(c, 0, T1, { sunAt: at('float') });
    ping(c, 540, 850, 60, 300, '#ffffff', at('rock'), .7, 6);
  }

  // ---- S2: cut-away: a volcano on the deep sea floor erupts; pale plume rises ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    el('rect', { x: 0, y: 0, width: 1080, height: 300, fill: '#8fd2ff' }, c);
    el('rect', { x: 0, y: 296, width: 1080, height: 10, fill: '#9fd6ff', opacity: .8 }, c);
    const v = g(c);
    el('path', { d: 'M40,1700 L430,1020 L520,1000 L610,1020 L1040,1700 Z', fill: '#4a2f6e' }, v);
    el('path', { d: 'M40,1700 L430,1020 L520,1000 L470,1700 Z', fill: NIGHT, opacity: .35 }, v);
    el('rect', { x: 0, y: 1690, width: 1080, height: 240, fill: '#2a1a45' }, v);
    slideIn(v, 540, 1400, T0 + .05, 0, 500, .6);
    const glow = el('ellipse', { cx: 520, cy: 1005, rx: 70, ry: 24, fill: '#ff8a3d', opacity: 0, filter: 'url(#glowS)' }, c);
    fade(glow, 0, 1, at('volcano'), .3);
    const plume = g(c);
    for (let i = 0; i < 16; i++) {
      const b = el('circle', { cx: 520 + ((i * 53) % 90 - 45), cy: 990, r: 16 + (i % 4) * 7, fill: STONE, opacity: 0 }, plume);
      const t = at('erupted') + i * .12;
      tl.fromTo(b, { attr: { cy: 990 }, opacity: 0 }, { attr: { cy: 330 + (i % 5) * 20 }, opacity: .9, duration: 1.6, ease: 'power1.out', immediateRender: false }, t);
    }
    pill('2012', C.teal, 240, 470, at('twenty'), T1);
    pill('Deep under the Pacific', C.violet, 770, 560, at('deep'), T1);
    mv(cm, cam(540, 900, 1.05, 540, 900), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S3: from above: the raft of floating stone spreads over the sea to 400 km² ----
  {
    const T0 = L(2), T1 = L(3), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 700], bg: 'ocean' });
    for (let i = 0; i < 9; i++) el('path', { d: `M${60 + (i % 3) * 330},${240 + Math.floor(i / 3) * 280} q40,-18 80,0 t80,0`, fill: 'none', stroke: '#7fc4ff', 'stroke-width': 5, opacity: .35 }, c);
    const raft = g(c);
    for (let i = 0; i < 140; i++) {
      const a = (i * 137.5) * Math.PI / 180, rr = 14 * Math.sqrt(i) * 1.55;
      const x = 540 + Math.cos(a) * rr * 1.25, y = 640 + Math.sin(a) * rr * .8;
      el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 12 + (i % 5) * 3, fill: i % 3 ? STONE : STONE_D }, raft);
    }
    const rs = rig(raft, 540, 640, { s: .05 });
    mv(rs, { s: .35 }, at('raft'), .5, 'power2.out');
    mv(rs, { s: 1 }, at('covered'), at('kilometres') - at('covered') + .3, 'power1.inOut');
    pill('400 km²', C.pink, 540, 300, at('400'), T1);
    mv(cm, cam(540, 700, 1.04, 540, 700), T0 + .5, T1 - T0, 'sine.inOut');
  }

  // ---- S4: molten rock froths with gas bubbles, then cools into grey pumice ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const melt = g(c);
    el('path', { d: blobPath(540, 660, 280), fill: '#ff7a2f' }, melt);
    el('path', { d: blobPath(560, 640, 220), fill: '#ffb13b' }, melt);
    el('ellipse', { cx: 330, cy: 660, rx: 200, ry: 300, fill: NIGHT, opacity: .22 }, melt);
    const bub = g(melt);
    HOLES.forEach(([dx, dy, a], i) => {
      const b = el('circle', { cx: 540 + dx * 280, cy: 660 + dy * 230, r: a * 280, fill: '#fff3c4', opacity: .85 }, bub);
      const st = rig(b, 540 + dx * 280, 660 + dy * 230, { s: 0 }); mv(st, { s: 1 }, at('frothed') + i * .05, .4, 'back.out(2)');
    });
    const cold = g(c); pumice(cold, 540, 660, 280); K.show(cold, at('gas') - .1, T1 + 1); fade(cold, 0, 1, at('gas') - .1, .4);
    pill('Pumice', C.teal, 540, 280, at('pumice'), T1);
    pill('Escaping gas', C.orange, 760, 990, at('escaping'), T1);
  }

  // ---- S5: density: a glass block vs a water block of the same size (bars at true ratio 2.4 : 1.0) ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'wipe' });
    const GY = 980, U = 250;                        // px per g/cm³
    el('rect', { x: 120, y: GY, width: 840, height: 10, rx: 5, fill: '#7a6fd6', opacity: .7 }, c);
    const gb = el('rect', { x: 250, y: GY, width: 200, height: 0, rx: 18, fill: '#bfe3f0' }, c);
    const wb = el('rect', { x: 630, y: GY, width: 200, height: 0, rx: 18, fill: WATER }, c);
    const ta = at('glass'), tw = at('twice');
    tl.fromTo(gb, { attr: { y: GY, height: 0 } }, { attr: { y: GY - 2.4 * U, height: 2.4 * U }, duration: .8, ease: 'power2.out', immediateRender: false }, ta);
    tl.fromTo(wb, { attr: { y: GY, height: 0 } }, { attr: { y: GY - 1.0 * U, height: 1.0 * U }, duration: .6, ease: 'power2.out', immediateRender: false }, tw);
    const shade = el('rect', { x: 250, y: GY - 2.4 * U, width: 70, height: 2.4 * U, rx: 18, fill: NIGHT, opacity: 0 }, c); fade(shade, 0, .22, ta + .8, .2);
    pill('Glass 2.4 g/cm³', C.violet, 350, 280, ta, T1, { size: 36 });
    pill('Water 1.0 g/cm³', '#1f7fe0', 730, 640, tw, T1, { size: 36 });
  }

  // ---- S6: a slice through a lump: up to nine tenths holes; a 10-square strip: 1 glass, 9 holes ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const sl = g(c), id = 'slc';
    const cp = el('clipPath', { id }, sl); el('circle', { cx: 540, cy: 620, r: 330 }, cp);
    const inner = g(sl, { 'clip-path': `url(#${id})` });
    el('circle', { cx: 540, cy: 620, r: 330, fill: STONE }, inner);
    for (let i = 0; i < 90; i++) {
      const a = i * 137.5 * Math.PI / 180, rr = 33 * Math.sqrt(i + .5);
      el('circle', { cx: 540 + Math.cos(a) * rr, cy: 620 + Math.sin(a) * rr, r: 22 + (i % 4) * 2.5, fill: '#2b2350' }, inner);
    }
    el('ellipse', { cx: 300, cy: 620, rx: 260, ry: 420, fill: NIGHT, opacity: .25 }, inner);
    el('circle', { cx: 540, cy: 620, r: 330, fill: 'none', stroke: STONE_D, 'stroke-width': 10 }, sl);
    const strip = g(c);
    for (let i = 0; i < 10; i++) el('rect', { x: 165 + i * 76, y: 1000, width: 64, height: 50, rx: 10, fill: i === 0 ? STONE : 'none', stroke: i === 0 ? 'none' : '#cfc9ff', 'stroke-width': 4 }, strip);
    slideIn(strip, 540, 1020, at('nine') - .1, 0, 200, .5);
    pill('Up to 90% holes', C.pink, 540, 220, at('nine'), T1);
    mv(cm, cam(540, 640, 1.05, 540, 640), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S7: a balance: lump vs the same size of water; the lump side rises ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'wipe' });
    const PX = 540, PY = 520, ARM = 320;
    el('path', { d: `M${PX - 90},1000 L${PX + 90},1000 L${PX + 20},${PY} L${PX - 20},${PY} Z`, fill: '#6b5fc8' }, c);
    el('path', { d: `M${PX - 90},1000 L${PX - 20},${PY} L${PX},${PY} L${PX},1000 Z`, fill: NIGHT, opacity: .3 }, c);
    const beamG = g(c);
    el('rect', { x: PX - ARM - 20, y: PY - 12, width: 2 * ARM + 40, height: 24, rx: 12, fill: '#b3adf0' }, beamG);
    el('circle', { cx: PX, cy: PY, r: 22, fill: '#ece9ff' }, beamG);
    const bm = rig(beamG, PX, PY);
    const mkPan = () => { const p = g(c); el('path', { d: 'M-110,0 L110,0 L80,26 L-80,26 Z', fill: '#ece9ff' }, p); el('line', { x1: -100, y1: 0, x2: 0, y2: -150, stroke: '#cfc9ff', 'stroke-width': 4 }, p); el('line', { x1: 100, y1: 0, x2: 0, y2: -150, stroke: '#cfc9ff', 'stroke-width': 4 }, p); return p; };
    const lp = mkPan(), rp = mkPan();
    const lump = g(lp); pumice(lump, 0, -65, 80, { sx: 1.05, sy: .82 });
    const cube = g(rp); el('rect', { x: -78, y: -140, width: 156, height: 140, rx: 18, fill: WATER, opacity: .9 }, cube);
    el('rect', { x: -78, y: -140, width: 40, height: 140, rx: 14, fill: NIGHT, opacity: .22 }, cube);
    K.upd(() => {
      const a = bm.r * Math.PI / 180;
      lp.setAttribute('transform', `translate(${(PX - ARM * Math.cos(a)).toFixed(1)} ${(PY + 150 - ARM * Math.sin(a)).toFixed(1)})`);
      rp.setAttribute('transform', `translate(${(PX + ARM * Math.cos(a)).toFixed(1)} ${(PY + 150 + ARM * Math.sin(a)).toFixed(1)})`);
    });
    mv(bm, { r: 14 }, at('less') - .1, .8, 'back.out(1.6)');
    pill('Same size', C.teal, 540, 250, at('same') - .05, T1);
  }

  // ---- S8: the holes are linked; like an open bottle with its cork out ----
  {
    const T0 = L(7), T1 = L(8), { c } = scene(T0, T1, { enter: 'zoom', focus: [360, 600] });
    const P = [[180, 420], [330, 360], [470, 470], [260, 560], [420, 640], [560, 340], [210, 760], [360, 820], [530, 760]];
    const E = [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [1, 5], [2, 5], [3, 6], [6, 7], [4, 7], [7, 8], [4, 8]];
    el('rect', { x: 90, y: 260, width: 560, height: 660, rx: 60, fill: STONE }, c);
    el('rect', { x: 90, y: 260, width: 200, height: 660, rx: 60, fill: NIGHT, opacity: .2 }, c);
    const links = g(c);
    for (const [a, b] of E) el('line', { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], stroke: '#2b2350', 'stroke-width': 26, 'stroke-linecap': 'round' }, links);
    K.show(links, at('linked') - .05, T1 + 1); fade(links, 0, 1, at('linked') - .05, .3);
    for (const [x, y] of P) el('circle', { cx: x, cy: y, r: 46, fill: '#2b2350' }, c);
    const bot = g(c);
    el('path', { d: 'M820,960 L820,640 Q820,590 860,560 L860,470 L920,470 L920,560 Q960,590 960,640 L960,960 Q960,990 930,990 L850,990 Q820,990 820,960 Z', fill: '#9fe3d3', opacity: .85 }, bot);
    el('path', { d: 'M820,960 L820,640 Q820,590 860,560 L860,470 L880,470 L880,990 L850,990 Q820,990 820,960 Z', fill: NIGHT, opacity: .2 }, bot);
    slideIn(bot, 890, 730, at('bottle') - .15, 400, 0, .5);
    const cork = g(c); el('rect', { x: 860, y: 410, width: 60, height: 70, rx: 12, fill: '#c98a5a' }, cork); el('rect', { x: 860, y: 410, width: 22, height: 70, rx: 10, fill: NIGHT, opacity: .25 }, cork);
    const ck = rig(cork, 890, 445, { x: 400 }); mv(ck, { x: 0 }, at('bottle') - .15, .5, 'back.out(1.3)');
    mv(ck, { x: 90, y: -150, r: 40 }, at('cork') - .05, .5, 'back.out(1.8)');
    pill('Linked holes', C.violet, 370, 190, at('linked'), T1);
  }

  // ---- S9: water clings to glass and creeps into the linked holes ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'fade' });
    const P = [[180, 420], [330, 360], [470, 470], [260, 560], [420, 640], [560, 340], [210, 760], [360, 820], [530, 760]];
    el('rect', { x: 0, y: 600, width: 1080, height: 460, fill: WATER, opacity: .35 }, c);
    el('rect', { x: 90, y: 260, width: 560, height: 660, rx: 60, fill: STONE }, c);
    el('rect', { x: 90, y: 260, width: 200, height: 660, rx: 60, fill: NIGHT, opacity: .2 }, c);
    const E = [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [1, 5], [2, 5], [3, 6], [6, 7], [4, 7], [7, 8], [4, 8]];
    for (const [a, b] of E) el('line', { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], stroke: '#2b2350', 'stroke-width': 26, 'stroke-linecap': 'round' }, c);
    const order = [7, 6, 8, 4, 3, 2, 0, 1, 5];
    P.forEach(([x, y], i) => el('circle', { cx: x, cy: y, r: 46, fill: '#2b2350' }, c));
    order.forEach((k, j) => {
      const w = el('circle', { cx: P[k][0], cy: P[k][1], r: 44, fill: WATER, opacity: 0 }, c);
      fade(w, 0, .95, at('clings') + j * (at('soak') - at('clings') + .6) / 9, .3);
    });
    K.arrow(c, 820, 1000, 640, 860, at('clings') - .05, { col: WATER, w: 12 });
    pill('Water clings to glass', '#1f7fe0', 700, 200, at('clings'), T1, { size: 36 });
  }

  // ---- S10: on paper it sinks; real pumice floats ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    sea(c, 600, T0, T1);
    el('line', { x1: 540, y1: 250, x2: 540, y2: 1040, stroke: '#ffffff', 'stroke-width': 4, 'stroke-dasharray': '10 16', opacity: .6 }, c);
    const ghost = g(c, { opacity: .55 }); pumice(ghost, 270, 590, 110);
    const gs = rig(ghost, 270, 590); mv(gs, { y: 360 }, at('sinks') - .1, 1.0, 'power2.in');
    K.arrow(c, 270, 760, 270, 960, at('sinks'), { col: C.yellow, w: 10 });
    const real = g(c); const rs = g(real); pumice(rs, 810, 580, 110); bob(rs, 810, 580, T0, T1, 10);
    pill('On paper', C.violet, 270, 330, at('paper'), T1);
    pill('Real pumice', C.teal, 810, 330, at('sea', 3), T1);
  }

  // ---- S11: X-ray scan of a wet lump in a plain lab scanner ----
  {
    const T0 = L(10), T1 = L(11), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const sc = g(c);
    el('rect', { x: 150, y: 300, width: 780, height: 700, rx: 60, fill: '#8f88d6' }, sc);
    el('rect', { x: 150, y: 300, width: 260, height: 700, rx: 60, fill: NIGHT, opacity: .25 }, sc);
    el('circle', { cx: 540, cy: 640, r: 250, fill: '#241b55' }, sc);
    el('circle', { cx: 540, cy: 640, r: 250, fill: 'none', stroke: '#ece9ff', 'stroke-width': 14 }, sc);
    slideIn(sc, 540, 640, T0 + .05, 0, 600, .6);
    const lump = g(c); const wet = pumice(lump, 540, 650, 150, { holeCol: '#5aa8e8' });
    pop(lump, 540, 650, at('wet') - .1, 0, .4);
    const beamL = el('rect', { x: 300, y: 420, width: 480, height: 10, rx: 5, fill: '#3cf27a', opacity: 0 }, c);
    fade(beamL, 0, .9, at('xrays') - .05, .1);
    tl.fromTo(beamL, { attr: { y: 420 } }, { attr: { y: 860 }, duration: .9, ease: 'sine.inOut', repeat: 3, yoyo: true, immediateRender: false }, at('xrays') - .05);
    pill('Fauria, Manga & Wei, 2017', C.teal, 540, 200, at('seventeen'), T1, { size: 34 });
    pill('X-rays', '#1fae5a', 540, 1010, at('xrays'), T1);
    mv(cm, cam(540, 640, 1.06, 540, 640), T0 + .6, T1 - T0, 'sine.inOut');
  }

  // ---- S12: inside the pores: water seals pockets of gas; surface tension holds them ----
  {
    const T0 = L(11), T1 = L(13), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    el('rect', { x: 60, y: 240, width: 960, height: 800, rx: 50, fill: STONE }, c);
    el('rect', { x: 60, y: 240, width: 300, height: 800, rx: 50, fill: NIGHT, opacity: .18 }, c);
    const P = [];
    for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) P.push([150 + q * 145 + (r % 2) * 65, 330 + r * 160]);
    const pg = g(c);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
      if (d < 175 && P[i][0] < 1000 && P[j][0] < 1000) el('line', { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], stroke: WATER, 'stroke-width': 22, 'stroke-linecap': 'round' }, pg);
    }
    const GASI = new Set([7, 9, 14, 20, 22]);
    const gasRings = [];
    P.forEach(([x, y], i) => {
      if (x > 990) return;
      el('circle', { cx: x, cy: y, r: 58, fill: WATER }, pg);
      if (GASI.has(i)) {
        const gsn = el('circle', { cx: x, cy: y, r: 46, fill: GAS }, c);
        el('circle', { cx: x + 14, cy: y - 14, r: 12, fill: '#fff', opacity: .6 }, c);
        const st = rig(gsn, x, y, { s: 0 }); mv(st, { s: 1 }, at('trapped') + (i % 5) * .08, .4, 'back.out(2.4)');
        gasRings.push([x, y]);
      }
    });
    gasRings.forEach(([x, y], k) => { K.ping(c, x, y, 50, 95, '#ffffff', at('holds') + k * .07, .7, 5); K.ping(c, x, y, 50, 95, '#ffffff', at('place') + k * .07, .7, 5); });
    pill('Pockets of gas', C.orange, 540, 160, at('pockets'), L(12) - .05, { out: true });
    pill('Surface tension', C.pink, 540, 160, at('surface'), T1);
    mv(cm, cam(540, 640, 1.03, 540, 640), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S13: the trapped bubbles keep the stone afloat (cut-away window in the lump) ----
  {
    const T0 = L(13), T1 = L(14), { c } = scene(T0, T1, { enter: 'fade', bg: 'sky' });
    sea(c, 880, T0, T1);
    const st = g(c); const pm = pumice(st, 540, 850, 190);
    pm.holes.forEach(([x, y, rr, h], i) => { if (i % 2 === 0) { h.setAttribute('fill', WATER); } else { h.setAttribute('fill', GAS); } });
    bob(st, 540, 850, T0, T1);
    K.arrow(c, 820, 1000, 820, 760, at('afloat') - .05, { col: C.yellow, w: 10, d: .35 });
  }

  // ---- S14: gas seeps out, water creeps in, the stone sinks ----
  {
    const T0 = L(14), T1 = L(16), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    el('rect', { x: 0, y: 0, width: 1080, height: 240, fill: '#8fd2ff' }, c);
    const mover = g(c), pm = pumice(mover, 540, 480, 190);
    const tS = at('slowly'), tC = at('creeps'), tK = at('sinks', 2);
    pm.holes.forEach(([x, y, rr, h], i) => {
      h.setAttribute('fill', WATER);
      const gsn = el('circle', { cx: x, cy: y, r: rr * .9, fill: GAS }, mover);
      const st = rig(gsn, x, y); mv(st, { s: .05 }, tS + (i % 6) * .25, at('until') - tS - 1.6, 'power1.in');
      for (let k = 0; k < 2; k++) {
        const d = el('circle', { cx: x, cy: y, r: 7, fill: GAS, opacity: 0 }, c);
        const tt = at('seeps') + (i * .21 + k * .9) % 2.4;
        tl.fromTo(d, { attr: { cx: x, cy: y }, opacity: .9 }, { attr: { cx: x + (i % 2 ? 160 : -160) + k * 30, cy: y - 180 - k * 40 }, opacity: 0, duration: 1.4, ease: 'power1.out', immediateRender: false }, tt);
      }
    });
    const mr = rig(mover, 540, 480); mv(mr, { y: 330 }, at('leaves') - .2, T1 - at('leaves') + .2, 'power1.in');
    pill('Gas seeps out', C.orange, 800, 250, at('seeps'), tC - .05, { out: true });
    pill('Water creeps in', '#1f7fe0', 800, 250, tC, T1);
    mv(cm, cam(540, 600, 1.03, 540, 600), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S15: a small stone sinks first; a bigger one keeps its bubbles longer ----
  {
    const T0 = L(16), T1 = L(17), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700], bg: 'sky' });
    sea(c, 700, T0, T1);
    const small = g(c); pumice(small, 280, 690, 60);
    const ss = rig(small, 280, 690); mv(ss, { y: 300 }, at('longer') - .6, 1.0, 'power2.in');
    const big = g(c); const bb = g(big); pumice(bb, 720, 650, 170); bob(bb, 720, 650, T0, T1, 8);
    pill('Bigger', C.teal, 720, 360, at('bigger'), T1);
    pill('Floats longer', C.pink, 720, 980, at('longer') - .05, T1);
  }

  // ---- S16/S17: map (equirectangular, 21.6 px per degree): the raft spreads to 550,000 km² (true scale), then drifts to the reef ----
  const K2 = 21.6, MX = lon => (lon - 140) * K2, MY = lat => 180 + (-8 - lat) * K2;
  const HAV = [MX(181.1), MY(-31.1)];
  function map(c) {
    const land = '#3fd28f', landD = '#2a9d68';
    const aus = [[-10.7, 142.5], [-14, 143.8], [-17, 145.9], [-19.3, 147], [-22, 149.5], [-25, 152.6], [-28, 153.5], [-32, 152.5], [-34, 151], [-37.5, 150], [-39, 146], [-38.5, 140], [-35, 137], [-30, 130], [-10, 130]];
    el('path', { d: 'M' + aus.map(([la, lo]) => `${MX(lo).toFixed(0)},${MY(la).toFixed(0)}`).join(' L') + ' L-50,160 L0,160 Z', fill: land }, c);
    const ni = [[-34.4, 172.7], [-35.5, 174.5], [-37.2, 175.9], [-37.7, 178.5], [-39.3, 177.9], [-41.5, 175.3], [-39.6, 174.2], [-38.2, 174.6], [-36.8, 174.4]];
    el('path', { d: 'M' + ni.map(([la, lo]) => `${MX(lo).toFixed(0)},${MY(la).toFixed(0)}`).join(' L') + ' Z', fill: land }, c);
    const si = [[-40.5, 173], [-41.6, 174.3], [-43, 173.2], [-44, 171.5], [-46.6, 169], [-46.2, 166.5], [-44, 168.3], [-41.9, 171.4]];
    el('path', { d: 'M' + si.map(([la, lo]) => `${MX(lo).toFixed(0)},${MY(la).toFixed(0)}`).join(' L') + ' Z', fill: land }, c);
    el('rect', { x: -10, y: 150, width: 20, height: 900, fill: landD, opacity: .4 }, c);   // dark (left) edge
    const reef = []; for (let i = 0; i < 9; i++) reef.push([-11.5 - i * 1.5, 144 + i * 1.0]);
    reef.forEach(([la, lo]) => el('ellipse', { cx: MX(lo) + 22, cy: MY(la), rx: 10, ry: 5, fill: '#ff8fb0' }, c));
    el('circle', { cx: HAV[0], cy: HAV[1], r: 9, fill: C.orange }, c);
  }
  {
    const T0 = L(17), T1 = L(18), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'ocean' });
    map(c);
    const area = g(c), ax = HAV[0] - 70, ay = HAV[1] - 20;      // outline ~135 x 49 px ellipse = 20,800 px² ≈ 550,000 km² at 5.14 km/px (area reached)
    el('ellipse', { cx: ax, cy: ay, rx: 135, ry: 49, fill: STONE, opacity: .12, stroke: STONE, 'stroke-width': 3, 'stroke-dasharray': '8 10', transform: `rotate(-25 ${ax} ${ay})` }, area);
    for (let i = 0; i < 22; i++) { const u = ((i * 47) % 100) / 100 - .5, v = ((i * 29) % 100) / 100 - .5; el('rect', { x: ax + u * 220 - 14, y: ay + v * 70 - 3, width: 28, height: 6, rx: 3, fill: STONE, transform: `rotate(-25 ${ax} ${ay})` }, area); }
    const bs = rig(area, HAV[0], HAV[1], { s: .03 }); mv(bs, { s: 1 }, at('spread'), at('ocean') - at('spread') + .2, 'power1.out');
    pill('Area reached', C.violet, 540, 330, at('spread'), T1, { size: 32 });
    counter(540, 240, at('months') - .05, T1, 0, 550000, at('spread'), at('kilometres', 2, true), v => (Math.round(v / 1000) * 1000).toLocaleString('en-US') + ' km²', C.pink);
    pill('New Zealand', C.teal, MX(174), MY(-44) + 90, T0 + .3, T1, { size: 32 });
    mv(cm, cam(700, 650, 1.05, 700, 650), T0, T1 - T0, 'sine.inOut');
  }
  const tW = at('reef') - .7;
  {
    const T0 = L(18), { c } = scene(T0, tW + .6, { enter: 'fade', bg: 'ocean' });
    map(c);
    el('ellipse', { cx: HAV[0] - 70, cy: HAV[1] - 20, rx: 135, ry: 49, fill: STONE, opacity: .12, stroke: STONE, 'stroke-width': 3, 'stroke-dasharray': '8 10', transform: `rotate(-25 ${HAV[0] - 70} ${HAV[1] - 20})` }, c);
    const path = [[HAV[0] - 60, HAV[1] - 40], [760, 470], [600, 360], [430, 330], [MX(147.3) + 30, MY(-18.5)]];
    for (let i = 0; i < path.length - 1; i++) K.dots(c, path[i], path[i + 1], T0 + .1 + i * (tW - T0 - .3) / 4, T0 + .1 + (i + 1) * (tW - T0 - .3) / 4, { n: 10, r: 6, col: STONE, op: .95 });
    pill('~440 days', C.violet, 560, 880, at('year', 2) - .05, tW + .6);
    pill('Great Barrier Reef', C.pink, 300, 160 + 40, at('washed') - .1, tW + .6, { size: 34 });
  }

  // ---- S18 loop: back to the first picture, now beside a reef ----
  {
    const { c } = scene(tW + .6, END, { enter: 'zoom', focus: [540, 850], bg: 'sky' });
    s1(c, tW + .6, END, { reef: true });
  }
})();
