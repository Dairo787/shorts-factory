// How to Check Your Tire Pressure (motion-graphics-0031). One step per line, one picture per step, numbered header.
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
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', ROAD = '#2A3157', GRN = '#5BE38A', TYRE = '#0B1026', BODY = '#2E5BD6', RUB = '#05080F';
const pill = (id, x, y, w, text, col, o = 0) => `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, 36, text)}</g>`;
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
function step(n, title, from) {                      // one scene per line, with a numbered header
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".88"/><circle cx="125" cy="375" r="46" fill="${n ? AMB : CYN}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${n || '✓'}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// close-up of the valve: rim band, tire below, valve stem at x 360 with its metal tip top at y 650 and the brass pin
const VX = 360, VT = 650;
const valveBase = (k) => `<rect x="40" y="880" width="1000" height="170" fill="${TYRE}"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${60 + i * 105},905 l40,0" stroke="#1E2955" stroke-width="10" stroke-linecap="round"/>`).join('')}
  <rect x="40" y="836" width="1000" height="50" fill="${METAL}"/>${T(930, 872, 30, 'RIM', NAVY)}${T(930, 990, 34, 'TIRE', DIM)}
  <path d="M${VX - 34},846 L${VX + 34},846 L${VX + 22},722 L${VX - 22},722 Z" fill="${RUB}" stroke="#3A4680" stroke-width="4"/>
  <rect x="${VX - 18}" y="${VT}" width="36" height="76" rx="6" fill="#C9D2E6"/>${[0, 1, 2, 3].map(i => `<path d="M${VX - 18},${VT + 12 + i * 15} h36" stroke="${GREY}" stroke-width="4"/>`).join('')}
  <rect id="${k}pin" x="${VX - 6}" y="${VT - 10}" width="12" height="14" rx="3" fill="${AMB}"/>`;
const cap = (id) => `<g id="${id}"><rect x="${VX - 26}" y="${VT - 22}" width="52" height="86" rx="10" fill="${DARK}" stroke="${GREY}" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<path d="M${VX - 14 + i * 9.5},${VT - 12} v66" stroke="${GREY}" stroke-width="3"/>`).join('')}</g>`;
// pen-style gauge, chuck seated over the tip at dy = 0
const gauge = (id) => `<g id="${id}"><rect x="${VX - 36}" y="455" width="72" height="142" rx="18" fill="#3B4A8C" stroke="${WHT}" stroke-width="4"/><rect x="${VX - 24}" y="476" width="48" height="52" rx="8" fill="${TYRE}"/>
  <rect x="${VX - 26}" y="595" width="52" height="74" rx="10" fill="${METAL}" stroke="${WHT}" stroke-width="3"/></g>`;
const hoseChuck = (id) => `<g id="${id}"><path d="M${VX},560 C${VX},470 560,470 720,470 S960,440 1060,430" stroke="#0A0F26" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="M${VX},560 C${VX},470 560,470 720,470 S960,440 1060,430" stroke="${COR}" stroke-width="18" fill="none" stroke-linecap="round"/>
  <rect x="${VX - 30}" y="555" width="60" height="114" rx="12" fill="${DARK}" stroke="${METAL}" stroke-width="5"/><rect x="${VX - 30}" y="630" width="60" height="16" fill="${METAL}"/></g>`;
const puffs = (id) => `<g id="${id}" opacity="0">${[[-1, 0], [1, 0]].map(([s]) => [0, 1, 2].map(i => `<path d="M${VX + s * (48 + i * 24)},${640 - i * 6} q${s * 10},-16 0,-32" stroke="${WHT}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${1 - i * .25}"/>`).join('')).join('')}</g>`;
// pressure readout card (number set by setN)
const meter = (id, x, y, col = CYN) => `<g id="${id}"><rect id="${id}R" x="${x - 190}" y="${y - 110}" width="380" height="220" rx="40" fill="${NAVY}" stroke="${col}" stroke-width="6"/>
  <text id="${id}N" class="big" x="${x + 45}" y="${y + 52}" text-anchor="end" font-size="150" fill="${WHT}">--</text>${T(x + 62, y + 50, 52, 'psi', DIM, '', 'start')}</g>`;
