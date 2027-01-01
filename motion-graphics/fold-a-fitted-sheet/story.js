// How to Fold a Fitted Sheet (motion-graphics-0038). One step per line, one picture per step, numbered header.
'use strict';
(() => {
const { S: SP, DUR, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, lineS, clamp, smooth, ticker, scene, show, cutPop, kword } = M;
const NL = SP.lines.length;
const S = (n) => n > NL ? DUR : lineS('L' + String(n).padStart(2, '0'));
const nm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// aw(line, word, n): start of the n-th "word" inside script line `line` (1-based)
function aw(L, word, n = 1) { let k = 0; for (const x of SP.words) if (x.line === L - 1 && nm(x.w) === nm(word) && ++k === n) return x.s;
  throw new Error(`word "${word}" #${n} not in line ${L}`); }
const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
const op = (id, v) => set(id, { opacity: clamp(v, 0, 1).toFixed(2) });
const ramp = (t, a, d = .35) => smooth((t - a) / d);
const lerp = (a, b, k) => a + (b - a) * k;
const tr = (id, x, y, r = 0, s = 1) => set(id, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})` });
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const GRN = '#5BE38A', OUT = '#4F7FE0', IN = '#A9C1EE', SEAM = '#E9F0FF', SKIN = '#F2C29B', WOOD = '#6B4A2E', WOOD2 = '#8A6240';
const pill = (id, x, y, text, col, o = 0, fs = 36) => { const w = text.length * fs * .56 + 60;
  return `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, fs, text)}</g>`; };
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
function step(n, title, from, icon) {                // one scene per line, with a numbered header on its own backdrop
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".92"/><circle cx="125" cy="375" r="46" fill="${icon ? COR : AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${icon || n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// hand pointing up, fingertips at (0,-40), wrist down at y 110
const hand = (id) => `<g id="${id}"><rect x="-36" y="-40" width="72" height="150" rx="34" fill="${SKIN}" stroke="#C98F66" stroke-width="4"/><ellipse cx="-44" cy="20" rx="15" ry="34" fill="${SKIN}" stroke="#C98F66" stroke-width="4" transform="rotate(-24 -44 20)"/></g>`;
// elastic corner pocket (a cap) centred on (0,0), opening at the bottom; `rings` extra outlines for nested corners
const pocket = (id, col, letter, rings = 0) => `<g id="${id}"><path id="${id}f" d="M-88,44 Q-88,-74 0,-74 Q88,-74 88,44 Q0,62 -88,44Z" fill="${col}" stroke="${SEAM}" stroke-width="5"/>
  ${[...Array(rings)].map((_, i) => `<path d="M${-88 + 14 * (i + 1)},44 Q${-88 + 14 * (i + 1)},${-74 + 14 * (i + 1)} 0,${-74 + 14 * (i + 1)} Q${88 - 14 * (i + 1)},${-74 + 14 * (i + 1)} ${88 - 14 * (i + 1)},44" fill="none" stroke="${SEAM}" stroke-width="4" opacity=".8"/>`).join('')}
  <path d="M-88,44 Q0,62 88,44" stroke="${SEAM}" stroke-width="6" stroke-dasharray="10 8" fill="none"/>${letter ? T(0, 12, 52, letter, NAVY) : ''}</g>`;
// hanging sheet body between top points a..b (y0) down to a wavy hem at y1, spread by `sp`
function hang(xa, xb, y0, y1, sp = 60) {
  const L = xa - sp, R = xb + sp, n = 4, wv = (R - L) / n;
  let d = `M${xa},${y0} L${xb},${y0} L${R},${y1}`;
  for (let i = 0; i < n; i++) { const x0 = R - i * wv, x1 = R - (i + 1) * wv; d += ` Q${((x0 + x1) / 2).toFixed(1)},${(y1 + (i % 2 ? -22 : 22)).toFixed(1)} ${x1.toFixed(1)},${y1}`; }
  return d + ' Z';
}
// folded bundle (top view) centred on (0,0)
const bundle = (id, w, h, col = OUT) => `<g id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="${col}" stroke="${SEAM}" stroke-width="5"/>
  <path d="M${-w / 2 + 16},${-h / 6} H${w / 2 - 16} M${-w / 2 + 16},${h / 6} H${w / 2 - 16}" stroke="${SEAM}" stroke-width="4" opacity=".6"/></g>`;

// ---- L01 intro: a tangled sheet turns into a neat rectangle ----
let c = step(0, '', 1);
add(c, `<path id="blob" d="" fill="${IN}" stroke="${SEAM}" stroke-width="5"/>
 <g id="bw" opacity="1"><path d="M400,640 Q470,600 520,680 M600,560 Q660,640 610,720 M450,800 Q540,760 640,830 M700,700 Q740,760 690,820" stroke="${OUT}" stroke-width="12" fill="none" stroke-linecap="round"/></g>
 <g transform="translate(540 700)" opacity="0" id="neat">${bundle('nb', 420, 260)}</g>`
 + pill('p1a', 540, 470, 'fitted sheet', CYN) + pill('p1b', 540, 930, 'neat rectangle', AMB) + tick('k1', 800, 580));
run(1, (t) => {
  const m = ramp(t, aw(1, 'neat'), .7), pts = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 230 + 45 * Math.sin(i * 2.7 + t * 2.2) + 25 * Math.cos(i * 1.3 - t * 3);
    const rx = lerp(r * Math.cos(a), clamp(r * Math.cos(a), -210, 210), m), ry = lerp(r * Math.sin(a) * .8, clamp(r * Math.sin(a), -130, 130), m);
    pts.push([540 + rx, 700 + ry]); }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)},${((p[1] + q[1]) / 2).toFixed(1)}`; }
  set('blob', { d: d + ' Z', opacity: (1 - m).toFixed(2) }); op('bw', 1 - m); op('neat', m);
  op('p1a', ramp(t, aw(1, 'fitted'))); op('p1b', ramp(t, aw(1, 'rectangle'))); op('k1', ramp(t, aw(1, 'rectangle') + .2));
});

