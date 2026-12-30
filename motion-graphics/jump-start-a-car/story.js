// How to Jump-Start a Car (motion-graphics-0032). One step per line, one picture per step, numbered header.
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
const tr = (id, x, y, r = 0, s = 1) => set(id, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})` });
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', GRN = '#5BE38A', ROAD = '#2A3157', BLK = '#14182A', ENG = '#3A4680';
const pill = (id, x, y, text, col, o = 0, fs = 36) => { const w = text.length * fs * .56 + 60;
  return `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, fs, text)}</g>`; };
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
const cross = (id, x, y, r = 60) => `<g id="${id}" opacity="0"><path d="M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}" stroke="${COR}" stroke-width="16" stroke-linecap="round"/></g>`;
function step(n, title, from, icon) {                // one scene per line, with a numbered header on its own backdrop
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".9"/><circle cx="125" cy="375" r="46" fill="${icon ? COR : AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${icon || n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// top view of a car, nose up (rotate to point it)
const carTop = (id, col, extra = '') => `<g id="${id}"><rect x="-62" y="-115" width="124" height="230" rx="36" fill="${col}" stroke="${WHT}" stroke-width="5"/><rect x="-46" y="-62" width="92" height="52" rx="14" fill="${NAVY}"/><rect x="-46" y="48" width="92" height="36" rx="12" fill="${NAVY}"/>${extra}</g>`;
const lamps = (id) => `<g id="${id}" opacity="0"><path d="M-48,-118 L-80,-230 L-6,-230 L-26,-118Z M48,-118 L80,-230 L6,-230 L26,-118Z" fill="${AMB}" opacity=".45"/></g>`;
// battery front view: body x0..x0+280, top at y0; + post at x0+60, - post at x0+220 (post tops at y0-34)
const BW = 280, BH = 170;
const battery = (k, x0, y0, label, col) => `<g id="${k}"><rect x="${x0}" y="${y0}" width="${BW}" height="${BH}" rx="18" fill="${DARK}" stroke="${WHT}" stroke-width="5"/>
  <rect x="${x0}" y="${y0}" width="${BW}" height="34" rx="12" fill="${ENG}"/>
  <rect x="${x0 + 38}" y="${y0 - 34}" width="44" height="36" rx="6" fill="${COR}" stroke="${WHT}" stroke-width="3"/><rect x="${x0 + 198}" y="${y0 - 34}" width="44" height="36" rx="6" fill="${METAL}" stroke="${WHT}" stroke-width="3"/>
  ${T(x0 + 60, y0 + 95, 66, '+', COR)}${T(x0 + 220, y0 + 95, 66, '−', WHT)}${T(x0 + BW / 2, y0 + 150, 34, label, col)}</g>`;
// jumper clamp, jaws bite at (0,0), handle up; col = cable colour
const jaw = (id, col, edge = WHT) => `<g id="${id}" opacity="0"><path d="M-30,-120 L-10,-4 M30,-120 L10,-4" stroke="${col}" stroke-width="22" stroke-linecap="round"/>
  <path d="M-30,-120 L-10,-4 M30,-120 L10,-4" stroke="${edge}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="0" cy="-62" r="12" fill="${METAL}" stroke="${NAVY}" stroke-width="3"/></g>`;
// the engine bay layout shared by L06-L12: dead battery left, good battery right, engine block with a bare bolt under the dead side
const DX = 110, GX = 690, BY = 640;
const POST = { dp: [DX + 60, BY - 34], dn: [DX + 220, BY - 34], gp: [GX + 60, BY - 34], gn: [GX + 220, BY - 34], bolt: [480, 905] };
const bay = (k) => `<rect x="70" y="835" width="520" height="180" rx="26" fill="${ENG}" stroke="${METAL}" stroke-width="5"/>${T(200, 990, 30, 'ENGINE', DIM)}
  <g><path d="M480,883 L499,894 L499,916 L480,927 L461,916 L461,894 Z" fill="${METAL}" stroke="${WHT}" stroke-width="3"/><circle cx="480" cy="905" r="7" fill="${NAVY}"/></g>
  ${cablePaths(k)}${battery(k + 'D', DX, BY, 'DEAD', COR)}${battery(k + 'G', GX, BY, 'GOOD', GRN)}`;
