// InfoMotion Daily: "Slow Blades, Fast Generator: The 97-to-1 Gearbox Inside a Wind Turbine" (wind-turbine-97-to-1, 2026-12-26).
// One scene per line, cuts on line starts, every cue on a spoken word. The turbine, nacelle, gearbox and generator are generic
// flat drawings (no brand, not to scale). Figures follow writing/02-claim-ledger.md (NREL/TP-500-38060: 12.1 rpm rotor,
// 126 m rotor, 80 m/s tips, 97:1 gearbox, 1,173.7 rpm generator). The three gear stages are schematic.
'use strict';
(() => {
const { S, DUR, tl, gsap, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, rnd, clamp, smooth, X, tw, camV, cam, drawIn,
  pop, fadeIn, fadeOut, ticker, count, tag, showTag, brackets, showBr, readout, corner, showCorner, scene, show, cutPop, num, countUp,
  arrow, showArrow, kword } = M;

const NL = S.lines.length;
const T = {}; for (let i = 1; i <= NL; i++) { const k = 'L' + String(i).padStart(2, '0'); T[k] = lineS(k); }
T.END = DUR;
const BLADE = '#E6EBF5', BLADE2 = '#AEB7CF', TOWER = '#C9D1E0', STEEL = '#7C86A6', DARK = '#0B1029', PANEL = '#1C2654';
const RPM = 12.1, DEG_S = RPM * 6;                          // real rotor speed: 72.6 degrees a second

// ---------- shared drawings ----------
// one blade pointing up from (0,0), length L; tapered aerofoil outline
const bladePath = (L, wd) => `M${-wd * .35},-10 C${-wd * .9},${-L * .18} ${-wd * .55},${-L * .7} ${-wd * .12},${-L} L${wd * .1},${-L} C${wd * .3},${-L * .6} ${wd * .55},${-L * .2} ${wd * .35},-10 Z`;
function rotorSVG(id, L, wd, hubR) {                         // rotor centred at 0,0, three blades; #<id>b0..2 blades, #<id>tip tip dot
  let m = `<g id="${id}">`;
  for (let i = 0; i < 3; i++) m += `<g transform="rotate(${i * 120})"><path id="${id}b${i}" d="${bladePath(L, wd)}" fill="${BLADE}" stroke="${BLADE2}" stroke-width="3"/></g>`;
  m += `<circle r="${hubR}" fill="${TOWER}" stroke="${STEEL}" stroke-width="4"/><circle r="${hubR * .38}" fill="${STEEL}"/>`;
  return m + '</g>';
}
// spur gear centred at (cx,cy), radius r, n teeth
function gearSVG(id, cx, cy, r, n, col, fill = PANEL) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = i * 2 * Math.PI / n, a1 = a0 + Math.PI / n * .45, a2 = a0 + Math.PI / n * .95, a3 = a0 + Math.PI / n * 1.4, ro = r + Math.max(7, r * .13);
    const P = (a, rr) => `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
    d += (i ? ' L' : 'M') + P(a0, r) + ' L' + P(a1, ro) + ' L' + P(a2, ro) + ' L' + P(a3, r);
  }
  return `<g id="${id}"><path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="${cx}" cy="${cy}" r="${r * .32}" fill="${DARK}" stroke="${col}" stroke-width="4"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + r * .7}" y2="${cy}" stroke="${col}" stroke-width="5" stroke-linecap="round"/></g>`;
}
const spin = (id, cx, cy, degPerS, a, b, phase = 0) => ticker(a, b, (t) => $(id).setAttribute('transform', `rotate(${(phase + (t - a) * degPerS).toFixed(2)} ${cx} ${cy})`));

