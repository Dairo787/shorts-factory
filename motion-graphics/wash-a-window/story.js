// How to Wash Windows Without Streaks (motion-graphics-0037). One step per line, one picture per step, numbered header.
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
const lerp = (a, b, k) => a + (b - a) * k;
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', GRN = '#5BE38A', FRAME = '#C9D2E6', GLASS = '#2C4FA8', SKIN = '#E8B48A', SPONGE = '#F2C94C',
  CLOTH = '#4FC3A1', WATER = '#4C9BEA', MURK = '#8A7A55', DUST = '#A6AFC8', FOAM = '#EAF2FF';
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
// front view of a window: frame x0..x1, y0..y1 (frame 30 thick), sill below; `mid` = svg drawn over the glass, under the glints
const G = { x0: 255, x1: 825, y0: 495, y1: 925 };
function win(k, mid = '', { x0 = 220, x1 = 860, y0 = 460, y1 = 960 } = {}) {
  const gx0 = x0 + 35, gx1 = x1 - 35, gy0 = y0 + 35, gy1 = y1 - 35;
  return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12" fill="${FRAME}"/>
  <rect x="${gx0}" y="${gy0}" width="${gx1 - gx0}" height="${gy1 - gy0}" fill="${GLASS}"/>${mid}
  <path d="M${gx0 + 60},${gy1 - 40} L${gx0 + 200},${gy0 + 40} M${gx0 + 110},${gy1 - 40} L${gx0 + 250},${gy0 + 40}" stroke="${WHT}" stroke-width="10" opacity=".18" stroke-linecap="round"/>
  <rect id="${k}sill" x="${x0 - 30}" y="${y1}" width="${x1 - x0 + 60}" height="40" rx="8" fill="${FRAME}" stroke="${METAL}" stroke-width="3"/>`;
}
// grey streak marks on the glass
const streaks = (k, pts) => `<g id="${k}">${pts.map(([x, y, l], i) => `<path id="${k}${i}" d="M${x},${y} q${l / 3},-18 ${l / 1.5},4 t${l / 3},-6" stroke="${DUST}" stroke-width="9" fill="none" opacity=".75" stroke-linecap="round"/>`).join('')}</g>`;
// soapy film: pale layer with bubbles, clipped to a rect
const film = (k, x, y, w, h) => `<g id="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${FOAM}" opacity=".35"/>${[...Array(14)].map((_, i) => `<circle cx="${(x + 30 + ((i * 97) % (w - 60))).toFixed(0)}" cy="${(y + 30 + ((i * 61) % (h - 60))).toFixed(0)}" r="${8 + (i % 3) * 5}" fill="none" stroke="${FOAM}" stroke-width="3" opacity=".7"/>`).join('')}</g>`;
// hand: a rounded fist with a thumb, centred at the origin
const hand = `<rect x="-42" y="-30" width="84" height="62" rx="28" fill="${SKIN}" stroke="${NAVY}" stroke-width="3"/><path d="M-30,-8 H30 M-30,10 H30" stroke="#C98F66" stroke-width="3"/><rect x="34" y="-24" width="26" height="40" rx="13" fill="${SKIN}" stroke="${NAVY}" stroke-width="3"/>`;
// squeegee seen from the front; origin = middle of the rubber edge, handle up
const squeegee = (id, s = 1) => `<g id="${id}"><g transform="scale(${s})"><rect x="-14" y="-150" width="28" height="122" rx="12" fill="${AMB}" stroke="${NAVY}" stroke-width="3"/>
  <rect x="-118" y="-34" width="236" height="22" rx="7" fill="${METAL}" stroke="${NAVY}" stroke-width="3"/><rect x="-112" y="-14" width="224" height="14" rx="5" fill="#141828"/>
  <g transform="translate(0 -110)">${hand}</g></g></g>`;
// sponge held from above; origin = centre
const sponge = (id, inner = '') => `<g id="${id}"><g id="${id}b"><rect x="-80" y="-48" width="160" height="96" rx="26" fill="${SPONGE}" stroke="${NAVY}" stroke-width="4"/>
  ${[[-45, -15], [0, 10], [40, -20], [-20, 25], [55, 20], [-55, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#D9A92E"/>`).join('')}</g>${inner}<g transform="translate(0 -62)">${hand}</g></g>`;
// microfiber cloth bunched in a hand; origin = centre of the cloth
const cloth = (id, col = CLOTH) => `<g id="${id}"><path d="M-70,-30 Q-80,40 -50,52 L60,56 Q82,20 70,-34 Q0,-56 -70,-30 Z" fill="${col}" stroke="${NAVY}" stroke-width="4"/><path d="M-40,-10 Q0,10 40,-12 M-30,24 Q10,40 50,20" stroke="#2E8F75" stroke-width="4" fill="none"/>
  <g transform="translate(0 -52)">${hand}</g></g>`;
// bucket seen from the side; water surface y = wy; `wid` = id of the water body
const bucket = (k, cx, top, bot, wy, wcol = WATER) => { const tw = 190, bw = 150;
  return `<path d="M${cx - tw},${top} A${tw},${tw * .95} 0 0 1 ${cx + tw},${top}" stroke="${METAL}" stroke-width="8" fill="none"/>
  <path d="M${cx - tw},${top} L${cx - bw},${bot} L${cx + bw},${bot} L${cx + tw},${top} Z" fill="${DARK}" stroke="${METAL}" stroke-width="6"/>
  <path id="${k}w" d="M${cx - tw + (wy - top) * (tw - bw) / (bot - top) + 6},${wy} L${cx - bw + 6},${bot - 6} L${cx + bw - 6},${bot - 6} L${cx + tw - (wy - top) * (tw - bw) / (bot - top) - 6},${wy} Z" fill="${wcol}" opacity=".9"/>
  <path d="M${cx - tw},${top} L${cx - bw},${bot} M${cx + tw},${top} L${cx + bw},${bot}" stroke="${METAL}" stroke-width="6"/><ellipse cx="${cx}" cy="${top}" rx="${tw}" ry="18" fill="none" stroke="${METAL}" stroke-width="6"/>`; };

// ---- intro: a streaky window wiped clean ----
let c = step(0, '', 1);
const ST1 = [[300, 560, 200], [520, 620, 220], [330, 700, 240], [580, 760, 180], [300, 840, 210], [560, 870, 200]];
add(c, win('w1', streaks('st1', ST1) + `<rect id="cv1" x="${G.x0}" y="${G.y0}" width="290" height="0" fill="${GLASS}"/><rect id="cv1b" x="${G.x0 + 270}" y="${G.y0}" width="300" height="0" fill="${GLASS}"/>`)
  + `<g id="sq1" opacity="0">${squeegee('sq1i', .95)}</g>` + pill('p1', 540, 1000, 'reach it from the floor', AMB, 0, 32)
  + `<g id="xs1" opacity="0">${cross('x1', 760, 540, 34).replace('opacity="0"', '')}</g>` + tick('k1', 760, 540, 40));
run(1, (t) => {
  op('xs1', ramp(t, aw(1, 'streaky') - .1, .25) * (1 - ramp(t, aw(1, 'wash'), .3)));
  const a = aw(1, 'wash'), b = aw(1, 'floor') - .3, k1 = ramp(t, a, b - a), k2 = ramp(t, b, aw(1, 'marks') - b);
  op('sq1', ramp(t, a - .2, .2));
  const x = k2 > 0 ? G.x0 + 420 : G.x0 + 140, y = G.y0 + 10 + 420 * (k2 > 0 ? k2 : k1);
  tr('sq1', x, y);
  set('cv1', { height: (430 * k1).toFixed(0) }); set('cv1b', { height: (430 * k2).toFixed(0) });
  op('p1', ramp(t, aw(1, 'reach'), .3)); op('k1', ramp(t, aw(1, 'marks'), .3));
});

// ---- 1 mix: a few drops of dish soap in warm water ----
c = step(1, 'Mix soapy water', 2);
add(c, bucket('b2', 470, 640, 950, 700) + `<g id="steam">${[400, 470, 540].map((x, i) => `<path d="M${x},630 q-22,-40 0,-80 t0,-80" stroke="${DIM}" stroke-width="7" fill="none" opacity=".7" stroke-linecap="round"/>`).join('')}</g>
  <g id="bot2"><rect x="-38" y="-110" width="76" height="160" rx="22" fill="${GRN}" stroke="${NAVY}" stroke-width="4"/><rect x="-14" y="-140" width="28" height="34" rx="6" fill="${WHT}"/>${T(0, -20, 26, 'SOAP', NAVY)}</g>
  ${[0, 1, 2].map(i => `<circle id="dr2${i}" cx="0" cy="0" r="12" fill="${GRN}" opacity="0"/>`).join('')}
  <g id="spoon2"><path d="M0,0 L-60,-260" stroke="${METAL}" stroke-width="14" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="26" ry="14" fill="${METAL}"/></g>
  ${[0, 1, 2, 3, 4].map(i => `<circle id="bu2${i}" cx="${380 + i * 45}" cy="${690 - (i % 2) * 10}" r="${10 + (i % 3) * 4}" fill="none" stroke="${FOAM}" stroke-width="4" opacity="0"/>`).join('')}`
  + pill('p2a', 790, 900, 'about 1 tsp', GRN, 0, 34) + pill('p2b', 790, 980, 'per gallon', GRN, 0, 34) + pill('p2c', 220, 520, 'warm water', CYN, 0, 32));
run(2, (t) => {
  const tilt = ramp(t, aw(2, 'few') - .4, .4) * (1 - ramp(t, aw(2, 'bucket'), .4));
  tr('bot2', 680, 560, -100 * tilt);
  [0, 1, 2].forEach(i => { const t0 = aw(2, 'drops') + i * .3, k = clamp((t - t0) / .55, 0, 1);
    set('dr2' + i, { cx: '545', cy: (600 + 100 * k * k).toFixed(0), opacity: t > t0 && k < 1 ? '1' : '0' }); });
  const sk = ramp(t, aw(2, 'bucket') - .2, .3), a = (t - S(2)) * 7;
  op('spoon2', sk); tr('spoon2', 470 + 70 * Math.cos(a) * sk, 760 + 18 * Math.sin(a));
  [0, 1, 2, 3, 4].forEach(i => op('bu2' + i, ramp(t, aw(2, 'bucket') + i * .12, .3)));
  op('steam', ramp(t, aw(2, 'warm'), .3) * (.6 + .4 * Math.sin(t * 5)));
  op('p2a', ramp(t, aw(2, 'few'), .3)); op('p2b', ramp(t, aw(2, 'few') + .2, .3)); op('p2c', ramp(t, aw(2, 'warm'), .3));
});

// ---- 2 dust first: frame (right part only, the header covers the left), sill, glass ----
c = step(2, 'Dust first', 3);
const DU = [[[630, 478], [720, 476], [800, 479]], [[260, 978], [400, 982], [560, 976], [700, 980], [830, 978]], [[350, 600], [500, 720], [650, 640], [420, 840], [720, 820]]];
add(c, win('w3', DU[2].map(([x, y], i) => `<circle id="dg${i}" cx="${x}" cy="${y}" r="14" fill="${DUST}"/>`).join(''))
  + DU[0].map(([x, y], i) => `<circle id="df${i}" cx="${x}" cy="${y}" r="13" fill="${DUST}"/>`).join('') + DU[1].map(([x, y], i) => `<circle id="ds${i}" cx="${x}" cy="${y}" r="13" fill="${DUST}"/>`).join('')
  + `<g id="cl3">${cloth('cl3i', '#E7E1D2')}</g>` + pill('p3a', 940, 500, 'frame', AMB, 0, 30) + pill('p3b', 940, 1000, 'sill', AMB, 0, 30) + pill('p3c', 940, 700, 'glass', AMB, 0, 30));
run(3, (t) => {
  const f = aw(3, 'frame'), s = aw(3, 'sill'), g = aw(3, 'glass'), e = S(4) - .3;
  let x, y;
  if (t < s) { const k = ramp(t, f - .2, s - f); x = lerp(580, 830, k); y = 478; }
  else if (t < g) { const k = ramp(t, s, g - s); x = lerp(820, 260, k); y = 980; }
  else { const k = clamp((t - g) / (e - g), 0, 1); x = 540 + 230 * Math.sin(k * Math.PI * 4); y = lerp(560, 880, k); }
  tr('cl3', x, y);
  DU[0].forEach(([dx], i) => op('df' + i, t < s && x > dx - 20 && t > f - .2 ? 0 : t >= s ? 0 : 1));
  DU[1].forEach(([dx], i) => op('ds' + i, t >= g ? 0 : t >= s && x < dx + 20 ? 0 : 1));
  DU[2].forEach(([dx, dy], i) => op('dg' + i, t >= g && y > dy - 30 ? 0 : 1));
  op('p3a', ramp(t, f, .25)); op('p3b', ramp(t, s, .25)); op('p3c', ramp(t, g, .25));
});

// ---- 3 damp sponge: wet it, squeeze until it stops dripping ----
c = step(3, 'Damp sponge', 4);
add(c, bucket('b4', 540, 760, 1010, 810) + `<g id="sp4">${sponge('sp4i')}</g>` + [0, 1, 2, 3].map(i => `<path id="dd4${i}" d="M0,-14 Q10,4 0,12 Q-10,4 0,-14 Z" fill="${WATER}" opacity="0"/>`).join('')
  + pill('p4a', 250, 560, 'wet', CYN, 0, 34) + pill('p4b', 830, 560, 'squeeze', AMB, 0, 34) + pill('p4c', 830, 660, 'no drips', GRN, 0, 34) + tick('k4', 830, 760, 38));
run(4, (t) => {
  const dip = ramp(t, aw(4, 'wet') - .1, .4) * (1 - ramp(t, aw(4, 'sponge') + .3, .4));
  const sq = ramp(t, aw(4, 'squeeze'), .25);
  tr('sp4', 540, 600 + 230 * dip);
  set('sp4ib', { transform: `scale(${(1 + .1 * sq).toFixed(3)} ${(1 - .3 * sq).toFixed(3)})` });
  const stop = aw(4, 'stops');
  [0, 1, 2, 3].forEach(i => { const per = .5, t0 = aw(4, 'squeeze') + i * .13, ph = ((t - t0) % per + per) % per / per;
    const on = t > t0 && t < stop + .1 - i * .05; set('dd4' + i, { transform: `translate(${490 + i * 34} ${650 + 130 * ph * ph})`, opacity: on ? '1' : '0' }); });
  op('p4a', ramp(t, aw(4, 'wet'), .25)); op('p4b', ramp(t, aw(4, 'squeeze'), .25)); op('p4c', ramp(t, aw(4, 'dripping'), .25)); op('k4', ramp(t, aw(4, 'dripping') + .15, .25));
});

// ---- 4 wash the glass from top to bottom ----
c = step(4, 'Wash top to bottom', 5);
add(c, win('w5', `<g clip-path="none"><clipPath id="fc5"><rect id="fr5" x="${G.x0}" y="${G.y0}" width="570" height="0"/></clipPath><g clip-path="url(#fc5)">${film('fm5', G.x0, G.y0, 570, 430)}</g></g>`)
  + `<g id="sp5">${sponge('sp5i')}</g>` + `<g id="ar5" opacity="0"><path d="M940,500 V900" stroke="${AMB}" stroke-width="10" stroke-linecap="round"/><path d="M910,866 L940,906 L970,866" stroke="${AMB}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
  + pill('p5a', 940, 470, 'top', AMB, 0, 28) + pill('p5b', 940, 980, 'bottom', AMB, 0, 28));
run(5, (t) => {
  const a = aw(5, 'wipe'), e = S(6) - .2, k = clamp((t - a) / (e - a), 0, 1), y = lerp(G.y0 + 50, G.y1 - 50, k);
  tr('sp5', 540 + 200 * Math.sin(k * Math.PI * 6), y);
  set('fr5', { height: clamp(y - G.y0 + 50, 0, 430).toFixed(0) });
  op('ar5', ramp(t, aw(5, 'top'), .3)); op('p5a', ramp(t, aw(5, 'top'), .25)); op('p5b', ramp(t, aw(5, 'bottom'), .25));
});

// ---- 5 squeegee: top corner, one smooth stroke straight down ----
c = step(5, 'Squeegee down', 6);
const H = { x0: 255, y0: 565, h: 370 }, SW = 177, SQ = .75;   // shorter window so the squeegee handle stays under the header
add(c, win('w6', film('fm6', H.x0, H.y0, 570, H.h) + `<rect id="cv6" x="${H.x0}" y="${H.y0}" width="${SW}" height="0" fill="${GLASS}"/>`, { y0: 530, y1: 970 })
  + `<g id="sq6">${squeegee('sq6i', SQ)}</g>` + pill('p6a', 640, 640, 'top corner', AMB, 0, 32) + `<g id="ar6" opacity="0"><path d="M940,580 V900" stroke="${AMB}" stroke-width="10" stroke-linecap="round"/><path d="M910,866 L940,906 L970,866" stroke="${AMB}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
  + pill('p6b', 640, 800, 'one stroke', GRN, 0, 32));
run(6, (t) => {
  const a = aw(6, 'pull'), e = aw(6, 'stroke') + .3, k = smooth(clamp((t - a) / (e - a), 0, 1));
  const ent = ramp(t, aw(6, 'place') - .1, .5);
  tr('sq6', H.x0 + SW / 2, lerp(H.y0 + 60, H.y0 + 4, ent) + (H.h - 10) * k); op('sq6', ent);
  set('cv6', { height: ((H.h - 4) * k).toFixed(0) });
  op('p6a', ramp(t, aw(6, 'corner'), .25) * (1 - ramp(t, a + .6, .3))); op('ar6', ramp(t, aw(6, 'straight'), .3)); op('p6b', ramp(t, aw(6, 'one'), .25));
});

// ---- 6 overlap each stroke by about an inch ----
c = step(6, 'Overlap strokes', 7);
const OV = 24, X2 = H.x0 + SW - OV, X3 = X2 + SW - OV;
add(c, win('w7', film('fm7', H.x0, H.y0, 570, H.h) + `<rect x="${H.x0}" y="${H.y0}" width="${SW}" height="${H.h}" fill="${GLASS}"/><rect id="cv7a" x="${X2}" y="${H.y0}" width="${SW}" height="0" fill="${GLASS}"/>
  <rect id="cv7b" x="${X3}" y="${H.y0}" width="${SW}" height="0" fill="${GLASS}"/><rect id="ov7" x="${X2}" y="${H.y0}" width="${OV}" height="${H.h}" fill="${AMB}" opacity="0"/><rect id="ov7b" x="${X3}" y="${H.y0}" width="${OV}" height="${H.h}" fill="${AMB}" opacity="0"/>`, { y0: 530, y1: 970 })
  + `<g id="sq7">${squeegee('sq7i', SQ)}</g>` + pill('p7', 790, 478, 'about 1 inch overlap', AMB, 0, 30));
run(7, (t) => {
  const a1 = aw(7, 'over') - .2, k1 = smooth(clamp((t - a1) / 1.1, 0, 1)), a2 = aw(7, 'strokes') - .3, k2 = smooth(clamp((t - a2) / 1.0, 0, 1));
  const two = t >= a2 - .25;
  const x = two ? X3 + SW / 2 : X2 + SW / 2, y = H.y0 + 4 + (H.h - 10) * (two ? k2 : k1);
  tr('sq7', x, y);
  set('cv7a', { height: ((H.h - 4) * k1).toFixed(0) }); set('cv7b', { height: ((H.h - 4) * k2).toFixed(0) });
  op('ov7', .55 * ramp(t, aw(7, 'inch'), .3)); op('ov7b', .55 * ramp(t, aw(7, 'overlap'), .3)); op('p7', ramp(t, aw(7, 'inch'), .3));
});

// ---- 7 wipe the blade on a dry cloth after every stroke ----
c = step(7, 'Wipe the blade', 8);
add(c, `<g transform="translate(540 830) scale(2)">${squeegee('sq8')}</g>`
  + [...Array(8)].map((_, i) => `<path id="dw8${i}" d="M0,-14 Q11,4 0,13 Q-11,4 0,-14 Z" transform="translate(${330 + i * 60} ${846 + (i % 2) * 8})" fill="${MURK}" opacity=".95"/>`).join('')
  + `<g id="cl8">${cloth('cl8i')}</g>` + pill('p8a', 540, 520, 'after EVERY stroke', AMB, 0, 34)
  + `<g id="sm8" opacity="0"><rect x="160" y="890" width="260" height="110" rx="10" fill="${GLASS}" stroke="${FRAME}" stroke-width="8"/><path d="M190,950 q40,-20 80,4 t80,-6" stroke="${MURK}" stroke-width="12" fill="none" stroke-linecap="round"/></g>`
  + cross('x8', 290, 945, 40) + pill('p8b', 700, 945, 'no dirty smears', GRN, 0, 32));
run(8, (t) => {
  const a = aw(8, 'wipe'), e = aw(8, 'every'), k = clamp((t - a) / (e - a), 0, 1), x = lerp(250, 830, k);
  tr('cl8', x, 830 + 8 * Math.sin(t * 14) * (k > 0 && k < 1));
  for (let i = 0; i < 8; i++) op('dw8' + i, t > a && x > 330 + i * 60 ? 0 : .95);
  op('p8a', ramp(t, aw(8, 'every'), .25)); op('sm8', ramp(t, aw(8, 'dirty'), .25)); op('x8', ramp(t, aw(8, 'smear'), .25)); op('p8b', ramp(t, aw(8, 'smear') + .1, .25));
});

// ---- 8 dry the frame edges and the sill ----
c = step(8, 'Dry edges and sill', 9);
const ED = [[272, 600], [272, 760], [272, 880], [810, 640], [810, 820], [400, 910], [560, 912], [700, 908]], SL = [[260, 976], [430, 978], [620, 976], [800, 978]];
add(c, win('w9') + ED.map(([x, y], i) => `<path id="e9${i}" d="M${x},${y - 14} Q${x + 10},${y + 4} ${x},${y + 12} Q${x - 10},${y + 4} ${x},${y - 14} Z" fill="${CYN}"/>`).join('')
  + SL.map(([x, y], i) => `<ellipse id="s9${i}" cx="${x}" cy="${y}" rx="34" ry="9" fill="${CYN}" opacity=".9"/>`).join('')
  + `<g id="cl9">${cloth('cl9i')}</g>` + pill('p9a', 540, 700, 'frame edges', AMB, 0, 32) + pill('p9b', 540, 860, 'sill', AMB, 0, 32));
run(9, (t) => {
  const a = aw(9, 'edges') - .5, s = aw(9, 'sill'), e = S(10) - .3;
  // path: down the left edge, along the bottom edge, up the right edge, then along the sill
  const P = [[272, 520], [272, 905], [810, 905], [810, 560]], seg = [385, 538, 345], L = 1268;
  let x = 272, y = 520, dist = 0;
  if (t < s) { dist = L * ramp(t, a, s - a - .1); }
  if (t < s) { let d = L * ramp(t, a, s - a - .1); for (let i = 0; i < 3; i++) { const u = Math.min(1, d / seg[i]); if (d <= 0) break;
      x = lerp(P[i][0], P[i + 1][0], u); y = lerp(P[i][1], P[i + 1][1], u); d -= seg[i]; } }
  else { const k = ramp(t, s, e - s); x = lerp(840, 240, k); y = 972; }
  tr('cl9', x, y);
  const at9 = ([px, py]) => px < 300 ? py - 520 : (px > 790 ? 385 + 538 + (905 - py) : 385 + (px - 272));   // drop's distance along the path
  ED.forEach((p, i) => op('e9' + i, t >= s || dist > at9(p) ? 0 : 1));
  SL.forEach(([px], i) => op('s9' + i, t >= s && x < px + 30 ? 0 : .9));
  op('p9a', ramp(t, aw(9, 'edges'), .25) * (1 - ramp(t, s, .2))); op('p9b', ramp(t, s, .25));
});

// ---- 9 buff a leftover streak with a dry corner of the cloth ----
c = step(9, 'Buff any streak', 10);
add(c, `<rect x="120" y="470" width="840" height="540" rx="14" fill="${FRAME}"/><rect x="150" y="500" width="780" height="480" fill="${GLASS}"/>
  <path id="st10" d="M330,720 q110,-50 220,6 t200,-10" stroke="${DUST}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M200,940 L320,540 M250,940 L370,540" stroke="${WHT}" stroke-width="12" opacity=".15" stroke-linecap="round"/>
  <g id="cl10"><g transform="rotate(-25)"><path d="M0,0 L-50,-110 Q30,-140 80,-90 Z" fill="${CLOTH}" stroke="${NAVY}" stroke-width="4"/><g transform="translate(15 -130)">${hand}</g></g></g>`
  + pill('p10a', 540, 560, 'dry corner', AMB, 0, 32) + tick('k10', 840, 880, 44));
run(10, (t) => {
  const a = aw(10, 'buff'), e = S(11) - .4, k = clamp((t - a) / (e - a), 0, 1);
  const x = lerp(340, 740, k) + 40 * Math.cos(t * 12) * (k > 0 && k < 1), y = 720 + 40 * Math.sin(t * 12) * (k > 0 && k < 1);
  tr('cl10', t < a ? 330 : x, t < a ? 860 : y);
  op('st10', 1 - ramp(t, a + .2, e - a - .2));
  op('p10a', ramp(t, aw(10, 'corner'), .25)); op('k10', ramp(t, e - .1, .25));
});

// ---- 10 change the water once it turns murky ----
c = step(10, 'Change murky water', 11);
add(c, bucket('b11', 540, 640, 950, 700) + pill('p11a', 540, 1000, 'murky', COR, 0, 34) + pill('p11b', 540, 1000, 'fresh water', GRN, 0, 34)
  + `<g id="tap11" opacity="0"><rect x="560" y="490" width="160" height="40" rx="12" fill="${METAL}"/><rect x="560" y="490" width="36" height="80" rx="10" fill="${METAL}"/></g><rect id="flow11" x="566" y="570" width="24" height="0" fill="${WATER}" opacity=".85"/>
  <g id="win11" opacity="0"><rect x="790" y="470" width="170" height="200" rx="8" fill="${FRAME}"/><rect x="810" y="490" width="130" height="160" fill="${GLASS}"/>${T(875, 720, 34, 'next one', DIM)}</g>`);
run(11, (t) => {
  const m = ramp(t, aw(11, 'water') - .2, aw(11, 'murky') - aw(11, 'water') + .2), dump = ramp(t, aw(11, 'before'), .4), fill = ramp(t, aw(11, 'before') + .4, 1.0);
  const mc = (i) => Math.round(lerp(parseInt(WATER.substr(i, 2), 16), parseInt(MURK.substr(i, 2), 16), dump < 1 ? m : 0)).toString(16).padStart(2, '0');
  set('b11w', { fill: '#' + mc(1) + mc(3) + mc(5), opacity: (.9 * (dump < 1 ? 1 - dump : fill)).toFixed(2) });
  op('p11a', ramp(t, aw(11, 'murky'), .25) * (1 - dump)); op('p11b', fill);
  op('tap11', ramp(t, aw(11, 'before') + .2, .3)); set('flow11', { height: (fill > 0 && fill < 1 ? 120 : 0).toFixed(0) });
  op('win11', ramp(t, aw(11, 'next'), .3));
});

// ---- tip: cloudy day or shade, not hot sun ----
c = step(0, 'Cloudy or shade', 12, '!');
add(c, `<rect x="90" y="470" width="420" height="530" rx="26" fill="${DARK}"/><rect x="570" y="470" width="420" height="530" rx="26" fill="${DARK}"/>
  <g id="cl12"><circle cx="250" cy="560" r="48" fill="${DIM}"/><circle cx="320" cy="540" r="62" fill="${DIM}"/><circle cx="380" cy="570" r="44" fill="${DIM}"/><rect x="230" y="560" width="180" height="56" rx="28" fill="${DIM}"/></g>
  <rect x="160" y="650" width="280" height="250" rx="8" fill="${FRAME}"/><rect x="180" y="670" width="240" height="210" fill="${GLASS}"/>
  <g id="sun12"><circle cx="780" cy="560" r="56" fill="${AMB}"/>${[...Array(8)].map((_, i) => `<path d="M${780 + 74 * Math.cos(i * Math.PI / 4)},${560 + 74 * Math.sin(i * Math.PI / 4)} L${780 + 100 * Math.cos(i * Math.PI / 4)},${560 + 100 * Math.sin(i * Math.PI / 4)}" stroke="${AMB}" stroke-width="10" stroke-linecap="round"/>`).join('')}</g>
  <rect x="640" y="650" width="280" height="250" rx="8" fill="${FRAME}"/><rect x="660" y="670" width="240" height="210" fill="${GLASS}"/>
  <g id="sk12" opacity="0"><path d="M690,720 q40,-20 80,4 t70,-6 M700,800 q50,-24 100,4 t60,-4 M680,850 q30,-14 60,2" stroke="${DUST}" stroke-width="9" fill="none" stroke-linecap="round"/></g>`
  + tick('k12', 300, 945, 40) + cross('x12', 780, 945, 36) + pill('p12', 300, 775, 'or shade', CYN, 0, 32));
run(12, (t) => {
  op('cl12', ramp(t, aw(12, 'cloudy'), .3)); op('k12', ramp(t, aw(12, 'day'), .3)); op('p12', ramp(t, aw(12, 'shade'), .3));
  op('sun12', ramp(t, aw(12, 'sun'), .3)); op('sk12', ramp(t, aw(12, 'dry'), .4)); op('x12', ramp(t, aw(12, 'streaks'), .3));
});

kword('WINDOWS', aw(1, 'windows'), S(2), true); kword('SOAP', aw(2, 'soap'), S(3), true); kword('DUST', aw(3, 'dust'), S(4), true);
kword('SQUEEZE', aw(4, 'squeeze'), S(5), true); kword('TOP TO\nBOTTOM', aw(5, 'top'), S(6)); kword('SQUEEGEE', aw(6, 'squeegee'), aw(6, 'pull')); kword('DOWN', aw(6, 'down'), S(7), true);
kword('INCH', aw(7, 'inch'), aw(7, 'overlap')); kword('OVERLAP', aw(7, 'overlap'), S(8), true); kword('BLADE', aw(8, 'blade'), S(9), true); kword('DRY', aw(9, 'dry'), S(10), true);
kword('BUFF', aw(10, 'buff'), S(11), true); kword('MURKY', aw(11, 'murky'), S(12), true); kword('SHADE', aw(12, 'shade'), null, true);
})();