// cables: red dead+ -> good+, black good- -> bolt (drawn as paths so they can be drawn in)
const CAB = { r: `M${POST.dp[0]},${POST.dp[1] - 100} C${POST.dp[0] - 10},470 ${POST.gp[0] + 10},470 ${POST.gp[0]},${POST.gp[1] - 100}`,
  b: `M${POST.gn[0]},${POST.gn[1] - 100} C1000,500 1010,760 900,822 S620,770 ${POST.bolt[0]},${POST.bolt[1] - 100}` };
const cablePaths = (k) => `<path id="${k}cr" d="${CAB.r}" stroke="${COR}" stroke-width="14" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="${k}cb" d="${CAB.b}" stroke="#3B4260" stroke-width="14" fill="none" stroke-linecap="round" opacity="0"/><path id="${k}cbo" d="${CAB.b}" stroke="${GREY}" stroke-width="2" fill="none" opacity="0"/>`;
const cables = (k) => `${jaw(k + 'j1', COR)}${jaw(k + 'j2', COR)}${jaw(k + 'j3', BLK, GREY)}${jaw(k + 'j4', BLK, GREY)}`;
const badge = (id, x, y, n, col = AMB) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="30" fill="${col}" stroke="${NAVY}" stroke-width="4"/>${T(x, y + 13, 36, n, NAVY)}</g>`;
const JP = ['dp', 'gp', 'gn', 'bolt'];
// place clamp i (1..4): v = 0 off-screen-ish above, 1 on its post
function clampAt(k, i, v, gone = 0) { const [x, y] = POST[JP[i - 1]]; tr(k + 'j' + i, x, y - 150 * (1 - v) - 150 * gone); op(k + 'j' + i, Math.min(v * 2, 1) * (1 - gone)); }
function cableShow(k, r, b) { const len = 1400; set(k + 'cr', { 'stroke-dasharray': len, 'stroke-dashoffset': (len * (1 - r)).toFixed(0), opacity: r > 0 ? 1 : 0 });
  set(k + 'cb', { 'stroke-dasharray': 1700, 'stroke-dashoffset': (1700 * (1 - b)).toFixed(0), opacity: b > 0 ? 1 : 0 }); set(k + 'cbo', { 'stroke-dasharray': 1700, 'stroke-dashoffset': (1700 * (1 - b)).toFixed(0), opacity: b > 0 ? .8 : 0 }); }
// whole bay already connected
function allOn(k) { for (let i = 1; i <= 4; i++) clampAt(k, i, 1); cableShow(k, 1, 1); }
const road = (id) => `<rect x="260" y="450" width="560" height="570" fill="${ROAD}"/><path id="${id}" d="M540,450 V1020" stroke="${WHT}" stroke-width="12" stroke-dasharray="55 45" opacity=".8"/><path d="M262,450 V1020 M818,450 V1020" stroke="${WHT}" stroke-width="10"/>`;
const startBtn = (id, x, y, label) => `<g id="${id}"><circle id="${id}c" cx="${x}" cy="${y}" r="92" fill="${DARK}" stroke="${CYN}" stroke-width="12"/>${T(x, y - 6, 32, 'START')}${T(x, y + 34, 32, 'ENGINE')}${T(x, y + 135, 34, label, DIM)}</g>`;

// ---- intro: two cars nose to nose, one with a dead battery ----
let c = step(0, '', 1);
add(c, `<rect x="66" y="560" width="948" height="300" rx="30" fill="${ROAD}"/>
  <g transform="translate(300 710) rotate(90)">${carTop('c1d', '#5A6280')}</g><g transform="translate(780 710) rotate(-90)">${carTop('c1g', '#2E5BD6')}</g>
  <path id="r1" d="M440,690 Q540,610 640,690" stroke="${COR}" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/><path id="b1" d="M440,730 Q540,810 640,730" stroke="${BLK}" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>`
  + pill('p1', 300, 480, 'DEAD battery', COR) + pill('q1', 780, 940, 'working car', GRN));
run(1, (t) => { op('p1', ramp(t, Math.max(.9, aw(1, 'dead')))); op('q1', ramp(t, aw(1, 'another'))); const j = ramp(t, aw(1, 'jumpstart'), .5); op('r1', j); op('b1', j); });

// 1 check both owner's manuals
c = step(1, "Read the manuals", 2);
const book = (id, x, y) => `<g id="${id}"><rect x="${x - 120}" y="${y - 150}" width="240" height="300" rx="16" fill="${CYN}" stroke="${WHT}" stroke-width="5"/><rect x="${x - 120}" y="${y - 150}" width="30" height="300" rx="10" fill="#2AA5B5"/>
  ${T(x + 15, y - 50, 34, "OWNER'S", NAVY)}${T(x + 15, y - 6, 34, 'MANUAL', NAVY)}${T(x + 15, y + 80, 30, 'jump-start', NAVY)}${T(x + 15, y + 116, 30, 'page', NAVY)}</g>`;
add(c, book('bk2a', 300, 650) + book('bk2b', 780, 650) + pill('h2', 540, 940, 'hybrid or electric? it may differ', AMB, 0, 34));
run(2, (t) => { const a = ramp(t, aw(2, 'check') - .2, .5), b = ramp(t, aw(2, 'both') - .1, .5); tr('bk2a', 0, 200 * (1 - a)); op('bk2a', a); tr('bk2b', 0, 200 * (1 - b)); op('bk2b', b);
  op('h2', ramp(t, aw(2, 'hybrids'))); });

// 2 park the good car close, engines and lights off
c = step(2, 'Park close, all off', 3);
add(c, `<rect x="66" y="470" width="948" height="420" rx="30" fill="${ROAD}"/>
  <g transform="translate(300 680) rotate(90)">${carTop('c3d', '#5A6280')}</g><g id="m3"><g transform="rotate(-90)">${carTop('c3g', '#2E5BD6', lamps('lp3'))}</g></g>`
  + pill('e3', 300, 960, 'engines OFF', COR) + pill('l3', 780, 960, 'lights OFF', COR) + pill('k3', 540, 520, 'keys out', DIM, 0, 32));
run(3, (t) => { const p = ramp(t, aw(3, 'park') - .1, 1.2); tr('m3', 1000 - 220 * p, 680); const off = t > aw(3, 'lights'); op('lp3', off ? 0 : ramp(t, S(3), .2));
  op('e3', ramp(t, aw(3, 'engines'))); op('l3', ramp(t, aw(3, 'lights'))); op('k3', ramp(t, aw(3, 'engines') + .5)); });

// 3 parking brakes on, eye protection on
c = step(3, 'Brakes on, glasses on', 4);
const pbk = (id, x) => `<g><circle id="${id}" cx="${x}" cy="620" r="105" fill="${DARK}" stroke="${GREY}" stroke-width="14"/>${T(x, 652, 92, '(P)', GREY, id + 'T')}${T(x, 765, 30, 'parking brake', DIM)}</g>`;
add(c, pbk('pa4', 290) + pbk('pb4', 790) + `<g id="gg4" opacity="0"><path d="M300,920 Q300,870 360,870 H720 Q780,870 780,920 Q780,990 700,990 Q600,990 570,940 H510 Q480,990 380,990 Q300,990 300,920Z" fill="${CYN}" opacity=".55" stroke="${WHT}" stroke-width="6"/>
  <path d="M300,915 H240 M780,915 H840" stroke="${WHT}" stroke-width="10" stroke-linecap="round"/></g>${T(540, 870 - 20, 32, 'eye protection', DIM, 'gt4')}`);
run(4, (t) => { [['pa4', aw(4, 'both')], ['pb4', aw(4, 'parking')]].forEach(([id, a]) => { const on = t > a; set(id, { stroke: on ? COR : GREY }); set(id + 'T', { fill: on ? COR : GREY }); });
  const g = ramp(t, aw(4, 'eye') - .2, .5); op('gg4', g); op('gt4', g); });

// 4 look at the dead battery: stop if cracked, leaking or frozen
c = step(4, 'Check the battery', 5);
add(c, `<g transform="translate(-110 -10)">${battery('bt5', 300, 560, 'DEAD', COR)}</g>
  <path id="ck5" d="M318,590 L338,620 L322,645 L342,675" stroke="${WHT}" stroke-width="6" fill="none" opacity="0"/><path id="dp5" d="M450,722 q-14,30 0,42 q14,-12 0,-42Z" fill="${CYN}" opacity="0"/>`
  + `<g id="sf5" opacity="0" transform="translate(530 600)">${[0, 60, 120].map(a => `<path d="M0,-34 V34" stroke="${CYN}" stroke-width="7" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>`
  + pill('w1', 790, 520, 'cracked', COR) + pill('w2', 790, 640, 'leaking', COR) + pill('w3', 790, 760, 'frozen', COR) + pill('st5', 640, 920, 'any of these? STOP', COR, 0, 38));
run(5, (t) => { const a = ramp(t, aw(5, 'cracked')), b = ramp(t, aw(5, 'leaking')), f = ramp(t, aw(5, 'frozen'));
  const d = .35 * ramp(t, aw(5, 'stop')); op('ck5', a); op('w1', Math.max(d, a)); op('dp5', b); op('w2', Math.max(d, b)); op('sf5', f); op('w3', Math.max(d, f)); op('st5', ramp(t, aw(5, 'stop') - .1)); });

// 5 red clamp on the dead battery's plus post
c = step(5, 'Red on dead +', 6);
add(c, bay('k6') + cables('k6') + badge('n61', POST.dp[0] - 70, POST.dp[1] - 40, 1) + pill('l6', 560, 500, 'look for the + mark', COR, 0, 32));
run(6, (t) => { op('l6', ramp(t, aw(6, 'plus') - .1)); clampAt('k6', 1, ramp(t, aw(6, 'clip') - .1, .6)); op('n61', ramp(t, aw(6, 'red') + .3)); });

// 6 other red clamp on the good battery's plus post
c = step(6, 'Red on good +', 7);
add(c, bay('k7') + cables('k7') + badge('n71', POST.dp[0] - 70, POST.dp[1] - 40, 1, GREY) + badge('n72', POST.gp[0] - 70, POST.gp[1] - 40, 2));
run(7, (t) => { clampAt('k7', 1, 1); op('n71', 1); const r = ramp(t, aw(7, 'other') - .1, 1.0); cableShow('k7', r, 0); clampAt('k7', 2, ramp(t, aw(7, 'goes') - .1, .6)); op('n72', ramp(t, aw(7, 'plus'))); });

// 7 black clamp on the good battery's minus post
c = step(7, 'Black on good −', 8);
add(c, bay('k8') + cables('k8') + badge('n81', POST.dp[0] - 70, POST.dp[1] - 40, 1, GREY) + badge('n82', POST.gp[0] - 70, POST.gp[1] - 40, 2, GREY) + badge('n83', POST.gn[0] + 70, POST.gn[1] - 40, 3));
run(8, (t) => { clampAt('k8', 1, 1); clampAt('k8', 2, 1); op('n81', 1); op('n82', 1); cableShow('k8', 1, 0); clampAt('k8', 3, ramp(t, aw(8, 'clip') - .1, .6)); op('n83', ramp(t, aw(8, 'minus'))); });

// 8 last black clamp on a bare metal bolt of the dead car's engine
c = step(8, 'Last: black on bolt', 9);
add(c, bay('k9') + cables('k9') + `<circle id="o9" cx="${POST.bolt[0]}" cy="${POST.bolt[1]}" r="52" fill="none" stroke="${AMB}" stroke-width="7" opacity="0"/>`
  + cross('x9', POST.dn[0], POST.dn[1] - 60, 34) + badge('n94', POST.bolt[0] - 80, POST.bolt[1] + 40, 4)
  + pill('l9', 815, 895, 'bare metal bolt', AMB, 0, 32) + pill('a9', 815, 975, 'away from the battery', CYN, 0, 30));
run(9, (t) => { for (let i = 1; i <= 3; i++) clampAt('k9', i, 1); const b = ramp(t, aw(9, 'last') - .1, 1.4); cableShow('k9', 1, b);
  clampAt('k9', 4, ramp(t, aw(9, 'bolt') - .3, .6)); const o = ramp(t, aw(9, 'bare') - .1); op('o9', o); op('l9', o); op('n94', ramp(t, aw(9, 'bolt') + .3));
  op('x9', ramp(t, aw(9, 'dead'))); op('a9', ramp(t, aw(9, 'dead'))); });

// 9 cables clear of moving parts, then start the good car
c = step(9, 'Cables clear, start', 10);
add(c, `<g transform="translate(540 590) scale(.62) translate(-540 -720)">${bay('k10')}${cables('k10')}</g>`
  + `<g id="fan10" transform="translate(210 880)"><circle r="78" fill="none" stroke="${METAL}" stroke-width="6"/>${[0, 90, 180, 270].map(a => `<path d="M0,0 Q30,-20 10,-70 Q-14,-40 0,0Z" fill="${METAL}" transform="rotate(${a})"/>`).join('')}</g>${T(210, 1000, 28, 'fan and belts', DIM)}${tick('ok10', 330, 800, 30)}
  <path id="lp10" d="" stroke="${BLK}" stroke-width="14" fill="none" stroke-linecap="round"/>`
  + startBtn('sb10', 820, 790, 'good car') + pill('on10', 820, 990, 'running', GRN));
run(10, (t) => { allOn('k10'); const cl = ramp(t, aw(10, 'moving'), .7); set('lp10', { d: `M450,772 Q${(330 + 140 * cl).toFixed(0)},${(960 - 160 * cl).toFixed(0)} ${(270 + 250 * cl).toFixed(0)},${(860 - 88 * cl).toFixed(0)}` }); op('ok10', ramp(t, aw(10, 'parts')));
  const on = t > aw(10, 'start') + .3; set('sb10c', { stroke: on ? GRN : CYN }); op('on10', on ? 1 : 0); set('fan10', { transform: `translate(210 880) rotate(${on ? ((t - aw(10, 'start')) * 900) % 360 : 0})` }); });

// 10 after a minute or two, try the dead car
c = step(10, 'Then the dead car', 11);
add(c, `<g id="tm11"><rect x="110" y="500" width="380" height="120" rx="30" fill="${NAVY}" stroke="${AMB}" stroke-width="5"/><text id="tm11T" class="big" x="300" y="584" text-anchor="middle" font-size="64" fill="${AMB}">0:00</text></g>${T(300, 670, 30, 'good car running', DIM)}`
  + startBtn('sb11', 790, 600, 'dead car') + pill('on11', 790, 800, 'it starts', GRN)
  + pill('f11', 540, 950, "if it won't start: wait, retry, call for help", DIM, 0, 30));
run(11, (t) => { const k = clamp((t - S(11)) / Math.max(.5, aw(11, 'try') - S(11)), 0, 1), s = Math.round(120 * k);
  $('tm11T').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); const on = t > aw(11, 'dead') + .1; set('sb11c', { stroke: on ? GRN : CYN, r: t > aw(11, 'try') && !on ? 82 : 92 }); op('on11', on ? 1 : 0);
  op('f11', ramp(t, S(11) + .3)); });