// =============== A (L01): turbine on its tower turning at its real 12 rpm; rpm counter, power bar, 5 MW ===============
const A = scene('A');
const HUB = [430, 560], BL = 230;
add(A.cam, `<path d="M${HUB[0] - 16},${HUB[1] + 30} L${HUB[0] - 30},1040 L${HUB[0] + 30},1040 L${HUB[0] + 16},${HUB[1] + 30} Z" fill="${TOWER}"/>
  <path d="M${HUB[0] + 4},${HUB[1] + 30} L${HUB[0] + 14},1040 L${HUB[0] + 30},1040 L${HUB[0] + 16},${HUB[1] + 30} Z" fill="${STEEL}" opacity=".5"/>
  <rect x="${HUB[0] - 10}" y="${HUB[1] - 26}" width="110" height="52" rx="16" fill="${TOWER}" stroke="${STEEL}" stroke-width="3"/>
  <g transform="translate(${HUB[0]} ${HUB[1]})"><g id="rotA">${rotorSVG('rA', BL, 62, 30)}</g></g>`);
// rpm panel on the right
add(A.cam, `<rect x="720" y="430" width="270" height="230" rx="28" fill="${DARK}" stroke="#33438A" stroke-width="3"/>
  <text x="855" y="625" text-anchor="middle" font-size="32" fill="${DIM}">turns a minute</text>`);
num(A.cam, 'rpmA', 855, 575, 130, AMB);
// power bar under it
add(A.cam, `<g id="pwr" opacity="0"><text x="720" y="740" font-size="30" fill="${DIM}">power</text>
  <rect x="720" y="760" width="270" height="40" rx="20" fill="${PANEL}" stroke="#33438A" stroke-width="3"/>
  <rect id="pwrF" x="720" y="760" width="0" height="40" rx="20" fill="${CYN}"/>
  <text id="pwrT" x="990" y="740" text-anchor="end" font-size="30" font-weight="700" fill="${CYN}" opacity="0">full</text></g>`);
corner(A.cam, 'lb5', 64, 318, '5 MW turbine', CYN);
show('A', 0, T.L02);
spin('rotA', 0, 0, DEG_S, 0, T.L02, 10);
Object.assign(A.cs, camV(1.04, 540, 665, 540, 665)); A.cs.ap();
cam(A.cs, 1, 540, 665, 540, 665, 0, T.L02, 'sine.inOut');
showCorner('lb5', 1.0);
{ const t0 = w('L01', 4);
  tl.set('#pwr', { opacity: 1 }, t0); fadeIn('#pwr', t0, .25);
  tl.fromTo('#pwrF', { attr: { width: 0 } }, { attr: { width: 270 }, duration: .7, ease: 'power2.out', immediateRender: false }, t0 + .1);
  tl.set('#pwrT', { opacity: 1 }, w('L01', 5)); pop('#pwrT', w('L01', 5), .5); }
