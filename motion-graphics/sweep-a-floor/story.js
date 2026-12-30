// How to Sweep a Floor Without Spreading Dust (motion-graphics-0035). One step per line, one picture per step, numbered header.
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
const tr = (id, x, y, r = 0, cx = 0, cy = 0) => set(id, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)} ${cx} ${cy})` });
const lerp = (a, b, k) => a + (b - a) * k;
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', GRN = '#5BE38A', FLOOR = '#2A3157', PLANK = '#343C6B', STRAW = '#E7BE62', WOOD = '#C08A4A', DIRT = '#B79A74', DUST = '#A6AFC8';
const pill = (id, x, y, text, col, o = 0, fs = 36) => { const w = text.length * fs * .56 + 60;
  return `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, fs, text)}</g>`; };
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
const cross = (id, x, y, r = 60) => `<g id="${id}" opacity="0"><path d="M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}" stroke="${COR}" stroke-width="18" stroke-linecap="round"/></g>`;
function step(n, title, from, icon) {                // one scene per line, with a numbered header on its own backdrop
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".9"/><circle cx="125" cy="375" r="46" fill="${icon ? GRN : AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${icon || n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// side view: floor surface at y = fy
const floorSide = (fy) => `<rect x="40" y="${fy}" width="1000" height="${1040 - fy}" fill="${FLOOR}"/><path d="M40,${fy} H1040" stroke="${METAL}" stroke-width="6"/>`;
// side-view broom; origin = middle of the bristle tips on the floor
const broom = (id) => `<g id="${id}"><path d="M30,-70 L210,-470" stroke="${WOOD}" stroke-width="18" stroke-linecap="round"/>
  <rect x="-80" y="-86" width="160" height="34" rx="10" fill="${DARK}" stroke="${WHT}" stroke-width="4"/>
  <path d="M-74,-52 L74,-52 L88,0 L-88,0 Z" fill="${STRAW}" stroke="${NAVY}" stroke-width="3"/>
  <path d="M-50,-50 L-58,-2 M-20,-50 L-22,-2 M10,-50 L12,-2 M40,-50 L48,-2" stroke="#B78F3A" stroke-width="4"/></g>`;
// side-view dustpan; origin = the thin front lip on the floor, pan body to the right, handle up-right
const pan = (id, col = CYN) => `<g id="${id}"><path d="M0,0 L190,0 L190,-80 L150,-80 Z" fill="${col}" opacity=".9" stroke="${WHT}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M188,-60 L300,-180" stroke="${col}" stroke-width="16" stroke-linecap="round"/><path d="M0,0 L190,0" stroke="${WHT}" stroke-width="5"/></g>`;
// top view of a room: x 160-920, y 470-1000, door gap in the bottom wall at x 760-880; four parts numbered 1..4
const RX0 = 160, RX1 = 920, RY0 = 470, RY1 = 1000, MX = 540, MY = 735;
const PART = [[350, 602], [730, 602], [350, 868], [730, 868]];
function room(k, { grid = true, nums = true } = {}) {
  let planks = ''; for (let y = RY0 + 60; y < RY1; y += 66) planks += `<path d="M${RX0},${y} H${RX1}" stroke="${PLANK}" stroke-width="4"/>`;
  return `<rect x="${RX0}" y="${RY0}" width="${RX1 - RX0}" height="${RY1 - RY0}" fill="${FLOOR}"/>${planks}
  ${PART.map(([x, y], i) => `<rect id="${k}h${i}" x="${x - 182}" y="${y - 125}" width="364" height="250" rx="16" fill="${AMB}" opacity="0"/>`).join('')}
  <path d="M${RX0},${RY0} H${RX1} V${RY1} H880 M760,${RY1} H${RX0} V${RY0}" stroke="${WHT}" stroke-width="12" fill="none" stroke-linejoin="round"/>
  <path d="M760,${RY1} L760,${RY1 - 120}" stroke="${METAL}" stroke-width="7"/><path d="M760,${RY1 - 120} A120,120 0 0 1 880,${RY1}" stroke="${METAL}" stroke-width="3" stroke-dasharray="10 8" fill="none"/>
  ${grid ? `<path id="${k}gv" d="M${MX},${RY0} V${RY1}" stroke="${AMB}" stroke-width="7" stroke-dasharray="26 18"/><path id="${k}gh" d="M${RX0},${MY} H${RX1}" stroke="${AMB}" stroke-width="7" stroke-dasharray="26 18"/>` : ''}
  ${nums ? PART.map(([x, y], i) => `<g id="${k}n${i}"><circle cx="${x}" cy="${y}" r="44" fill="${NAVY}" stroke="${AMB}" stroke-width="5"/>${T(x, y + 17, 50, i + 1, AMB)}</g>`).join('') : ''}`;
}
const dots = (k, pts, col = DIRT, r = 9) => pts.map(([x, y], i) => `<circle id="${k}${i}" cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join('');

