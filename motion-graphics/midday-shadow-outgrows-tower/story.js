// InfoMotion Daily: "Why a New York Tower's Midday Shadow Outgrows It for Five Months a Year" (2026-12-23).
// One flat tower on flat ground, an amber sun, its shadow measured in cyan; the sun's height drives the shadow every frame.
// Sun heights: USNO noon altitudes for New York (writing/02-claim-ledger.md). Cues sit on spoken words only.
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, lineE, clamp, smooth, X, tw, cam, drawIn, pop,
  fadeIn, fadeOut, ticker, count, tag, showTag, readout, corner, showCorner, scene, show, cutPop, EARTH, commas, num, countUp,
  graph, drawGraph, kword } = M;
const PR = Math.PI / 180;
// ---------- pure keyframe curve: k = [[t, v], ...], smooth between neighbours ----------
const kf = (k) => (t) => { if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [t0, v0] = k[i - 1], [t1, v1] = k[i]; return v0 + (v1 - v0) * smooth((t - t0) / Math.max(1e-3, t1 - t0)); }
  return k[k.length - 1][1]; };

// ---------- the world: ground, tower, sun, ray, shadow, angle arc ----------
const G = 860, TL = 815, TW = 92, H = 340, TOP = G - H, SR = 175;       // H px = 1,000 ft
const ftOf = (alt) => 1000 / Math.tan(alt * PR);
function world(sc, p) {
  let win = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) win += `<rect x="${TL + 14 + c * 24}" y="${TOP + 22 + r * 34}" width="14" height="20" rx="3" fill="#4A62B8" opacity="${(r * 3 + c) % 4 ? .7 : .35}"/>`;
  add(sc.cam, `<rect x="40" y="${G}" width="1000" height="${1040 - G}" fill="#1A2556"/>
  <path id="${p}ray" d="" stroke="${AMB}" stroke-width="4" stroke-dasharray="14 12" fill="none" opacity=".7"/>
  <g id="${p}sun"><circle r="58" fill="${AMB}" opacity=".14"/><circle r="40" fill="${AMB}" opacity=".22"/><circle r="28" fill="${AMB}"/></g>
  <rect id="${p}sh" x="0" y="${G}" width="0" height="40" fill="#02040F" opacity=".9"/>
  <path id="${p}shE" d="" fill="${COR}" opacity=".45"/>
  <line x1="40" y1="${G}" x2="1040" y2="${G}" stroke="#33438A" stroke-width="4"/>
  <rect x="${TL}" y="${TOP}" width="${TW}" height="${H}" rx="6" fill="#26357A" stroke="#4A62B8" stroke-width="3"/>${win}
  <rect x="${TL + TW / 2 - 4}" y="${TOP - 34}" width="8" height="34" fill="#4A62B8"/>
  <path id="${p}arc" d="" stroke="${AMB}" stroke-width="6" fill="none" opacity="0"/>
  <path id="${p}tri" d="" fill="${AMB}" opacity="0"/>
  <path id="${p}br" d="" stroke="${CYN}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
  <g id="${p}hm" opacity="0"><path d="M${TL},${G + 90} L${TL - H},${G + 90} M${TL - H},${G + 76} L${TL - H},${G + 104}" stroke="${AMB}" stroke-width="5" stroke-dasharray="16 10" fill="none"/>
    <text x="${TL - H + 14}" y="${G + 136}" font-size="30" font-weight="700" fill="${AMB}">1× tower</text></g>
  <g id="${p}hm2" opacity="0"><path d="M${TL - H},${G + 90} L${TL - 2 * H},${G + 90} M${TL - 2 * H},${G + 76} L${TL - 2 * H},${G + 104}" stroke="${AMB}" stroke-width="5" stroke-dasharray="16 10" fill="none"/>
    <text x="${TL - 2 * H + 14}" y="${G + 136}" font-size="30" font-weight="700" fill="${AMB}">2× tower</text></g>
  <g id="${p}ang" opacity="0"><path id="${p}angL" d="" stroke="${DIM}" stroke-width="3" fill="none" opacity=".8"/>
    <rect x="${150}" y="${420}" width="300" height="64" rx="32" fill="${NAVY}" stroke="${AMB}" stroke-width="3"/>
    <text x="${176}" y="${463}" font-size="30" fill="#EEF2FA">sun height</text>
    <text id="${p}angV" class="big" x="${428}" y="${466}" text-anchor="end" font-size="42" fill="${AMB}">0°</text></g>
  <text id="${p}cnt" class="big" x="0" y="${G - 44}" text-anchor="middle" font-size="64" fill="#fff" opacity="0"><tspan id="${p}cntV" fill="${CYN}">0</tspan> ft</text>`);
  const s = (alt) => {
    const px = H / Math.tan(alt * PR), tip = TL - px;
    const sx = TL + SR * Math.cos(alt * PR), sy = TOP - SR * Math.sin(alt * PR);
    $(p + 'sun').setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
    $(p + 'ray').setAttribute('d', `M${tip.toFixed(1)},${G} L${sx.toFixed(1)},${sy.toFixed(1)}`);
    const x0 = Math.max(tip, -200);
    $(p + 'sh').setAttribute('x', x0.toFixed(1)); $(p + 'sh').setAttribute('width', (TL + TW - x0).toFixed(1));
    $(p + 'shE').setAttribute('d', px > H + 2 ? `M${TL - H},${G} L${x0.toFixed(1)},${G} L${x0.toFixed(1)},${G + 40} L${TL - H},${G + 40} Z` : '');
    const r = 70; $(p + 'arc').setAttribute('d', `M${(tip + r).toFixed(1)},${G} A${r},${r} 0 0 0 ${(tip + r * Math.cos(alt * PR)).toFixed(1)},${(G - r * Math.sin(alt * PR)).toFixed(1)}`);
    const ma = alt / 2 * PR; $(p + 'angL').setAttribute('d', `M${(tip + r * Math.cos(ma)).toFixed(1)},${(G - r * Math.sin(ma)).toFixed(1)} L300,484`);
    $(p + 'angV').textContent = Math.round(alt) + '°';
    $(p + 'tri').setAttribute('d', `M${tip.toFixed(1)},${G} L${TL},${G} L${TL},${TOP} Z`);
    $(p + 'br').setAttribute('d', `M${tip.toFixed(1)},${G + 44} L${tip.toFixed(1)},${G + 60} L${TL},${G + 60} L${TL},${G + 44}`);
    $(p + 'cnt').setAttribute('x', clamp(Math.max((tip + TL) / 2, tip + 190), 170, 700).toFixed(1));
  };
  return s;
}
const showAng = (p, t) => { tl.set('#' + p + 'ang', { opacity: 1 }, t); tl.fromTo('#' + p + 'ang rect', { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: .3, ease: 'expo.out' }, t);
  tl.set('#' + p + 'arc', { opacity: 1 }, t); drawIn($(p + 'arc'), t, .3); };