$('rpmA').setAttribute('opacity', 1);                        // visible at frame 0 (a set at 0 never fires on seek(0))
countUp('rpmA', .25, at('12') - .25, 0, 12, (v) => String(Math.round(v)), 'none');   // live count from frame 0, lands on the spoken "12"
tl.fromTo('#rpmA', { scale: 1 }, { scale: 1.12, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, at('12'));
// a ring traces each turn of the tip so the slowness reads (one turn = about 5 s)
add(A.cam, `<circle id="aRing" cx="${HUB[0]}" cy="${HUB[1]}" r="${BL - 4}" fill="none" stroke="${CYN}" stroke-width="4" stroke-dasharray="10 12" opacity="0"/>`);
tl.to('#aRing', { opacity: .55, duration: .4 }, at('minute') - .2);

// =============== B (L02): rotor at left feeds a generator box; its readout races far past 12 ===============
const B = scene('B');
add(B.cam, `<g transform="translate(200 640)"><g id="rotB">${rotorSVG('rB', 190, 52, 26)}</g></g>
  <rect x="226" y="618" width="300" height="44" rx="10" fill="${STEEL}" id="shB"/>
  <g id="genB" opacity="0"><rect x="520" y="500" width="460" height="280" rx="34" fill="${PANEL}" stroke="${AMB}" stroke-width="5"/>
    <circle cx="630" cy="640" r="80" fill="${DARK}" stroke="${AMB}" stroke-width="4"/><g id="genBr">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="624" y="568" width="12" height="60" rx="6" fill="${AMB}" transform="rotate(${i * 60} 630 640)"/>`).join('')}</g>
    <text x="840" y="565" text-anchor="middle" font-size="30" fill="${DIM}">generator</text></g>
  <text id="spB" class="mono" x="840" y="670" text-anchor="middle" font-size="64" fill="${AMB}" opacity="0">12</text>
  <text id="spBu" x="840" y="720" text-anchor="middle" font-size="28" fill="${DIM}" opacity="0">turns a minute</text>`);
arrow(B.cam, 'arB', 560, 860, 900, 860, AMB, 7);
add(B.cam, `<text id="arBT" x="730" y="920" text-anchor="middle" font-size="34" font-weight="700" fill="${AMB}" opacity="0">far faster</text>
  <text x="200" y="930" text-anchor="middle" font-size="30" fill="${DIM}">blades</text>`);
show('B', T.L02, T.L03); cutPop('B', T.L02);
spin('rotB', 0, 0, DEG_S, T.L02, T.L03, 30);
tl.set('#genB', { opacity: 1 }, at('generator') - .05); fadeIn('#genB', at('generator') - .05, .3, 20);
{ const t0 = at('generator') + .25, t1 = at('faster');
  tl.set(['#spB', '#spBu'], { opacity: 1 }, t0);
  ticker(t0, T.L03, (t) => {                               // spins up and the readout runs off the top: a question, not a value
    const k = smooth((t - t1 + .1) / 1.2);
    $('genBr').setAttribute('transform', `rotate(${((t - t0) * (60 + 2400 * k)).toFixed(1)} 630 640)`);
    $('spB').textContent = t < t1 ? '12' : '?';
  }); }
showArrow('arB', at('faster'), .45); fadeIn('#arBT', at('faster') + .2);

// =============== C (L03): rotor face, three blades light in turn, the tip draws the circle, 126 m diameter ===============
const C = scene('C');
const CC = [540, 600], CR = 260;
add(C.cam, `<circle id="cCirc" cx="${CC[0]}" cy="${CC[1]}" r="${CR}" fill="none" stroke="${CYN}" stroke-width="6" opacity="0"/>
  <g transform="translate(${CC[0]} ${CC[1]})"><g id="rotC">${rotorSVG('rC', CR - 6, 70, 34)}</g></g>
  <path id="cDia" d="M${CC[0] - CR},${CC[1] + 400} L${CC[0] + CR},${CC[1] + 400}" stroke="${AMB}" stroke-width="6" stroke-linecap="round" opacity="0"/>
  <path id="cDiaE" d="M${CC[0] - CR},${CC[1] + 385} L${CC[0] - CR},${CC[1] + 415} M${CC[0] + CR},${CC[1] + 385} L${CC[0] + CR},${CC[1] + 415}" stroke="${AMB}" stroke-width="6" stroke-linecap="round" opacity="0"/>`);
num(C.cam, 'diaN', CC[0], CC[1] + 375, 64, AMB, { suffix: ' m' });
show('C', T.L03, T.L04); cutPop('C', T.L03);
spin('rotC', 0, 0, DEG_S, T.L03, T.L04, 0);
['rCb0', 'rCb1', 'rCb2'].forEach((id, i) => tl.fromTo('#' + id, { attr: { fill: BLADE } }, { attr: { fill: AMB }, duration: .15, yoyo: true, repeat: 1 }, at('blades', 2) + i * .18));
{ const t0 = at('circle'), el = $('cCirc');
  tl.set('#cCirc', { opacity: 1 }, t0); drawIn(el, t0, .9, 'power2.inOut'); }
{ const t0 = at('126');
  tl.set(['#cDia', '#cDiaE'], { opacity: 1 }, t0 - .1); drawIn($('cDia'), t0 - .1, .6);
  countUp('diaN', t0, .8, 0, 126); }

// =============== D (L04): the tip races round the circle; hub says slow, tip counter lands on 290 km/h ===============
const D = scene('D');
const DC = [440, 690], DR = 270;
add(D.cam, `<circle cx="${DC[0]}" cy="${DC[1]}" r="${DR}" fill="none" stroke="${CYN}" stroke-width="4" opacity=".35"/>
  <path id="dTrail" d="" stroke="${CYN}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".85"/>
  <g transform="translate(${DC[0]} ${DC[1]})"><g id="rotD">${rotorSVG('rD', DR - 6, 64, 32)}</g></g>
  <circle id="dTip" r="16" fill="${AMB}" stroke="${NAVY}" stroke-width="4"/>
  <text x="${DC[0]}" y="1005" text-anchor="middle" font-size="30" fill="${DIM}" id="dHubT" opacity="0">hub: 12 turns a minute</text>`);
add(D.cam, `<rect x="745" y="350" width="270" height="200" rx="26" fill="${DARK}" stroke="${AMB}" stroke-width="4" id="dBox" opacity="0"/>
  <text x="880" y="525" text-anchor="middle" font-size="28" fill="${DIM}" id="dBoxU" opacity="0">km/h at the tip</text>`);
num(D.cam, 'kmhN', 880, 470, 104, AMB);
show('D', T.L04, T.L05); cutPop('D', T.L04);
{ const a0 = 30; let last = null;
  ticker(T.L04, T.L05, (t) => {
    const a = a0 + (t - T.L04) * DEG_S;
    $('rotD').setAttribute('transform', `rotate(${a.toFixed(2)})`);
    const rad = (a - 90) * Math.PI / 180, x = DC[0] + (DR - 6) * Math.cos(rad), y = DC[1] + (DR - 6) * Math.sin(rad);
    $('dTip').setAttribute('cx', x.toFixed(1)); $('dTip').setAttribute('cy', y.toFixed(1));
    const tr = Math.min(80, (t - at('tips')) * DEG_S);       // trail behind the tip, from the word "tips"
    if (tr > 1) { const r0 = (a - tr - 90) * Math.PI / 180;
      $('dTrail').setAttribute('d', `M${(DC[0] + (DR - 6) * Math.cos(r0)).toFixed(1)},${(DC[1] + (DR - 6) * Math.sin(r0)).toFixed(1)} A${DR - 6},${DR - 6} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}`); }
    else $('dTrail').setAttribute('d', '');
  }); }
fadeIn('#dHubT', T.L04 + .2);
tl.fromTo('#dTip', { attr: { r: 16 } }, { attr: { r: 26 }, duration: .2, yoyo: true, repeat: 1 }, at('tips'));
tl.set(['#dBox', '#dBoxU'], { opacity: 1 }, at('race')); fadeIn(['#dBox', '#dBoxU'], at('race'), .3, 12);
countUp('kmhN', at('290') - .3, .9, 0, 290);

// =============== E (L05): close-up of a blade tip in rain; coral wear marks grow along the front edge ===============
const E = scene('E');
add(E.cam, `<g id="eRain"></g>
  <g id="eBlade"><path d="M60,760 C300,700 640,620 990,540 L1010,610 C680,700 330,800 60,880 Z" fill="${BLADE}" stroke="${BLADE2}" stroke-width="4"/>
    <path d="M60,760 C300,700 640,620 990,540" stroke="#FFFFFF" stroke-width="8" fill="none" opacity=".7"/>
    <g id="eWear"></g></g>`);
{ let m = ''; for (let i = 0; i < 46; i++) { const x = 40 + rnd() * 1000, y = 290 + rnd() * 760;
    m += `<line class="dr" x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 14).toFixed(0)}" y2="${(y + 40).toFixed(0)}" stroke="${CYN}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`; }
  add('eRain', m); }
{ let m = ''; for (let i = 0; i < 16; i++) { const u = .35 + i * .04, x = 60 + u * 930, y = 760 - u * 220 + (rnd() - .5) * 6;
    m += `<ellipse class="wr" cx="${x.toFixed(0)}" cy="${(y + 4).toFixed(0)}" rx="${(8 + rnd() * 14).toFixed(0)}" ry="${(4 + rnd() * 5).toFixed(0)}" fill="${COR}" opacity="0"/>`; }
  add('eWear', m); }
tag(E.cam, 'lbEdge', 330, 430, 'front edge', 520, 668, COR);
show('E', T.L05, T.L06); cutPop('E', T.L05);
ticker(T.L05, T.L06, (t) => { $('eRain').setAttribute('transform', `translate(${((-(t * 160)) % 40).toFixed(1)} ${((t * 900) % 120).toFixed(1)})`); });
{ const bl = X('eBlade', 540, 700);
  ticker(T.L05, T.L06, (t) => { bl.y = 6 * Math.sin(t * 2.2); bl.ap(); }); }
tl.fromTo('#eRain', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at('raindrops') - .1);
tl.set('#eRain', { opacity: 0 }, T.L05);
tl.to('#eWear .wr', { opacity: .9, duration: .25, stagger: .07 }, at('wear'));
showTag('lbEdge', at('front'));

// =============== F (L06): exploded side view: hub and main shaft turning slowly; a big twist arrow ===============
const F = scene('F');
add(F.cam, `<g id="fHub"><ellipse cx="190" cy="640" rx="54" ry="150" fill="${TOWER}" stroke="${STEEL}" stroke-width="4"/>
    <path d="M190,490 L170,320 L210,320 Z M190,790 L170,960 L210,960 Z" fill="${BLADE}" stroke="${BLADE2}" stroke-width="3"/></g>
  <rect x="230" y="606" width="600" height="68" rx="16" fill="${STEEL}"/>
  <g id="fStripes"></g>
  <text x="530" y="580" text-anchor="middle" font-size="32" fill="${DIM}" id="fLbl" opacity="0">main shaft</text>`);
{ let m = ''; for (let i = 0; i < 8; i++) m += `<rect class="st" x="${250 + i * 75}" y="606" width="16" height="68" fill="${TOWER}" opacity=".6"/>`;
  add('fStripes', `<clipPath id="fClip"><rect x="230" y="606" width="600" height="68" rx="16"/></clipPath><g clip-path="url(#fClip)"><g id="fSt">${m}</g></g>`); }
add(F.cam, `<path id="fTw" d="M760,520 A60,150 0 1 1 690,560" stroke="${AMB}" stroke-width="14" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="fTwH" d="M668,530 L690,572 L716,532" stroke="${AMB}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  <text x="730" y="905" text-anchor="middle" font-size="34" font-weight="700" fill="${AMB}" id="fTwT" opacity="0">twisting force</text>`);
show('F', T.L06, T.L07); cutPop('F', T.L06);
ticker(T.L06, T.L07, (t) => { $('fSt').setAttribute('transform', `translate(${(((t - T.L06) * 22) % 75).toFixed(1)} 0)`); });
fadeIn('#fLbl', at('shaft'));
{ const t0 = at('twisting') - .1;
  tl.set(['#fTw', '#fTwH'], { opacity: 1 }, t0); drawIn($('fTw'), t0, .5);
  tl.fromTo('#fTw', { attr: { 'stroke-width': 6 } }, { attr: { 'stroke-width': 18 }, duration: .5, ease: 'power2.out', immediateRender: false }, at('force'));
  fadeIn('#fTwT', at('force')); }

