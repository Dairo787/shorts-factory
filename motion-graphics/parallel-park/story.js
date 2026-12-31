// How to Parallel Park (motion-graphics-0033). One step per line, one picture per step, numbered header.
// Top view, driving on the right, curb on the right. Our car's path is two true arcs of the same radius
// (wheel to the curb, then the other way), so the picture moves the way a car really can.
'use strict';
(() => {
const { S: SP, DUR, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, lineS, clamp, smooth, ticker, scene, show, cutPop, camV, kword } = M;
const NL = SP.lines.length;
const S = (n) => n > NL ? DUR : lineS('L' + String(n).padStart(2, '0'));
const nm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function aw(L, word, n = 1) { let k = 0; for (const x of SP.words) if (x.line === L - 1 && nm(x.w) === nm(word) && ++k === n) return x.s;
  throw new Error(`word "${word}" #${n} not in line ${L}`); }
const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
const op = (id, v) => set(id, { opacity: clamp(v, 0, 1).toFixed(2) });
const ramp = (t, a, d = .35) => smooth((t - a) / d);
const tr = (id, x, y, r = 0, s = 1) => set(id, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(3)})` });
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', GRN = '#5BE38A', ROAD = '#2A3157', WALK = '#3A4370', BLUE = '#2E5BD6', PARK1 = '#6B5FA8', PARK2 = '#4F7A8C';
const pill = (id, x, y, text, col, o = 0, fs = 36) => { const w = text.length * fs * .56 + 60;
  return `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, fs, text)}</g>`; };
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
function step(n, title, from, icon) {                // one scene per line, with a numbered header on its own backdrop
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".92"/><circle cx="125" cy="375" r="46" fill="${icon ? COR : AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${icon || n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);
const camAt = (s, k, fx, fy, sx, sy) => { Object.assign(s.cs, camV(k, fx, fy, sx, sy)); s.cs.ap(); };

// ---- the street (card pixels): curb at x 760, parked cars centred at x 721 ----
const CURB = 760, PX = 721, BY = 545, CY = 935, CL = 150, CW = 58;          // car ahead B at BY, car behind C at CY; gap 620..860 (1.6 car lengths)
const GAP0 = BY + CL / 2, GAP1 = CY - CL / 2;
// top view of a car, nose up, centre at 0,0; front wheels steer
const car = (id, col, blink) => `<g id="${id}">
  <rect x="-35" y="-62" width="12" height="28" rx="4" fill="#0B0F22" id="${id}fl"/><rect x="23" y="-62" width="12" height="28" rx="4" fill="#0B0F22" id="${id}fr"/>
  <rect x="-35" y="34" width="12" height="28" rx="4" fill="#0B0F22"/><rect x="23" y="34" width="12" height="28" rx="4" fill="#0B0F22"/>
  <rect x="${-CW / 2}" y="${-CL / 2}" width="${CW}" height="${CL}" rx="18" fill="${col}" stroke="${WHT}" stroke-width="4"/>
  <rect x="-21" y="-40" width="42" height="30" rx="9" fill="${NAVY}"/><rect x="-21" y="30" width="42" height="22" rx="8" fill="${NAVY}"/>
  ${blink ? `<g id="${blink}" opacity="0"><circle cx="27" cy="-68" r="11" fill="${AMB}"/><circle cx="27" cy="68" r="11" fill="${AMB}"/></g>` : ''}</g>`;
const steer = (id, deg) => { ['fl', 'fr'].forEach((k, i) => set(id + k, { transform: `rotate(${deg.toFixed(1)} ${i ? 29 : -29} -48)` })); };
function street(c, k, { cars = true } = {}) {
  add(c, `<rect x="40" y="290" width="${CURB - 40}" height="750" fill="${ROAD}"/><rect x="${CURB}" y="290" width="${1040 - CURB}" height="750" fill="${WALK}"/>
    <path d="M${CURB},290 V1040" stroke="${METAL}" stroke-width="10"/><path d="M420,290 V1040" stroke="${WHT}" stroke-width="8" stroke-dasharray="50 44" opacity=".55"/>
    ${T(900, 1000, 30, 'sidewalk', DIM)}`);
  if (cars) add(c, `<g transform="translate(${PX} ${BY})">${car(k + 'B', PARK1)}</g><g transform="translate(${PX} ${CY})">${car(k + 'C', PARK2)}</g>`);
}
// our car's path, integrated like a real car (rear axle 48 px behind the centre): start beside B about two feet out, back on a
// full-lock arc (radius 170 at the rear axle) to 40 degrees, where the front wheels draw level with B's back bumper (NY's turn point),
// then the other way (radius 180) until straight. Checked offline: it never touches B, C or the curb, and ends about a foot out.
const RA = 48, X0 = PX - 84, D2R = Math.PI / 180;
const PATH = (() => { let rx = X0, ry = BY + RA, th = 0; const a = [], b = []; const rec = (o) => o.push({ x: rx + Math.sin(th) * RA, y: ry - Math.cos(th) * RA, r: th / D2R });
  rec(a); while (th > -40 * D2R) { rx -= Math.sin(th); ry += Math.cos(th); th -= 1 / 170; rec(a); }
  b.push(a[a.length - 1]); while (th < 0) { rx -= Math.sin(th); ry += Math.cos(th); th = Math.min(0, th + 1 / 180); rec(b); }
  return [a, b]; })();
function pose(u) {                                   // u 0..1: wheel to the curb; 1..2: the other way, until straight
  const k = clamp(u, 0, 2), P = PATH[k <= 1 ? 0 : 1], f = (k <= 1 ? k : k - 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), q = f - i;
  return { x: P[i].x + (P[i + 1].x - P[i].x) * q, y: P[i].y + (P[i + 1].y - P[i].y) * q, r: P[i].r + (P[i + 1].r - P[i].r) * q };
}
const FINAL = (() => { const p = pose(2); return { x: p.x, y: p.y }; })();
const MID = (GAP0 + GAP1) / 2;                        // centred spot
const place = (id, p, st = 0) => { tr(id, p.x, p.y, p.r); steer(id, st); };
const wheel = (c, id, x, y) => add(c, `<g id="${id}"><circle cx="${x}" cy="${y}" r="70" fill="none" stroke="${METAL}" stroke-width="20"/><path d="M${x - 70},${y} H${x + 70} M${x},${y} V${y + 70}" stroke="${METAL}" stroke-width="14"/><circle cx="${x}" cy="${y}" r="20" fill="${DARK}"/><circle cx="${x}" cy="${y - 70}" r="12" fill="${AMB}"/></g>`);
const rot = (id, x, y, deg) => set(id, { transform: `rotate(${deg.toFixed(1)} ${x} ${y})` });
const vbr = (id, x, y0, y1, col) => `<g id="${id}" opacity="0"><path d="M${x - 14},${y0} H${x + 14} M${x},${y0} V${y1} M${x - 14},${y1} H${x + 14}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const hbr = (id, x0, x1, y, col) => `<g id="${id}" opacity="0"><path d="M${x0},${y - 14} V${y + 14} M${x0},${y} H${x1} M${x1},${y - 14} V${y + 14}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const bike = (id) => `<g id="${id}" opacity="0"><rect x="-6" y="-46" width="12" height="92" rx="6" fill="${COR}"/><path d="M-26,-30 H26" stroke="${WHT}" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="-6" r="17" fill="${AMB}" stroke="${NAVY}" stroke-width="4"/>${T(0, 86, 30, 'bike', COR)}</g>`;