// 11 unclip in reverse order, clamps never touching
c = step(11, 'Off in reverse', 12);
add(c, bay('k12') + cables('k12') + [4, 3, 2, 1].map((n, i) => badge('n12' + n, [POST.bolt[0] - 80, POST.gn[0] + 70, POST.gp[0] - 70, POST.dp[0] - 70][i], [POST.bolt[1] + 40, POST.gn[1] - 40, POST.gp[1] - 40, POST.dp[1] - 40][i], n)).join('')
  + pill('t12', 750, 900, 'clamps never touch', COR, 0, 32));
run(12, (t) => { const a = aw(12, 'unclip'), e = Math.max(a + 2, aw(12, 'never') + .3), step4 = (e - a) / 4;
  const g = [4, 3, 2, 1].map((n, i) => ramp(t, a + i * step4, .4)); [4, 3, 2, 1].forEach((n, i) => { clampAt('k12', n, 1, g[i]); op('n12' + n, ramp(t, a + i * step4 - .15, .2)); });
  cableShow('k12', 1 - g[3], 1 - g[0]); op('t12', ramp(t, aw(12, 'never'))); });

// 12 drive at least 20 minutes
c = step(12, 'Drive 20 minutes', 13);
add(c, road('r13') + `<g transform="translate(540 760)">${carTop('c13', '#5A6280')}</g>`
  + `<g id="tm13"><rect x="80" y="470" width="170" height="90" rx="24" fill="${NAVY}" stroke="${AMB}" stroke-width="5"/><text id="tm13T" class="big" x="165" y="533" text-anchor="middle" font-size="52" fill="${AMB}">0</text>${T(165, 600, 28, 'minutes', DIM)}</g>
  <g transform="translate(840 500)"><rect x="0" y="0" width="140" height="260" rx="20" fill="${DARK}" stroke="${WHT}" stroke-width="5"/><rect x="45" y="-22" width="50" height="24" rx="6" fill="${WHT}"/><rect id="bf13" x="14" y="246" width="112" height="0" rx="10" fill="${GRN}"/></g>${T(910, 810, 28, 'recharging', DIM)}`);