// =============== G (L07): the nacelle housing draws over the shaft; a gearbox slides in behind it ===============
const G = scene('G');
add(G.cam, `<ellipse cx="150" cy="640" rx="44" ry="120" fill="${TOWER}" stroke="${STEEL}" stroke-width="4"/>
  <rect x="180" y="614" width="230" height="52" rx="12" fill="${STEEL}"/>
  <g id="gBox"><rect x="400" y="530" width="230" height="220" rx="24" fill="${PANEL}" stroke="${CYN}" stroke-width="5"/>
    ${gearSVG('gG1', 470, 610, 44, 14, CYN)}${gearSVG('gG2', 560, 680, 30, 10, CYN)}
    <text x="515" y="790" text-anchor="middle" font-size="32" font-weight="700" fill="${CYN}">gearbox</text></g>
  <rect x="630" y="614" width="70" height="52" rx="10" fill="${STEEL}"/>
  <rect x="700" y="560" width="190" height="160" rx="26" fill="${PANEL}" stroke="${AMB}" stroke-width="4"/>
  <circle cx="795" cy="640" r="52" fill="${DARK}" stroke="${AMB}" stroke-width="4"/>
  <path id="gNac" d="M190,520 L860,470 Q960,470 960,560 L960,760 Q960,820 880,820 L190,820 Q150,820 150,780 L150,560 Q150,525 190,520 Z" fill="none" stroke="${DIM}" stroke-width="5" stroke-dasharray="14 10" opacity="0"/>
  <path d="M520,820 L500,1040 L600,1040 L580,820 Z" fill="${TOWER}" opacity=".85"/>`);