// ---- intro: the street and the gap ----
let s = step(0, '', 1), c = s.cam;
street(c, 'i');
add(c, `<rect id="igap" x="${PX - 40}" y="${GAP0 + 8}" width="80" height="${GAP1 - GAP0 - 16}" rx="16" fill="${AMB}" fill-opacity=".14" stroke="${AMB}" stroke-width="5" stroke-dasharray="18 12" opacity="0"/>
  <g transform="translate(0 0)">${car('iA', BLUE, 'iAb')}</g>` + pill('ip', 540, 380, 'curb on your RIGHT', AMB, 0));
run(1, (t) => { const a = ramp(t, S(1) + .1, 1.4); place('iA', { x: X0, y: 1120 - (1120 - BY) * a, r: 0 });
  op('igap', ramp(t, aw(1, 'space'))); op('ip', ramp(t, aw(1, 'back'))); });

// ---- 1 find a gap ----
s = step(1, 'Find a big enough gap', 2); c = s.cam;
street(c, 'g');
add(c, `<g id="gh1" opacity="0"><rect x="${PX - 32}" y="${GAP0 + 6}" width="64" height="${CL - 12}" rx="18" fill="none" stroke="${CYN}" stroke-width="5" stroke-dasharray="14 10"/>${T(PX, GAP0 + CL / 2 + 12, 36, '1', CYN)}</g>
  <g id="gh2" opacity="0"><rect x="${PX - 32}" y="${GAP0 + CL + 6}" width="64" height="${CL / 2 - 12}" rx="14" fill="none" stroke="${AMB}" stroke-width="5" stroke-dasharray="14 10"/>${T(PX, GAP0 + CL + CL / 4 + 12, 30, '½', AMB)}</g>
  ${vbr('gbr', 640, GAP0, GAP1, AMB)}` + pill('gp', 400, 732, '1½ × your car', AMB) + `<g transform="translate(250 560)">${car('gA', BLUE)}</g>${T(250, 670, 30, 'your car', DIM)}`);
