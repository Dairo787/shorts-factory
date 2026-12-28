// Explainer Atlas "How Many Clouds Are in the Sky Right Now?" (engine: kurzgesagt/engine/k.js). Every time is anchored
// to a narration word or line start, never to fixed seconds. Frame 0..1080 x 0..1920; labels stay out of the caption band 1060-1240.
// Light comes from the right on every planet, cloud and object (shadow side left). No logos, no insignia.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, earthSurf, pill, counter, scene, C } = K;
  const END = K.dur;
  K.emph('clouds', 'size', 'outnumber', 'edge', 'twilight', 'cover', 'biggest', 'seventh', 'closely');

  // ---- local drawings ----
  // a flat cloud lit from the right: lilac shadow lobes offset to the lower left, white body, a soft highlight on the right
  const LOBES = [[-70, -12, 52], [0, -44, 68], [70, -16, 54], [-112, 14, 34], [116, 14, 36]];
  function cloud(p, x, y, s = 1, { op = 1, shade = '#b9b1ea', body = '#ffffff' } = {}) {
    const c = g(p, { transform: `translate(${x} ${y}) scale(${s})`, opacity: op });
    const sh = g(c, { transform: 'translate(-14 12)' });
    for (const [cx, cy, r] of LOBES) el('circle', { cx, cy, r, fill: shade }, sh);
    el('rect', { x: -140, y: 2, width: 280, height: 48, rx: 24, fill: shade }, sh);
    for (const [cx, cy, r] of LOBES) el('circle', { cx, cy, r, fill: body }, c);
    el('rect', { x: -140, y: 2, width: 280, height: 48, rx: 24, fill: body }, c);
    el('circle', { cx: 22, cy: -60, r: 26, fill: '#fff', opacity: .9 }, c);
    el('ellipse', { cx: 40, cy: -52, rx: 30, ry: 16, fill: '#eef6ff', opacity: .8 }, c);
    return c;
  }
  // a long flat cloud sheet from x0 to x1 (may run off-frame), top at y, thickness h
  function sheet(p, x0, x1, y, h, { shade = '#b9b1ea' } = {}) {
    const s = g(p), n = Math.max(3, Math.round((x1 - x0) / 90));
    el('rect', { x: x0 - 14, y: y + 12, width: x1 - x0, height: h, rx: h / 2, fill: shade }, s);
    for (let i = 0; i <= n; i++) el('circle', { cx: x0 + (x1 - x0) * i / n - 14, cy: y + 12, r: h * (.55 + .25 * Math.abs(Math.sin(i * 1.7))), fill: shade }, s);
    el('rect', { x: x0, y, width: x1 - x0, height: h, rx: h / 2, fill: '#fff' }, s);
    for (let i = 0; i <= n; i++) el('circle', { cx: x0 + (x1 - x0) * i / n, cy: y, r: h * (.55 + .25 * Math.abs(Math.sin(i * 1.7))), fill: '#fff' }, s);
    return s;
  }
  // cloud swirls on a planet (drawn inside the planet's land group, so they turn with it)
  function cloudsOn(p, cx, cy, r) {
    const sw = [[-1.3, -.55, .5, .07], [-.6, -.62, .55, .06], [.3, -.7, .6, .07], [1.1, -.5, .45, .06], [-1.1, -.1, .6, .08], [-.2, .05, .35, .06],
      [.6, -.18, .5, .07], [1.5, .1, .4, .07], [-1.5, .4, .45, .07], [-.5, .5, .55, .08], [.5, .42, .4, .06], [1.2, .62, .5, .07], [0, .85, .7, .06], [-.9, .85, .4, .05], [.2, -.35, .3, .05]];
    for (const [dx, dy, a, b] of sw) {
      el('ellipse', { cx: cx + dx * r, cy: cy + dy * r, rx: a * r, ry: b * r * 1.6, fill: '#fff', opacity: .82, transform: `rotate(${(dx * 9).toFixed(1)} ${cx + dx * r} ${cy + dy * r})` }, p);
      el('ellipse', { cx: cx + (dx + .25) * r, cy: cy + (dy + .05) * r, rx: a * r * .5, ry: b * r, fill: '#fff', opacity: .7 }, p);
    }
  }
  const CLOUDY = { ...BODY.earth, draw: (p, cx, cy, r) => { earthSurf(p, cx, cy, r); cloudsOn(p, cx, cy, r); } };
  // a small flat satellite (no markings): body, two panels, a dish; lit from the right
  function satellite(p, x, y, s = 1) {
    const sg = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    for (const sx of [-1, 1]) {
      const pg = g(sg, { transform: `translate(${sx * 95} 0)` });
      el('rect', { x: -60, y: -26, width: 120, height: 52, rx: 6, fill: sx < 0 ? '#2b4fb8' : '#3f6fe8' }, pg);
      for (let i = 1; i < 4; i++) el('line', { x1: -60 + i * 30, y1: -26, x2: -60 + i * 30, y2: 26, stroke: '#9ec0ff', 'stroke-width': 2, opacity: .6 }, pg);
      el('line', { x1: -60, y1: 0, x2: 60, y2: 0, stroke: '#9ec0ff', 'stroke-width': 2, opacity: .6 }, pg);
    }
    el('rect', { x: -38, y: -38, width: 76, height: 76, rx: 10, fill: '#cfc9f2' }, sg);
    el('rect', { x: -38, y: -38, width: 34, height: 76, rx: 10, fill: '#8e86c9' }, sg);
    el('circle', { cx: 0, cy: 50, r: 14, fill: '#ece9ff' }, sg);
    return sg;
  }
  // a "?" count pill that pulses (no number is ever claimed)
  function askPill(t0, t1) {
    const d = pill('clouds: ?', C.pink, 540, 210, t0, t1, { size: 48 });
    K.upd(t => { if (t >= t0 && t < t1) d.lastChild.style.display = 'inline-block', d.lastChild.style.transform = `scale(${(1 + .06 * Math.sin(t * 9)).toFixed(3)})`; });
    return d;
  }

  // ---- S1 (and the loop): Earth with drifting clouds; "clouds: ?" ----
  const EC = [540, 640], ER = 360;
  function s1(c, t0, t1) {
    const E = planet(c, EC[0], EC[1], ER, CLOUDY);
    const land = rig(E.land, 0, 0); mv(land, { x: -70 }, t0, t1 - t0 + .3, 'none');
    return E;
  }
  {
    const T1 = L(1), { c, cam: cm } = scene(0, T1);
    s1(c, 0, T1);
    mv(cm, cam(540, 640, 1.06, 540, 640), 0, T1, 'sine.inOut');
    askPill(Math.max(1.0, at('floating')), T1 + .1);   // labels never before 1.0 s (hooks.md section 6)
    ping(c, EC[0] + 120, EC[1] - 150, 30, 160, '#ffffff', at('floating'), .7, 5);
  }

  // ---- S2: a satellite sweeps over the whole planet ----
  {
    const T0 = L(1), T1 = L(2), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 700] });
    const E = planet(c, 540, 760, 300, CLOUDY);
    const land = rig(E.land, 0, 0); mv(land, { x: -60 }, T0, T1 - T0, 'none');
    const band = el('rect', { x: 165, y: 440, width: 110, height: 640, rx: 20, fill: '#7ff0ff', opacity: .22 }, c);
    const br = rig(band, 220, 760); K.show(band, at('photograph'), T1 + .2);
    mv(br, { x: 520 }, at('photograph'), at('easy', 1, true) - at('photograph'), 'sine.inOut');
    const sat = g(c); satellite(sat, 220, 370, .9);
    const sr = rig(sat, 220, 370, { x: -400 }); mv(sr, { x: 0 }, T0 + .05, .6, 'back.out(1.3)'); mv(sr, { x: 520 }, at('photograph'), at('easy', 1, true) - at('photograph'), 'sine.inOut');
    pill('Whole planet, every 1-2 days', C.teal, 540, 1400, at('whole') - .05, T1);
  }

  // ---- S3: size: a tiny puff, then a sheet that runs off the frame ----
  {
    const T0 = L(2), T1 = L(4), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    const puff = g(c); cloud(puff, 200, 760, .32); pop(puff, 200, 760, T0 + .1, 0, .45);
    const sh = g(c); sheet(sh, 330, 1300, 560, 90); slideIn(sh, 700, 560, at('sheets') - .25, 900, 0, .7);
    mv(cm, cam(200, 760, 2.4, 540, 760), T0, .01);
    mv(cm, cam(540, 700, 1, 540, 700), at('measured') + .1, at('sheets') - at('measured'), 'power2.inOut');
    pill('0.1 km', C.violet, 200, 920, at('puffs') - .05, T1);
    pill('thousands of km', C.pink, 740, 420, at('thousands') - .05, T1);
    pill('range measured', '#3b3285', 540, 1360, at('range') - .05, T1, { size: 34 });
  }

  // ---- S4: the small ones far outnumber the big ones ----
  {
    const T0 = L(4), T1 = L(5), { c } = scene(T0, T1, { enter: 'fade', bg: 'sky' });
    const big = g(c); cloud(big, 270, 640, 1.25); slideIn(big, 270, 640, T0 + .05, -700, 0, .6);
    const tA = at('small') - .1, tB = at('ones', 2, true);
    let k = 0;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) {
      const x = 610 + i * 90 + (j % 2) * 40, y = 320 + j * 88, s = .15 + .07 * ((i * 7 + j * 3) % 4) / 3, sp = g(c);
      cloud(sp, x, y, s); pop(sp, x, y, tA + (k++ % 40) * (tB - tA) / 40, 0, .3);
    }
    pill('Small ones: most numerous', C.teal, 540, 1380, at('outnumber') - .05, T1);
  }

  // ---- S5: sharper cameras find smaller clouds, and more of them ----
  {
    const T0 = L(5), T1 = L(6), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 700], bg: 'sky' });
    const P = [540, 700];
    cloud(c, P[0] - 160, P[1] - 60, .5); cloud(c, P[0] + 170, P[1] + 90, .42);
    const lv = [[at('finding'), .16, 120], [at('smaller'), .07, 60], [at('greater'), .03, 28]];
    lv.forEach(([t, s, sp], li) => {
      const n = 4 + li * 3;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = P[0] - sp * n / 2 + i * sp + ((j * 13 + i * 7) % 5) * sp * .08, y = P[1] - sp * n / 2 + j * sp + ((i * 11) % 3) * sp * .1;
        if ((i + j * 2 + li) % 3 === 0) { const pg = g(c); cloud(pg, x, y, s); pop(pg, x, y, t + (i * n + j) * .004, 0, .3); }
      }
    });
    mv(cm, cam(P[0], P[1], 1.5, 540, 700), at('finding') - .1, .6);
    mv(cm, cam(P[0], P[1], 2.6, 540, 700), at('smaller') - .1, .6);
    mv(cm, cam(P[0], P[1], 4.6, 540, 700), at('greater') - .1, .6);
    const vf = g(K.el('g', {}, document.getElementById('fx')));   // screen-fixed viewfinder corners
    for (const [x, y, sx, sy] of [[140, 330, 1, 1], [940, 330, -1, 1], [140, 1010, 1, -1], [940, 1010, -1, -1]]) el('path', { d: `M${x},${y + sy * 70} L${x},${y} L${x + sx * 70},${y}`, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: .85 }, vf);
    K.show(vf, T0, T1 + .1);
    pill('Sharper camera', C.violet, 540, 1380, at('sharper') - .05, at('greater') - .1, { out: true });
    pill('More, smaller clouds', C.pink, 540, 1380, at('greater') - .05, T1);
  }

  // ---- S6: one cloud; its edge spreads into a twilight zone tens of km wide ----
  const CC = [540, 640];
  function bigCloud(c) { return cloud(c, CC[0], CC[1], 1.6); }
  {
    const T0 = L(6), T1 = L(9), { c, cam: cm } = scene(T0, T1, { enter: 'wipe', bg: 'sky' });
    const halo = g(c), dots = [];
    for (let i = 0; i < 160; i++) {
      const a = i * 2.39996, rr = 240 + 520 * Math.sqrt(((i * 37) % 160) / 160), x = CC[0] + Math.cos(a) * rr * 1.25, y = CC[1] + Math.sin(a) * rr * .7;
      dots.push([el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (5 + (i % 4) * 3), fill: '#ffffff', opacity: 0 }, halo), rr]);
    }
    const tZ = at('twilight') - .1, tR = at('reaches');
    for (const [d, rr] of dots) { const q = (rr - 240) / 520, t = (q < .45 ? tZ + q * 1.6 : tR + (q - .45) * 2); K.tl.fromTo(d, { opacity: 0 }, { opacity: .8 - .45 * q, duration: .3, immediateRender: false }, t); }
    bigCloud(c);
    ping(c, CC[0], CC[1] - 20, 200, 330, '#ffffff', at('edge'), .7, 6);
    mv(cm, cam(540, 640, 1.15, 540, 640), T0, .01);
    mv(cm, cam(540, 640, .8, 540, 640), tR - .1, 1.2, 'power2.inOut');
    pill('Twilight zone', C.violet, 540, 260, at('twilight') - .05, T1);
    K.arrow(c, 800, 900, 1010, 900, at('tens'), { col: C.yellow, w: 9 });
    pill('tens of km', C.pink, 760, 1000, at('tens') - .05, T1);
  }

  // ---- S7: an outline tries to trace the edge and keeps shifting ----
  {
    const T0 = L(9), T1 = L(10), { c } = scene(T0, T1, { enter: 'fade', bg: 'sky' });
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, rr = 260 + 380 * ((i * 53) % 90) / 90; el('circle', { cx: CC[0] + Math.cos(a) * rr * 1.25, cy: CC[1] + Math.sin(a) * rr * .7, r: 5 + (i % 4) * 3, fill: '#fff', opacity: .7 - .4 * (rr - 260) / 380 }, c); }
    bigCloud(c);
    const ol = el('ellipse', { cx: CC[0], cy: CC[1] - 10, rx: 290, ry: 150, fill: 'none', stroke: C.yellow, 'stroke-width': 7, 'stroke-dasharray': '22 16', opacity: 0 }, c);
    const tA = at('line');
    K.tl.fromTo(ol, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, tA - .3);
    K.upd(t => { if (t < tA - .3 || t > T1 + .2) return; const q = t - tA; ol.setAttribute('rx', (330 + 90 * Math.sin(q * 5.1)).toFixed(1)); ol.setAttribute('ry', (180 + 60 * Math.sin(q * 3.7 + 1)).toFixed(1)); ol.setAttribute('stroke-dashoffset', (q * 80).toFixed(1)); });
    pill('Where does it stop?', C.teal, 540, 1380, at('stops') - .3, T1);
  }

  // ---- S8: what is measured instead: cover; a gauge ring fills to about two-thirds ----
  {
    const T0 = L(10), T1 = L(12), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 640] });
    const R = 420, CIRC = 2 * Math.PI * R;
    el('circle', { cx: 540, cy: 700, r: R, fill: 'none', stroke: '#3b3285', 'stroke-width': 26, opacity: .8 }, c);
    const ring = el('circle', { cx: 540, cy: 700, r: R, fill: 'none', stroke: '#ffffff', 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-dasharray': `0 ${CIRC}`, transform: 'rotate(-90 540 700)' }, c);
    const E = planet(c, 540, 700, 330, CLOUDY); const land = rig(E.land, 0, 0); mv(land, { x: -60 }, T0, T1 - T0, 'none');
    const tA = at('cover') - .1, tB = at('twothirds') + .15, v = { q: 0 };
    K.tl.fromTo(v, { q: 0 }, { q: .67, duration: tB - tA, ease: 'power1.inOut', immediateRender: false, onUpdate: () => ring.setAttribute('stroke-dasharray', `${(v.q * CIRC).toFixed(1)} ${CIRC}`) }, tA);
    pill('Cloud cover', C.teal, 540, 210, at('cover') - .1, T1);
    counter(540, 1380, at('satellite') - .05, T1, 0, 67, at('satellite'), tB, x => '≈ ' + Math.round(x) + '%', C.pink);
  }

  // ---- S9: where the cover comes from: giant sheets about half, small clouds about a seventh ----
  {
    const T0 = L(12), T1 = L(14), { c } = scene(T0, T1, { enter: 'wipe' });
    const X0 = 90, W = 900, Y = 820, H = 90;
    el('rect', { x: X0, y: Y, width: W, height: H, rx: 24, fill: '#3b3285' }, c);
    const seg = (x, w, col, t, d) => { const r = el('rect', { x, y: Y, width: 0, height: H, rx: 20, fill: col }, c); K.tl.fromTo(r, { attr: { width: 0 } }, { attr: { width: w }, duration: d, ease: 'power2.out', immediateRender: false }, t); return r; };
    seg(X0, W * .5, '#ffffff', at('biggest') - .05, .7);
    seg(X0 + W * .85, W * .15, C.yellow, at('swarms') - .05, .6);
    const sh = g(c); sheet(sh, 110, 520, 560, 80); slideIn(sh, 300, 560, at('sheets', 2) - .25, -800, 0, .6);
    let k = 0; const tS = at('swarms'), tE = at('small', 2, true) + .6;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = X0 + W * .8 + i * 34 + (j % 2) * 16, y = 510 + j * 52, pg = g(c); cloud(pg, x, y, .1); pop(pg, x, y, tS + (k++) * (tE - tS) / 16, 0, .25); }
    pill('> 200 km wide', C.violet, 320, 430, at('200') - .05, T1);
    pill('≈ 50%', C.pink, 320, 1000, at('share') - .05, T1);
    pill('< 10 km', C.violet, 880, 430, at('small', 2) - .05, T1);
    pill('≈ 15%', C.teal, 880, 1000, at('seventh') - .1, T1);
    pill('share of all cloud cover', '#3b3285', 540, 1380, at('share') + .2, T1, { size: 34 });
  }

  // ---- S10 loop: back to the first picture; the count stays a question as the camera pushes in ----
  {
    const T0 = L(14), { c, cam: cm } = scene(T0, END, { enter: 'zoom', focus: [540, 700] });
    s1(c, T0, END);
    askPill(at('number') - .1, END + 1);
    mv(cm, cam(EC[0], EC[1], 1.18, 540, 630), at('closely') - .2, END - at('closely') + .2, 'power2.inOut');
  }
})();