// ---- L02 step 1: inside out, a hand in each corner of one short end ----
c = step(1, 'Inside out, hands in', 2);
add(c, `<path id="b2" d="${hang(300, 780, 580, 985)}" fill="${OUT}" stroke="${SEAM}" stroke-width="5"/>
 <g id="seam2" opacity="0"><path d="M300,660 V940 M780,660 V940" stroke="${SEAM}" stroke-width="5" stroke-dasharray="14 10"/></g>
 <g id="h2a">${hand('h2al')}</g><g id="h2b">${hand('h2bl')}</g>
 <g id="q2a" transform="translate(300 560)">${pocket('pa2', OUT, '')}</g><g id="q2b" transform="translate(780 560)">${pocket('pb2', OUT, '')}</g>
 <path d="M410,690 H670 M430,672 L410,690 L430,708 M650,672 L670,690 L650,708" stroke="${AMB}" stroke-width="7" fill="none" stroke-linecap="round" id="ar2" opacity="0"/>`
 + pill('p2a', 540, 760, 'short end', AMB) + pill('p2b', 540, 880, 'inside out', CYN));
run(2, (t) => {
  const io = ramp(t, aw(2, 'inside'), .5), col = io > .5 ? IN : OUT;
  set('b2', { fill: col }); set('pa2f', { fill: col }); set('pb2f', { fill: col }); op('seam2', io); op('p2b', io);
  const up = ramp(t, aw(2, 'slip'), .8);
  tr('h2a', 300, lerp(780, 590, up)); tr('h2b', 780, lerp(780, 590, up)); op('h2a', ramp(t, aw(2, 'slip') - .2, .3)); op('h2b', ramp(t, aw(2, 'slip') - .2, .3));
  op('ar2', ramp(t, aw(2, 'short'))); op('p2a', ramp(t, aw(2, 'short')));
});

