// How to Change a Flat Tire Safely (motion-graphics-0030). One step per line, one picture per step, numbered header.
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
const METAL = '#8C96B3', DARK = '#232D5C', ROAD = '#2A3157', GRN = '#5BE38A', TYRE = '#0B1026', BODY = '#2E5BD6';
const pill = (id, x, y, w, text, col, o = 0) => `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, 36, text)}</g>`;
const tick = (id, x, y) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="42" fill="${GRN}"/><path d="M${x - 20},${y} L${x - 5},${y + 16} L${x + 22},${y - 15}" stroke="${NAVY}" stroke-width="11" fill="none" stroke-linecap="round"/></g>`;
function step(n, title, from) {                      // one scene per line, with a numbered header
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".88"/><circle cx="125" cy="375" r="46" fill="${n ? AMB : COR}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${n || '!'}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// side view of a car, ground at local y 0, front (right) wheel at x 200, rear at x -200; flat = coral ring on the front wheel
const wheelSide = (id, x, flat, spare) => `<g id="${id}"><circle cx="${x}" cy="-70" r="70" fill="${TYRE}" stroke="${flat ? COR : '#3A4680'}" stroke-width="${flat ? 8 : 5}"/>
  ${flat ? `<ellipse cx="${x}" cy="-8" rx="84" ry="12" fill="${TYRE}" stroke="${COR}" stroke-width="6"/>` : ''}
  <circle cx="${x}" cy="-70" r="${spare ? 34 : 40}" fill="${spare ? CYN : METAL}"/><circle cx="${x}" cy="-70" r="11" fill="${NAVY}"/></g>`;
const carSide = (id, k = {}) => `<g id="${id}"><path d="M-325,-95 L-325,-170 Q-318,-198 -270,-204 L-150,-212 L-82,-288 Q-64,-306 -34,-306 L112,-306 Q144,-306 166,-284 L240,-212 L300,-204 Q330,-198 330,-160 L330,-95 Z" fill="${BODY}" stroke="${WHT}" stroke-width="5"/>
  <path d="M-130,-218 L-70,-284 L20,-284 L20,-218 Z M44,-218 L44,-284 L108,-284 Q134,-284 150,-266 L196,-218 Z" fill="${NAVY}"/>
  <circle cx="-200" cy="-95" r="84" fill="#0A0F26"/><circle cx="200" cy="-95" r="84" fill="#0A0F26"/><rect x="-330" y="-100" width="662" height="10" fill="#0A0F26"/>
  ${wheelSide(id + 'wr', -200)}${wheelSide(id + 'wf', 200, k.flat, k.spare)}
  <circle id="${id}lp" cx="50" cy="-95" r="0" fill="${AMB}"/></g>`;
// scissor jack standing on the ground at x; top saddle at height h above the ground
const jackSvg = (id) => `<g id="${id}"><rect x="-70" y="-12" width="140" height="12" rx="4" fill="${AMB}"/><path id="${id}d" d="" stroke="${AMB}" stroke-width="12" fill="none" stroke-linejoin="round"/>
  <path id="${id}r" d="" stroke="${METAL}" stroke-width="6"/><rect id="${id}t" x="-34" y="0" width="68" height="12" rx="3" fill="${AMB}"/></g>`;
function jackH(id, h) {
  const L = 80, top = -h, mid = (-12 + top + 12) / 2, half = Math.abs(-12 - (top + 12)) / 2, hw = Math.sqrt(Math.max(0, L * L - half * half));
  set(id + 'd', { d: `M0,-12 L${-hw.toFixed(1)},${mid.toFixed(1)} L0,${(top + 12).toFixed(1)} L${hw.toFixed(1)},${mid.toFixed(1)} Z` });
  set(id + 'r', { d: `M${(-hw - 30).toFixed(1)},${mid.toFixed(1)} H${(hw + 44).toFixed(1)}` });
  set(id + 't', { y: top.toFixed(1) });
}
// wheel seen face-on: 5 nuts; optional parts so scenes can take them away
const NUT = (i, cx, cy) => { const a = (-90 + i * 72) * Math.PI / 180; return [cx + 92 * Math.cos(a), cy + 92 * Math.sin(a)]; };
const hexP = (x, y, r) => [0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3; return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const wheelFace = (id, cx, cy, rim = METAL, ring = '#3A4680') => `<g id="${id}"><circle cx="${cx}" cy="${cy}" r="215" fill="${TYRE}" stroke="${ring}" stroke-width="8"/>
  <circle cx="${cx}" cy="${cy}" r="150" fill="${rim}"/><circle cx="${cx}" cy="${cy}" r="132" fill="none" stroke="${NAVY}" stroke-width="6" opacity=".5"/><circle cx="${cx}" cy="${cy}" r="48" fill="${DARK}"/></g>`;
const nuts = (id, cx, cy, col = '#DDE3F2') => [0, 1, 2, 3, 4].map(i => { const [x, y] = NUT(i, cx, cy); return `<g id="${id}${i}"><polygon points="${hexP(x, y, 25)}" fill="${col}" stroke="${NAVY}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="9" fill="${GREY}"/></g>`; }).join('');
const studs = (cx, cy) => [0, 1, 2, 3, 4].map(i => { const [x, y] = NUT(i, cx, cy); return `<circle cx="${x}" cy="${y}" r="13" fill="${GREY}" stroke="${NAVY}" stroke-width="3"/>`; }).join('');
const carTop = (id, col, blink) => `<g id="${id}"><rect x="-62" y="-115" width="124" height="230" rx="36" fill="${col}" stroke="${WHT}" stroke-width="5"/><rect x="-46" y="-62" width="92" height="52" rx="14" fill="${NAVY}"/><rect x="-46" y="48" width="92" height="36" rx="12" fill="${NAVY}"/>
  ${blink ? [[-58, -104], [58, -104], [-58, 104], [58, 104]].map(([x, y], i) => `<circle id="${blink}${i}" cx="${x}" cy="${y}" r="20" fill="${AMB}" opacity="0"/>`).join('') : ''}</g>`;