run(2, (t) => { op('gh1', ramp(t, aw(2, 'one'))); op('gh2', ramp(t, aw(2, 'half'))); op('gbr', ramp(t, aw(2, 'times'))); op('gp', ramp(t, aw(2, 'times'))); });

// ---- 2 signal and stop beside the car ahead ----
s = step(2, 'Signal and stop', 3); c = s.cam;
street(c, 'p');
add(c, `<g>${car('pA', BLUE, 'pAb')}</g>${hbr('pbr', X0 + CW / 2, PX - CW / 2, BY - 30, CYN)}` + pill('pp', 430, BY + 70, 'about 2 ft', CYN) + pill('pp0', 230, 720, 'mirrors', CYN) + pill('pp2', 230, 820, 'signal ON', AMB));
run(3, (t) => { const a = ramp(t, S(3) + .1, aw(3, 'beside') - S(3)); place('pA', { x: X0, y: 1110 - (1110 - BY) * a, r: 0 });
  op('pAb', t > aw(3, 'signal') && Math.floor((t - aw(3, 'signal')) * 3) % 2 === 0 ? 1 : 0); op('pp2', ramp(t, aw(3, 'signal'))); op('pp0', ramp(t, aw(3, 'mirrors')));
  op('pbr', ramp(t, aw(3, 'two'))); op('pp', ramp(t, aw(3, 'two'))); });

// ---- 3 back bumpers lined up ----
s = step(3, 'Line up the bumpers', 4); c = s.cam;
street(c, 'b');
add(c, `<g transform="translate(${X0} ${BY})">${car('bA', BLUE)}</g><path id="bline" d="M120,${GAP0} H${CURB - 6}" stroke="${AMB}" stroke-width="7" stroke-dasharray="20 12" opacity="0"/>`
  + pill('bp1', 420, GAP0 - 62, 'your bumper', CYN) + pill('bp2', 420, GAP0 + 62, 'its bumper', CYN) + tick('bk', 820, GAP0 - 70, 34));
camAt(s, 1.25, (X0 + PX) / 2, GAP0, 560, 720);
run(4, (t) => { op('bp1', ramp(t, aw(4, 'bumper'))); op('bline', ramp(t, aw(4, 'line'))); op('bp2', ramp(t, aw(4, 'bumper', 2))); op('bk', ramp(t, aw(4, 'bumper', 2) + .3)); });

// ---- 4 look all around ----
s = step(4, 'Mirrors and shoulders', 5); c = s.cam;
street(c, 'l');
add(c, `<path id="lcone" d="M${X0},${BY - 10} L${X0 - 200},${BY + 430} L${X0 + 130},${BY + 430}Z" fill="${CYN}" opacity="0"/>
  <g transform="translate(${X0} ${BY})">${car('lA', BLUE, 'lAb')}</g><g id="lbk">${bike('lbike')}</g>`
  + pill('lp1', 240, 520, 'left shoulder', CYN) + pill('lp2', 240, 620, 'right shoulder', CYN) + tick('lk', 240, 760));
run(5, (t) => { op('lp1', ramp(t, aw(5, 'both'))); op('lp2', ramp(t, aw(5, 'shoulders'))); op('lcone', .28 * ramp(t, aw(5, 'look')));
  const b0 = aw(5, 'bikes') - .5, k = clamp((t - b0) / 1.6, 0, 1); op('lbike', t > b0 && k < 1 ? 1 : 0); tr('lbike', 500, 1080 - 760 * k);
  op('lk', ramp(t, b0 + 1.6)); op('lAb', Math.floor(t * 3) % 2 === 0 ? 1 : 0); });

