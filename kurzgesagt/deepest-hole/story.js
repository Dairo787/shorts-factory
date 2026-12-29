// Explainer Atlas "How Deep Is the Deepest Hole Humans Ever Drilled?" (engine: kurzgesagt/engine/k.js). Every time is
// anchored to a narration word or line start. Frame 0..1080 x 0..1920; labels stay out of the caption band 1060-1240.
// Light from the right on every object (dark faces left). No flags, insignia or logos.
'use strict';
(() => {
  const { at, lineStart: L, el, g, rig, mv, cam, fade, pop, slideIn, twinkle, ping, planet, BODY, pill, counter, scene, C, tl, show } = K;
  const END = K.dur;
  K.emph('arctic', 'twice', 'water', 'millimetre');

  const ROCK = ['#7a4a35', '#6b3f2a', '#5c3424', '#4d2b1f', '#3f2319'];

  // ---- local drawings ----
  function derrick(p, x, y, s = 1, lampOn = true) {       // a flat drill tower, base centre (x,y); returns {g, lamp}
    const d = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('rect', { x: -70, y: -40, width: 140, height: 40, rx: 6, fill: '#4b3f9e' }, d);          // cabin
    el('rect', { x: 0, y: -40, width: 70, height: 40, rx: 6, fill: '#6f63d6' }, d);             // lit right half
    el('path', { d: 'M-46,-40 L-8,-250 L8,-250 L46,-40 Z', fill: 'none', stroke: '#9b92e6', 'stroke-width': 9, 'stroke-linejoin': 'round' }, d);
    el('path', { d: 'M8,-250 L46,-40', stroke: '#d6d1ff', 'stroke-width': 9, 'stroke-linecap': 'round' }, d);
    for (const [y0, y1] of [[-80, -130], [-130, -180], [-180, -225]]) {
      const w0 = 46 - (-40 - y0) * 38 / 210, w1 = 46 - (-40 - y1) * 38 / 210;
      el('path', { d: `M${-w0},${y0} L${w1},${y1} M${w0},${y0} L${-w1},${y1}`, stroke: '#8a80dc', 'stroke-width': 5 }, d);
    }
    el('rect', { x: -16, y: -268, width: 32, height: 20, rx: 5, fill: '#d6d1ff' }, d);
    el('line', { x1: 0, y1: -250, x2: 0, y2: 0, stroke: '#2a2160', 'stroke-width': 5 }, d);   // drill string
    const lamp = el('circle', { cx: 0, cy: -276, r: 9, fill: lampOn ? '#ffc93b' : '#5a5290' }, d);
    return { g: d, lamp };
  }
  function rockStrip(p, top, { x0 = -200, x1 = 1280, bottom = 2600, layers = 5 } = {}) {   // cut-away rock with a grass edge
    const grp = g(p), h = (bottom - top) / layers;
    for (let i = 0; i < layers; i++) el('rect', { x: x0, y: top + i * h, width: x1 - x0, height: h + 2, fill: ROCK[i % ROCK.length] }, grp);
    for (let i = 0; i < 18; i++) el('ellipse', { cx: (x0 + K.rnd() * (x1 - x0)).toFixed(0), cy: (top + 60 + K.rnd() * (bottom - top - 80)).toFixed(0), rx: (10 + K.rnd() * 26).toFixed(0), ry: (6 + K.rnd() * 12).toFixed(0), fill: '#2a1712', opacity: .25 }, grp);
    el('rect', { x: x0, y: top - 14, width: x1 - x0, height: 18, rx: 8, fill: '#3fd28f' }, grp);
    el('rect', { x: x0, y: top - 14, width: x1 - x0, height: 6, rx: 3, fill: '#8af0bd' }, grp);
    return grp;
  }
  function holeLine(p, x, top, w, col = '#120a3a') {      // a growing hole; returns the rect and a setter for its depth
    const r = el('rect', { x: x - w / 2, y: top, width: w, height: 0, fill: col }, p);
    return { r, set: d => r.setAttribute('height', Math.max(0, d).toFixed(1)) };
  }
  function grow(hl, from, to, t, d, ease = 'power1.inOut') {
    const v = { v: from }; hl.set(from);
    tl.fromTo(v, { v: from }, { v: to, duration: Math.max(.05, d), ease, immediateRender: false, onUpdate: () => hl.set(v.v) }, t);
  }
  function bit(p, x, y, s = 1) {                           // a drill bit pointing down, tip at (x,y)
    const b = g(p, { transform: `translate(${x} ${y}) scale(${s})` });
    el('path', { d: 'M-16,-40 L16,-40 L10,-6 L0,4 L-10,-6 Z', fill: '#c9c3f2' }, b);
    el('path', { d: 'M0,-40 L16,-40 L10,-6 L0,4 Z', fill: '#efecff' }, b);
    el('rect', { x: -6, y: -90, width: 12, height: 52, fill: '#8a80dc' }, b);
    return b;
  }
  const chunk = (p, x, y, s) => el('path', { d: `M${x},${y} l${s},${-s * .4} l${s * .5},${s * .9} l${-s * .9},${s * .5}Z`, fill: '#a26a4f' }, p);

  // ---- S1 (and the loop): a strip of rock, a small rig, a thin hole sinking down ----
  function s1(c, t0, t1) {
    rockStrip(c, 620);
    derrick(c, 540, 620, 1);
    const hl = holeLine(c, 540, 620, 12);
    grow(hl, 120, 980, t0, t1 - t0, 'power1.out');
    const tip = g(c); el('circle', { cx: 540, cy: 0, r: 9, fill: '#fff' }, tip); el('circle', { cx: 540, cy: 0, r: 22, fill: '#fff', opacity: .25 }, tip);
    K.upd(t => { const h = Number(hl.r.getAttribute('height')); tip.setAttribute('transform', `translate(0 ${620 + h})`); });
    return hl;
  }
  {
    const T1 = L(1), { c } = scene(0, T1);
    s1(c, 0, T1);
    twinkle(c, 540, 1500, 30, at('drilled') + .05, '#ffffff');
    pill('?', C.pink, 760, 420, Math.max(1.1, at('hole')), T1, { out: true, size: 52 });
  }

  // ---- S2: Earth from space; a pin pops on the far north (Kola Peninsula), 1970 ----
  {
    const T0 = L(1), T1 = L(2), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 760] });
    planet(c, 540, 760, 330, BODY.earth);
    const pin = g(c); el('path', { d: 'M640,470 c-26,0 -40,-20 -40,-38 c0,-24 18,-40 40,-40 c22,0 40,16 40,40 c0,18 -14,38 -40,38 Z', fill: C.pink }, pin);
    el('path', { d: 'M640,470 L628,452 L652,452 Z', fill: C.pink }, pin); el('circle', { cx: 640, cy: 432, r: 14, fill: '#fff' }, pin);
    pop(pin, 640, 470, at('north') - .05, 0, .45);
    ping(c, 640, 470, 10, 90, '#ffffff', at('arctic'), .6, 5);
    pill('Kola Peninsula', C.teal, 640, 260, at('arctic') - .05, T1);
    pill('1970', C.violet, 300, 1000, at('started') - .05, T1);
    mv(cm, cam(600, 600, 1.15, 540, 760), T0 + .3, T1 - T0, 'sine.inOut');
  }

  // ---- S3: how wide: the hole beside a person, to scale (3 px per cm: 170 cm person, 23 cm hole) ----
  {
    const T0 = L(2), T1 = L(3), { c } = scene(T0, T1, { enter: 'wipe' });
    const GY = 960;
    rockStrip(c, GY, { bottom: 2200 });
    const pg = g(c); K.person(pg, 330, GY, 510 / 1.01, { shirt: C.teal });
    slideIn(pg, 330, GY, T0 + .05, -500, 0, .6);
    const hw = 69, hx = 680;
    el('rect', { x: hx - hw / 2, y: GY - 4, width: hw, height: 1300, fill: '#120a3a' }, c);
    el('rect', { x: hx - hw / 2, y: GY - 4, width: 12, height: 1300, fill: '#000', opacity: .3 }, c);
    const ar = g(c); el('path', { d: `M${hx - hw / 2},${GY - 60} L${hx + hw / 2},${GY - 60}`, stroke: C.yellow, 'stroke-width': 6 }, ar);
    el('path', { d: `M${hx - hw / 2 + 14},${GY - 72} L${hx - hw / 2},${GY - 60} L${hx - hw / 2 + 14},${GY - 48} M${hx + hw / 2 - 14},${GY - 72} L${hx + hw / 2},${GY - 60} L${hx + hw / 2 - 14},${GY - 48}`, stroke: C.yellow, 'stroke-width': 6, fill: 'none' }, ar);
    pop(ar, hx, GY - 60, at('only') - .05, 0, .35);
    pill('≈ 23 cm', C.pink, 760, 760, at('23') - .05, T1);
  }

  // ---- S4: years of drilling: the bit grinds down through the layers; a year counter to about 20 ----
  {
    const T0 = L(3), T1 = L(4), { c } = scene(T0, T1, { enter: 'fade' });
    rockStrip(c, 420, { bottom: 2200 });
    derrick(c, 540, 420, .8);
    const hl = holeLine(c, 540, 420, 40);
    const tA = at('turning') - .1, tB = T1 - .05;
    grow(hl, 120, 560, tA, tB - tA);
    const b = g(c); bit(b, 540, 0, 1.2);
    K.upd(() => { const h = Number(hl.r.getAttribute('height')); b.setAttribute('transform', `translate(0 ${420 + h})`); });
    for (let i = 0; i < 6; i++) { const q = i / 6, t = tA + q * (tB - tA); const ch = g(c); chunk(ch, 560 + (i % 2 ? 30 : -70), 0, 16); K.upd(tt => { const h = Number(hl.r.getAttribute('height')); ch.setAttribute('transform', `translate(0 ${420 + h - 10})`); ch.setAttribute('opacity', tt > t && tt < t + .5 ? 1 - (tt - t) * 2 : 0); }); }
    counter(800, 300, T0 + .05, T1, 0, 20, at('about') - .1, at('years', 1, true), v => '≈ ' + Math.round(v) + ' years', C.violet);
  }

  // ---- S5: the record: the camera rides down the hole; a depth counter to 12,262 m (0.4 px per m) ----
  {
    const T0 = L(4), T1 = L(5), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 600] });
    const TOP = 500, PX = .4, BOT = TOP + 12262 * PX;
    rockStrip(c, TOP, { bottom: BOT + 1600, layers: 9 });
    derrick(c, 540, TOP, .8);
    el('rect', { x: 534, y: TOP, width: 12, height: BOT - TOP, fill: '#120a3a' }, c);
    for (let km = 2; km <= 12; km += 2) {
      const y = TOP + km * 1000 * PX;
      el('line', { x1: 470, y1: y, x2: 520, y2: y, stroke: '#ffffff', 'stroke-width': 4, opacity: .6 }, c);
      K.label(c, 455, y + 14, km + ' km', { size: 38, anchor: 'end', opacity: .8 });
    }
    el('circle', { cx: 540, cy: BOT, r: 14, fill: '#fff' }, c);
    el('circle', { cx: 540, cy: BOT, r: 34, fill: '#fff', opacity: .25 }, c);
    const tA = at('bottom') - .1, tB = at('down', 1, true);
    mv(cm, cam(540, 800, 1, 540, 800), T0, .01, 'none');
    mv(cm, cam(540, BOT, 1, 540, 760), tA, tB - tA, 'power2.inOut');
    counter(540, 300, T0 + .05, T1, 0, 12262, tA, tB, v => Math.round(v).toLocaleString('en-US') + ' m', C.teal, { ease: 'power2.inOut' });
  }

  // ---- S6: deeper than the ocean's deepest point: two bars, true ratio (0.05 px per m) ----
  {
    const T0 = L(5), T1 = L(6), { c } = scene(T0, T1, { enter: 'wipe' });
    const SY = 420, PX = .05, dT = 10935 * PX, dH = 12262 * PX;
    el('rect', { x: 120, y: SY, width: 360, height: dT + 60, fill: '#0a3a6b' }, c);                      // ocean column
    el('path', { d: `M120,${SY + 250} L240,${SY + 270} L292,${SY + dT} L308,${SY + dT} L360,${SY + 270} L480,${SY + 250} L480,${SY + dT + 60} L120,${SY + dT + 60} Z`, fill: '#3f2319' }, c);  // trench walls
    el('rect', { x: 100, y: SY - 6, width: 400, height: 12, rx: 6, fill: '#5fdcff' }, c);
    el('rect', { x: 600, y: SY, width: 360, height: dH + 60, fill: '#6b3f2a' }, c);                      // rock column
    el('rect', { x: 580, y: SY - 12, width: 400, height: 16, rx: 8, fill: '#3fd28f' }, c);
    derrick(c, 780, SY, .45);
    const hl = holeLine(c, 780, SY, 10); grow(hl, 0, dH, T0 + .1, at('deeper') - T0 + .2);
    const lv = el('line', { x1: 260, y1: SY + dT, x2: 900, y2: SY + dT, stroke: '#ffffff', 'stroke-width': 4, 'stroke-dasharray': '10 12', opacity: 0 }, c);
    fade(lv, 0, .8, at('deeper'), .3);
    pill('≈ 10,935 m', '#2f8cff', 300, 300, at('oceans') - .05, T1);
    pill('12,262 m', C.teal, 780, 300, T0 + .15, T1);
  }

  // ---- S8: hot: the bottom glows; pills for expected and measured temperatures ----
  {
    const T0 = L(6), T1 = L(7), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 900] });
    const rk = g(c); el('rect', { x: -200, y: -200, width: 1480, height: 2400, fill: '#4d2b1f' }, rk);
    const glow = el('circle', { cx: 540, cy: 860, r: 420, fill: '#ff8a3d', opacity: 0, filter: 'url(#glow)' }, c);
    fade(glow, 0, .55, at('rock', 2) - .1, at('twice') - at('rock', 2) + .3);
    el('rect', { x: 500, y: -200, width: 80, height: 1060, fill: '#120a3a' }, c);
    const b = g(c); bit(b, 540, 860, 1.6);
    const th = g(c, { transform: 'translate(880 0)' });
    el('rect', { x: -30, y: 330, width: 60, height: 560, rx: 30, fill: '#e9e6ff' }, th);
    el('circle', { cx: 0, cy: 920, r: 56, fill: '#ff4d6d' }, th);
    const fill = el('rect', { x: -16, y: 880, width: 32, height: 0, rx: 16, fill: '#ff4d6d' }, th);
    const tA = at('near') - .05, tB = at('twice', 1, true);
    tl.fromTo(fill, { attr: { y: 880, height: 0 } }, { attr: { y: 380, height: 500 }, duration: tB - tA, ease: 'power1.inOut', immediateRender: false }, tA);
    pill('180 °C at 10 km', C.orange, 330, 360, at('rock', 2) - .05, T1, { size: 38 });
    pill('212 °C near 12 km', C.red, 330, 480, at('twice') - .05, T1, { size: 38 });
    pill('expected ≈ 120 °C at 12 km', C.violet, 360, 1000, at('expected') - .05, T1, { size: 38 });
  }

  // ---- S9: cracked rock soaked in water ----
  {
    const T0 = L(7), T1 = L(8), { c, cam: cm } = scene(T0, T1, { enter: 'wipe' });
    const rk = g(c); el('rect', { x: -200, y: -200, width: 1480, height: 2400, fill: '#5c3424' }, rk);
    el('rect', { x: 505, y: -200, width: 70, height: 1150, fill: '#120a3a' }, c);
    bit(c, 540, 950, 1.4);
    const cracks = [
      'M505,520 L420,560 L360,520 L250,600 L150,580', 'M575,640 L660,610 L720,680 L840,650 L940,720',
      'M505,820 L430,860 L330,820 L220,900', 'M575,420 L650,390 L760,440 L900,400', 'M575,900 L680,940 L800,900 L930,960'];
    cracks.forEach((d, i) => {
      const pth = el('path', { d, fill: 'none', stroke: '#1d0f0b', 'stroke-width': 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, c);
      pth.setAttribute('stroke-dasharray', '900 900'); pth.setAttribute('stroke-dashoffset', 900);
      tl.fromTo(pth, { attr: { 'stroke-dashoffset': 900 } }, { attr: { 'stroke-dashoffset': 0 }, duration: .5, ease: 'power2.out', immediateRender: false }, at('cracked') - .1 + i * .08);
      const wpt = el('path', { d, fill: 'none', stroke: '#2fe6ff', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }, c);
      fade(wpt, 0, .95, at('water') + i * .07, .35);
    });
    for (const [x, y] of [[360, 520], [250, 600], [720, 680], [840, 650], [330, 820], [760, 440], [800, 900]]) {
      const d = g(c); el('path', { d: `M${x},${y - 26} C${x + 16},${y - 4} ${x + 16},${y + 14} ${x},${y + 14} C${x - 16},${y + 14} ${x - 16},${y - 4} ${x},${y - 26} Z`, fill: '#5fdcff' }, d);
      el('circle', { cx: x + 5, cy: y + 2, r: 4, fill: '#fff', opacity: .8 }, d);
      pop(d, x, y, at('water') + .1 + (x % 7) * .03, 0, .35);
    }
    pill('about 7–12 km down', C.teal, 540, 250, at('cracked') - .05, T1);
    mv(cm, cam(540, 700, 1.08, 540, 700), T0, T1 - T0, 'sine.inOut');
  }

  // ---- S10: the drilling stops; still the deepest ----
  {
    const T0 = L(8), T1 = L(9), { c } = scene(T0, T1, { enter: 'fade' });
    rockStrip(c, 900, { bottom: 2200 });
    const on = derrick(c, 540, 900, 1.9, true);
    el('rect', { x: 532, y: 900, width: 16, height: 1300, fill: '#120a3a' }, c);
    const halo = el('circle', { cx: 540, cy: 900 - 276 * 1.9, r: 50, fill: '#ffc93b', opacity: .45, filter: 'url(#glowS)' }, c);
    const off = at('stopped');
    tl.set(on.lamp, { attr: { fill: '#5a5290' } }, off); tl.set(halo, { opacity: 0 }, off);
    pill('1992', C.violet, 260, 330, off - .05, T1);
    pill('still the deepest', C.teal, 760, 1000, at('since') - .25, T1);
  }

  // ---- S12: the crust: the hole is a short line at the top (crust drawn 36 km thick, schematic; 15 px per km) ----
  {
    const T0 = L(9), T1 = L(10), { c, cam: cm } = scene(T0, T1, { enter: 'zoom', focus: [540, 400] });
    const TOP = 380, PX = 15, CR = TOP + 36 * PX, H = TOP + 12.262 * PX;
    el('rect', { x: -100, y: CR, width: 1280, height: 1600, fill: '#ff8a3d' }, c);
    el('rect', { x: -100, y: CR, width: 1280, height: 1600, fill: '#c2410c', opacity: .35 }, c);
    el('rect', { x: -100, y: TOP, width: 1280, height: CR - TOP, fill: '#6b3f2a' }, c);
    el('rect', { x: -100, y: TOP - 12, width: 1280, height: 16, rx: 8, fill: '#3fd28f' }, c);
    el('rect', { x: 536, y: TOP, width: 8, height: 0, fill: '#120a3a' }, c);
    const hl = holeLine(c, 540, TOP, 8); hl.set(H - TOP); derrick(c, 540, TOP, .12);
    mv(cm, cam(540, (TOP + H) / 2, 3.2, 540, 600), T0, .01, 'none');
    mv(cm, cam(540, 960, 1, 540, 960), T0 + .2, at('short') - T0 + .2, 'power2.inOut');
    el('circle', { cx: 540, cy: H, r: 8, fill: '#fff' }, c);
    const ar = K.arrow(c, 860, TOP + 20, 860, CR - 10, at('short'), { col: C.yellow, w: 8, d: .5, head: 26 });
    pill('crust', C.violet, 860, 260, at('crust') - .3, T1);
    pill('hole ≈ 12 km', C.teal, 300, 520, at('short'), T1, { size: 36 });
    pill('mantle', '#c2410c', 540, 1010, at('bottom', 3) - .05, T1, { size: 36 });
  }

  // ---- S13: thousands of km: a cut-away Earth, 6,371 km to the centre ----
  {
    const T0 = L(10), T1 = L(11), { c } = scene(T0, T1, { enter: 'zoom', focus: [540, 340] });
    const X = 540, Y = 700, R = 380;
    planet(c, X, Y, R, BODY.earth);
    const wedge = g(c);
    const sector = (r, col) => el('path', { d: `M${X},${Y} L${X + r},${Y} A${r},${r} 0 0 1 ${X},${Y + r} Z`, fill: col }, wedge);
    // layers to NASA's proportions: outer core edge (1,221 + 2,300) / 6,371 = 0.55 R, inner core 1,221 / 6,371 = 0.19 R; crust band schematic (true 30-40 km is about 2 px)
    sector(R, '#6b3f2a'); sector(R * .99, '#ff8a3d'); sector(R * .55, '#ffb43b'); sector(R * .19, '#ffe49a');
    pop(wedge, X, Y, at('below') - .05, 0, .45);
    K.arrow(c, X, Y - R + 6, X, Y - 20, at('thousands') - .2, { col: '#fff', w: 8, d: .7, head: 26 });
    el('circle', { cx: X, cy: Y - R, r: 6, fill: '#fff' }, c);
    pill('6,371 km to the centre', C.teal, 540, 230, at('thousands') - .05, T1, { size: 38 });
    pill('hole: 0.19%', C.pink, 860, 330, at('planet') - .05, T1, { size: 36 });
  }

  // ---- S14: shrink Earth to a 1 m ball beside a person (3 px per cm: 300 px ball, 170 cm person) ----
  {
    const T0 = L(11), T1 = L(12), { c } = scene(T0, T1, { enter: 'fade' });
    const GY = 1000;
    el('rect', { x: -100, y: GY, width: 1280, height: 20, rx: 10, fill: '#7a6fd6', opacity: .7 }, c);
    K.person(c, 300, GY, 510 / 1.01, { shirt: C.teal });
    const ball = g(c); planet(ball, 700, GY - 150, 150, BODY.earth);
    const st = rig(ball, 700, GY - 150, { s: 3.2 }); mv(st, { s: 1 }, at('shrink') - .05, .9, 'power3.out');
    const ar = g(c); el('path', { d: `M550,${GY - 340} L850,${GY - 340}`, stroke: C.yellow, 'stroke-width': 6 }, ar);
    el('path', { d: `M566,${GY - 354} L550,${GY - 340} L566,${GY - 326} M834,${GY - 354} L850,${GY - 340} L834,${GY - 326}`, stroke: C.yellow, 'stroke-width': 6, fill: 'none' }, ar);
    pop(ar, 700, GY - 340, at('metre') - .1, 0, .35);
    pill('1 m', C.pink, 700, GY - 430, at('metre') - .05, T1);
  }

  // ---- S15: a magnifier on the ball's skin: the hole is less than a millimetre ----
  const LOOP = at('deep', 2);
  {
    const T0 = L(12), { c } = scene(T0, LOOP, { enter: 'zoom', focus: [700, 700] });
    planet(c, 540, 2300, 1500, BODY.earth);
    const lens = g(c); el('circle', { cx: 540, cy: 800, r: 230, fill: '#ffffff', opacity: .1 }, lens);
    el('circle', { cx: 540, cy: 800, r: 230, fill: 'none', stroke: '#e9e6ff', 'stroke-width': 18 }, lens);
    el('rect', { x: 700, y: 950, width: 40, height: 180, rx: 18, fill: '#b3adf0', transform: 'rotate(-40 720 1040)' }, lens);
    el('rect', { x: 536, y: 800, width: 8, height: 26, fill: '#120a3a' }, lens);
    pop(lens, 540, 800, T0 + .2, 0, .45);
    pill('< 1 mm', C.pink, 540, 420, at('less') - .05, LOOP - .1, { out: true });
  }

  // ---- S16 loop: back to the first composition ----
  {
    const { c } = scene(LOOP, END, { enter: 'zoom', focus: [540, 800] });
    s1(c, LOOP, END + 2);
    pill('1 m Earth: < 1 mm', C.pink, 540, 240, LOOP + .15, END + 1, { size: 38 });
  }
})();