// ---- intro: sweep the dirt into a pile, not into the air ----
let c = step(0, '', 1);
const D1 = [[470, 868], [530, 872], [590, 866], [640, 870], [690, 868], [560, 874], [620, 872], [500, 870]];
add(c, floorSide(880) + dots('d1', D1) + `<g transform="translate(330 880)">${broom('b1')}</g>`
  + `<g id="cl1" opacity="0"><circle cx="230" cy="660" r="60" fill="${DUST}" opacity=".5"/><circle cx="290" cy="620" r="48" fill="${DUST}" opacity=".45"/><circle cx="170" cy="630" r="44" fill="${DUST}" opacity=".4"/></g>`
  + cross('x1', 230, 640, 70) + pill('p1', 540, 480, 'HARD floor', AMB) + tick('k1', 900, 790, 40));
run(1, (t) => {
  const g = ramp(t, aw(1, 'collect') - .6, 1.8), wig = Math.sin((t - S(1)) * 9) * 18 * (1 - g * .6);
  tr('b1', 270 * g + wig, 0);
  D1.forEach(([x, y], i) => { const px = Math.max(x, 330 + 120 * g + 100); set('d1' + i, { cx: lerp(x, 760 + (i % 4) * 14 - 21, ramp(t, aw(1, 'collect') + i * .05, .9)).toFixed(1), cy: lerp(y, 862 - (i % 3) * 9, ramp(t, aw(1, 'collect') + i * .05, .9)).toFixed(1) }); void px; });
  op('p1', ramp(t, aw(1, 'floor') - .1, .25)); op('k1', ramp(t, aw(1, 'dirt'), .3));
  op('cl1', ramp(t, aw(1, 'stirring'), .3)); op('x1', ramp(t, aw(1, 'stirring') + .25, .25));
});