const setN = (id, v, col) => { $(id + 'N').textContent = typeof v === 'number' ? String(Math.round(v)) : v; if (col) set(id + 'R', { stroke: col }); };
const target = (id, x, y, o = 0) => `<g id="${id}" opacity="${o}"><rect x="${x - 170}" y="${y - 38}" width="340" height="76" rx="18" fill="#F4F6FB"/>${T(x - 150, y + 12, 32, 'sticker:', NAVY, '', 'start')}${T(x + 150, y + 14, 44, '35 psi', NAVY, '', 'end')}</g>`;
const EX = (x, y) => T(x, y, 26, 'example numbers', GREY);
const carSide = (id) => `<g id="${id}"><path d="M-325,-95 L-325,-170 Q-318,-198 -270,-204 L-150,-212 L-82,-288 Q-64,-306 -34,-306 L112,-306 Q144,-306 166,-284 L240,-212 L300,-204 Q330,-198 330,-160 L330,-95 Z" fill="${BODY}" stroke="${WHT}" stroke-width="5"/>
  <path d="M-130,-218 L-70,-284 L20,-284 L20,-218 Z M44,-218 L44,-284 L108,-284 Q134,-284 150,-266 L196,-218 Z" fill="${NAVY}"/>
  ${[-200, 200].map(x => `<circle cx="${x}" cy="-70" r="70" fill="${TYRE}" stroke="#3A4680" stroke-width="5"/><circle cx="${x}" cy="-70" r="40" fill="${METAL}"/><circle cx="${x}" cy="-70" r="11" fill="${NAVY}"/>`).join('')}</g>`;

// ---- intro: a wheel, a gauge clicks on, the number appears ----
let c = step(0, '', 1);
add(c, `<circle cx="380" cy="700" r="270" fill="${TYRE}" stroke="#3A4680" stroke-width="8"/><circle cx="380" cy="700" r="170" fill="${METAL}"/><circle cx="380" cy="700" r="60" fill="${DARK}"/>
  <path d="M380,530 L380,470" stroke="${RUB}" stroke-width="26" stroke-linecap="round"/><rect x="368" y="430" width="24" height="44" rx="5" fill="#C9D2E6"/>
  <g id="g1"><rect x="355" y="330" width="50" height="110" rx="12" fill="#3B4A8C" stroke="${WHT}" stroke-width="4"/></g>
  ${meter('m1', 790, 600)}${pill('p1', 790, 820, 330, 'TIRE PRESSURE', AMB)}`);
run(1, (t) => { const g = ramp(t, aw(1, 'tires') - .2, .4); set('g1', { transform: `translate(0 ${(-90 * (1 - g)).toFixed(0)})` }); op('g1', g);
  const p = ramp(t, aw(1, 'tires') + .3, 1.2); setN('m1', g < 1 ? '--' : 35 * p); op('p1', ramp(t, aw(1, 'pressure'))); });