// ---- intro: car with a flat, the spare ----
let c = step(0, '', 1);
add(c, `<rect x="40" y="960" width="1000" height="80" fill="${ROAD}"/><g transform="translate(540 960)">${carSide('c1', { flat: true })}</g>
  <g id="sp1" opacity="0"><circle cx="540" cy="470" r="110" fill="${TYRE}" stroke="${CYN}" stroke-width="6"/><circle cx="540" cy="470" r="55" fill="${CYN}"/><circle cx="540" cy="470" r="14" fill="${NAVY}"/></g>
  ${pill('f1', 870, 760, 180, 'flat', COR)}${pill('p1', 780, 470, 180, 'spare', CYN)}<path id="f1L" d="M820,795 L765,860" stroke="${COR}" stroke-width="5" opacity="0"/>`);
run(1, (t) => { op('f1', ramp(t, aw(1, 'flat'))); op('f1L', ramp(t, aw(1, 'flat'))); const s = ramp(t, aw(1, 'spare'), .4); op('sp1', s); op('p1', s);
  set('sp1', { transform: `rotate(${(-200 * (1 - s)).toFixed(0)} 540 470)` }); });

// 1 pull off the road
c = step(1, 'Pull off the road', 2);
add(c, `<rect x="40" y="290" width="560" height="750" fill="${ROAD}"/><path id="r2" d="M320,290 V1040" stroke="${WHT}" stroke-width="12" stroke-dasharray="55 45" opacity=".7"/><path d="M598,290 V1040" stroke="${WHT}" stroke-width="10"/>
  <rect x="606" y="290" width="440" height="750" fill="#3A4A3E" opacity=".9"/><g id="m2">${carTop('c2', BODY, 'hz')}</g>${pill('g2', 820, 960, 330, 'flat, firm ground', GRN)}${pill('h2', 820, 480, 300, 'hazards ON', AMB)}`);
run(2, (t) => { const k = smooth((t - S(2) - .2) / 2.6); set('m2', { transform: `translate(${(460 + 360 * k).toFixed(0)} ${(900 - 240 * k).toFixed(0)}) rotate(${(30 * Math.sin(Math.PI * k)).toFixed(1)})` });
  set('r2', { 'stroke-dashoffset': (-300 * k).toFixed(0) }); op('g2', ramp(t, aw(2, 'firm')));
  const on = t > aw(2, 'hazard') && Math.floor((t - aw(2, 'hazard')) * 3) % 2 === 0; [0, 1, 2, 3].forEach(i => op('hz' + i, on)); op('h2', ramp(t, aw(2, 'hazard'))); });