// ---- 5 back up, wheel all the way to the curb ----
s = step(5, 'Back up, turn to curb', 6); c = s.cam;
street(c, 'r');
add(c, `<path id="rtrail" d="" stroke="${CYN}" stroke-width="5" stroke-dasharray="10 10" fill="none" opacity=".8"/><g>${car('rA', BLUE)}</g>`);
wheel(c, 'rw', 200, 560);
add(c, pill('rp1', 200, 690, 'R  reverse', AMB) + pill('rp2', 200, 790, 'slowly', CYN) + pill('rp3', 200, 890, 'toward curb →', AMB));
const trail = (id, u1) => { let d = ''; for (let i = 0; i <= 30; i++) { const p = pose(u1 * i / 30); d += (i ? ' L' : 'M') + p.x.toFixed(1) + ',' + p.y.toFixed(1); } set(id, { d }); };
run(6, (t) => { const tw = ramp(t, aw(6, 'turn'), .6), u = clamp((t - aw(6, 'turn') - .2) / (S(7) - aw(6, 'turn') - .4), 0, 1);
  place('rA', pose(u), 30 * tw); trail('rtrail', u); rot('rw', 200, 560, 400 * tw);
  op('rp1', ramp(t, aw(6, 'back'))); op('rp2', ramp(t, aw(6, 'slowly'))); op('rp3', ramp(t, aw(6, 'curb'))); });

// ---- 6 front wheels level with the car ahead's back: turn the other way ----
s = step(6, 'Then turn the other way', 7); c = s.cam;
street(c, 'o');
add(c, `<path id="oline" d="M200,${GAP0} H${CURB - 6}" stroke="${AMB}" stroke-width="6" stroke-dasharray="18 12" opacity="0"/><g>${car('oA', BLUE)}</g><circle id="ofw" r="34" fill="none" stroke="${AMB}" stroke-width="6" opacity="0"/>`);
wheel(c, 'ow', 200, 700);
add(c, pill('op1', 260, GAP0 - 70, 'front wheels', AMB) + pill('op2', 200, 880, '← other way', CYN));
run(7, (t) => { const tw = ramp(t, aw(7, 'other'), .6), u = 1 + .35 * clamp((t - aw(7, 'other') - .2) / (S(8) - aw(7, 'other') - .2), 0, 1);
  const p = pose(u); place('oA', p, 30 - 60 * tw); rot('ow', 200, 700, 400 - 800 * tw);
  const th = p.r * D2R; set('ofw', { cx: (p.x + Math.sin(th) * 48).toFixed(1), cy: (p.y - Math.cos(th) * 48).toFixed(1) });
  op('ofw', ramp(t, aw(7, 'front')) * (1 - ramp(t, aw(7, 'other') + .4))); op('op1', ramp(t, aw(7, 'front')) * (1 - ramp(t, aw(7, 'other') + .4)));
  op('oline', ramp(t, aw(7, 'back')) * (1 - ramp(t, aw(7, 'other') + .4))); op('op2', ramp(t, aw(7, 'other'))); });

// ---- 7 keep backing until straight, stop before the car behind (zoomed on the back gap) ----
s = step(7, 'Straight, then stop', 8); c = s.cam;
street(c, 'k');
add(c, `<g>${car('kA', BLUE)}</g><rect id="kbr" x="${PX - CW / 2}" y="${FINAL.y + CL / 2 + 2}" width="${CW}" height="${GAP1 - FINAL.y - CL / 2 - 4}" fill="${COR}" opacity="0"/>`);
camAt(s, 1.6, 700, 800, 560, 700);
add(s.pop, pill('kp1', 250, 560, 'slowly', CYN) + tick('kk', 250, 680) + pill('kp2', 300, 900, 'STOP: room behind', COR) + `<path id="kpl" d="M450,880 L${560 + (PX - CW / 2 - 700) * 1.6},${700 + (FINAL.y + CL / 2 + 9 - 800) * 1.6}" stroke="${COR}" stroke-width="4" opacity="0"/>`);
run(8, (t) => { const u = 1.35 + .65 * clamp((t - S(8) - .1) / (aw(8, 'straight') - S(8) + .2), 0, 1); place('kA', pose(u), -30 * (1 - smooth((u - 1.35) / .65)));
  op('kp1', ramp(t, aw(8, 'slowly'))); op('kk', ramp(t, aw(8, 'straight'))); op('kbr', .8 * ramp(t, aw(8, 'stop'))); op('kp2', ramp(t, aw(8, 'stop'))); op('kpl', ramp(t, aw(8, 'stop'))); });