// =============== W1 (L01-L04): the shadow slides past the tower's own height; morning to midday; 1,000 ft; the angle ===============
const A = scene('A');
const wA = world(A, 'a');
const altA = kf([[0, 52], [w('L01', 4), 49], [w('L01', 7) + .25, 36],
  [lineS('L02'), 36], [lineS('L02') + .55, 15], [w('L02', 3) + .35, 36],
  [w('L04', 7), 36], [w('L04', 10) + .2, 56], [lineE('L04') - .15, 36]]);
show('A', 0, lineS('L05'));
ticker(0, lineS('L05'), (t) => wA(altA(t)));
cam(A.cs, 1.0, 540, 665, 540, 665, 0, .01);
cam(A.cs, 1.05, 520, 700, 540, 665, .01, lineS('L03') - .01, 'sine.inOut');
cam(A.cs, 1.0, 540, 665, 540, 665, lineS('L03'), .8, 'power2.inOut');
tl.set('#ahm', { opacity: 1 }, .9); fadeIn('#ahm', .9, .3, 0);
num(A.cam, 'n5', 300, 770, 66, COR, { suffix: ' months' });
countUp('n5', w('L01', 10), .6, 0, 5);
fadeOut('#n5', lineS('L02') + .3);
// "?" on the shadow tip when the midday shadow is still past the tower
add(A.cam, `<g id="qm" opacity="0"><circle cx="0" cy="0" r="40" fill="${NAVY}" stroke="${COR}" stroke-width="4"/><text x="0" y="17" text-anchor="middle" class="big" font-size="52" fill="${COR}">?</text></g>`);
{ const tip = TL - H / Math.tan(36 * PR); $('qm').setAttribute('transform', `translate(${tip.toFixed(0)} ${G - 70})`); }
pop('#qm', w('L02', 13), .3); fadeOut('#qm', lineS('L03') + .2);
// L03: height bracket and 1,000 ft counter
add(A.cam, `<path id="hbr" d="M${TL - 26},${G} L${TL - 26},${TOP} M${TL - 40},${G} L${TL - 12},${G} M${TL - 40},${TOP} L${TL - 12},${TOP}" stroke="${AMB}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="hbrL" d="M${TL - 40},${TOP + 40} L${560},${TOP + 40}" stroke="${AMB}" stroke-width="3" opacity="0"/>`);
num(A.cam, 'n1000', 400, TOP + 66, 80, AMB, { suffix: ' ft' });
tl.set('#hbr', { opacity: 1 }, w('L03', 2)); drawIn($('hbr'), w('L03', 2), .5);
tl.set('#hbrL', { opacity: .7 }, w('L03', 3)); drawIn($('hbrL'), w('L03', 3), .3);
countUp('n1000', w('L03', 3), .7, 0, 1000);
fadeOut(['#n1000', '#hbrL'], lineS('L04') + .1);
tl.to('#hbr', { opacity: .35, duration: .3 }, lineS('L04') + .1);
// L04: measure the shadow, then the sun's height
tl.set('#abr', { opacity: 1 }, w('L04', 1)); tl.fromTo('#abr', { opacity: 0 }, { opacity: 1, duration: .25 }, w('L04', 1));
tl.set('#aray', { opacity: 0 }, 0); tl.to('#aray', { opacity: .75, duration: .3 }, w('L04', 6));
showAng('a', w('L04', 7));