run(13, (t) => { const k = clamp((t - aw(13, 'drive')) / Math.max(1, aw(13, 'battery') - aw(13, 'drive') + .6), 0, 1);
  $('tm13T').textContent = Math.round(20 * k); set('bf13', { height: (232 * k).toFixed(0), y: (246 - 232 * k).toFixed(0) }); set('r13', { 'stroke-dashoffset': (-(t - S(13)) * 260).toFixed(0) }); });

// tip: flames and sparks away from the battery
c = step(0, 'No flames or sparks', 14, '!');
add(c, `<g transform="translate(-30 30)">${battery('bt14', 400, 560, 'battery', DIM)}</g>
  <g id="fl14" opacity="0" transform="translate(200 700)"><path d="M0,60 Q-50,10 -14,-50 Q-6,-10 12,-30 Q50,20 0,60Z" fill="${AMB}"/><path d="M0,58 Q-20,30 -4,6 Q8,30 4,58Z" fill="${COR}"/></g>${cross('x14a', 200, 700, 70)}
  <g id="sp14" opacity="0" transform="translate(880 700)">${[0, 45, 90, 135].map(a => `<path d="M0,-50 V50" stroke="${AMB}" stroke-width="10" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>${cross('x14b', 880, 700, 70)}
  ${pill('t14', 540, 960, 'batteries give off a gas that can explode', COR, 0, 28)}`);
ticker(S(14), DUR, (t) => { const f = ramp(t, aw(14, 'flames') - .1), s = ramp(t, aw(14, 'sparks') - .1); op('fl14', f); op('x14a', ramp(t, aw(14, 'flames') + .4)); op('sp14', s); op('x14b', ramp(t, aw(14, 'sparks') + .4));
  op('t14', ramp(t, aw(14, 'battery'))); });

kword('DEAD', aw(1, 'dead'), aw(1, 'jumpstart') - .1); kword('JUMP-START', aw(1, 'jumpstart'), S(2), true);
kword('MANUALS', aw(2, 'manuals'), aw(2, 'hybrids') - .1, true); kword('HYBRIDS', aw(2, 'hybrids'), S(3));
kword('PARK', aw(3, 'park'), aw(3, 'turn') - .1); kword('ALL OFF', aw(3, 'turn'), S(4), true);
kword('BRAKES', aw(4, 'brakes'), aw(4, 'eye') - .1); kword('EYES', aw(4, 'eye'), S(5), true);
kword('LOOK', aw(5, 'look'), aw(5, 'stop') - .1); kword('STOP', aw(5, 'stop'), S(6), true);
kword('RED', aw(6, 'red'), S(7), true); kword('RED', aw(7, 'red'), aw(7, 'plus') - .1); kword('PLUS', aw(7, 'plus'), S(8), true);
kword('BLACK', aw(8, 'black'), aw(8, 'minus') - .1); kword('MINUS', aw(8, 'minus'), S(9), true);
kword('LAST', aw(9, 'last'), aw(9, 'bare') - .1); kword('BARE METAL', aw(9, 'bare'), S(10), true);
kword('CLEAR', aw(10, 'clear'), aw(10, 'start') - .1); kword('START', aw(10, 'start'), S(11), true);
kword('1 OR 2', aw(11, 'minute') - .3, aw(11, 'try') - .1); kword('TRY', aw(11, 'try'), S(12), true);
kword('REVERSE', aw(12, 'reverse'), aw(12, 'never') - .1, true); kword('NO TOUCHING', aw(12, 'never'), S(13));
kword('20 MINUTES', aw(13, '20'), S(14), true);
kword('FLAMES', aw(14, 'flames'), aw(14, 'sparks') - .1); kword('SPARKS AWAY', aw(14, 'sparks'), null, true);
})();