// ---- L03 step 2: hands together, right corner over the left ----
c = step(2, 'Right over left', 3);
add(c, `<path id="b3" d="" fill="${IN}" stroke="${SEAM}" stroke-width="5"/>
 <g id="h3a">${hand('h3al')}</g><g id="q3a">${pocket('pa3', IN, 'L')}</g>
 <g id="h3b">${hand('h3bl')}</g><g id="q3b">${pocket('pb3', IN, 'R')}</g>
 <path id="ar3" d="M720,470 Q610,400 500,470" stroke="${AMB}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0"/><path id="ar3h" d="M528,446 L500,470 L534,482" stroke="${AMB}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0"/>`
 + pill('p3a', 540, 930, 'right over left', AMB) + tick('k3', 760, 700));
run(3, (t) => {
  const g = ramp(t, aw(3, 'together'), .7), k = ramp(t, aw(3, 'tuck') + .15, .8);
  const xa = lerp(300, 460, g), xb = lerp(lerp(780, 620, g), 460, k), yb = 590 - 50 * Math.sin(Math.PI * k);
  tr('q3a', xa, 590); tr('h3a', xa, 620); tr('q3b', xb, yb, 0, 1 + .12 * k); tr('h3b', xb, yb + 30);
  set('pb3f', { fill: k > .9 ? OUT : IN });
  set('b3', { d: hang(Math.min(xa, xb) + 40 - 88, Math.max(xa, xb) - 40 + 88, 620, 985, lerp(70, 160, k)) });
  op('ar3', ramp(t, aw(3, 'right')) * (1 - ramp(t, aw(3, 'left') + .6))); op('ar3h', ramp(t, aw(3, 'right')) * (1 - ramp(t, aw(3, 'left') + .6)));
  op('p3a', ramp(t, aw(3, 'right'))); op('k3', ramp(t, aw(3, 'left') + .3));
});

// ---- L04 step 3: the two hanging corners, tucked the same way ----
c = step(3, 'Other two corners', 4);
add(c, `<path id="b4" d="" fill="${IN}" stroke="${SEAM}" stroke-width="5"/>
 <g transform="translate(540 540) scale(.85)">${hand('h4t')}</g><g transform="translate(540 510)">${pocket('pt4', OUT, '', 1)}</g>
 <circle id="r4a" r="95" fill="none" stroke="${AMB}" stroke-width="6" opacity="0"/><circle id="r4b" r="95" fill="none" stroke="${AMB}" stroke-width="6" opacity="0"/>
 <g id="q4a">${pocket('pa4', IN, '')}</g><g id="q4b">${pocket('pb4', IN, '')}</g>`
 + pill('p4a', 790, 520, 'tucked', CYN, 0, 32) + pill('p4c', 540, 980, 'hanging corners', AMB, 0, 34) + pill('p4b', 800, 700, 'same way', AMB));
run(4, (t) => {
  const g = ramp(t, aw(4, 'tuck'), .8), k = ramp(t, aw(4, 'same'), .7);
  const xa = lerp(lerp(300, 480, g), 540, k), xb = lerp(lerp(780, 600, g), 540, k), y = 850;
  tr('q4a', xa, y, 180, .8); tr('q4b', xb, y + 30 * Math.sin(Math.PI * k), 180, .8 * (1 + .1 * k)); set('pb4f', { fill: k > .9 ? OUT : IN });
  // body: straight sides from the tucked pair at the top down to the two lower corners
  const L = Math.min(xa, xb) - 70, R = Math.max(xa, xb) + 70;
  set('b4', { d: `M462,548 L618,548 L${R},${y - 30} Q${(L + R) / 2},${y - 50} ${L},${y - 30}Z` });
  const pulse = (1 + .06 * Math.sin(t * 9)) * ramp(t, aw(4, 'hanging'), .3) * (1 - g);
  set('r4a', { cx: xa, cy: y + 10, opacity: pulse.toFixed(2) }); set('r4b', { cx: xb, cy: y + 10, opacity: pulse.toFixed(2) });
  op('p4a', ramp(t, S(4) + .2)); op('p4c', ramp(t, aw(4, 'hanging'))); op('p4b', ramp(t, aw(4, 'same')));
});