// 1 check them cold
c = step(1, 'Check them cold', 2);
add(c, `<rect x="40" y="900" width="1000" height="140" fill="${ROAD}"/><g transform="translate(330 900) scale(.82)">${carSide('c2')}</g>
  <g transform="translate(860 650)"><circle r="110" fill="${NAVY}" stroke="${CYN}" stroke-width="8"/>${[0, 60, 120].map(a => `<path d="M0,-80 V80" stroke="${CYN}" stroke-width="12" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>
  ${T(860, 820, 46, 'COLD tires', CYN)}${pill('d2', 300, 478, 340, 'before you drive', AMB)}
  <g id="cl2" opacity="0"><circle cx="300" cy="580" r="55" fill="${NAVY}" stroke="${WHT}" stroke-width="6"/><path id="h2" d="M300,580 V538" stroke="${AMB}" stroke-width="8" stroke-linecap="round"/><path d="M300,580 H328" stroke="${WHT}" stroke-width="8" stroke-linecap="round"/></g>
  ${pill('s2', 560, 580, 360, 'parked a few hours', GRN)}`);
run(2, (t) => { op('d2', ramp(t, aw(2, 'drive') - .2)); const s = ramp(t, aw(2, 'sat') - .2); op('cl2', s); op('s2', ramp(t, aw(2, 'hours') - .2));
  set('h2', { transform: `rotate(${(Math.max(0, t - aw(2, 'sat')) * 540).toFixed(0)} 300 580)` }); });

// 2 find the sticker in the driver's door frame
c = step(2, 'Find the sticker', 3);
add(c, `<rect x="40" y="440" width="560" height="600" fill="${BODY}" opacity=".35"/><rect x="380" y="440" width="110" height="600" fill="${BODY}" stroke="${WHT}" stroke-width="5"/>
  <g id="dr3"><path d="M375,450 L120,520 L120,1000 L375,1030 Z" fill="${BODY}" stroke="${WHT}" stroke-width="5"/><path d="M350,480 L150,535 L150,690 L350,670 Z" fill="${NAVY}"/><rect x="300" y="760" width="50" height="16" rx="8" fill="${METAL}"/></g>
  ${T(250, 1000, 34, 'door', WHT)}
  <rect id="st3" x="405" y="600" width="60" height="80" rx="6" fill="#F4F6FB"/><circle id="ring3" cx="435" cy="640" r="70" fill="none" stroke="${AMB}" stroke-width="8" opacity="0"/>
  <path id="ld3" d="M500,620 L620,560" stroke="${AMB}" stroke-width="6" opacity="0"/>
  <g id="big3" opacity="0"><rect x="620" y="470" width="370" height="330" rx="22" fill="#F4F6FB" stroke="${AMB}" stroke-width="6"/>${T(805, 530, 34, 'TIRE INFORMATION', NAVY)}
   <path d="M650,555 H960" stroke="${GREY}" stroke-width="3"/>${T(650, 620, 40, 'FRONT', NAVY, '', 'start')}${T(960, 620, 44, '35 psi', NAVY, '', 'end')}${T(650, 690, 40, 'REAR', NAVY, '', 'start')}${T(960, 690, 44, '35 psi', NAVY, '', 'end')}
   ${T(805, 760, 30, 'cold tire pressure', GREY)}</g>${EX(805, 840)}
  ${pill('m3', 805, 920, 330, 'or owner\'s manual', GREY)}`);
run(3, (t) => { const o = ramp(t, aw(3, 'open') - .1, .6); set('dr3', { transform: `translate(${(-70 * o).toFixed(0)} 0)` });
  const s = ramp(t, aw(3, 'sticker') - .1); op('ring3', s); op('ld3', s); op('big3', s); op('m3', ramp(t, aw(3, 'frame'))); });

// 3 that number, not the tire's maximum
c = step(3, 'Not the tire\'s max', 4);
add(c, `<defs><path id="arc4" d="M190,760 A200,200 0 0 1 570,760"/></defs>
  <circle cx="380" cy="770" r="250" fill="${TYRE}" stroke="#3A4680" stroke-width="8"/><circle cx="380" cy="770" r="150" fill="${METAL}"/><circle cx="380" cy="770" r="50" fill="${DARK}"/>
  <text font-size="34" font-weight="700" fill="${DIM}"><textPath href="#arc4" startOffset="50%" text-anchor="middle">MAX PRESS 51 PSI</textPath></text>
  <g id="x4" opacity="0"><path d="M230,560 L530,700 M530,560 L230,700" stroke="${COR}" stroke-width="20" stroke-linecap="round"/></g>${pill('n4', 380, 480, 360, 'not this: the max', COR)}
  ${target('t4', 800, 640)}${tick('k4', 800, 760, 48)}${pill('u4', 800, 870, 220, 'use this', GRN)}${EX(800, 960)}`);
run(4, (t) => { const u = ramp(t, aw(4, 'number') - .2); op('t4', u); op('k4', u); op('u4', u); const m = ramp(t, aw(4, 'maximum')); op('x4', m); op('n4', m); });

// 4 cap off, keep it safe
c = step(4, 'Take the cap off', 5);
add(c, valveBase('v5') + `<g id="cp5">${cap('cap5')}</g>${pill('k5', 720, 760, 300, 'keep it safe', AMB)}${pill('l5', 560, 520, 200, 'valve', CYN)}<path id="l5L" d="M465,540 L${VX + 30},690" stroke="${CYN}" stroke-width="5" opacity="0"/>`);
run(5, (t) => { const u = ramp(t, aw(5, 'unscrew') - .1, .9), mv = ramp(t, aw(5, 'keep') - .3, .6);
  set('cp5', { transform: `translate(${(360 * mv).toFixed(0)} ${(-60 * u - 30 * mv).toFixed(0)}) rotate(${(-540 * u).toFixed(0)} ${VX} ${VT + 20})` });
  const v = ramp(t, aw(5, 'valve')); op('l5', v); op('l5L', v); op('k5', ramp(t, aw(5, 'safe') - .2)); });

// 5 gauge straight and firm onto the valve, no hiss
c = step(5, 'Press the gauge on', 6);
add(c, valveBase('v6') + `<g id="ga6">${gauge('gg6')}</g>${puffs('pf6')}${pill('l6', 590, 520, 260, 'tire gauge', CYN)}
  ${pill('h6', 760, 680, 280, 'hiss = not on', COR)}${pill('q6', 760, 680, 280, 'no hiss', GRN)}${tick('k6', 950, 680, 36)}`);
run(6, (t) => { const a = aw(6, 'press'), d = ramp(t, a, .5), seat = ramp(t, aw(6, 'no') - .1, .25);
  const tilt = 14 * (1 - seat); set('ga6', { transform: `translate(0 ${(-120 * (1 - d)).toFixed(0)}) rotate(${(d > .99 ? tilt : 14).toFixed(1)} ${VX} ${VT})` });
  op('l6', ramp(t, aw(6, 'gauge'))); const hiss = d > .99 && seat < .5; op('pf6', hiss ? (Math.floor(t * 8) % 2 ? 1 : .55) : 0);
  op('h6', hiss ? 1 : 0); op('q6', seat); op('k6', ramp(t, aw(6, 'hisses'))); });

// 6 read and compare
c = step(6, 'Read and compare', 7);
add(c, valveBase('v7') + gauge('gg7') + meter('m7', 770, 545) + target('t7', 770, 712) + pill('lo7', 770, 798, 220, 'LOW', COR) + EX(770, 920));
run(7, (t) => { const r = ramp(t, aw(7, 'read') - .1, 1.1); setN('m7', r > 0 ? 28 * r : '--'); op('t7', ramp(t, aw(7, 'sticker') - .3));
  const lo = ramp(t, aw(7, 'sticker') + .3); op('lo7', lo); set('m7R', { stroke: lo > .5 ? COR : CYN }); });

// 7 air hose on, fill a few seconds
c = step(7, 'Add air', 8);
add(c, valveBase('v8') + `<g id="hs8">${hoseChuck('hc8')}</g>` + meter('m8', 770, 620, COR) + pill('a8', 800, 380, 240, 'air hose', COR)
  + `<g id="tm8" opacity="0"><circle cx="560" cy="860" r="0"/>${T(770, 785, 40, 'a few seconds', AMB)}</g><rect x="590" y="800" width="360" height="22" rx="11" fill="${NAVY}"/><rect id="tb8" x="590" y="800" width="0" height="22" rx="11" fill="${AMB}"/>`);
run(8, (t) => { const on = ramp(t, aw(8, 'press') - .2, .5); set('hs8', { transform: `translate(0 ${(-80 * (1 - on)).toFixed(0)})` }); op('hs8', on); op('a8', ramp(t, aw(8, 'hose')));
  const f = ramp(t, aw(8, 'fill'), 2.2); op('tm8', ramp(t, aw(8, 'fill'))); set('tb8', { width: (360 * f).toFixed(0) }); setN('m8', 28 + 3 * f, f > .99 ? AMB : COR); });

// 8 check again, repeat until it matches
c = step(8, 'Check again', 9);
add(c, valveBase('v9') + gauge('gg9') + meter('m9', 730, 600) + target('t9', 730, 780, 1) + tick('k9', 975, 600, 36) + pill('r9', 600, 920, 330, 'repeat: fill, check', AMB));
run(9, (t) => { const a = aw(9, 'again'), rp = aw(9, 'repeat'), m = aw(9, 'matches');
  let v = t < a ? '--' : 31; if (t > rp) v = 31 + 4 * ramp(t, rp + .2, Math.max(.4, m - rp - .2)); setN('m9', v, t > m ? GRN : CYN);
  op('r9', ramp(t, rp - .1)); op('k9', ramp(t, m)); });

// 9 too high: press the pin to let some out
c = step(9, 'Too high? Let some out', 10);
add(c, valveBase('v10') + `<g id="fg10"><path d="M${VX - 40},${VT - 18} L${VX - 40},${VT - 160} Q${VX - 40},${VT - 200} ${VX},${VT - 200} Q${VX + 40},${VT - 200} ${VX + 40},${VT - 160} L${VX + 40},${VT - 18} Q${VX + 40},${VT - 8} ${VX},${VT - 8} Q${VX - 40},${VT - 8} ${VX - 40},${VT - 18}Z" fill="${CYN}" opacity=".9" stroke="${WHT}" stroke-width="5"/></g>`
  + puffs('pf10') + meter('m10', 770, 600, COR) + target('t10', 770, 780, 1) + pill('p10', 590, 900, 300, 'press the pin', AMB) + `<path id="p10L" d="M520,870 L${VX + 10},${VT + 5}" stroke="${AMB}" stroke-width="5" opacity="0"/>`);
run(10, (t) => { const pin = aw(10, 'pin'), hi = ramp(t, aw(10, 'high') - .2), pr = ramp(t, pin - .2, .3), out = clamp((t - aw(10, 'out', 1)) / 1.2, 0, 1);
  setN('m10', 38 - 3 * smooth(out), out > .99 ? GRN : COR); op('m10', hi);
  const up = out > .99 ? ramp(t, aw(10, 'out', 1) + 1.3, .3) : 0; set('fg10', { transform: `translate(0 ${(-150 * (1 - pr) - 150 * up).toFixed(0)})` }); op('fg10', pr * (1 - up));
  op('pf10', pr > .9 && out < .99 ? (Math.floor(t * 8) % 2 ? 1 : .55) : 0); op('p10', ramp(t, pin)); op('p10L', ramp(t, pin)); });

// 10 cap back on, all four tires and the spare
c = step(10, 'Cap on, all tires', 11);
const TW = [[-78, -95], [78, -95], [-78, 95], [78, 95]];
add(c, `<g transform="translate(-90 60) scale(.62)" transform-origin="0 0">${valveBase('v11')}<g id="cp11">${cap('cap11')}</g></g>
  <g transform="translate(740 690)"><rect x="-90" y="-180" width="180" height="360" rx="54" fill="${BODY}" stroke="${WHT}" stroke-width="5"/><rect x="-66" y="-100" width="132" height="78" rx="18" fill="${NAVY}"/><rect x="-66" y="70" width="132" height="54" rx="16" fill="${NAVY}"/>
   ${TW.map(([x, y], i) => `<rect x="${x + (x < 0 ? -26 : -8)}" y="${y - 40}" width="34" height="80" rx="10" fill="${TYRE}" stroke="#3A4680" stroke-width="4"/>${tick('w11' + i, x + (x < 0 ? -78 : 78), y, 30)}`).join('')}
   <circle cx="0" cy="140" r="30" fill="${TYRE}" stroke="${CYN}" stroke-width="5"/>${tick('w114', 0, 238, 30)}</g>
  ${pill('sp11', 740, 1000, 540, 'spare: may need its own psi', CYN)}${T(740, 470, 34, '4 tires + spare', DIM)}`);
run(11, (t) => { const s = ramp(t, aw(11, 'screw') - .1, .9); set('cp11', { transform: `translate(0 ${(-90 * (1 - s)).toFixed(0)}) rotate(${(540 * s).toFixed(0)} ${VX} ${VT + 20})` });
  const f = aw(11, 'four'), sp = aw(11, 'spare'); for (let i = 0; i < 4; i++) op('w11' + i, ramp(t, f - .3 + i * .22, .2)); op('w114', ramp(t, sp)); op('sp11', ramp(t, sp + .2)); });

// tip: once a month and before long trips
c = step(0, 'Once a month', 12);
add(c, `<rect x="110" y="470" width="470" height="470" rx="30" fill="${NAVY}" stroke="${GREY}" stroke-width="5"/><rect x="110" y="470" width="470" height="90" rx="30" fill="${COR}"/><rect x="110" y="530" width="470" height="30" fill="${COR}"/>${T(345, 532, 44, 'EVERY MONTH', WHT)}
  ${Array.from({ length: 20 }, (_, i) => `<rect x="${140 + (i % 5) * 86}" y="${590 + Math.floor(i / 5) * 84}" width="70" height="66" rx="12" fill="${DARK}"/>`).join('')}${tick('k12', 345 + 0 * 86, 790, 40)}
  <rect x="620" y="900" width="400" height="80" fill="${ROAD}"/><g id="m12"><g transform="scale(.5)">${carSide('c12')}</g></g>${pill('lt12', 810, 560, 350, '+ before long trips', AMB)}`);
ticker(S(12), DUR, (t) => { op('k12', ramp(t, aw(12, 'month') - .1)); op('lt12', ramp(t, aw(12, 'trips') - .3));
  const x = 800 + (t - S(12)) * 60; set('m12', { transform: `translate(${x.toFixed(0)} 900)` }); });

kword('PRESSURE', aw(1, 'pressure'), S(2), true);
kword('COLD', aw(2, 'cold'), S(3), true);
kword('DOOR', aw(3, 'door'), aw(3, 'sticker') - .1); kword('STICKER', aw(3, 'sticker'), S(4), true);
kword('NUMBER', aw(4, 'number'), aw(4, 'maximum') - .1, true); kword('MAXIMUM', aw(4, 'maximum'), S(5));
kword('CAP', aw(5, 'cap'), aw(5, 'safe') - .1, true); kword('SAFE', aw(5, 'safe'), S(6));
kword('GAUGE', aw(6, 'gauge'), aw(6, 'firm') - .1, true); kword('FIRM', aw(6, 'firm'), S(7));
kword('READ', aw(7, 'read'), aw(7, 'compare') - .1); kword('COMPARE', aw(7, 'compare'), S(8), true);
kword('LOW', aw(8, 'low'), aw(8, 'fill') - .1); kword('FILL', aw(8, 'fill'), S(9), true);
kword('AGAIN', aw(9, 'again'), aw(9, 'matches') - .1); kword('MATCHES', aw(9, 'matches'), S(10), true);
kword('TOO HIGH', aw(10, 'high'), aw(10, 'pin') - .1); kword('PIN', aw(10, 'pin'), S(11), true);
kword('SCREW', aw(11, 'screw'), aw(11, 'four') - .1); kword('ALL FOUR', aw(11, 'four'), aw(11, 'spare') - .1, true); kword('SPARE', aw(11, 'spare'), S(12));
kword('MONTH', aw(12, 'month'), null, true);
})();