// ---- 8 wheels straight, pull forward to centre (zoomed on the gap) ----
s = step(8, 'Straighten, pull forward', 9); c = s.cam;
street(c, 'f');
add(c, `<g>${car('fA', BLUE)}</g>${vbr('fbr1', 800, GAP0, MID - CL / 2, GRN)}${vbr('fbr2', 800, MID + CL / 2, GAP1, GRN)}<path id="farr" d="M640,${MID + 40} V${MID - 50} M622,${MID - 28} L640,${MID - 50} L658,${MID - 28}" stroke="${AMB}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`);
camAt(s, 1.45, 721, MID, 600, 735);
add(s.pop, pill('fp1', 250, 560, 'wheels straight', CYN) + pill('fp2', 300, 940, 'room at both ends', GRN));
run(9, (t) => { const k = ramp(t, aw(9, 'pull'), 1.2); place('fA', { x: FINAL.x, y: FINAL.y + (MID - FINAL.y) * k, r: 0 }, 0);
  op('fp1', ramp(t, aw(9, 'wheels'))); op('farr', ramp(t, aw(9, 'forward')) * (1 - ramp(t, aw(9, 'room')))); op('fbr1', ramp(t, aw(9, 'room'))); op('fbr2', ramp(t, aw(9, 'room'))); op('fp2', ramp(t, aw(9, 'room'))); });

// ---- 9 close to the curb (zoomed in on the kerb side) ----
s = step(9, 'Close to the curb', 10); c = s.cam;
street(c, 'n');
add(c, `<g transform="translate(${FINAL.x} ${MID})">${car('nA', BLUE)}</g><g id="nbr" opacity="0"><path d="M${FINAL.x + CW / 2},${MID + 8} H${CURB - 5}" stroke="${AMB}" stroke-width="3" stroke-linecap="round"/><path d="M${FINAL.x + CW / 2},${MID} V${MID + 16} M${CURB - 5},${MID} V${MID + 16}" stroke="${AMB}" stroke-width="3"/></g>`);
camAt(s, 3, CURB - 10, MID, 640, 690);
add(s.pop, pill('np1', 840, 600, '1 ft or less', AMB, 0, 34) + pill('np2', 540, 985, 'rules differ by place', DIM, 0, 28) + `<path id="npl" d="M800,636 L650,686" stroke="${AMB}" stroke-width="4" opacity="0"/>`);
run(10, (t) => { op('nbr', ramp(t, aw(10, 'more'))); op('np1', ramp(t, aw(10, 'foot') - .2)); op('npl', ramp(t, aw(10, 'foot') - .2)); op('np2', ramp(t, aw(10, 'foot') + .3)); });

// ---- 10 too far out: forward and back in again ----
s = step(10, 'Too far out? Again', 11); c = s.cam;
street(c, 't');
add(c, `<g>${car('tA', BLUE)}</g><g id="tbr" opacity="0"><path id="tbrP" d="" stroke="${COR}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`);
camAt(s, 1.45, 721, MID, 600, 735);
add(s.pop, pill('tp1', 280, 560, 'too far out', COR) + pill('tp2', 280, 940, 'back in again', GRN) + tick('tk', 280, 830));
const FAR = FINAL.x - 30;
run(11, (t) => { const f = ramp(t, aw(11, 'pull'), .9), b = ramp(t, aw(11, 'back'), 1.2);
  const x = FAR + (FINAL.x - FAR) * b, y = MID - 30 * f + 30 * b, r = -10 * Math.sin(Math.PI * b);
  place('tA', { x, y, r }, 0); const x0 = x + CW / 2 + 2;
  set('tbrP', { d: `M${x0.toFixed(1)},${MID - 14} V${MID + 14} M${x0.toFixed(1)},${MID} H${CURB - 5} M${CURB - 5},${MID - 14} V${MID + 14}` });
  op('tbr', ramp(t, S(11) + .1) * (1 - f)); op('tp1', ramp(t, aw(11, 'too')) * (1 - f)); op('tp2', ramp(t, aw(11, 'back'))); op('tk', ramp(t, aw(11, 'again') + .3)); });