// 2 park, engine off, everyone out
c = step(2, 'Park, engine off', 3);
const row = (p, i, text) => `<rect x="160" y="${480 + i * 150}" width="760" height="110" rx="30" fill="${NAVY}" stroke="${GREY}" stroke-width="4"/><text x="210" y="${550 + i * 150}" font-size="46" font-weight="700" fill="${WHT}">${text}</text>` + tick(p + i, 850, 535 + i * 150);
add(c, ['Lever to P', 'Engine off', 'Away from traffic'].map((s, i) => row('q3', i, s)).join('') + `<g id="out3" opacity="0">${[0, 1, 2].map(i => `<g transform="translate(${640 + i * 70} 950)"><circle cx="0" cy="-58" r="20" fill="${CYN}"/><rect x="-16" y="-34" width="32" height="56" rx="14" fill="${CYN}"/></g>`).join('')}</g>`);
run(3, (t) => { [aw(3, 'park'), aw(3, 'engine'), aw(3, 'everyone')].forEach((a, i) => op('q3' + i, ramp(t, a + .15))); op('out3', 0); });

// 3 parking brake + wedge the opposite corner (top view, nose up; flat = front right)
c = step(3, 'Brake on, block a wheel', 4);
const wr = (id, x, y, col) => `<rect id="${id}" x="${x - 20}" y="${y - 46}" width="40" height="92" rx="12" fill="${col}" stroke="${NAVY}" stroke-width="4"/>`;
add(c, `<g transform="translate(540 700)">${wr('w4fl', -112, -120, TYRE)}${wr('w4fr', 112, -120, COR)}${wr('w4rl', -112, 130, TYRE)}${wr('w4rr', 112, 130, TYRE)}
  <rect x="-100" y="-205" width="200" height="410" rx="60" fill="${BODY}" stroke="${WHT}" stroke-width="5"/><rect x="-74" y="-110" width="148" height="80" rx="20" fill="${NAVY}"/><rect x="-74" y="80" width="148" height="56" rx="16" fill="${NAVY}"/>
  <path id="d4" d="M112,-120 L-112,130" stroke="${AMB}" stroke-width="6" stroke-dasharray="16 12" opacity="0"/>
  <path id="wg4" d="M-160,232 L-64,232 L-64,180 Z" fill="${AMB}" stroke="${NAVY}" stroke-width="4" opacity="0"/></g>
  ${pill('f4', 840, 580, 170, 'flat', COR, 1)}${pill('k4', 250, 960, 280, 'rock here', AMB)}${pill('b4', 830, 820, 270, 'brake ON', COR)}`);
run(4, (t) => { op('b4', ramp(t, aw(4, 'brake'))); op('d4', ramp(t, aw(4, 'opposite'))); const g = ramp(t, aw(4, 'wedge'), .5); op('wg4', g); op('k4', ramp(t, aw(4, 'rock')));
  set('wg4', { transform: `translate(${(-160 * (1 - g)).toFixed(0)} 0)` }); });

// 4 loosen the nuts on the ground
c = step(4, 'Loosen the nuts', 5);
const LC = [480, 730];
add(c, `<rect x="40" y="945" width="1000" height="95" fill="${ROAD}"/>${wheelFace('wf5', LC[0], LC[1])}${nuts('n5', LC[0], LC[1])}
  <g id="wr5"><rect x="-22" y="-22" width="44" height="44" rx="10" fill="${METAL}" stroke="${NAVY}" stroke-width="4"/><rect x="-9" y="0" width="18" height="170" rx="9" fill="${METAL}" stroke="${NAVY}" stroke-width="3"/></g>
  <path id="ar5" d="M880,620 A90,90 0 1 0 880,800" stroke="${AMB}" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/><path id="ah5" d="M852,795 L884,802 L870,772" stroke="${AMB}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  ${pill('t5', 840, 880, 260, '½ turn left', AMB)}${pill('g5', 830, 470, 340, 'still on the ground', GRN)}`);