tag(G.cam, 'lbNac', 560, 400, 'nacelle', 760, 478, DIM);
show('G', T.L07, T.L08); cutPop('G', T.L07);
{ const gb = X('gBox', 515, 640);
  tl.fromTo(gb, { y: -420 }, { y: 0, duration: .5, ease: 'back.out(1.3)', onUpdate: gb.ap, immediateRender: false }, at('gearbox') - .15);
  Object.assign(gb, { y: -420 }); gb.ap(); }
spin('gG1', 470, 610, 20, T.L07, T.L08); spin('gG2', 560, 680, -30, T.L07, T.L08);
{ const t0 = at('nacelle') - .1; tl.set('#gNac', { opacity: 1 }, t0); drawIn($('gNac'), t0, .6); showTag('lbNac', at('nacelle')); }

// =============== H (L08): the gearbox explodes into three stages; each lights and spins faster than the last ===============
const H = scene('H');
const ST = [[220, 640, 120, 30], [520, 640, 80, 20], [800, 640, 48, 12]];   // cx, cy, r, teeth (schematic stages)
add(H.cam, `<path d="M90,640 L960,640" stroke="${STEEL}" stroke-width="14" stroke-linecap="round" opacity=".5"/>`);
ST.forEach(([x, y, r, n], i) => {
  add(H.cam, `<g id="hS${i}" opacity="0"><rect x="${x - 135}" y="${y - 175}" width="270" height="350" rx="30" fill="${DARK}" stroke="#33438A" stroke-width="3" id="hSB${i}"/>
    ${gearSVG('hG' + i, x, y, r, n, DIM)}
    <text x="${x}" y="${y + 225}" text-anchor="middle" font-size="30" fill="${DIM}">stage ${i + 1}</text></g>`);
});
show('H', T.L08, T.L09); cutPop('H', T.L08);
const hSp = [24, 150, 900];                                  // schematic: each stage faster than the last
ST.forEach(([x, y], i) => spin('hG' + i, x, y, hSp[i], T.L08, T.L09));
{ const cues = [at('several'), at('stages'), at('gears')];
  ST.forEach((s, i) => { tl.set('#hS' + i, { opacity: 1 }, cues[i]); fadeIn('#hS' + i, cues[i], .3, 30); }); }
{ const cues = [at('speed', 2), at('speed', 2) + .35, at('up')];
  ST.forEach((s, i) => {
    tl.to('#hSB' + i, { attr: { stroke: CYN }, duration: .2 }, cues[i]);
    tl.to('#hG' + i + ' path', { attr: { stroke: CYN }, duration: .2 }, cues[i]); }); }