// ---- L05 step 4: one tucked pair over the other, all four corners on one hand ----
c = step(4, 'All four together', 5);
add(c, `<path id="b5" d="" fill="${IN}" stroke="${SEAM}" stroke-width="5"/>
 <g id="h5a">${hand('h5al')}</g><g id="q5a">${pocket('pa5', OUT, '', 1)}</g>
 <g id="h5b">${hand('h5bl')}</g><g id="q5b">${pocket('pb5', OUT, '', 1)}</g>
 <g id="dots5" opacity="0">${[0, 1, 2, 3].map(i => `<circle id="d5${i}" cx="${420 + i * 80}" cy="930" r="26" fill="${AMB}"/>`).join('')}</g>`
 + pill('p5a', 540, 470 + 0, '4 corners, 1 hand', AMB));
run(5, (t) => {
  const k = ramp(t, aw(5, 'over'), .9), xa = lerp(330, 470, ramp(t, aw(5, 'place'), .6)), xb = lerp(750, xa, k), yb = 640 - 60 * Math.sin(Math.PI * k);
  tr('q5a', xa, 640); tr('h5a', xa, 670); tr('q5b', xb, yb, 0, 1 + .1 * k); tr('h5b', xb, yb + 30); op('h5b', 1 - ramp(t, aw(5, 'over') + .8, .2));
  set('b5', { d: hang(Math.min(xa, xb) - 48, Math.max(xa, xb) + 48, 670, 990, lerp(90, 170, k)) });
  op('dots5', ramp(t, aw(5, 'four'))); [0, 1, 2, 3].forEach(i => op('d5' + i, ramp(t, aw(5, 'four') + i * .12, .2)));
  op('p5a', ramp(t, aw(5, 'four')));
});