// ---- 1 no breeze: close the window, stop the fan ----
c = step(1, 'No breeze', 2);
add(c, `<rect x="110" y="490" width="330" height="390" rx="12" fill="#3D6FE6" opacity=".35" stroke="${METAL}" stroke-width="12"/>
  <rect x="122" y="502" width="153" height="366" fill="#5C86EC" opacity=".55" stroke="${WHT}" stroke-width="5"/>
  <g id="sash"><rect x="275" y="502" width="153" height="366" fill="#5C86EC" opacity=".75" stroke="${WHT}" stroke-width="5"/></g>
  <g id="wind">${[560, 650, 740].map((y, i) => `<path d="M300,${y} q40,-24 80,0 t80,0 t80,0" stroke="${CYN}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}</g>
  <circle cx="790" cy="660" r="150" fill="${DARK}" stroke="${METAL}" stroke-width="10"/>
  <g id="fan">${[0, 120, 240].map(a => `<path d="M790,660 C760,600 770,540 790,525 C810,540 820,600 790,660 Z" fill="${METAL}" transform="rotate(${a} 790 660)"/>`).join('')}</g>
  <circle cx="790" cy="660" r="22" fill="${WHT}"/>`
  + pill('p2a', 275, 950, 'doors + windows: shut', GRN, 0, 32) + pill('p2b', 790, 870, 'fan: OFF', GRN, 0, 34));
run(2, (t) => {
  const cl = ramp(t, aw(2, 'windows') - .3, .9);
  tr('sash', -153 * (1 - cl), 0);
  const tOff = aw(2, 'switch') + .2, Dd = 1.4, sp = 900;
  let a; if (t < tOff) a = sp * (t - S(2)); else { const u = Math.min(t - tOff, Dd); a = sp * (tOff - S(2)) + sp * u - sp / (2 * Dd) * u * u; }
  set('fan', { transform: `rotate(${(a % 360).toFixed(1)} 790 660)` });
  const fanOn = 1 - ramp(t, tOff, Dd);
  set('wind', { transform: `translate(${(((t * 160) % 80)).toFixed(1)} 0)`, opacity: (Math.max(1 - cl, fanOn * 0) * .9).toFixed(2) });
  op('p2a', ramp(t, aw(2, 'windows') + .4, .3)); op('p2b', ramp(t, aw(2, 'off'), .3));
});

// ---- 2 clear the floor: chairs and loose things slide off to the side ----
c = step(2, 'Clear the floor', 3);
const chair = (id) => `<g id="${id}"><rect x="-70" y="-70" width="140" height="140" rx="20" fill="${WOOD}" stroke="${WHT}" stroke-width="5"/><rect x="-70" y="-100" width="140" height="28" rx="10" fill="#8E6232" stroke="${WHT}" stroke-width="4"/></g>`;
add(c, `<rect x="90" y="470" width="640" height="540" fill="${FLOOR}"/>` + [530, 600, 670, 740, 810, 880, 950].map(y => `<path d="M90,${y} H730" stroke="${PLANK}" stroke-width="4"/>`).join('')
  + `<rect x="760" y="470" width="240" height="540" rx="20" fill="none" stroke="${DIM}" stroke-width="4" stroke-dasharray="16 12"/>${T(880, 990, 30, 'out of the way', DIM)}`
  + `<g id="ch1">${chair('cha')}</g><g id="ch2">${chair('chb')}</g>`
  + `<g id="bx"><rect x="-45" y="-35" width="90" height="70" rx="8" fill="${COR}" stroke="${WHT}" stroke-width="4"/></g><g id="ball"><circle r="34" fill="${CYN}" stroke="${WHT}" stroke-width="4"/></g>`
  + pill('p3', 410, 990, 'chairs', AMB, 0, 32) + tick('k3', 410, 720, 46));
run(3, (t) => {
  const m1 = ramp(t, aw(3, 'chairs') - .2, .7), m2 = ramp(t, aw(3, 'chairs') + .1, .7), m3 = ramp(t, aw(3, 'loose') - .1, .6), m4 = ramp(t, aw(3, 'things') - .1, .6);
  tr('ch1', lerp(260, 880, m1), lerp(620, 590, m1)); tr('ch2', lerp(470, 880, m2), lerp(820, 760, m2));
  tr('bx', lerp(620, 850, m3), lerp(640, 900, m3)); tr('ball', lerp(330, 930, m4), lerp(900, 880, m4));
  op('p3', ramp(t, aw(3, 'chairs'), .25) * (1 - ramp(t, aw(3, 'floor') - .2, .2))); op('k3', ramp(t, aw(3, 'floor'), .3));
});

// ---- 3 four parts ----
c = step(3, 'Four parts', 4);
add(c, room('r4'));
const L4 = $('r4gv').getTotalLength ? 0 : 0; void L4;
run(4, (t) => {
  const g = ramp(t, aw(4, 'four') - .1, .5);
  set('r4gv', { 'stroke-dashoffset': '0', opacity: g.toFixed(2) }); set('r4gh', { opacity: g.toFixed(2) });
  set('r4gv', { d: `M${MX},${RY0} V${(RY0 + (RY1 - RY0) * g).toFixed(0)}` }); set('r4gh', { d: `M${RX0},${MY} H${(RX0 + (RX1 - RX0) * g).toFixed(0)}` });
  for (let i = 0; i < 4; i++) op('r4n' + i, ramp(t, aw(4, 'parts') - .3 + i * .12, .25));
  op('r4h0', .45 * ramp(t, aw(4, 'one'), .3));
});

// ---- 4 farthest part first, finish at the door ----
c = step(4, 'Far part first', 5);
add(c, room('r5') + `<path id="ex5" d="M350,640 C420,780 640,700 820,960" stroke="${GRN}" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="22 16"/>`
  + pill('p5a', 350, 520, 'farthest', AMB, 0, 32) + pill('p5b', 820, 950, 'exit', GRN, 0, 34));
run(5, (t) => {
  op('r5h0', .55 * ramp(t, aw(5, 'farthest') - .1, .3)); op('p5a', ramp(t, aw(5, 'farthest'), .25));
  for (let i = 1; i < 4; i++) op('r5h' + i, 0);
  const e = ramp(t, aw(5, 'finish') - .2, 1.0); set('ex5', { opacity: (e > 0 ? 1 : 0).toFixed(0), 'stroke-dasharray': `${(900 * e).toFixed(0)} 2000` });
  op('p5b', ramp(t, aw(5, 'door'), .3));
});

// ---- 5 corners first, bristles flat ----
c = step(5, 'Corners first', 6);
add(c, floorSide(900) + `<rect x="40" y="440" width="120" height="460" fill="#1F2850"/><path d="M160,440 V900" stroke="${METAL}" stroke-width="6"/>`
  + dots('d6', [[180, 890], [200, 893], [222, 891], [190, 893]], DIRT, 8)
  + `<g transform="translate(0 900)">${broom('b6')}</g>`
  + pill('p6a', 300, 520, 'corner', AMB, 0, 34) + pill('p6b', 600, 990, 'bristles FLAT', GRN, 0, 34)
  + `<path id="fl6" d="M190,915 H420" stroke="${GRN}" stroke-width="8" stroke-linecap="round" opacity="0"/>` + tick('k6', 820, 770, 44));
run(6, (t) => {
  const m = ramp(t, aw(6, 'corners') - .6, .9);
  tr('b6', lerp(700, 260, m) + (t > aw(6, 'flat') ? Math.sin((t - aw(6, 'flat')) * 8) * 12 : 0), 0);
  op('p6a', ramp(t, aw(6, 'corners'), .3)); op('p6b', ramp(t, aw(6, 'flat') - .05, .25)); op('fl6', ramp(t, aw(6, 'flat'), .25)); op('k6', ramp(t, aw(6, 'floor'), .3));
});

// ---- 6 short strokes toward the middle ----
c = step(6, 'Short strokes', 7);
const P7 = { x0: 120, y0: 470, x1: 680, y1: 1000 }, C7 = [400, 735];
const D7 = []; [[150, 500], [650, 500], [650, 970], [150, 970]].forEach(([x, y]) => { for (let j = 0; j < 4; j++) D7.push([x + (x < 400 ? 1 : -1) * (14 + j * 22), y + (y < 735 ? 1 : -1) * (14 + (j % 2) * 26)]); });
add(c, `<rect x="${P7.x0}" y="${P7.y0}" width="${P7.x1 - P7.x0}" height="${P7.y1 - P7.y0}" rx="10" fill="${FLOOR}" stroke="${AMB}" stroke-width="6" stroke-dasharray="22 14"/>`
  + `<circle cx="${C7[0]}" cy="${C7[1]}" r="60" fill="none" stroke="${AMB}" stroke-width="5" stroke-dasharray="12 10" opacity=".7"/>` + dots('d7', D7)
  + `<g id="bt7"><rect x="-80" y="-22" width="160" height="44" rx="12" fill="${STRAW}" stroke="${NAVY}" stroke-width="3"/><rect x="-80" y="-30" width="160" height="16" rx="6" fill="${DARK}"/><path d="M0,-30 V-150" stroke="${WOOD}" stroke-width="14" stroke-linecap="round"/></g>`
  + pill('p7a', 860, 640, 'short', AMB, 0, 36) + pill('p7b', 860, 760, 'steady', AMB, 0, 36) + pill('p7c', 860, 880, 'to the middle', GRN, 0, 28));
run(7, (t) => {
  const a = aw(7, 'pull') - .1, b = S(8) - .3, k = clamp((t - a) / (b - a), 0, 1) * 4, ci = Math.min(3, Math.floor(k)), u = k - ci;
  const corners = [[200, 540], [600, 540], [600, 930], [200, 930]], [cx, cy] = corners[ci];
  const prog = smooth(u), sx = lerp(cx, C7[0], prog * .75), sy = lerp(cy, C7[1], prog * .75), osc = Math.sin(u * Math.PI * 6) * 30;
  const ang = Math.atan2(C7[1] - cy, C7[0] - cx), rot = ang * 180 / Math.PI + 90;
  tr('bt7', sx + Math.cos(ang) * osc, sy + Math.sin(ang) * osc, rot);
  op('bt7', ramp(t, S(7), .25));
  D7.forEach(([x, y], i) => { const q = Math.floor(i / 4); const p = q < ci ? 1 : q > ci ? 0 : smooth(u * 1.15);
    set('d7' + i, { cx: lerp(x, C7[0] + ((i % 4) - 1.5) * 14, p).toFixed(1), cy: lerp(y, C7[1] + (q - 1.5) * 10, p).toFixed(1) }); });
  op('p7a', ramp(t, aw(7, 'short'), .25)); op('p7b', ramp(t, aw(7, 'steady'), .25)); op('p7c', ramp(t, aw(7, 'middle'), .25));
});

// ---- 7 into the dustpan, then the next part ----
c = step(7, 'Into the dustpan', 8);
add(c, floorSide(880) + `<g id="pile8">${dots('d8', [[470, 872], [485, 862], [500, 870], [515, 860], [530, 871], [492, 850], [508, 848], [520, 874], [480, 874]], DIRT, 10)}</g>`
  + `<g transform="translate(620 880)">${pan('pn8')}</g><g transform="translate(300 880)">${broom('b8')}</g>`
  + pill('p8a', 300, 560, 'dustpan', CYN, 0, 34) + pill('p8b', 420, 990, 'then: next part', GRN, 0, 32));
run(8, (t) => {
  const m = ramp(t, aw(8, 'dustpan') - .9, 1.0);
  tr('b8', 200 * m + (m < 1 && m > 0 ? Math.sin(t * 20) * 10 : 0), 0);
  tr('pile8', 210 * ramp(t, aw(8, 'dustpan') - .5, .6), 0);
  op('p8a', ramp(t, aw(8, 'dustpan'), .25)); op('p8b', ramp(t, aw(8, 'next') - .2, .3));
});

// ---- 8 pan at a slant, empty into the bin ----
c = step(8, 'Empty it often', 9);
add(c, floorSide(900) + `<rect x="610" y="660" width="190" height="240" rx="18" fill="${DARK}" stroke="${METAL}" stroke-width="8"/><rect x="590" y="640" width="230" height="30" rx="10" fill="${METAL}"/>${T(705, 880, 36, 'bin', DIM)}`
  + `<path id="arc9" d="M380,900 A120,120 0 0 0 345,815" stroke="${AMB}" stroke-width="6" fill="none" opacity="0"/>`
  + `<g id="pg9"><g id="pr9">${pan('pn9')}${dots('d9', [[110, -14], [130, -10], [150, -16], [125, -24]], DIRT, 9)}</g></g>`
  + dots('f9', [[690, 670], [710, 664], [728, 672], [702, 680]], DIRT, 9) + pill('p9a', 560, 520, 'about 45°', AMB, 0, 36) + pill('p9b', 600, 990, "don't overfill", COR, 0, 30));
run(9, (t) => {
  const e = aw(9, 'empty'), lift = ramp(t, e - .1, .45), tip = ramp(t, e + .35, .3), sl = ramp(t, aw(9, 'pan') - .2, .5);
  const x = lerp(260, 700, lift), y = lerp(900, 655, lift), r = -45 * sl * (1 - lift) - 60 * tip;
  tr('pg9', x, y); set('pr9', { transform: `rotate(${r.toFixed(1)} 0 0) scale(.8)` });
  const pre = 1 - ramp(t, e - .15, .15);
  op('arc9', sl * pre); op('p9a', ramp(t, aw(9, 'pan'), .25) * pre);
  [0, 1, 2, 3].forEach(i => op('d9' + i, 1 - ramp(t, e + .5, .1)));
  [0, 1, 2, 3].forEach(i => { const f = ramp(t, e + .5 + i * .06, .35); set('f9' + i, { transform: `translate(0 ${(160 * f).toFixed(1)})`, opacity: (f > 0 && f < 1 ? 1 : 0).toFixed(0) }); });
  op('p9b', ramp(t, aw(9, 'often'), .3));
});

// ---- 9 wipe the thin dust line ----
c = step(9, 'Wipe the dust line', 10);
add(c, floorSide(880) + `<defs><clipPath id="cl10"><rect id="cr10" x="300" y="860" width="460" height="40"/></clipPath></defs>
  <g clip-path="url(#cl10)"><path d="M320,876 H740" stroke="${DUST}" stroke-width="8" stroke-dasharray="6 6"/></g>`
  + `<g transform="translate(600 880)"><g id="pn10">${pan('pnn10')}</g></g>`
  + `<g id="tw10"><rect x="-75" y="-60" width="150" height="62" rx="14" fill="#E6ECF8" stroke="${CYN}" stroke-width="5"/><path d="M-40,-70 q6,-16 0,-26 q-6,10 0,26 M10,-76 q6,-16 0,-26 q-6,10 0,26 M50,-70 q6,-16 0,-26 q-6,10 0,26" fill="${CYN}" stroke="${CYN}" stroke-width="3"/></g>`
  + pill('p10a', 530, 760, 'thin line of dust', DUST, 0, 32) + pill('p10b', 540, 560, 'damp paper towel', CYN, 0, 34) + tick('k10', 880, 790, 42));
run(10, (t) => {
  const up = ramp(t, aw(10, 'leaves') - .1, .8); tr('pn10', 260 * up, -150 * up); op('pn10', 1 - ramp(t, aw(10, 'behind'), .4));
  op('p10a', ramp(t, aw(10, 'line'), .25) * (1 - ramp(t, aw(10, 'damp') - .3, .2)));
  const wipe = ramp(t, aw(10, 'towel') - .1, 1.2);
  tr('tw10', lerp(250, 800, wipe), 880); op('tw10', ramp(t, aw(10, 'damp') - .1, .25));
  set('cr10', { x: (lerp(250, 800, wipe) + 60).toFixed(0), width: Math.max(0, 760 - lerp(250, 800, wipe) - 60).toFixed(0) });
  op('p10b', ramp(t, aw(10, 'damp'), .25)); op('k10', ramp(t, aw(10, 'towel') + 1.0, .3));
});

// ---- 10 part by part ----
c = step(10, 'Part by part', 11);
add(c, room('r11') + PART.map(([x, y], i) => tick('k11' + i, x + 110, y - 60, 32)).join('') + `<circle id="me11" r="26" fill="${CYN}" stroke="${WHT}" stroke-width="5"/>`);
const ORD = [0, 1, 2, 3];
run(11, (t) => {
  const marks = [S(11) - 1, aw(11, 'repeat'), aw(11, 'one'), aw(11, 'another') + .2];
  ORD.forEach((p, i) => { op('r11h' + p, .4 * ramp(t, marks[i], .3) * (i === 3 || t < (marks[i + 1] || 1e9) ? 1 : .55)); op('k11' + p, ramp(t, (marks[i + 1] || S(12)) - .25, .25)); });
  let k = 0; for (let i = 0; i < 4; i++) if (t >= marks[i]) k = i;
  const nxt = Math.min(3, k + 1), u = k === 3 ? 0 : ramp(t, marks[nxt] - .5, .5), [x0, y0] = PART[k], [x1, y1] = PART[nxt];
  const end = ramp(t, aw(11, 'another') + .9, .6);
  tr('me11', lerp(lerp(x0, x1, u), 820, end), lerp(lerp(y0, y1, u) + 60, 1030, end));
});

// ---- tip: a damp mop for the finest dust ----
c = step(0, 'Last: a damp mop', 12, '+');
const D12 = []; for (let i = 0; i < 26; i++) D12.push([140 + i * 22 + (i % 3) * 6, 866 + (i % 4) * 3]);
add(c, floorSide(880) + dots('d12', D12, DUST, 8)
  + `<g id="mp12"><path d="M0,-30 L-160,-420" stroke="${WOOD}" stroke-width="16" stroke-linecap="round"/><rect x="-100" y="-34" width="200" height="22" rx="8" fill="${DARK}" stroke="${WHT}" stroke-width="3"/><rect x="-104" y="-14" width="208" height="14" rx="5" fill="${CYN}"/></g>`
  + pill('p12a', 860, 500, 'after sweeping', AMB, 0, 34) + pill('p12b', 540, 990, 'finest dust: gone', GRN, 0, 32) + tick('k12', 880, 700, 44));
ticker(S(12), DUR, (t) => {
  const g = ramp(t, S(12) + .2, 3.0), x = lerp(-60, 820, g);
  tr('mp12', x, 880);
  D12.forEach(([dx], i) => op('d12' + i, dx > x - 90 ? 1 : 0));
  op('p12a', ramp(t, aw(12, 'swept'), .25)); op('p12b', ramp(t, aw(12, 'dust', 1), .3)); op('k12', ramp(t, aw(12, 'dust', 1) + .1, .3));
});

kword('SWEEP', aw(1, 'sweeping'), aw(1, 'dust') - .1, true); kword('DUST', aw(1, 'dust'), S(2));
kword('CLOSE', aw(2, 'close'), aw(2, 'fans') - .1); kword('FANS OFF', aw(2, 'fans'), S(3), true);
kword('MOVE', aw(3, 'move'), S(4), true); kword('FOUR', aw(4, 'four'), S(5), true);
kword('FARTHEST', aw(5, 'farthest'), aw(5, 'exit') - .1, true); kword('EXIT', aw(5, 'exit'), S(6));
kword('CORNERS', aw(6, 'corners'), aw(6, 'flat') - .1, true); kword('FLAT', aw(6, 'flat'), S(7));
kword('SHORT', aw(7, 'short'), S(8), true); kword('DUSTPAN', aw(8, 'dustpan'), S(9), true);
kword('SLANT', aw(9, 'slant'), aw(9, 'empty') - .1); kword('EMPTY', aw(9, 'empty'), S(10), true);
kword('DAMP', aw(10, 'damp'), S(11), true); kword('REPEAT', aw(11, 'repeat'), S(12), true); kword('MOP', aw(12, 'mop'), null, true);
})();
