// InfoMotion Daily: "Where Rain Goes After the Curb Drain" (storm-drain-to-the-river, 2026-12-27). 9 lines.
// One scene per line, cuts on line starts, every cue on a spoken word. Street, house, pipes, plant, overflow wall and
// river are generic flat schematics (no real city, no brand, not to scale). Figures follow writing/02-claim-ledger.md:
// USGS 27,154 gallons per inch on an acre (said "about 27,000"), EPA "more than 5 times" the runoff of woodland,
// EPA/GAO about 700 combined-sewer communities, EPA's 2004 estimate of about 850 billion gallons a year.
'use strict';
(() => {
const { S, DUR, tl, gsap, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, rnd, clamp, smooth, X, tw, camV, cam, drawIn,
  pop, fadeIn, fadeOut, ticker, count, tag, showTag, readout, corner, showCorner, scene, show, cutPop, num, countUp,
  arrow, showArrow, kword } = M;

const NL = S.lines.length;
const T = {}; for (let i = 1; i <= NL; i++) { const k = 'L' + String(i).padStart(2, '0'); T[k] = lineS(k); }
T.END = DUR;
const ASPH = '#2A3566', KERB = '#3E4A86', SOIL = '#18204A', STEEL = '#7C86A6', DARK = '#0B1029', PANEL = '#1C2654',
  WATER = '#2B55C4', TREE = '#2F7D6B', ROOF = '#4A5690', WALL = '#C9D1E0';

// ---------- shared drawings ----------
// a pipe along path d: steel wall, dark bore, and a flow line #<id>F (hidden until flowIn)
function pipe(parent, id, d, wd = 40, col = CYN) {
  add(parent, `<path d="${d}" stroke="${STEEL}" stroke-width="${wd + 12}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="${DARK}" stroke-width="${wd}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path id="${id}F" d="${d}" stroke="${col}" stroke-width="${Math.round(wd * .36)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`);
}
function flowIn(id, t, dur) { tl.set('#' + id + 'F', { opacity: 1 }, t); drawIn($(id + 'F'), t, dur, 'power1.inOut'); }
// moving dots along a flow path from t0 to t1 (seek-safe)
function dots(parent, id, n, col, t0, t1, speed = 260, r = 7) {
  let m = ''; for (let i = 0; i < n; i++) m += `<circle id="${id}d${i}" r="${r}" fill="${col}" opacity="0"/>`;
  add(parent, m);
  const p = $(id + 'F'), L = p.getTotalLength();
  for (let i = 0; i < n; i++) tl.set('#' + id + 'd' + i, { opacity: .95 }, t0);
  ticker(t0, t1, (t) => { for (let i = 0; i < n; i++) { const q = p.getPointAtLength(((t - t0) * speed + i * L / n) % L);
    const e = $(id + 'd' + i); e.setAttribute('cx', q.x.toFixed(1)); e.setAttribute('cy', q.y.toFixed(1)); } });
}
// falling rain between x0..x1, y0..y1 while a..b (streaks), from t `on`
function rain(parent, id, x0, x1, y0, y1, n, a, b, on = a, col = '#8FB4F0') {
  const D = []; let m = `<g id="${id}">`;
  for (let i = 0; i < n; i++) { D.push({ x: x0 + rnd() * (x1 - x0), ph: rnd(), sp: .8 + rnd() * .5 });
    m += `<line id="${id}${i}" x1="0" y1="0" x2="-6" y2="-30" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity=".85"/>`; }
  add(parent, m + '</g>');
  tl.set('#' + id, { opacity: 0 }, Math.max(0, a - .01)); tl.set('#' + id, { opacity: 1 }, on);
  if (a === 0 && on === 0) $(id).setAttribute('opacity', 1);
  ticker(a, b, (t) => { D.forEach((d, i) => { const k = ((t * d.sp * 1.6) + d.ph) % 1, y = y0 + 30 + k * (y1 - y0 - 30);
    $(id + i).setAttribute('transform', `translate(${(d.x + k * 18).toFixed(1)} ${y.toFixed(1)})`); }); });
}
function grateTop(x, y, wd, h) {                          // street grate seen from the side: a slot with bars
  let b = ''; for (let i = 1; i < 6; i++) b += `<line x1="${x + i * wd / 6}" y1="${y}" x2="${x + i * wd / 6}" y2="${y + h}" stroke="${STEEL}" stroke-width="4"/>`;
  return `<rect x="${x}" y="${y}" width="${wd}" height="${h}" fill="${DARK}" stroke="${STEEL}" stroke-width="4"/>${b}`;
}
function river(x, y, x2 = 1040, y2 = 1040) {
  return `<rect x="${x}" y="${y}" width="${x2 - x}" height="${y2 - y}" fill="${WATER}" opacity=".85"/>
    <path d="M${x},${y + 4} q20,-10 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" stroke="#6E95F0" stroke-width="5" fill="none"/>`;
}
function house(x, y, wd, h) {                              // roof peak above (x + wd/2, y - h*.55); wall from y to y + h
  return `<path d="M${x - 22},${y} L${x + wd / 2},${y - h * .55} L${x + wd + 22},${y} Z" fill="${ROOF}" stroke="#6E7BC0" stroke-width="4" stroke-linejoin="round"/>
    <rect x="${x}" y="${y}" width="${wd}" height="${h}" fill="${PANEL}" stroke="${STEEL}" stroke-width="4"/>
    <rect x="${x + wd * .2}" y="${y + h * .22}" width="${wd * .22}" height="${h * .22}" fill="#33438A"/><rect x="${x + wd * .58}" y="${y + h * .22}" width="${wd * .22}" height="${h * .22}" fill="#33438A"/>
    <rect x="${x + wd * .4}" y="${y + h * .58}" width="${wd * .2}" height="${h * .42}" fill="#33438A"/>`;
}
function tree(x, y, s = 1) {
  return `<rect x="${x - 8 * s}" y="${y - 60 * s}" width="${16 * s}" height="${60 * s}" fill="#6B5A4A"/>
    <circle cx="${x}" cy="${y - 100 * s}" r="${54 * s}" fill="${TREE}"/><circle cx="${x - 30 * s}" cy="${y - 70 * s}" r="${36 * s}" fill="${TREE}"/><circle cx="${x + 32 * s}" cy="${y - 72 * s}" r="${38 * s}" fill="#3A8F7B"/>`;
}

// =============== A (L01): rain falls through a curb grate; the pipe below carries it straight to a river ===============
const A = scene('A');
add(A.cam, `<rect x="40" y="520" width="1000" height="520" fill="${SOIL}"/>
  <rect x="40" y="440" width="170" height="80" fill="${KERB}"/><rect x="210" y="470" width="640" height="50" fill="${ASPH}"/>
  <path d="M850,470 L850,520 L905,790 L1040,790 L1040,520 Z" fill="${SOIL}"/>${river(880, 790)}
  ${grateTop(400, 466, 76, 14)}`);
pipe(A.cam, 'pA', 'M438,482 L438,622 Q438,664 480,668 L884,792', 40);
add(A.cam, `<g id="ghostA" opacity="0"><rect x="470" y="850" width="250" height="110" rx="22" fill="none" stroke="${GREY}" stroke-width="4" stroke-dasharray="14 10"/>
  <text x="595" y="898" text-anchor="middle" font-size="30" fill="${GREY}">treatment</text><text x="595" y="934" text-anchor="middle" font-size="30" fill="${GREY}">plant</text>
  <path id="ghostL" d="M595,850 L595,742" stroke="${GREY}" stroke-width="4" stroke-dasharray="10 10"/></g>
  <g id="xA" opacity="0"><circle cx="740" cy="852" r="34" fill="${NAVY}" stroke="${COR}" stroke-width="6"/><path d="M724,836 L756,868 M756,836 L724,868" stroke="${COR}" stroke-width="8" stroke-linecap="round"/></g>`);
rain(A.cam, 'rA', 60, 840, 300, 470, 26, 0, T.L02);
tag(A.cam, 'tgDrain', 300, 380, 'curb drain', 438, 470, CYN);
show('A', 0, T.L02);
Object.assign(A.cs, camV(1.06, 540, 640, 540, 665)); A.cs.ap();
cam(A.cs, 1, 540, 665, 540, 665, 0, T.L02, 'sine.inOut');
flowIn('pA', .05, w('L01', 8) - .05);
dots(A.cam, 'pA', 6, '#BFF4FA', w('L01', 8), T.L02, 300, 6);
showTag('tgDrain', w('L01', 5));
tl.set('#ghostA', { opacity: 1 }, w('L01', 8)); fadeIn('#ghostA', w('L01', 8), .3, 0);
tl.set('#xA', { opacity: 1 }, w('L01', 11)); pop('#xA', w('L01', 11), .4);
tl.fromTo('#ghostA rect', { attr: { stroke: GREY } }, { attr: { stroke: COR }, duration: .2 }, w('L01', 11));

// =============== C (L02): roof and street runoff -> grate -> pipe downhill -> river or stream ===============
const C = scene('C');
add(C.cam, `<rect x="40" y="600" width="1000" height="440" fill="${SOIL}"/>
  <rect x="40" y="600" width="780" height="40" fill="${ASPH}"/>
  <path d="M820,600 L820,640 L875,850 L1040,850 L1040,600 Z" fill="${SOIL}"/>${river(870, 850)}
  ${house(110, 440, 180, 160)}
  <path d="M296,440 L320,440 L320,600" stroke="${STEEL}" stroke-width="10" fill="none" stroke-linejoin="round"/>
  ${grateTop(560, 596, 64, 12)}`);
pipe(C.cam, 'pC', 'M592,612 L592,720 Q592,752 628,756 L874,852', 36);
add(C.cam, `<path id="fRoof" d="M200,352 L306,436 L320,446 L320,596" stroke="${CYN}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  <path id="fStreet" d="M320,596 L590,596 L592,612" stroke="${CYN}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  <circle id="splC" cx="930" cy="880" r="20" fill="none" stroke="#BFF4FA" stroke-width="6" opacity="0"/>`);
rain(C.cam, 'rC', 80, 800, 300, 430, 14, T.L02, T.L03);
tag(C.cam, 'tgStream', 900, 740, 'river or stream', 950, 900, CYN);
tag(C.cam, 'tgGrate', 420, 520, 'grate', 592, 598, CYN);
show('C', T.L02, T.L03); cutPop('C', T.L02);
Object.assign(C.cs, camV(1.08, 400, 600, 540, 665)); C.cs.ap();
cam(C.cs, 1, 540, 665, 540, 665, T.L02, T.L03 - T.L02, 'sine.inOut');
{ const t = T.L02 + .1; tl.set('#fRoof', { opacity: 1 }, t); drawIn($('fRoof'), t, .7, 'power1.in'); }
{ const t = w('L02', 5); tl.set('#fStreet', { opacity: 1 }, t); drawIn($('fStreet'), t, .6, 'power1.inOut'); }
flowIn('pC', w('L02', 9), w('L02', 14) - w('L02', 9));
showTag('tgGrate', w('L02', 8));
showTag('tgStream', w('L02', 14));
tl.fromTo('#splC', { attr: { r: 10 }, opacity: 1 }, { attr: { r: 60 }, opacity: 0, duration: .7, ease: 'power2.out', repeat: 1, immediateRender: false }, w('L02', 14));

// =============== D (L03): one acre of pavement, an inch of water rises, the gallons count to about 27,000 ===============
const D = scene('D');
{ const cx = 540, cy = 780, hw = 330, hh = 160, th = 40;
  const top = (dy) => `M${cx - hw},${cy + dy} L${cx},${cy - hh + dy} L${cx + hw},${cy + dy} L${cx},${cy + hh + dy} Z`;
  add(D.cam, `<path d="M${cx - hw},${cy} L${cx},${cy + hh} L${cx},${cy + hh + th} L${cx - hw},${cy + th} Z" fill="${ASPH}" opacity=".9"/>
    <path d="M${cx + hw},${cy} L${cx},${cy + hh} L${cx},${cy + hh + th} L${cx + hw},${cy + th} Z" fill="${PANEL}"/>
    <path d="${top(0)}" fill="${KERB}" stroke="${NAVY}" stroke-width="3"/>
    <g id="wD" opacity="0"><path id="wDs" d="M${cx - hw},${cy} L${cx},${cy + hh} L${cx + hw},${cy} L${cx + hw},${cy - 34} L${cx},${cy + hh - 34} L${cx - hw},${cy - 34} Z" fill="${CYN}" opacity=".35"/>
      <path d="${top(-34)}" fill="${CYN}" opacity=".45" stroke="#BFF4FA" stroke-width="3"/></g>
    <g id="brD" opacity="0"><path d="M${cx + hw + 22},${cy} L${cx + hw + 34},${cy} M${cx + hw + 28},${cy} L${cx + hw + 28},${cy - 34} M${cx + hw + 22},${cy - 34} L${cx + hw + 34},${cy - 34}" stroke="${WHT}" stroke-width="4"/></g>`);
  tag(D.cam, 'tgInch', 930, 690, '1 inch', cx + hw + 28, cy - 17, CYN);
  tag(D.cam, 'tgAcre', 540, 985, '1 acre', 540, 900, DIM);
  rain(D.cam, 'rD', 220, 860, 560, 700, 14, T.L03, T.L04);
  const wst = X('wD', 0, 0);
  tl.set('#wD', { opacity: 1 }, w('L03', 1));
  tl.fromTo(wst, { y: 34 }, { y: 0, duration: 1.0, ease: 'power2.out', onUpdate: wst.ap, immediateRender: false }, w('L03', 1));
  Object.assign(wst, { y: 34 }); wst.ap();
  tl.set('#brD', { opacity: 1 }, w('L03', 1) + .6); }
add(D.cam, `<text id="abD" x="540" y="375" text-anchor="middle" font-size="40" fill="${DIM}" opacity="0">about</text>
  <text id="galD" x="540" y="535" text-anchor="middle" font-size="44" fill="${DIM}" opacity="0">gallons</text>`);
num(D.cam, 'nD', 540, 478, 120, AMB);
show('D', T.L03, T.L04); cutPop('D', T.L03);
showTag('tgInch', w('L03', 1) + .5);
showTag('tgAcre', w('L03', 6));
{ const t0 = w('L03', 7), t1 = w('L03', 10);
  tl.set(['#abD', '#galD'], { opacity: 1 }, t0);
  countUp('nD', t0, t1 - t0 + .15, 0, 27000, (v) => commas(Math.round(v / 10) * 10));
  tl.fromTo('#nD', { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, t1 + .15); }
function commas(v) { return Math.round(v).toLocaleString('en-US'); }

// =============== F (L04): runoff bars, paved city block over 5x, then woodland 1x on its word ===============
const F = scene('F');
const BASE = 900, U = 82;
add(F.cam, `<line x1="120" y1="${BASE}" x2="880" y2="${BASE}" stroke="#33438A" stroke-width="4"/>
  <text id="lbW" x="290" y="${BASE + 52}" text-anchor="middle" font-size="32" fill="${DIM}" opacity="0">woodland</text>
  <text x="680" y="${BASE + 52}" text-anchor="middle" font-size="32" fill="${DIM}">paved city block</text>
  <rect id="bW" x="190" y="${BASE - U}" width="200" height="${U}" rx="12" fill="${TREE}"/>
  <rect id="bC" x="580" y="${BASE - U * 5.3}" width="200" height="${U * 5.3}" rx="12" fill="${AMB}"/>
  <text id="vW" class="big" x="290" y="${BASE - U - 22}" text-anchor="middle" font-size="54" fill="#5FBFA8" opacity="0">1×</text>
  <text id="vC" class="big" x="680" y="${BASE - U * 5.3 - 26}" text-anchor="middle" font-size="60" fill="${AMB}" opacity="0">0×</text>
  <text id="lbRun" x="120" y="360" font-size="34" font-weight="700" fill="${DIM}" opacity="0">runoff</text>`);
show('F', T.L04, T.L05); cutPop('F', T.L04);
tl.fromTo('#bW', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .5, ease: 'back.out(1.4)', immediateRender: true }, w('L04', 12));
tl.set(['#vW', '#lbW'], { opacity: 1 }, w('L04', 12) + .2);
tl.set('#lbRun', { opacity: 1 }, w('L04', 10)); fadeIn('#lbRun', w('L04', 10), .3);
{ const t0 = w('L04', 2), t1 = w('L04', 7), d = t1 - t0 + .1;
  tl.fromTo('#bC', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: d, ease: 'power2.inOut', immediateRender: true }, t0);
  tl.set('#vC', { opacity: 1 }, t0);
  count(t0, d, 0, 5, (v) => { $('vC').textContent = (v >= 4.999 ? 'over 5' : Math.floor(v)) + '×'; }, 'power2.inOut');
  tl.fromTo('#vC', { scale: 1 }, { scale: 1.15, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, t1 + .1); }

// =============== G (L05): a house sewer and a street drain join ONE pipe; about 700 communities ===============
const G = scene('G');
add(G.cam, `<rect x="40" y="640" width="1000" height="400" fill="${SOIL}"/>
  ${house(110, 640, 150, 120).replace(/y="640"/, 'y="640"')}
  <rect x="600" y="620" width="440" height="40" fill="${ASPH}"/>${grateTop(770, 616, 60, 12)}`);
pipe(G.cam, 'gM', 'M120,930 L1010,930', 48, AMB);
pipe(G.cam, 'gS', 'M800,630 L800,906', 30, CYN);
pipe(G.cam, 'gH', 'M185,760 L185,906', 30, DIM);
add(G.cam, `<text id="abG" x="540" y="372" text-anchor="middle" font-size="38" fill="${DIM}" opacity="0">about</text>
  <text id="cmG" x="540" y="560" text-anchor="middle" font-size="40" fill="${DIM}" opacity="0">US communities</text>`);
num(G.cam, 'nG', 540, 500, 130, AMB);
tag(G.cam, 'tgOne', 560, 990, 'one pipe', 560, 930, AMB);
show('G', T.L05, T.L06); cutPop('G', T.L05);
{ const t0 = w('L05', 2), t1 = w('L05', 3);
  tl.set(['#abG', '#cmG'], { opacity: 1 }, t0);
  countUp('nG', t0, Math.max(.5, t1 - t0 + .2), 0, 700); }
flowIn('gS', w('L05', 7), .4);
flowIn('gH', w('L05', 11), .4);
flowIn('gM', w('L05', 12), .5);
showTag('tgOne', w('L05', 12));

// =============== H (L06): dry day; the one pipe carries everything to a treatment plant ===============
const H = scene('H');
{ let rays = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays += `<line x1="${(180 + Math.cos(a) * 62).toFixed(1)}" y1="${(420 + Math.sin(a) * 62).toFixed(1)}" x2="${(180 + Math.cos(a) * 86).toFixed(1)}" y2="${(420 + Math.sin(a) * 86).toFixed(1)}" stroke="${AMB}" stroke-width="7" stroke-linecap="round"/>`; }
  add(H.cam, `<g id="sunH" opacity="0"><circle cx="180" cy="420" r="46" fill="${AMB}"/>${rays}</g>`); }
add(H.cam, `<rect x="40" y="600" width="1000" height="440" fill="${SOIL}"/>
  <rect x="610" y="540" width="370" height="90" rx="10" fill="${PANEL}" stroke="${STEEL}" stroke-width="4"/>
  <g id="tkH"><rect x="630" y="640" width="150" height="230" rx="16" fill="${DARK}" stroke="${STEEL}" stroke-width="5"/>
  <rect x="810" y="640" width="150" height="230" rx="16" fill="${DARK}" stroke="${STEEL}" stroke-width="5"/>
  <rect id="tk1" x="638" y="862" width="134" height="0" rx="10" fill="${CYN}" opacity=".7"/>
  <rect id="tk2" x="818" y="862" width="134" height="0" rx="10" fill="${CYN}" opacity=".7"/></g>`);
pipe(H.cam, 'hP', 'M60,820 L620,820', 44, AMB);
tag(H.cam, 'tgPlant', 795, 470, 'treatment plant', 795, 540, CYN);
show('H', T.L06, T.L07); cutPop('H', T.L06);
tl.set('#sunH', { opacity: 1 }, w('L06', 9)); pop('#sunH', w('L06', 9), .3);
flowIn('hP', T.L06 + .05, w('L06', 3) - T.L06);
dots(H.cam, 'hP', 7, WHT, w('L06', 3), T.L07, 320, 7);
showTag('tgPlant', w('L06', 6));
{ const t0 = w('L06', 6);
  tl.to('#tk1', { attr: { y: 700, height: 162 }, duration: 1.0, ease: 'power2.out' }, t0);
  tl.to('#tk2', { attr: { y: 720, height: 142 }, duration: 1.0, ease: 'power2.out' }, t0 + .2); }

// =============== I (L07): heavy rain; the pipe fills past an overflow wall and spills into the river ===============
const I = scene('I');
add(I.cam, `<g id="cloudI"><ellipse cx="420" cy="380" rx="230" ry="56" fill="#4A5690"/><circle cx="330" cy="350" r="62" fill="#4A5690"/><circle cx="460" cy="330" r="78" fill="#56629E"/><circle cx="560" cy="362" r="56" fill="#4A5690"/></g>
  ${river(860, 830)}
  <rect x="120" y="560" width="660" height="240" rx="20" fill="${DARK}" stroke="${STEEL}" stroke-width="8"/>
  <rect id="lvI" x="128" y="760" width="432" height="32" fill="${CYN}" opacity=".75"/>
  <rect id="ovI" x="580" y="790" width="192" height="2" fill="${COR}" opacity="0"/>
  <rect x="556" y="680" width="24" height="116" fill="${STEEL}"/>
  <path d="M360,800 L360,960" stroke="${STEEL}" stroke-width="40"/><path d="M360,800 L360,960" stroke="${DARK}" stroke-width="28"/>
  <path id="dryI" d="M360,800 L360,960" stroke="${CYN}" stroke-width="10"/>
  <path d="M776,740 L872,834" stroke="${STEEL}" stroke-width="44" stroke-linecap="round"/><path d="M776,740 L872,834" stroke="${DARK}" stroke-width="32" stroke-linecap="round"/>
  <path id="spillI" d="M568,676 Q600,700 606,792" stroke="${COR}" stroke-width="14" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="outI" d="M776,742 L872,834" stroke="${COR}" stroke-width="14" fill="none" stroke-linecap="round" opacity="0"/>
  <rect id="tintI" x="860" y="834" width="180" height="206" fill="${COR}" opacity="0"/>`);
rain(I.cam, 'rI', 200, 660, 400, 556, 22, T.L07, T.L08, w('L07', 1));
tag(I.cam, 'tgPlantI', 240, 985, 'to plant', 360, 960, CYN);
tag(I.cam, 'tgOver', 900, 630, 'overflow', 820, 790, COR);
show('I', T.L07, T.L08); cutPop('I', T.L07);
showTag('tgPlantI', T.L07 + .3);
{ const t0 = w('L07', 3), t1 = w('L07', 7) + .3;
  tl.to('#lvI', { attr: { y: 650, height: 142 }, duration: t1 - t0, ease: 'power1.in' }, t0); }
{ const t0 = w('L07', 11);
  tl.set('#spillI', { opacity: 1 }, t0); drawIn($('spillI'), t0, .35, 'power2.in');
  tl.set('#ovI', { opacity: .8 }, t0 + .3); tl.to('#ovI', { attr: { y: 730, height: 62 }, duration: .8 }, t0 + .3);
  tl.set('#outI', { opacity: 1 }, t0 + .35); drawIn($('outI'), t0 + .35, .35);
  showTag('tgOver', t0); }
tl.to('#tintI', { opacity: .45, duration: .6 }, w('L07', 14) - .2);

// =============== J (L08): EPA's national estimate; the year counts to 2004 ===============
const J = scene('J');
add(J.cam, `<rect x="300" y="420" width="480" height="560" rx="24" fill="${PANEL}" stroke="${DIM}" stroke-width="5"/>
  <text x="540" y="500" text-anchor="middle" font-size="38" font-weight="700" fill="${WHT}">total overflow</text>
  <text x="540" y="932" text-anchor="middle" font-size="24" fill="${DIM}">U.S. Environmental</text><text x="540" y="960" text-anchor="middle" font-size="24" fill="${DIM}">Protection Agency</text>
  <rect x="360" y="540" width="360" height="14" rx="7" fill="#33438A"/><rect x="360" y="574" width="300" height="14" rx="7" fill="#33438A"/>
  <rect x="360" y="608" width="330" height="14" rx="7" fill="#33438A"/>
  <rect x="360" y="852" width="260" height="14" rx="7" fill="#33438A"/><rect x="360" y="878" width="200" height="14" rx="7" fill="#33438A"/>
  <rect id="stJ" x="380" y="680" width="320" height="150" rx="20" fill="none" stroke="${AMB}" stroke-width="6" opacity="0"/>`);
num(J.cam, 'nJ', 540, 796, 120, AMB);
corner(J.cam, 'lbEPA', 64, 318, 'EPA estimate', AMB);
show('J', T.L08, T.L09); cutPop('J', T.L08);
showCorner('lbEPA', w('L08', 1));
{ const t0 = w('L08', 3), t1 = w('L08', 9);
  tl.set('#stJ', { opacity: 1 }, t0); fadeIn('#stJ', t0, .3, 0);
  countUp('nJ', t0, t1 - t0 + .1, 1990, 2004, (v) => String(Math.round(v)));
  tl.fromTo('#stJ', { scale: 1 }, { scale: 1.08, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, t1 + .1); }

// =============== K (L09): about 850 billion gallons a year; coral water rises in the card ===============
const K = scene('K');
add(K.cam, `<rect id="seaK" x="40" y="1040" width="1000" height="0" fill="${COR}" opacity=".28"/>
  <path id="seaKl" d="M40,1040 L1040,1040" stroke="${COR}" stroke-width="5" opacity=".7"/>
  <text id="abK" x="540" y="430" text-anchor="middle" font-size="42" fill="${DIM}" opacity="0">about</text>
  <text id="biK" class="big" x="540" y="760" text-anchor="middle" font-size="84" fill="${WHT}" opacity="0">billion gallons</text>
  <text id="yrK" x="540" y="830" text-anchor="middle" font-size="44" fill="${DIM}" opacity="0">each year</text>
  <g id="plK" opacity="0"><rect x="430" y="880" width="90" height="90" rx="12" fill="${DARK}" stroke="${STEEL}" stroke-width="4"/><rect x="540" y="880" width="90" height="90" rx="12" fill="${DARK}" stroke="${STEEL}" stroke-width="4"/>
    <text x="700" y="938" font-size="30" fill="${DIM}">treatment plant</text></g>
  <g id="xK" opacity="0"><circle cx="530" cy="925" r="40" fill="${NAVY}" stroke="${COR}" stroke-width="6"/><path d="M512,907 L548,943 M548,907 L512,943" stroke="${COR}" stroke-width="8" stroke-linecap="round"/></g>`);
num(K.cam, 'nK', 540, 640, 230, AMB);
show('K', T.L09); cutPop('K', T.L09);
tl.set('#plK', { opacity: 1 }, w('L09', 3)); fadeIn('#plK', w('L09', 3), .3);
tl.set('#xK', { opacity: 1 }, w('L09', 7)); pop('#xK', w('L09', 7), .4);
tl.set('#yrK', { opacity: 1 }, w('L09', 0)); fadeIn('#yrK', w('L09', 0), .3);
tl.set('#abK', { opacity: 1 }, w('L09', 10));
{ const t0 = w('L09', 1), t1 = w('L09', 11);
  countUp('nK', t0, t1 - t0 + .1, 0, 850, (v) => String(Math.round(v)), 'power2.in');
  tl.set('#biK', { opacity: 1 }, w('L09', 12)); fadeIn('#biK', w('L09', 12), .25, 0);
  tl.fromTo('#nK', { scale: 1 }, { scale: 1.08, duration: .14, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, t1 + .1);
  tl.to('#seaK', { attr: { y: 990, height: 50 }, duration: DUR - t0, ease: 'power1.inOut' }, t0);
  tl.to('#seaKl', { attr: { d: 'M40,990 L1040,990' }, duration: DUR - t0, ease: 'power1.inOut' }, t0); }

// =============== kinetic type under the card (narrated words only) ===============
kword('RAIN', .05, w('L01', 5) - .02);
kword('CURB DRAIN', w('L01', 5), w('L01', 8) - .02);
kword('SKIPS', w('L01', 8), T.L02 - .05, true);
kword('PIPE', w('L02', 5), w('L02', 10) - .02);
kword('STRAIGHT', w('L02', 10), T.L03 - .05, true);
kword('INCH', w('L03', 1), w('L03', 10) - .02);
kword('27,000', w('L03', 10), T.L04 - .05, true);
kword('CITY BLOCK', w('L04', 2), w('L04', 7) - .02);
kword('FIVE TIMES', w('L04', 7), w('L04', 12) - .02, true);
kword('WOODLAND', w('L04', 12), T.L05 - .05);
kword('700', w('L05', 3), w('L05', 12) - .02, true, [0, 700, 3]);
kword('SEWER', w('L05', 12), T.L06 - .05);
kword('TREATMENT', w('L06', 6), w('L06', 9) - .02);
kword('DRY DAYS', w('L06', 9), T.L07 - .05);
kword('HEAVY RAIN', w('L07', 1), w('L07', 11) - .02);
kword('SPILL', w('L07', 11), T.L08 - .05, true);
kword('EPA', w('L08', 1), w('L08', 9) - .02);
kword('2004', w('L08', 9), T.L09 - .05, true);
kword('NEVER TREATED', w('L09', 6), w('L09', 11) - .02);
kword('850 BILLION', w('L09', 11), null, true, [0, 850, 3]);

})();