// ---- 11 parking brake, engine off ----
s = step(11, 'Brake on, engine off', 12); c = s.cam;
add(c, `<circle id="pb" cx="320" cy="660" r="130" fill="${DARK}" stroke="${GREY}" stroke-width="14"/>${T(320, 695, 96, '(P)', GREY, 'pbT')}${T(320, 850, 38, 'parking brake', DIM)}${T(320, 915, 46, 'OFF', GREY, 'pbS')}
  <circle id="eg" cx="760" cy="660" r="130" fill="${DARK}" stroke="${GRN}" stroke-width="14"/>${T(760, 650, 34, 'ENGINE')}${T(760, 695, 30, 'START/STOP')}${T(760, 850, 38, 'engine', DIM)}${T(760, 915, 46, 'ON', GRN, 'egS')}`);
run(12, (t) => { const on = t > aw(12, 'brake') + .2; set('pb', { stroke: on ? COR : GREY }); set('pbT', { fill: on ? COR : GREY }); $('pbS').textContent = on ? 'ON' : 'OFF'; set('pbS', { fill: on ? COR : GREY });
  const off = t > aw(12, 'off') + .2; set('eg', { stroke: off ? GREY : GRN, r: t > aw(12, 'off') && !off ? 118 : 130 }); $('egS').textContent = off ? 'OFF' : 'ON'; set('egS', { fill: off ? GREY : GRN }); });

// ---- tip: look before opening the door ----
s = step(12, 'Look before the door', 13, '!'); c = s.cam;
street(c, 'd');
add(c, `<g transform="translate(${FINAL.x} ${MID})"><path id="ddoor" d="M${-CW / 2},-30 L${-CW / 2 - 60},5" stroke="${WHT}" stroke-width="12" stroke-linecap="round" opacity="0"/>${car('dA', BLUE)}</g><g>${bike('dbike')}</g>`
  + pill('dp1', 250, 540, 'check first', AMB) + pill('dp2', 250, 880, 'then open', GRN) + tick('dk', 250, 740));
const BK0 = aw(13, 'open'), BK1 = Math.max(BK0 + 1.5, aw(13, 'bikes') + .2), OPEN = BK1 + .3;
ticker(S(13), DUR, (t) => { const k = clamp((t - BK0) / (BK1 - BK0), 0, 1); op('dbike', t < BK0 ? 0 : 1 - ramp(t, BK1 - .3, .3)); tr('dbike', FINAL.x - 120, 1060 - 560 * k);
  op('dp1', ramp(t, aw(13, 'check'))); op('dk', ramp(t, BK1)); op('dp2', ramp(t, OPEN)); op('ddoor', ramp(t, OPEN, .4)); });

// ---- kinetic words (narrated words only) ----
kword('PARALLEL', aw(1, 'parallel'), aw(1, 'back'), true); kword('CURB', aw(1, 'curb'), S(2), true);
kword('1½ CARS', aw(2, 'one'), S(3), true);
kword('MIRRORS', aw(3, 'mirrors'), aw(3, 'signal')); kword('SIGNAL', aw(3, 'signal'), aw(3, 'two')); kword('2 FEET', aw(3, 'two'), S(4), true);
kword('BUMPER', aw(4, 'bumper'), S(5), true);
kword('SHOULDERS', aw(5, 'shoulders'), aw(5, 'people'), true); kword('PEOPLE', aw(5, 'people'), S(6));
kword('SLOWLY', aw(6, 'slowly'), aw(6, 'curb')); kword('CURB', aw(6, 'curb'), S(7), true);
kword('LEVEL', aw(7, 'level'), aw(7, 'other')); kword('OTHER WAY', aw(7, 'other'), S(8), true);
kword('STRAIGHT', aw(8, 'straight'), aw(8, 'stop')); kword('STOP', aw(8, 'stop'), S(9), true);
kword('FORWARD', aw(9, 'forward'), aw(9, 'room')); kword('ROOM', aw(9, 'room'), S(10), true);
kword('1 FOOT', aw(10, 'foot'), S(11), true);
kword('AGAIN', aw(11, 'again'), S(12), true);
kword('BRAKE', aw(12, 'brake'), aw(12, 'off')); kword('OFF', aw(12, 'off'), S(13), true);
kword('DOOR', aw(13, 'door'), aw(13, 'bikes')); kword('BIKES', aw(13, 'bikes'), null, true);
})();