// ---- L06 step 5: lay it on a bed or table and smooth it (top view) ----
c = step(5, 'Lay it flat', 6);
add(c, `<rect x="90" y="470" width="900" height="540" rx="26" fill="${WOOD}"/><path d="M90,560 H990 M90,700 H990 M90,840 H990" stroke="${WOOD2}" stroke-width="6" opacity=".6"/>
 <g id="sh6"><rect x="190" y="540" width="700" height="390" rx="30" fill="${IN}" stroke="${SEAM}" stroke-width="5"/>
 ${[0, 1, 2, 3, 4].map(i => `<path id="w6${i}" d="M${250 + i * 130},${590 + (i % 2) * 60} q40,60 10,150 q-30,60 20,130" stroke="${OUT}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/>`).join('')}</g>
 <g id="hd6"><g transform="rotate(90)">${hand('h6l')}</g></g>`
 + pill('p6a', 540, 970, 'bed or table', AMB) + tick('k6', 930, 540));
run(6, (t) => {
  const d = ramp(t, aw(6, 'lay'), .7); set('sh6', { transform: `translate(540 735) scale(${lerp(1.25, 1, d).toFixed(3)}) translate(-540 -735)`, opacity: d.toFixed(2) });
  const sw = ramp(t, aw(6, 'smooth'), 1.2), hx = lerp(150, 930, sw);
  tr('hd6', hx, 735); op('hd6', ramp(t, aw(6, 'smooth') - .2, .2) * (1 - ramp(t, aw(6, 'smooth') + 1.3, .2)));
  [0, 1, 2, 3, 4].forEach(i => op('w6' + i, .7 * (1 - clamp((hx - (250 + i * 130)) / 60, 0, 1))));
  op('p6a', ramp(t, aw(6, 'bed'))); op('k6', ramp(t, aw(6, 'smooth') + 1.2));
});

// ---- L07 step 6: tuck the curved elastic edges in, straight rectangle ----
c = step(6, 'Straighten the edges', 7);
add(c, `<rect x="90" y="470" width="900" height="540" rx="26" fill="${WOOD}"/>
 <rect id="m7" x="230" y="560" width="620" height="320" rx="60" fill="${IN}" stroke="${SEAM}" stroke-width="5"/>
 <g id="f7a"><path d="M230,600 Q230,520 330,520 L750,520 Q850,520 850,600 Z" fill="${IN}" stroke="${SEAM}" stroke-width="5"/><path d="M250,590 Q250,535 330,535 L750,535 Q830,535 830,590" stroke="${AMB}" stroke-width="6" stroke-dasharray="12 9" fill="none"/></g>
 <g id="f7b"><path d="M230,840 Q230,920 330,920 L750,920 Q850,920 850,840 Z" fill="${IN}" stroke="${SEAM}" stroke-width="5"/><path d="M250,850 Q250,905 330,905 L750,905 Q830,905 830,850" stroke="${AMB}" stroke-width="6" stroke-dasharray="12 9" fill="none"/></g>
 <g id="st7" opacity="0"><rect x="230" y="600" width="620" height="240" rx="8" fill="${IN}" stroke="${GRN}" stroke-width="8"/>
 <path d="M246,640 H834 M246,800 H834" stroke="${OUT}" stroke-width="5" opacity=".5"/></g>`
 + pill('p7a', 540, 970, 'curved elastic edge', AMB, 0, 32) + pill('p7b', 540, 970, 'straight rectangle', GRN, 0, 32) + tick('k7', 900, 720));
run(7, (t) => {
  const k = ramp(t, aw(7, 'in'), .9);
  set('f7a', { transform: `translate(0 600) scale(1 ${(1 - 1.6 * k).toFixed(3)}) translate(0 -600)` }); set('f7b', { transform: `translate(0 840) scale(1 ${(1 - 1.6 * k).toFixed(3)}) translate(0 -840)` });
  op('f7a', 1 - ramp(t, aw(7, 'in') + .6, .3)); op('f7b', 1 - ramp(t, aw(7, 'in') + .6, .3)); op('m7', 1 - ramp(t, aw(7, 'straight'), .3));
  op('st7', ramp(t, aw(7, 'straight'), .3)); op('k7', ramp(t, aw(7, 'rectangle')));
  op('p7a', ramp(t, aw(7, 'curved')) * (1 - ramp(t, aw(7, 'straight') - .2, .2))); op('p7b', ramp(t, aw(7, 'straight')));
});

// ---- L08 step 7: thirds, then halves until it fits the shelf ----
c = step(7, 'Fold to size', 8);
const panel = (id, x, col) => `<rect id="${id}" x="${x}" y="520" width="220" height="300" rx="10" fill="${col}" stroke="${SEAM}" stroke-width="5"/>`;
add(c, `<rect x="90" y="470" width="900" height="420" rx="26" fill="${WOOD}"/>
 <g id="g8"><g id="p8m">${panel('r8m', 430, IN)}</g><g id="p8l">${panel('r8l', 210, IN)}</g><g id="p8r">${panel('r8r', 650, IN)}</g>
 <path id="fl8" d="M430,530 V810 M650,530 V810" stroke="${OUT}" stroke-width="5" stroke-dasharray="14 10"/></g>
 <rect x="560" y="975" width="420" height="22" rx="8" fill="${WOOD2}"/><path d="M600,997 V1030 M940,997 V1030" stroke="${WOOD2}" stroke-width="16"/>`
 + pill('p8a', 250, 940, 'thirds', AMB, 0, 34) + pill('p8b', 250, 940, 'in half', CYN, 0, 34));
const flip = (id, rid, px, p) => { const k = Math.cos(Math.PI * p); set(id, { transform: `translate(${px} 0) scale(${k.toFixed(3)} 1) translate(${-px} 0)` }); set(rid, { fill: k < 0 ? OUT : IN }); };
run(8, (t) => {
  const a = aw(8, 'thirds'), h = aw(8, 'half');
  flip('p8l', 'r8l', 430, ramp(t, a, .6)); flip('p8r', 'r8r', 650, ramp(t, a + .6, .6)); op('fl8', 1 - ramp(t, a, .3));
  const hf = ramp(t, h, .6), fit = ramp(t, aw(8, 'until'), .8);
  // after the half fold the 220 x 300 stack is 220 x 150; then it shrinks onto the shelf
  const sy = lerp(1, .5, hf), gx = lerp(0, 770 - 540, fit), gy = lerp(0, 975 - 820, fit), s = lerp(1, .68, fit);
  set('g8', { transform: `translate(${gx.toFixed(1)} ${gy.toFixed(1)}) translate(540 820) scale(${s.toFixed(3)} ${(sy * s).toFixed(3)}) translate(-540 -820)` });
  op('p8a', ramp(t, a) * (1 - ramp(t, h - .2, .2))); op('p8b', ramp(t, h));
});

// ---- L09 step 8: into a matching pillowcase ----
c = step(8, 'Into a pillowcase', 9);
add(c, `<g id="bd9" transform="translate(260 720)">${bundle('bd9b', 240, 150, IN)}</g>
 <rect x="470" y="580" width="480" height="280" rx="40" fill="${IN}" fill-opacity=".45" stroke="${SEAM}" stroke-width="5"/>
 <ellipse cx="478" cy="720" rx="26" ry="128" fill="#2A3567" opacity=".55"/>
 <path d="M540,610 H920 M540,830 H920" stroke="${OUT}" stroke-width="6" opacity=".6"/>`
 + pill('p9a', 710, 940, 'pillowcase', CYN) + pill('p9b', 540, 500, 'same set', AMB) + tick('k9', 900, 540));
run(9, (t) => {
  const k = ramp(t, aw(9, 'inside'), 1.1); tr('bd9', lerp(260, 710, k), 720, 0, lerp(1, .9, k));
  op('p9a', ramp(t, aw(9, 'pillowcase'))); op('p9b', ramp(t, aw(9, 'matching'))); op('k9', ramp(t, aw(9, 'together')));
});

// ---- L10 tip: fold it warm, straight out of the dryer ----
c = step(0, 'Tip: fold it warm', 10, '!');
add(c, `<rect x="110" y="480" width="400" height="520" rx="34" fill="#DCE3F2" stroke="${GREY}" stroke-width="5"/><rect x="110" y="480" width="400" height="90" rx="34" fill="#C3CCE2"/>
 <circle cx="190" cy="525" r="18" fill="${GREY}"/><circle cx="250" cy="525" r="18" fill="${GREY}"/>
 <circle cx="310" cy="780" r="140" fill="#2A3567" stroke="${GREY}" stroke-width="16"/>
 <g id="sh10" transform="translate(310 780)">${bundle('sh10b', 260, 150, IN)}</g>
 <g id="heat" opacity="0">${[0, 1, 2].map(i => `<path id="ht${i}" d="M${690 + i * 70},650 q-20,-30 0,-60 q20,-30 0,-60" stroke="${COR}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}</g>`
 + pill('p10a', 760, 900, 'fewer wrinkles', GRN) + tick('k10', 960, 760, 36));
run(10, (t) => {
  const k = ramp(t, aw(10, 'leaves'), .9); tr('sh10', lerp(310, 760, k), lerp(780, 730, k));
  op('heat', ramp(t, aw(10, 'dryer'))); [0, 1, 2].forEach(i => set('ht' + i, { transform: `translate(0 ${(-14 * Math.sin(t * 4 + i)).toFixed(1)})` }));
  op('p10a', ramp(t, aw(10, 'less'))); op('k10', ramp(t, aw(10, 'less') + .2));
});

kword('FOLD', aw(1, 'fold'), S(2), true); kword('INSIDE OUT', aw(2, 'inside'), aw(2, 'slip')); kword('CORNER', aw(2, 'corner'), S(3), true);
kword('TOGETHER', aw(3, 'together'), aw(3, 'tuck')); kword('TUCK', aw(3, 'tuck'), S(4), true); kword('SAME WAY', aw(4, 'same'), S(5), true);
kword('ALL FOUR', aw(5, 'all'), S(6), true); kword('SMOOTH\nIT OUT', aw(6, 'smooth'), S(7), true); kword('STRAIGHT', aw(7, 'straight'), S(8), true);
kword('THIRDS', aw(8, 'thirds'), aw(8, 'half')); kword('HALF', aw(8, 'half'), S(9), true); kword('PILLOWCASE', aw(9, 'pillowcase'), S(10), true);
kword('DRYER', aw(10, 'dryer'), null, true);
})();