// =============== E (L05): Earth's tilt turns New York away from the sun, June to December ===============
const E = scene('E');
const EC = [650, 660], ERr = 175, LAT = 40.78;
add(E.cam, `<g id="eSun"><circle cx="120" cy="${EC[1]}" r="110" fill="${AMB}" opacity=".12"/><circle cx="120" cy="${EC[1]}" r="78" fill="${AMB}"/></g>
  ${[-120, -40, 40, 120].map((dy, i) => `<path id="eR${i}" d="M220,${EC[1] + dy} L${EC[0] - Math.sqrt(ERr * ERr - dy * dy) - 6},${EC[1] + dy}" stroke="${AMB}" stroke-width="4" stroke-dasharray="14 12" opacity=".6"/>`).join('')}
  ${EARTH(EC[0], EC[1], ERr)}
  <path d="M${EC[0]},${EC[1] - ERr} A${ERr},${ERr} 0 0 1 ${EC[0]},${EC[1] + ERr} Z" fill="#050A22" opacity=".55"/>
  <g id="eAx"><path id="eAxL" d="M${EC[0]},${EC[1] + ERr + 60} L${EC[0]},${EC[1] - ERr - 60}" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M${EC[0] - ERr},${EC[1]} L${EC[0] + ERr},${EC[1]}" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 8" opacity=".6"/></g>
  <line id="eHit" x1="220" y1="0" x2="0" y2="0" stroke="${CYN}" stroke-width="5" opacity="0"/>
  <circle id="eNY" r="13" fill="${CYN}" stroke="#fff" stroke-width="4"/>
  <text id="eNYt" font-size="30" font-weight="700" fill="#fff" text-anchor="end">New York</text>`);
readout(E.cam, 'roE', 870, 380, 220, '73°', AMB);
add(E.cam, `<text id="roEl" x="870" y="460" text-anchor="middle" font-size="28" fill="${DIM}" opacity="0">midday sun</text>`);
add(E.cam, `<g id="eMo" opacity="0"><rect x="${EC[0] - 110}" y="955" width="220" height="60" rx="30" fill="${NAVY}" stroke="${DIM}" stroke-width="3"/>
  <text id="eMoT" x="${EC[0]}" y="996" text-anchor="middle" font-size="32" font-weight="700" fill="#fff">June</text></g>`);