arrow(H.cam, 'hA0', 300, 430, 440, 430, CYN, 6); arrow(H.cam, 'hA1', 590, 430, 730, 430, CYN, 6);
showArrow('hA0', at('speed', 2) + .35); showArrow('hA1', at('up'));

// =============== I (L09): input gear one turn, output shaft counts 0 to 97; readout 97 : 1 ===============
const I = scene('I');
add(I.cam, gearSVG('iBig', 330, 600, 190, 40, DIM) + gearSVG('iSmall', 750, 600, 42, 10, AMB) +
  `<text x="330" y="880" text-anchor="middle" font-size="32" fill="${DIM}">blades</text>
  <text x="750" y="700" text-anchor="middle" font-size="32" fill="${AMB}">last shaft</text>`);
num(I.cam, 'inN', 330, 960, 64, WHT, { suffix: ' turn' });
num(I.cam, 'outN', 750, 960, 64, AMB, { suffix: ' turns' });
readout(I.cam, 'roR', 750, 400, 300, '97 : 1', AMB);
show('I', T.L09, T.L10); cutPop('I', T.L09);
{ const t0 = at('shaft', 2), t1 = T.L10, d = Math.max(.8, at('97') + .3 - t0);
  ticker(T.L09, T.L10, (t) => {
    const k = smooth((t - t0) / d), turns = 97 * k;
    $('iBig').setAttribute('transform', `rotate(${(k * 360).toFixed(2)} 330 600)`);
    $('iSmall').setAttribute('transform', `rotate(${(-turns * 360 * .02).toFixed(2)} 750 600)`);   // shown blurred-slow: 1/50 of true angle
  });
  countUp('outN', t0, d, 0, 97);
  countUp('inN', t0, d, 0, 1); }