// draw order: the arrow loop sits right of the wheel
run(5, (t) => { op('g5', ramp(t, aw(5, 'still'))); const a0 = aw(5, 'turn'), seg = (aw(5, 'left') + .6 - a0) / 5;
  const i = clamp(Math.floor((t - a0) / seg), 0, 4), u = clamp((t - a0 - i * seg) / seg, 0, 1), [x, y] = NUT(i, LC[0], LC[1]);
  const th = -90 + i * 72;                    // handle points away from the wheel centre, then sweeps counterclockwise
  set('wr5', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(th - 90 - 60 * smooth(u * 1.4)).toFixed(1)})` }); op('wr5', ramp(t, aw(5, 'turn') - .3));
  [0, 1, 2, 3, 4].forEach(k => set('n5' + k, { opacity: t > a0 && (k < i || (k === i && u > .7)) ? .55 : 1 }));
  const r = ramp(t, aw(5, 'half')); op('ar5', r); op('ah5', r); op('t5', ramp(t, aw(5, 'left'))); });

// 5 place the jack (side view, front wheel flat)
c = step(5, 'Place the jack', 6);
const G = 920;   // ground line in the side views
add(c, `<rect x="40" y="${G}" width="1000" height="${1040 - G}" fill="${ROAD}"/><g transform="translate(430 ${G})">${carSide('c6', { flat: true })}</g>
  <g id="j6p" transform="translate(480 ${G})">${jackSvg('j6')}</g><path id="lp6" d="M480,770 L462,738 L498,738 Z" fill="${AMB}" opacity="0"/>
  ${pill('l6', 760, 470, 330, 'lifting point', AMB)}${pill('m6', 250, 560, 330, 'see your manual', CYN)}${pill('n6', 250, 470, 330, 'never on plastic', COR)}
  <path id="l6L" d="M700,505 L495,735" stroke="${AMB}" stroke-width="5" opacity="0"/>`);
jackH('j6', 82);
run(6, (t) => { const j = ramp(t, aw(6, 'jack'), .5); op('j6p', j); set('j6p', { transform: `translate(${(480 + 400 * (1 - j)).toFixed(0)} ${G})` });
  op('lp6', ramp(t, aw(6, 'lifting'))); op('l6', ramp(t, aw(6, 'lifting'))); op('l6L', ramp(t, aw(6, 'lifting'))); op('m6', ramp(t, aw(6, 'manual'))); op('n6', ramp(t, aw(6, 'next'))); });

// 6 raise until the flat lifts off the ground
c = step(6, 'Raise the car', 7);
add(c, `<rect x="40" y="${G}" width="1000" height="${1040 - G}" fill="${ROAD}"/><g id="c7p">${carSide('c7', { flat: true })}</g><g transform="translate(480 ${G})">${jackSvg('j7')}</g>
  <g id="gap7" opacity="0"><path d="M630,${G - 4} V${G - 60}" stroke="${GRN}" stroke-width="5"/><path d="M612,${G - 4} H648" stroke="${GRN}" stroke-width="5"/></g>
  ${pill('o7', 770, 470, 340, 'a few inches up', GRN)}<path id="ar7" d="M880,840 V640 M856,668 L880,640 L904,668" stroke="${WHT}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`);
const PIV = [-200 + 430, G];   // the rear tyre's contact patch stays put
run(7, (t) => { const k = ramp(t, aw(7, 'raise') + .1, aw(7, 'inches') - aw(7, 'raise') + .3), ang = -7.8 * k;
  set('c7p', { transform: `rotate(${ang.toFixed(2)} ${PIV[0]} ${PIV[1]}) translate(430 ${G})` });
  const lift = (480 - PIV[0]) * Math.sin(-ang * Math.PI / 180); jackH('j7', 82 + lift); op('ar7', ramp(t, aw(7, 'raise')) * (1 - ramp(t, aw(7, 'inches') + .6)));
  op('gap7', ramp(t, aw(7, 'hangs'))); op('o7', ramp(t, aw(7, 'inches'))); });

// 7 nuts off, wheel toward you
c = step(7, 'Take the wheel off', 8);
const WC = [540, 690];
add(c, `<circle cx="${WC[0]}" cy="${WC[1]}" r="200" fill="${DARK}"/>${studs(WC[0], WC[1])}<circle cx="${WC[0]}" cy="${WC[1]}" r="40" fill="${NAVY}" stroke="${GREY}" stroke-width="4"/>
  <g id="wh8">${wheelFace('wf8', WC[0], WC[1], METAL, COR)}${nuts('n8', WC[0], WC[1])}</g>${pill('y8', 540, 975, 300, 'toward you', CYN)}`);
run(8, (t) => { const a0 = aw(8, 'nuts');
  [0, 1, 2, 3, 4].forEach(i => { const u = ramp(t, a0 - .15 + i * .2, .3), [x, y] = NUT(i, WC[0], WC[1]);
    set('n8' + i, { opacity: (1 - u).toFixed(2), transform: `translate(${((x - WC[0]) * .9 * u).toFixed(1)} ${((y - WC[1]) * .9 * u).toFixed(1)})` }); });
  const p = ramp(t, aw(8, 'pull'), .9); set('wh8', { transform: `translate(${WC[0]} ${WC[1]}) scale(${(1 + .45 * p).toFixed(3)}) translate(${-WC[0]} ${-WC[1]})`, opacity: (1 - p).toFixed(2) });
  op('y8', ramp(t, aw(8, 'toward'))); });

// 8 spare on, nuts by hand
c = step(8, 'Put the spare on', 9);
add(c, `<circle cx="${WC[0]}" cy="${WC[1]}" r="200" fill="${DARK}"/>${studs(WC[0], WC[1])}<g id="sp9">${wheelFace('wf9', WC[0], WC[1], CYN)}${studs(WC[0], WC[1])}</g>
  <g id="nt9">${nuts('n9', WC[0], WC[1])}</g>${pill('s9', 250, 470, 220, 'spare', CYN)}${pill('h9', 540, 975, 260, 'by hand', AMB)}`);
run(9, (t) => { const s = ramp(t, aw(9, 'slide'), .8); set('sp9', { transform: `translate(${(-620 * (1 - s)).toFixed(0)} 0)` }); op('s9', ramp(t, aw(9, 'spare')));
  const a0 = aw(9, 'screw'); [0, 1, 2, 3, 4].forEach(i => op('n9' + i, ramp(t, a0 + i * .22, .2))); op('h9', ramp(t, aw(9, 'hand'))); });

// 9 lower, then tighten crossing to the opposite nut (star order 0, 2, 4, 1, 3)
c = step(9, 'Lower, then tighten', 10);
const ORD = [0, 2, 4, 1, 3], TC = [540, 690];
const starD = ORD.map((k, i) => { const [x, y] = NUT(k, TC[0], TC[1]); return (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }).join(' ') + ' Z';
add(c, `<rect x="40" y="910" width="1000" height="130" fill="${ROAD}"/><g id="lw10">${wheelFace('wf10', TC[0], TC[1], CYN)}
  <path id="st10" d="${starD}" stroke="${AMB}" stroke-width="7" fill="none" stroke-linejoin="round" opacity="0"/>${nuts('n10', TC[0], TC[1])}
  ${ORD.map((k, i) => { const [x, y] = NUT(k, TC[0], TC[1]); return `<g id="o10${i}" opacity="0"><circle cx="${x}" cy="${y}" r="27" fill="${AMB}"/>${T(x, y + 12, 34, i + 1, NAVY)}</g>`; }).join('')}</g>
  <path id="ar10" d="M880,520 V700 M856,672 L880,700 L904,672" stroke="${WHT}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  ${pill('p10', 880, 790, 220, 'lower', WHT)}`);
run(10, (t) => { const d = ramp(t, aw(10, 'lower'), .8); set('lw10', { transform: `translate(0 ${(-70 * (1 - d)).toFixed(0)})` }); const a = ramp(t, aw(10, 'lower') - .1) * (1 - ramp(t, aw(10, 'tighten'))); op('ar10', a); op('p10', a);
  const a0 = aw(10, 'tighten'), seg = (aw(10, 'opposite') + .5 - a0) / 5; ORD.forEach((k, i) => op('o10' + i, ramp(t, a0 + i * seg, .2)));
  const L = 2600, k = clamp((t - a0) / (seg * 5), 0, 1); set('st10', { opacity: t > a0 ? 1 : 0, 'stroke-dasharray': L, 'stroke-dashoffset': (L * (1 - k)).toFixed(0) }); });

// 10 jack away, drive slowly
c = step(10, 'Jack away, drive slowly', 11);
add(c, `<rect x="40" y="${G}" width="1000" height="${1040 - G}" fill="${ROAD}"/><path id="r11" d="M40,${G + 60} H1040" stroke="${WHT}" stroke-width="10" stroke-dasharray="60 50" opacity=".7"/>
  <g id="m11">${carSide('c11', { spare: true })}</g><g id="j11p" transform="translate(800 ${G})">${jackSvg('j11')}</g>
  ${pill('s11', 540, 470, 420, 'slow, short trips', AMB)}${pill('t11', 540, 560, 300, 'to a tire shop', CYN)}`);
jackH('j11', 60);
run(11, (t) => { const j = ramp(t, aw(11, 'jack'), .4); op('j11p', 1 - j); set('j11p', { transform: `translate(${(800 + 200 * j).toFixed(0)} ${G})` });
  const d = Math.max(0, t - aw(11, 'drive')); set('m11', { transform: `translate(${(400 + 60 * d).toFixed(0)} ${G})` }); set('r11', { 'stroke-dashoffset': (d * 120).toFixed(0) });
  op('s11', ramp(t, aw(11, 'slowly'))); op('t11', ramp(t, aw(11, 'shop'))); });

// tip: never under a car on a jack
c = step(0, 'Never under the car', 12);
add(c, `<rect x="40" y="${G}" width="1000" height="${1040 - G}" fill="${ROAD}"/><g transform="rotate(-7.8 ${PIV[0]} ${PIV[1]}) translate(430 ${G})">${carSide('c12', { flat: true })}</g>
  <g transform="translate(480 ${G})">${jackSvg('j12')}</g>
  <path id="z12" d="M250,${G - 2} L250,${G - 30} L800,${G - 108} L800,${G - 2} Z" fill="${COR}" opacity="0"/>
  <g id="x12" opacity="0"><path d="M270,${G - 150} L510,${G + 10} M510,${G - 150} L270,${G + 10}" stroke="${COR}" stroke-width="26" stroke-linecap="round"/></g>
  ${pill('n12', 540, 470, 520, 'NEVER under a jacked car', COR)}`);
jackH('j12', 82 + (480 - PIV[0]) * Math.sin(7.8 * Math.PI / 180));
ticker(S(12), DUR, (t) => { op('n12', ramp(t, aw(12, 'never'))); set('z12', { opacity: (.45 * ramp(t, aw(12, 'under'))).toFixed(2) }); op('x12', ramp(t, aw(12, 'body'))); });

kword('FLAT', aw(1, 'flat'), aw(1, 'spare') - .1); kword('SPARE', aw(1, 'spare'), S(2), true);
kword('PULL OFF', aw(2, 'pull'), aw(2, 'hazard') - .1); kword('HAZARDS', aw(2, 'hazard'), S(3), true);
kword('PARK', aw(3, 'park'), aw(3, 'away') - .1, true); kword('AWAY', aw(3, 'away'), S(4));
kword('BRAKE', aw(4, 'brake'), aw(4, 'wedge') - .1); kword('WEDGE', aw(4, 'wedge'), S(5), true);
kword('EACH NUT', aw(5, 'each'), aw(5, 'half') - .1); kword('HALF A TURN', aw(5, 'half'), S(6), true);
kword('JACK', aw(6, 'jack'), aw(6, 'manual') - .1, true); kword('MANUAL', aw(6, 'manual'), S(7));
kword('RAISE', aw(7, 'raise'), S(8), true);
kword('NUTS', aw(8, 'nuts'), aw(8, 'pull') - .1); kword('PULL', aw(8, 'pull'), S(9), true);
kword('SPARE', aw(9, 'spare'), aw(9, 'by') - .1, true); kword('BY HAND', aw(9, 'by'), S(10));
kword('LOWER', aw(10, 'lower'), aw(10, 'tighten') - .1); kword('TIGHTEN', aw(10, 'tighten'), S(11), true);
kword('SLOWLY', aw(11, 'slowly'), aw(11, 'short') - .1, true); kword('SHORT TRIPS', aw(11, 'short'), S(12));
kword('NEVER', aw(12, 'never'), null, true);
})();