show('E', lineS('L05'), lineS('L06')); cutPop('E', lineS('L05'));
{ const eAx = X('eAx', EC[0], EC[1]);
  const t0 = w('L05', 2), t1 = w('L05', 14) + .3, MO = ['June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
  const tauOf = (t) => { const m = 6 * clamp((t - t0) / (t1 - t0), 0, 1); return [-23.44 * Math.cos(Math.PI * m / 6), m]; };
  ticker(lineS('L05'), lineS('L06'), (t) => {
    const [tau, m] = tauOf(t); eAx.r = tau; eAx.ap();
    const a = [Math.sin(tau * PR), -Math.cos(tau * PR)], e = [-Math.cos(tau * PR), -Math.sin(tau * PR)];
    const x = EC[0] + ERr * (Math.cos(LAT * PR) * e[0] + Math.sin(LAT * PR) * a[0]), y = EC[1] + ERr * (Math.cos(LAT * PR) * e[1] + Math.sin(LAT * PR) * a[1]);
    $('eNY').setAttribute('cx', x.toFixed(1)); $('eNY').setAttribute('cy', y.toFixed(1));
    $('eNYt').setAttribute('x', (x - 22).toFixed(1)); $('eNYt').setAttribute('y', (y - 22).toFixed(1));
    $('eHit').setAttribute('y1', y.toFixed(1)); $('eHit').setAttribute('x2', (x - 14).toFixed(1)); $('eHit').setAttribute('y2', y.toFixed(1));
    $('roET').textContent = Math.round(90 - LAT - tau) + '°';
    $('eMoT').textContent = MO[Math.round(m)];
  }); }
tl.set('#eAxL', { opacity: 0 }, 0); tl.set('#eAxL', { opacity: 1 }, w('L05', 1)); drawIn($('eAxL'), w('L05', 1), .4);
tl.set('#eHit', { opacity: .9 }, w('L05', 3));
pop('#roE', w('L05', 4), .6); tl.set('#roEl', { opacity: 1 }, w('L05', 4) + .1);
tl.set('#eMo', { opacity: 1 }, w('L05', 12)); fadeIn('#eMo', w('L05', 12), .3, 8);

// =============== W2 (L06-L09): longest day 310 ft, first day of autumn 860 ft, 45 degrees = one tower ===============
const B = scene('B');
const wB = world(B, 'b');
const altB = kf([[lineS('L06'), 36], [w('L06', 7) + .5, 72.66], [w('L08', 6), 72.66], [w('L08', 12) + .25, 49.34],
  [w('L09', 3), 49.34], [w('L09', 5) + .35, 45], [w('L09', 9), 45], [w('L09', 10) + .4, 38.5]]);
show('B', lineS('L06'), lineS('L10')); cutPop('B', lineS('L06'));
const T310 = w('L07', 7) + .7;
ticker(lineS('L06'), lineS('L10'), (t) => { const a = altB(t); wB(a); $('bcntV').textContent = t >= T310 ? commas(Math.round(ftOf(a) / 10) * 10) : commas(Math.round(310 * (1 - Math.pow(1 - clamp((t - T310 + .7) / .7, 0, 1), 3)))); });
tl.set(['#bang', '#barc', '#bbr', '#bhm'], { opacity: 1 }, lineS('L06'));
tl.to('#bhm', { opacity: .35, duration: .01 }, lineS('L06'));
corner(B.pop, 'cJun', 64, 318, 'June 21', AMB);
corner(B.pop, 'cSep', 64, 318, 'Sept 22', AMB);
showCorner('cJun', w('L06', 2));
fadeOut('#cJun', w('L08', 2) - .05, .15); showCorner('cSep', w('L08', 2));
// shadow counter: 0 -> 310 on "310", 310 -> 860 as the sun sinks, landing on "860"
tl.set('#bcnt', { opacity: 1 }, w('L07', 7));
tl.fromTo('#bcnt', { scale: 1 }, { scale: 1.12, duration: .1, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, w('L07', 7) + .7);
tl.fromTo('#bcnt', { scale: 1 }, { scale: 1.12, duration: .1, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, w('L09', 5) + .35);
tl.fromTo('#bcnt', { scale: 1 }, { scale: 1.12, duration: .1, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, w('L08', 12) + .25);
fadeOut('#bcnt', w('L09', 9));
// L09: the 45-degree triangle; shadow equals one tower; then grows past it (coral)
tl.to('#bhm', { opacity: 1, duration: .25 }, w('L09', 5));
tl.fromTo('#btri', { opacity: 0 }, { opacity: .22, duration: .3 }, w('L09', 5) + .3);
tl.fromTo('#bang rect', { attr: { 'stroke-width': 3 } }, { attr: { 'stroke-width': 8 }, duration: .15, yoyo: true, repeat: 1 }, w('L09', 5) + .3);
tl.to('#btri', { opacity: 0, duration: .3 }, w('L09', 10));
tag(B.pop, 'tLong', 300, 760, 'longer than tower', 440, G + 20, COR);
showTag('tLong', w('L09', 10) + .35);

// =============== Y (L10-L11): the midday sun over a year (July to June); below 45 degrees from early October to early March ===============
const Yc = scene('Y');
const GX = 150, GY = 400, GW = 800, GH = 440, A0 = 20, A1 = 80;
const yOf = (alt) => (alt - A0) / (A1 - A0);
// declination by NOAA GML solar equations (Meeus), at 17:00 UT each day from 1 July 2026
const decOf = (jd) => { const T = (jd - 2451545) / 36525, L0 = (280.46646 + T * (36000.76983 + T * .0003032)) % 360, Mn = 357.52911 + T * (35999.05029 - .0001537 * T);
  const C = Math.sin(Mn * PR) * (1.914602 - T * (.004817 + .000014 * T)) + Math.sin(2 * Mn * PR) * (.019993 - .000101 * T) + Math.sin(3 * Mn * PR) * .000289;
  const om = 125.04 - 1934.136 * T, lam = L0 + C - .00569 - .00478 * Math.sin(om * PR);
  const eps = 23 + (26 + (21.448 - T * (46.815 + T * (.00059 - T * .001813))) / 60) / 60 + .00256 * Math.cos(om * PR);
  return Math.asin(Math.sin(eps * PR) * Math.sin(lam * PR)) / PR; };
const JD0 = 2461222.5 + 17 / 24;            // 1 July 2026, 17:00 UT
const pts = []; for (let d = 0; d <= 365; d += 3) pts.push([d / 365, yOf(90 - LAT + decOf(JD0 + d))]);
graph(Yc.cam, 'yg', GX, GY, GW, GH, pts, AMB, { sw: 8 });
const Y45 = GY + GH - yOf(45) * GH, xD = (d) => GX + d / 365 * GW, XO = xD(95), XM = xD(251);
add(Yc.cam, `<rect id="yBand" x="${XO}" y="${GY}" width="0" height="${GH}" fill="${COR}" opacity=".16"/>
  <path d="M${GX},${Y45} L${GX + GW},${Y45}" stroke="#fff" stroke-width="4" stroke-dasharray="16 12" opacity=".85"/>
  <text x="${GX + GW - 4}" y="${Y45 - 16}" text-anchor="end" font-size="34" font-weight="700" fill="#fff">45°</text>
  ${['J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M', 'A', 'M', 'J'].map((m, i) => `<text x="${(GX + (i + .5) * GW / 12).toFixed(0)}" y="${GY + GH + 46}" text-anchor="middle" font-size="30" fill="${i === 3 || i === 8 ? '#fff' : GREY}">${m}</text>`).join('')}
  <circle id="yO" cx="${XO}" cy="${Y45}" r="16" fill="${COR}" stroke="#fff" stroke-width="4" opacity="0"/>
  <circle id="yM" cx="${XM}" cy="${Y45}" r="16" fill="${COR}" stroke="#fff" stroke-width="4" opacity="0"/>`);
corner(Yc.pop, 'cY', 64, 318, 'midday sun height, New York', AMB);
tag(Yc.pop, 'tO', XO - 10, Y45 + 80, 'early Oct', XO, Y45 + 16, COR);
tag(Yc.pop, 'tM', XM + 10, Y45 + 80, 'early Mar', XM, Y45 + 16, COR);
num(Yc.cam, 'yN', (XO + XM) / 2, GY + 70, 60, COR, { suffix: ' months' });
show('Y', lineS('L10'), lineS('L12')); cutPop('Y', lineS('L10'));
showCorner('cY', lineS('L10') + .1);
drawGraph('yg', lineS('L10') + .15, w('L10', 7) - lineS('L10') - .1, 'power1.inOut');
pop('#yO', w('L10', 7), .3); showTag('tO', w('L10', 7) + .1);
tl.fromTo('#yBand', { attr: { width: 0 } }, { attr: { width: XM - XO }, duration: w('L11', 6) + .2 - w('L11', 1), ease: 'power1.inOut', immediateRender: false }, w('L11', 1));
pop('#yM', w('L11', 6), .3); showTag('tM', w('L11', 6) + .1);
countUp('yN', w('L11', 5), .6, 0, 5);

// =============== Q (L12): the shortest day, the sun climbs less than a third of the way up ===============
const Q = scene('Q');
const QC = [210, 900], QR = 560;
let qt = '';
for (let d = 0; d <= 90; d += 10) { const c = Math.cos(d * PR), s = Math.sin(d * PR);
  qt += `<line x1="${(QC[0] + (QR - 16) * c).toFixed(1)}" y1="${(QC[1] - (QR - 16) * s).toFixed(1)}" x2="${(QC[0] + (QR + 10) * c).toFixed(1)}" y2="${(QC[1] - (QR + 10) * s).toFixed(1)}" stroke="${GREY}" stroke-width="${d % 30 ? 2 : 4}"/>`; }
add(Q.cam, `<rect x="40" y="${QC[1]}" width="1000" height="${1040 - QC[1]}" fill="#0C1434"/><line x1="40" y1="${QC[1]}" x2="1040" y2="${QC[1]}" stroke="#33438A" stroke-width="4"/>
  <path d="M${QC[0] + QR},${QC[1]} A${QR},${QR} 0 0 0 ${QC[0]},${QC[1] - QR}" stroke="#33438A" stroke-width="5" fill="none"/>${qt}
  <path id="qW" d="" fill="${AMB}" opacity=".16"/>
  <path id="qThird" d="M${QC[0]},${QC[1]} L${(QC[0] + (QR + 30) * Math.cos(30 * PR)).toFixed(1)},${(QC[1] - (QR + 30) * Math.sin(30 * PR)).toFixed(1)}" stroke="#fff" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>
  <text x="${QC[0] - 16}" y="${QC[1] - QR + 10}" text-anchor="end" font-size="30" fill="${GREY}">90°</text>
  <text x="${QC[0] + QR}" y="${QC[1] + 50}" text-anchor="middle" font-size="30" fill="${GREY}">0°</text>
  <rect x="${QC[0] - 22}" y="${QC[1] - 70}" width="44" height="70" rx="4" fill="#26357A" stroke="#4A62B8" stroke-width="3"/>
  <path id="qRay" d="" stroke="${AMB}" stroke-width="4" stroke-dasharray="14 12" opacity=".7"/>
  <g id="qSun"><circle r="52" fill="${AMB}" opacity=".16"/><circle r="30" fill="${AMB}"/></g>
  <text id="qV" class="big" x="0" y="0" font-size="56" fill="${AMB}">49°</text>`);
tag(Q.pop, 'tThird', 790, 420, 'a third of the way', QC[0] + QR * Math.cos(30 * PR) * .78, QC[1] - QR * Math.sin(30 * PR) * .78, WHT);
corner(Q.pop, 'cDec', 64, 318, 'Dec 21', AMB);
show('Q', lineS('L12'), lineS('L13')); cutPop('Q', lineS('L12'));
showCorner('cDec', w('L12', 4));
{ const altQ = kf([[lineS('L12'), 49.34], [w('L12', 4), 49.34], [w('L12', 8) + .5, 25.78]]);
  ticker(lineS('L12'), lineS('L13'), (t) => { const a = altQ(t), c = Math.cos(a * PR), s = Math.sin(a * PR);
    const sx = QC[0] + QR * c, sy = QC[1] - QR * s;
    $('qSun').setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
    $('qRay').setAttribute('d', `M${QC[0]},${QC[1] - 70} L${sx.toFixed(1)},${sy.toFixed(1)}`);
    $('qW').setAttribute('d', `M${QC[0]},${QC[1]} L${QC[0] + 200},${QC[1]} A200,200 0 0 0 ${(QC[0] + 200 * c).toFixed(1)},${(QC[1] - 200 * s).toFixed(1)} Z`);
    $('qV').setAttribute('x', (sx + 52).toFixed(1)); $('qV').setAttribute('y', (sy + 20).toFixed(1)); $('qV').textContent = Math.round(a) + '°'; }); }
tl.set('#qThird', { opacity: .85 }, w('L12', 11)); drawIn($('qThird'), w('L12', 11), .35);
showTag('tThird', w('L12', 11) + .1);

// =============== W3 (L13): that day the midday shadow stretches past 2,000 feet, over twice the tower ===============
const Cc = scene('C');
const wC = world(Cc, 'c');
const altC = kf([[lineS('L13'), 49.34], [w('L13', 5), 49.34], [w('L13', 8) + .3, 25.78]]);
show('C', lineS('L13')); cutPop('C', lineS('L13'));
corner(Cc.pop, 'cDec2', 64, 318, 'Dec 21', AMB);
showCorner('cDec2', lineS('L13') + .05);
tl.set(['#cang', '#carc', '#cbr', '#chm', '#ccnt'], { opacity: 1 }, lineS('L13'));
ticker(lineS('L13'), DUR, (t) => { const a = altC(t); wC(a);
  const ft = ftOf(a); $('ccntV').textContent = ft >= 1999.5 ? '2,000+' : commas(Math.round(ft / 10) * 10); });
tl.set('#chm2', { opacity: 1 }, w('L13', 10)); fadeIn('#chm2', w('L13', 10), .3, 0);
tl.fromTo('#ccnt', { scale: 1 }, { scale: 1.14, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, w('L13', 8) + .3);
tl.fromTo(['#chm', '#chm2'], { opacity: 1 }, { opacity: .45, duration: .15, yoyo: true, repeat: 3 }, w('L13', 11));

// =============== kinetic type under the card (narrated words only) ===============
kword('NEW YORK', .4, w('L01', 6) - .02);
kword('OUTGROWS', w('L01', 6), w('L01', 10) - .02, true);
kword('5 MONTHS', w('L01', 10), lineS('L02') - .05, true, [0, 5, 1]);
kword('SHORTEST', w('L02', 3), w('L02', 14) - .02);
kword('LONG?', w('L02', 14), lineS('L03') - .05, true);
kword('1,000 FEET', w('L03', 3), lineS('L04') - .05, true);
kword('SHADOW', w('L04', 1), w('L04', 7) - .02);
kword('HEIGHT', w('L04', 7), lineS('L05') - .05, true);
kword('TILT', w('L05', 1), w('L05', 12) - .02);
kword('JUNE', w('L05', 12), w('L05', 14) - .02);
kword('DECEMBER', w('L05', 14), lineS('L06') - .05, true);
kword('LONGEST DAY', w('L06', 2), w('L06', 8) - .02);
kword('HIGH', w('L06', 8), lineS('L07') - .05, true);
kword('310 FEET', w('L07', 7), lineS('L08') - .05, true, [0, 310, 3]);
kword('AUTUMN', w('L08', 5), w('L08', 12) - .02);
kword('860 FEET', w('L08', 12), lineS('L09') - .05, true, [0, 860, 3]);
kword('45 DEGREES', w('L09', 5), w('L09', 10) - .02, true, [0, 45, 2]);
kword('LONGER', w('L09', 10), lineS('L10') - .05);
kword('NEW YORK', w('L10', 1), w('L10', 7) - .02);
kword('OCTOBER', w('L10', 7), lineS('L11') - .05, true);
kword('STAYS', w('L11', 1), w('L11', 6) - .02);
kword('MARCH', w('L11', 6), lineS('L12') - .05, true);
kword('SHORTEST DAY', w('L12', 4), w('L12', 11) - .02);
kword('A THIRD', w('L12', 11), lineS('L13') - .05, true);
kword('2,000 FEET', w('L13', 8), w('L13', 11) - .02, true);
kword('TWICE', w('L13', 11), null, true);


})();