pop('#roR', at('97') + .4, .6);

// =============== J (L10): slow blades at top left; the generator blurs; its turns-a-minute counter lands on 1,200 ===============
const J = scene('J');
add(J.cam, `<g transform="translate(210 480)"><g id="rotJ">${rotorSVG('rJ', 140, 40, 22)}</g></g>
  <rect x="560" y="400" width="420" height="420" rx="40" fill="${PANEL}" stroke="${AMB}" stroke-width="5"/>
  <circle cx="770" cy="610" r="150" fill="${DARK}" stroke="${AMB}" stroke-width="5"/>
  <g id="genJ">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="762" y="480" width="16" height="110" rx="8" fill="${AMB}" transform="rotate(${i * 60} 770 610)"/>`).join('')}</g>
  <circle id="genBlur" cx="770" cy="610" r="125" fill="none" stroke="${AMB}" stroke-width="80" opacity="0"/>
  <circle cx="770" cy="610" r="22" fill="${AMB}"/>
  <text x="770" y="790" text-anchor="middle" font-size="32" fill="${DIM}">generator</text>
  <text x="210" y="685" text-anchor="middle" font-size="30" fill="${DIM}" id="jSlow" opacity="0">12 a minute</text>`);
num(J.cam, 'perM', 540, 960, 120, AMB, { prefix: 'almost ' });
add(J.cam, `<text id="perMU" x="540" y="1010" text-anchor="middle" font-size="30" fill="${DIM}" opacity="0">turns a minute</text>`);
tag(J.cam, 'lbSec', 770, 345, 'about 20 a second', null, null, CYN);
show('J', T.L10); cutPop('J', T.L10);
spin('rotJ', 0, 0, DEG_S, T.L10, DUR, 50);
fadeIn('#jSlow', at('slow') - .05);
{ const t0 = at('generator', 2), t1 = at('1,200');
  ticker(T.L10, DUR, (t) => { const k = smooth((t - t0) / Math.max(.6, t1 - t0));
    $('genJ').setAttribute('transform', `rotate(${((t - T.L10) * (40 + 1500 * k)).toFixed(1)} 770 610)`);
    $('genBlur').setAttribute('opacity', (k * .35).toFixed(2)); });
  tl.set('#perMU', { opacity: 1 }, t1 - .35);
  countUp('perM', t1 - .35, .8, 0, 1200);
  showTag('lbSec', at('minute', 2)); }

// =============== kinetic type under the card (narrated words only) ===============
kword('WIND TURBINE', .9, at('12') - .05);
kword('12', at('12'), T.L02 - .05, true, [0, 12, 2]);
kword('GENERATOR', at('generator'), at('faster') - .05);
kword('FASTER', at('faster'), T.L03 - .05, true);
kword('CIRCLE', at('circle'), at('126') - .05);
kword('126', at('126'), T.L04 - .05, true, [0, 126, 3]);
kword('TIPS', at('tips'), at('290') - .05);
kword('290', at('290'), T.L05 - .05, true, [0, 290, 3]);
kword('RAINDROPS', at('raindrops'), at('front') - .05);
kword('EDGES', at('front'), T.L06 - .05, true);
kword('HUB', at('hub'), at('slowly') - .05);
kword('SLOWLY', at('slowly'), at('twisting') - .05);
kword('FORCE', at('twisting'), T.L07 - .05, true);
kword('GEARBOX', at('gearbox'), T.L08 - .05, true);
kword('STAGES', at('stages'), at('speed', 2) - .05);
kword('SPEED IT UP', at('speed', 2), T.L09 - .05, true);
kword('EVERY TURN', at('every'), at('97') - .05);
kword('97', at('97'), at('slow') - .05, true, [0, 97, 2]);
kword('SLOW BLADES', at('slow'), at('1,200') - .05);
kword('1,200', at('1,200'), null, true);

})();
