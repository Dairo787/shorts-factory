// Worked example for the InfoMotion Daily engine: the approved motion-graphics video "Why GPS Clocks Are Set to Run Slow"
// (comparison/eight-full/motion-graphics/build/story.html, 2026-12-11), moved onto mg.js with its drawing code unchanged.
// Already made: never render or post it again. Read it for the house look: one scene per line, cues on spoken words,
// counters that land on the spoken number, labels on objects, a kinetic keyword under the card for every beat.
'use strict';
(() => {
const { S, DUR, tl, gsap, $, add, AMB, CYN, COR, WHT, NAVY, GREY, w, lineS, rnd, clamp, smooth, X, tw, camV, cam, drawIn, pop, ticker, count,
  tag, showTag, brackets, showBr, readout, corner, showCorner, scene, show, cutPop, clock, streets, EARTH, kword } = M;
const MU = 'µ';
// scene cut points = line starts (shared/scenes.json)
const T = { S01: 0, S02: lineS('L02'), S03: lineS('L03'), S04: lineS('L04'), S05: lineS('L05'), S06: lineS('L06'),
  S07: lineS('L07'), S08: lineS('L08'), S09: lineS('L09'), END: DUR };
// ---------- shared drawings
// flat GPS-style satellite, origin = body centre; no insignia, no flag, no text
function satSVG() {
  return `<rect x="-150" y="-5" width="300" height="10" rx="4" fill="#7C86A6"/>
  ${[-1, 1].map(s => `<g transform="scale(${s} 1)"><rect x="140" y="-48" width="126" height="96" rx="8" fill="#2E5BD6" stroke="#79A0F6" stroke-width="5"/>
    <path d="M182,-48 V48 M224,-48 V48 M140,0 H266" stroke="#79A0F6" stroke-width="3.5"/></g>`).join('')}
  <rect x="-58" y="-72" width="116" height="144" rx="14" fill="#DCE2EE"/>
  <path d="M18,-72 H44 Q58,-72 58,-58 V58 Q58,72 44,72 H18Z" fill="#AEB7CF"/>
  <rect x="-40" y="-52" width="50" height="10" rx="5" fill="#fff" opacity=".7"/>
  <path d="M0,72 V94" stroke="#AEB7CF" stroke-width="9"/>
  <path d="M-38,98 Q0,130 38,98 Z" fill="#C9D1E0"/><circle cx="0" cy="96" r="7" fill="#7C86A6"/>`;
}
const SWEEP = 180;                       // clock hands: half a turn per second
const PRAD = Math.PI / 180;

// =============== S01: satellite in its amber clock ring, grey ground clock, readout steps down ===============
const A = scene('A');
add(A.cam, `<path d="M640,1040 Q850,955 1060,1040" fill="#1D3A92"/><path d="M640,1040 Q850,955 1060,1040" fill="none" stroke="#6E95F0" stroke-width="5" stroke-opacity=".6"/>`);
const ck1 = clock(A.cam, 'ck1', 470, 600, 190, AMB, `<g id="sat1"><g transform="translate(470 600) scale(.6)">${satSVG()}</g></g>`);
const ckG = clock(A.cam, 'ckG', 850, 820, 72, '#A2ABC4', `<circle cx="850" cy="820" r="12" fill="#A2ABC4"/>`);
readout(A.cam, 'roS', 470, 860, 490, '10.23 MHz', AMB);
readout(A.cam, 'roG', 850, 960, 250, '10.23 MHz', '#C9D2E6');
$('roGT').setAttribute('font-size', '34');
corner(A.cam, 'lbOff', 64, 318, 'factory offset', AMB);
add(A.cam, `<path id="lbOffL" d="M180,378 L318,470" stroke="${AMB}" stroke-width="3" opacity="0"/>`);
const sat1 = X('sat1', 470, 600);
show('A', 0, T.S02);
const LAG0 = w('L01', 10), LAGMAX = 48;
const lag1 = (t) => LAGMAX * smooth((t - LAG0) / .55);
ticker(0, T.S02, (t) => {
  const g = t * SWEEP;
  ckG.set(g); ck1.set(g - lag1(t), t > LAG0 ? g : null);
  sat1.r = 7 * Math.sin(t * .9 - .6); sat1.ap();
});
tl.set('#ck1gh', { opacity: 0 }, 0); tl.set('#ck1gh', { opacity: .9 }, LAG0);
cam(A.cs, 1.0, 540, 640, 540, 640, 0, .01);
cam(A.cs, 1.08, 520, 640, 540, 640, .01, T.S02 - .01, 'sine.inOut');
pop('#roS', 1.0, .6); pop('#roG', 1.15, .6);
// readout steps down on "set": 3 -> 2, then the digits append from the right
{ const FIN = '10.22999999543', t0 = w('L01', 8), span = w('L01', 11) - t0;   // '10.23' -> '10.22', then digits append
  ticker(0, T.S02, (t) => { $('roST').textContent = t < t0 ? '10.23 MHz' : FIN.slice(0, Math.min(FIN.length, 5 + Math.floor((t - t0) / span * (FIN.length - 4)))) + ' MHz'; });
  tl.fromTo('#roS rect', { attr: { stroke: AMB } }, { attr: { stroke: '#fff' }, duration: .12, yoyo: true, repeat: 1 }, t0); }
showCorner('lbOff', w('L01', 8));
tl.set('#lbOffL', { opacity: .8 }, w('L01', 8) + .1); drawIn($('lbOffL'), w('L01', 8) + .1, .3);

// =============== S02: phone with location dot, four satellites, rings and range lines ===============
const P = scene('P');
streets(P.cam, 40, 290, 1040, 1040, 110, '#1C2654', 4);
add(P.cam, `<clipPath id="phClip"><rect x="410" y="610" width="260" height="470" rx="30"/></clipPath>
<rect x="392" y="592" width="296" height="520" rx="46" fill="#0B1029" stroke="#C9D1E0" stroke-width="7"/>
<g clip-path="url(#phClip)"><rect x="410" y="610" width="260" height="470" fill="#18224E"/><g id="phStreets"></g></g>
<rect x="505" y="606" width="70" height="12" rx="6" fill="#0B1029"/>
<circle id="dotPulse" cx="540" cy="820" r="26" fill="none" stroke="${CYN}" stroke-width="5"/>
<circle cx="540" cy="820" r="17" fill="${CYN}" stroke="#fff" stroke-width="5"/>`);
streets('phStreets', 410, 610, 670, 1080, 55, '#33438A', 5);
const DOT = [540, 820];
const SLOTS = [[190, 470], [380, 395], [700, 395], [890, 470]];
let rl = '';
SLOTS.forEach(([x, y], i) => { rl += `<path id="rl${i}" d="M${x},${y + 20} L${DOT[0]},${DOT[1]}" stroke="${CYN}" stroke-width="4" fill="none" opacity="0"/>
  <circle id="rg${i}" cx="${x}" cy="${y}" r="10" fill="none" stroke="${CYN}" stroke-width="5" opacity="0"/>
  <circle id="tk${i}" cx="0" cy="0" r="8" fill="#fff" opacity="0"/>`; });
add(P.pop, rl);
SLOTS.forEach(([x, y], i) => add(P.pop, `<g id="as${i}"><g transform="translate(${x} ${y}) scale(.27)">${satSVG()}</g></g>`));
tag(P.pop, 'lb4', 215, 336, '4+ satellites', null, null, CYN);
show('P', T.S02, T.S03);
Object.assign(P.cs, camV(1.35, 540, 800)); P.cs.ap();
cam(P.cs, 1, 540, 665, 540, 665, T.S02, 1.6, 'expo.out');
tl.fromTo('#dotPulse', { scale: .7, opacity: 1, transformOrigin: '50% 50%' }, { scale: 2.4, opacity: 0, duration: .9, ease: 'power2.out', repeat: 5 }, T.S02);
// match cut: the S01 satellite (screen 470,600, scale .6 x 1.08) shrinks into slot 1
{ const [sx, sy] = SLOTS[1], st = X('as1', sx, sy);
  tl.fromTo(st, { x: 470 - sx, y: 600 - sy, s: .65 / .27 }, { x: 0, y: 0, s: 1, duration: .6, ease: 'expo.inOut', onUpdate: st.ap, immediateRender: false }, T.S02);
  Object.assign(st, { x: 470 - sx, y: 600 - sy, s: .65 / .27 }); st.ap();
  [0, 2, 3].forEach((i, k) => { const s2 = X('as' + i, SLOTS[i][0], SLOTS[i][1]); const dx = i === 0 ? -320 : 320;
    tl.fromTo(s2, { x: dx, y: -140 }, { x: 0, y: 0, duration: .5, ease: 'back.out(1.6)', onUpdate: s2.ap, immediateRender: false }, w('L02', 7) + k * .14);
    Object.assign(s2, { x: dx, y: -140 }); s2.ap(); }); }
showTag('lb4', w('L02', 7));
// rings leave each satellite on "timing"; a range line draws as each ring reaches the dot on "signals"
SLOTS.forEach(([x, y], i) => {
  const d = Math.hypot(DOT[0] - x, DOT[1] - y), t0 = w('L02', 10) + i * .07, arrive = w('L02', 12) + i * .05;
  tl.fromTo('#rg' + i, { attr: { r: 10 }, opacity: .95 }, { attr: { r: d }, opacity: .25, duration: arrive - t0, ease: 'power1.in', immediateRender: false }, t0);
  tl.to('#rg' + i, { opacity: 0, duration: .15 }, arrive);
  tl.set('#rl' + i, { opacity: 1 }, arrive);
  drawIn($('rl' + i), arrive, .3, 'power2.out');
  const p = $('rl' + i), L = p.getTotalLength();
  ticker(arrive + .3, T.S03, (t) => { const q = p.getPointAtLength(((t - arrive - .3) * 900 + i * 120) % L); $('tk' + i).setAttribute('cx', q.x); $('tk' + i).setAttribute('cy', q.y); });
  tl.set('#tk' + i, { opacity: 1 }, arrive + .3);
});

// =============== S03: stopwatch readout races and locks at the ninth decimal; ruler 1 ns = 30 cm ===============
const R = scene('R');
const RO = '0.000000001 s';
add(R.cam, `<g id="sw"><circle cx="540" cy="420" r="52" fill="none" stroke="#C9D2E6" stroke-width="7"/><rect x="526" y="352" width="28" height="18" rx="5" fill="#C9D2E6"/>
  <line id="swH" x1="540" y1="420" x2="540" y2="380" stroke="${AMB}" stroke-width="7" stroke-linecap="round"/><circle cx="540" cy="420" r="8" fill="${AMB}"/></g>
<text id="roR" class="mono" x="540" y="600" text-anchor="middle" font-size="108" fill="#fff">${[...RO].map((c, i) => `<tspan id="rc${i}">${c === ' ' ? '&#160;' : c}</tspan>`).join('')}</text>
<rect id="lockBar" x="${(540 + 3.5 * 64.8).toFixed(1)}" y="628" width="62" height="10" rx="5" fill="${AMB}" opacity="0"/>
<text x="170" y="770" font-size="40" font-weight="700" fill="#C9D2E6" id="ru1" opacity="0">1 ns</text>
<rect x="170" y="800" width="700" height="56" rx="12" fill="#1C2654" stroke="#33438A" stroke-width="3"/>
<rect id="ruFill" x="170" y="800" width="700" height="56" rx="12" fill="${CYN}"/>
<g id="ruTicks"></g>
<circle id="ruTip" cx="170" cy="828" r="16" fill="#fff" opacity="0"/>
<text id="ruV" class="big" x="170" y="940" text-anchor="middle" font-size="64" fill="${CYN}" opacity="0">0 cm</text>`);
{ let m = ''; for (let k = 0; k <= 30; k++) { const x = 170 + k * 700 / 30, maj = k % 10 === 0;
    m += `<line x1="${x.toFixed(1)}" y1="856" x2="${x.toFixed(1)}" y2="${maj ? 884 : 870}" stroke="#7C86A6" stroke-width="${maj ? 4 : 2}"/>`; }
  add('ruTicks', m); }
show('R', T.S03, T.S04); cutPop('R', T.S03);
const LOCK = w('L03', 6);
ticker(T.S03, T.S04, (t) => {
  const f = Math.floor(t * 30);
  for (let k = 1; k <= 9; k++) {
    const lockT = T.S03 + .35 + (k - 1) * (LOCK - T.S03 - .35) / 8, el = $('rc' + (k + 1));
    if (t >= lockT) { el.textContent = k === 9 ? '1' : '0'; el.setAttribute('fill', k === 9 ? AMB : '#fff'); }
    else { el.textContent = String(Math.floor(((Math.sin(f * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1 * 10)); el.setAttribute('fill', '#7C86A6'); }
  }
  $('swH').setAttribute('transform', `rotate(${((Math.min(t, LOCK) - T.S03) * 900).toFixed(1)} 540 420)`);
});
tl.set('#lockBar', { opacity: 1 }, LOCK);
tl.fromTo('#lockBar', { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: .25, ease: 'back.out(3)' }, LOCK);
tl.fromTo('#roR', { scale: 1 }, { scale: 1.05, duration: .1, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, LOCK);
// ruler grows on "of": the value follows the tip and lands on 30 cm
{ const t0 = w('L03', 7), d = .95;
  tl.set(['#ru1', '#ruTip', '#ruV'], { opacity: 1 }, t0);
  tl.fromTo('#ru1', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .25 }, t0);
  const o = { p: 0 }; const fp = (p) => { $('ruFill').setAttribute('width', Math.max(1, 700 * p)); const x = 170 + 700 * p;
    $('ruTip').setAttribute('cx', x); $('ruV').setAttribute('x', clamp(x, 250, 790)); $('ruV').textContent = Math.round(30 * p) + ' cm'; };
  fp(0); tl.fromTo(o, { p: 0 }, { p: 1, duration: d, ease: 'power2.out', immediateRender: false, onUpdate: () => fp(o.p) }, t0); }

// =============== S04: Earth limb, orbit ring rises, altitude counter to 20,000 km, gravity rings thin out ===============
const O = scene('O');
const EC = [540, 1950], ER = 1050, OR = 1520;
const GR = [1095, 1150, 1215, 1290, 1375, 1465];
add(O.cam, GR.map((r, i) => `<circle class="gr" id="gr${i}" cx="${EC[0]}" cy="${EC[1]}" r="${r}" fill="none" stroke="#8FA6E8" stroke-width="6" stroke-opacity=".32"/>`).join('') + EARTH(EC[0], EC[1], ER) +
  `<circle id="orb" cx="${EC[0]}" cy="${EC[1]}" r="${ER}" fill="none" stroke="${CYN}" stroke-width="5"/>
  <g id="osat"><g transform="scale(.3)">${satSVG()}</g></g>
  <path id="altBr" d="M885,960 L905,960 M895,960 L895,472 M885,472 L905,472" stroke="${AMB}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
  <text id="altT" class="big" x="868" y="735" text-anchor="end" font-size="74" fill="#fff" opacity="0"><tspan id="altV" fill="${AMB}">0</tspan> km</text>`);
show('O', T.S04, T.S05); cutPop('O', T.S04);
Object.assign(O.cs, camV(1.7, 540, 900, 540, 760)); O.cs.ap();
cam(O.cs, 1, 540, 665, 540, 665, T.S04 + .05, 1.5, 'expo.inOut');
{ const t0 = w('L04', 3), rise = gsap.parseEase('expo.inOut');
  ticker(T.S04, T.S05, (t) => {                       // orbit radius computed here, not read back (seek order)
    const r = ER + (OR - ER) * rise(clamp((t - T.S04 - .05) / 1.5, 0, 1)); $('orb').setAttribute('r', r.toFixed(1));
    const th = (-104 + 24 * smooth((t - t0) / (T.S05 - t0))) * PRAD;
    $('osat').setAttribute('transform', `translate(${(EC[0] + r * Math.cos(th)).toFixed(1)} ${(EC[1] + r * Math.sin(th)).toFixed(1)}) rotate(${(th / PRAD + 90).toFixed(1)})`);
  }); }
{ const t0 = w('L04', 5);
  tl.set(['#altBr', '#altT'], { opacity: 1 }, t0);
  drawIn($('altBr'), t0, 1.0, 'power3.out');
  count(t0, 1.0, 0, 20000, (v) => { $('altV').textContent = Math.round(v).toLocaleString('en-US'); }); }
GR.forEach((r, i) => { const k = i / (GR.length - 1);
  tl.to('#gr' + i, { attr: { 'stroke-width': 12 - 10.5 * k, 'stroke-opacity': .6 - .54 * k }, duration: .8, ease: 'power2.inOut' }, w('L04', 11) + i * .05); });

// =============== S05: the two clocks again; on "faster" the orbit hand speeds ahead ===============
const C = scene('C');
add(C.cam, GR.slice(0, 4).map((r, i) => `<circle cx="540" cy="1950" r="${r - 50}" fill="none" stroke="#8FA6E8" stroke-width="${10 - 2.5 * i}" stroke-opacity="${.5 - .12 * i}"/>`).join('') + EARTH(540, 1950, 1000) +
  `<circle cx="540" cy="1950" r="1480" fill="none" stroke="${CYN}" stroke-width="5"/>`);
const ckO = clock(C.cam, 'ckO', 540, 470, 120, AMB, `<circle cx="540" cy="470" r="104" fill="#131B3F"/><g transform="translate(540 470) scale(.3)">${satSVG()}</g>`);
const ckE = clock(C.cam, 'ckE', 540, 858, 82, '#A2ABC4', `<circle cx="540" cy="858" r="70" fill="#131B3F"/><circle cx="540" cy="858" r="12" fill="#A2ABC4"/>`);
corner(C.pop, 'lbGR', 64, 318, 'general relativity', CYN);
show('C', T.S05, T.S06); cutPop('C', T.S05);
Object.assign(C.cs, camV(1, 540, 840, 540, 665)); C.cs.ap();
cam(C.cs, 1, 540, 665, 540, 665, T.S05 + .05, 1.1, 'power2.inOut');
{ const t0 = w('L05', 9);
  ticker(T.S05, T.S06, (t) => { const g = (t - T.S05) * SWEEP + 30, lead = 55 * smooth((t - t0) / .6);
    ckE.set(g); ckO.set(g + lead, g); });
  tl.set('#ckOgh', { opacity: .9 }, t0);
  tl.fromTo('#ckOring', { attr: { 'stroke-width': 5 } }, { attr: { 'stroke-width': 11 }, duration: .15, yoyo: true, repeat: 1 }, t0); }
showCorner('lbGR', w('L05', 1));
tl.to('#lbGR', { opacity: 0, duration: .25 }, w('L05', 8));

// =============== S06: bar sum +45 us (gravity) - 7 us (speed) = 38 us / day ===============
const B = scene('B');
const PX = 16, BX = 140;
add(B.cam, `<text x="${BX}" y="372" font-size="34" font-weight="700" fill="${AMB}">gravity</text>
<rect id="barA" x="${BX}" y="392" width="${45 * PX}" height="100" rx="18" fill="${AMB}"/>
<text id="barAT" class="big" x="${BX + 30}" y="464" font-size="62" fill="${NAVY}">+45 ${MU}s</text>
<rect id="barCut" x="${BX + 38 * PX}" y="392" width="${7 * PX}" height="100" rx="18" fill="none" stroke="${COR}" stroke-width="5" stroke-dasharray="14 10" opacity="0"/>
<text id="spdL" x="${BX + 38 * PX - 24}" y="560" text-anchor="end" font-size="34" font-weight="700" fill="${COR}" opacity="0">speed</text>
<text id="barBT" class="big" x="${BX + 38 * PX - 24}" y="625" text-anchor="end" font-size="62" fill="${COR}" opacity="0">-7 ${MU}s</text>
<g id="barBg"><rect id="barB" x="${BX + 38 * PX}" y="532" width="${7 * PX}" height="100" rx="18" fill="${COR}"/></g>
<path id="sumBr" d="M${BX},700 L${BX},724 L${BX + 38 * PX},724 L${BX + 38 * PX},700 M${BX + 19 * PX},724 L${BX + 19 * PX},752" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
<text id="netT" class="big" x="${BX + 19 * PX}" y="880" text-anchor="middle" font-size="118" fill="#fff" opacity="0"><tspan id="netV" fill="${AMB}">0</tspan> ${MU}s / day</text>`);
show('B', T.S06, T.S07); cutPop('B', T.S06);
cam(B.cs, 1.0, 520, 640, 520, 640, T.S06, .01);
cam(B.cs, 1.07, 520, 640, 520, 640, T.S06 + .01, T.S07 - T.S06 - .01, 'sine.inOut');
tl.fromTo('#barA', { attr: { width: 0 } }, { attr: { width: 45 * PX }, duration: .8, ease: 'power3.out', immediateRender: false }, T.S06 + .05);
tl.set('#barA', { attr: { width: 0 } }, T.S06 - .001);
tl.fromTo('#barAT', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .3 }, T.S06 + .45);
{ const bb = X('barBg', BX + 38 * PX + 56, 582), t0 = w('L06', 2), t1 = w('L06', 4);
  tl.fromTo(bb, { x: 700 }, { x: 0, duration: .45, ease: 'back.out(1.5)', onUpdate: bb.ap, immediateRender: false }, t0);
  Object.assign(bb, { x: 700 }); bb.ap();
  tl.fromTo(['#spdL', '#barBT'], { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .3, stagger: .08 }, t0 + .25);
  // the coral piece rises into the end of the amber bar and bites it off
  tw(bb, { y: -140, duration: .35, ease: 'power3.in' }, t1);
  tl.to('#barA', { attr: { width: 38 * PX }, duration: .2, ease: 'power2.out' }, t1 + .33);
  tl.set('#barCut', { opacity: 1 }, t1 + .33);
  tl.to('#barB', { opacity: 0, duration: .35 }, t1 + .4);
  tw(bb, { s: 1.12, duration: .08, yoyo: true, repeat: 1 }, t1 + .33); }
tl.set('#sumBr', { opacity: 1 }, w('L06', 7)); drawIn($('sumBr'), w('L06', 7), .5);
{ const t0 = w('L06', 11);
  tl.set('#netT', { opacity: 1 }, t0);
  tl.fromTo('#netT', { scale: .7 }, { scale: 1, duration: .4, ease: 'back.out(2.4)', transformOrigin: '50% 50%' }, t0);
  count(t0, .7, 0, 38, (v) => { $('netV').textContent = Math.round(v); }); }

// =============== S07: slow setting greys out, a day passes, one distance line stretches past the fixed dot ===============
const D = scene('D');
streets(D.cam, 40, 290, 1040, 1040, 120, '#1C2654', 4);
const SP = [230, 440], DP = [600, 830];
const ux = (DP[0] - SP[0]) / Math.hypot(DP[0] - SP[0], DP[1] - SP[1]), uy = (DP[1] - SP[1]) / Math.hypot(DP[0] - SP[0], DP[1] - SP[1]);
const EXT = 190, EP = [DP[0] + ux * EXT, DP[1] + uy * EXT];
add(D.cam, `<path d="M${SP[0]},${SP[1]} L${DP[0]},${DP[1]}" stroke="${CYN}" stroke-width="6"/>
<path id="errL" d="M${DP[0]},${DP[1]} L${EP[0].toFixed(1)},${EP[1].toFixed(1)}" stroke="${COR}" stroke-width="8" stroke-linecap="round"/>
<circle id="errTip" cx="${EP[0].toFixed(1)}" cy="${EP[1].toFixed(1)}" r="11" fill="${COR}" opacity="0"/>
<circle id="dot2P" cx="${DP[0]}" cy="${DP[1]}" r="24" fill="none" stroke="${CYN}" stroke-width="5"/>
<circle cx="${DP[0]}" cy="${DP[1]}" r="17" fill="${CYN}" stroke="#fff" stroke-width="5"/>`);
const ck7 = clock(D.cam, 'ck7', SP[0], SP[1], 92, AMB, `<circle cx="${SP[0]}" cy="${SP[1]}" r="80" fill="#131B3F"/><g transform="translate(${SP[0]} ${SP[1]}) scale(.24)">${satSVG()}</g>`);
add(D.cam, `<g id="chip"><rect id="chipB" x="${SP[0] + 70}" y="${SP[1] + 44}" width="108" height="50" rx="25" fill="${AMB}"/>
  <text id="chipT" x="${SP[0] + 124}" y="${SP[1] + 79}" text-anchor="middle" font-size="30" font-weight="700" fill="${NAVY}">slow</text></g>`);
{ let m = ''; for (let i = 0; i < 24; i++) { const a = i * 15 * PRAD; m += `<line x1="${(900 + Math.sin(a) * 46).toFixed(1)}" y1="${(400 - Math.cos(a) * 46).toFixed(1)}" x2="${(900 + Math.sin(a) * (i % 6 ? 54 : 58)).toFixed(1)}" y2="${(400 - Math.cos(a) * (i % 6 ? 54 : 58)).toFixed(1)}" stroke="#C9D2E6" stroke-width="${i % 6 ? 2.5 : 4}"/>`; }
  add(D.cam, `<g id="dayD"><circle cx="900" cy="400" r="64" fill="#0B1029" stroke="#C9D2E6" stroke-width="5"/>${m}
    <path id="dayArc" d="M900,352 A48,48 0 1 1 899.9,352" stroke="${AMB}" stroke-width="10" fill="none" opacity=".55"/>
    <line id="dayH" x1="900" y1="400" x2="900" y2="356" stroke="${AMB}" stroke-width="7" stroke-linecap="round"/><circle cx="900" cy="400" r="8" fill="${AMB}"/></g>`); }
tag(D.cam, 'lbErr', 850, 860, 'distance error', (DP[0] + EP[0]) / 2, (DP[1] + EP[1]) / 2, COR);
add(D.cam, `<text id="errT" class="big" x="762" y="1016" font-size="66" fill="#fff" opacity="0"><tspan id="errV" fill="${COR}">0.0</tspan> km</text>`);
show('D', T.S07, T.S08); cutPop('D', T.S07);
ticker(T.S07, T.S08, (t) => { ck7.set((t - T.S07) * SWEEP); });
tl.to('#chipB', { attr: { fill: '#4A5373' }, duration: .5 }, T.S07 + .3);
tl.to('#chipT', { attr: { fill: '#8C96B3' }, duration: .5 }, T.S07 + .3);
tl.to('#ck7ring', { attr: { stroke: '#7C86A6' }, duration: .5 }, T.S07 + .3);
tl.fromTo('#dot2P', { scale: .7, opacity: 1, transformOrigin: '50% 50%' }, { scale: 2.2, opacity: 0, duration: .9, ease: 'power2.out', repeat: 5 }, T.S07);
{ const t0 = w('L07', 4), d = 1.25;
  const arc = $('dayArc'), AL = arc.getTotalLength(); arc.style.strokeDasharray = AL; arc.style.strokeDashoffset = AL;
  tl.to(arc, { strokeDashoffset: 0, duration: d, ease: 'power1.inOut' }, t0);
  const o = { a: 0 }; tl.fromTo(o, { a: 0 }, { a: 360, duration: d, ease: 'power1.inOut', immediateRender: false, onUpdate: () => $('dayH').setAttribute('transform', `rotate(${o.a} 900 400)`) }, t0); }
{ const t0 = w('L07', 7), el = $('errL'), L = el.getTotalLength();
  el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
  tl.to(el, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, t0);
  tl.set('#errTip', { opacity: 1 }, t0 + 1.35); pop('#errTip', t0 + 1.35, .3); }
showTag('lbErr', w('L07', 9));
{ const t0 = w('L07', 13);
  tl.set('#errT', { opacity: 1 }, t0);
  count(t0, .7, 0, 11.4, (v) => { $('errV').textContent = v.toFixed(1); }); }

// =============== S08: one satellite drifts in; its ON/OFF toggle flips to OFF ===============
const N = scene('N');
add(N.cam, `<g id="nsat"><g id="nsatR"><g transform="translate(540 560) scale(1.15)">${satSVG()}</g></g></g>
<path d="M540,712 V800" stroke="#7C86A6" stroke-width="8"/>
<g id="tog"><rect x="420" y="800" width="240" height="110" rx="26" fill="#1C2654" stroke="#33438A" stroke-width="4"/>
  <text id="tgOn" x="380" y="872" text-anchor="end" font-size="44" font-weight="700" fill="${AMB}">ON</text>
  <text id="tgOff" x="700" y="872" font-size="44" font-weight="700" fill="#5B6582">OFF</text>
  <rect id="tgTrack" x="450" y="822" width="180" height="66" rx="33" fill="${AMB}"/>
  <circle id="tgKnob" cx="483" cy="855" r="27" fill="#fff"/></g>`);
brackets(N.cam, 'brTog', 540, 855, 200, 78, AMB, 5);
corner(N.pop, 'lbNTS', 64, 318, 'NTS-2, June <tspan id="ntsY" fill="#FFC23D">1977</tspan>', AMB);
$('lbNTSB').setAttribute('width', 'NTS-2, June 1977'.length * 17 + 50);
show('N', T.S08, T.S09);
{ const ns = X('nsat', 540, 560), nr = X('nsatR', 540, 560);
  tl.fromTo(ns, { x: 760 }, { x: 0, duration: 1.3, ease: 'expo.out', onUpdate: ns.ap, immediateRender: false }, T.S08);
  Object.assign(ns, { x: 760 }); ns.ap();
  ticker(T.S08, T.S09, (t) => { nr.r = 5 * Math.sin((t - T.S08) * 1.1); nr.y = 8 * Math.sin((t - T.S08) * 1.6); nr.ap(); }); }
cam(N.cs, 1.0, 540, 680, 540, 680, T.S08, .01);
cam(N.cs, 1.1, 540, 700, 540, 680, T.S08 + .01, T.S09 - T.S08 - .01, 'sine.inOut');
showCorner('lbNTS', w('L08', 1));
count(w('L08', 1) + .12, .7, 1900, 1977, (v) => { $('ntsY').textContent = Math.round(v); });
showBr('brTog', w('L08', 7));
{ const t0 = w('L08', 10);
  tl.to('#tgKnob', { attr: { cx: 597 }, duration: .22, ease: 'back.out(2)' }, t0);
  tl.to('#tgTrack', { attr: { fill: '#4A5373' }, duration: .2 }, t0);
  tl.to('#tgOn', { attr: { fill: '#5B6582' }, duration: .15 }, t0);
  tl.to('#tgOff', { attr: { fill: '#FFFFFF' }, duration: .15 }, t0);
  tl.fromTo('#tog', { scale: 1 }, { scale: 1.06, duration: .08, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, t0); }
// wipe in (0.2 s): two kinetic bars cross the card
function wipe(at, d) {
  const id = 'w' + Math.round(at * 100);
  add('scenes', `<g id="${id}"><path id="${id}a" d="M0,290 L1300,290 L1150,1040 L-150,1040Z" fill="${AMB}"/><path id="${id}b" d="M0,290 L1300,290 L1150,1040 L-150,1040Z" fill="${COR}"/></g>`);
  tl.fromTo('#' + id + 'a', { x: -1500 }, { x: 1400, duration: d, ease: 'power2.inOut' }, at - d / 2);
  tl.fromTo('#' + id + 'b', { x: -1500 }, { x: 1400, duration: d, ease: 'power2.inOut' }, at - d / 2 + .06);
}
wipe(T.S08, .26);

// =============== S09: rate graph, dashed predicted line, measured line lands on it ===============
const G = scene('G');
const G0 = [190, 930], G1 = [900, 470];
const pred = (x) => G0[1] + (G1[1] - G0[1]) * (x - G0[0]) / (G1[0] - G0[0]);
add(G.cam, `<path d="M${G0[0]},400 L${G0[0]},${G0[1]} L950,${G0[1]}" stroke="#7C86A6" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M${G0[0] - 12},414 L${G0[0]},396 L${G0[0] + 12},414 M936,${G0[1] - 12} L954,${G0[1]} L936,${G0[1] + 12}" stroke="#7C86A6" stroke-width="5" fill="none" stroke-linecap="round"/>
<text x="950" y="${G0[1] + 50}" text-anchor="end" font-size="30" fill="#8C96B3">time</text>
<text x="${G0[0] - 30}" y="670" text-anchor="middle" font-size="30" fill="#8C96B3" transform="rotate(-90 ${G0[0] - 30} 670)">clock ahead</text>
<path id="meas" d="" stroke="${AMB}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path id="predL" d="M${G0[0]},${G0[1]} L${G1[0]},${G1[1]}" stroke="#fff" stroke-width="5" fill="none" stroke-dasharray="18 14"/>
<text id="predT" x="${G1[0] - 20}" y="${G1[1] - 34}" text-anchor="end" font-size="36" font-weight="700" fill="#fff" opacity="0">predicted</text>
<text id="measT" x="${G1[0]}" y="${G1[1] + 170}" text-anchor="end" font-size="36" font-weight="700" fill="${AMB}" opacity="0">measured</text>
<circle id="measK" r="13" fill="${AMB}" stroke="${NAVY}" stroke-width="3" opacity="0"/>
<circle id="landR" cx="${G1[0]}" cy="${G1[1]}" r="30" fill="none" stroke="${AMB}" stroke-width="6" opacity="0"/>`);
corner(G.pop, 'lb1', 64, 318, 'within 1%', AMB);
show('G', T.S09); cutPop('G', T.S09);
{ // predicted draws first (clip by a dash mask on a copy would break the dashes: reveal with a growing clip instead)
  add(G.cam, `<clipPath id="predClip"><rect id="predCR" x="0" y="300" width="0" height="760"/></clipPath>`);
  $('predL').setAttribute('clip-path', 'url(#predClip)');
  tl.fromTo('#predCR', { attr: { width: G0[0] } }, { attr: { width: G1[0] + 20 }, duration: .9, ease: 'power2.inOut', immediateRender: false }, T.S09 + .05);
  $('predCR').setAttribute('width', G0[0]);
  tl.fromTo('#predT', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .3 }, T.S09 + .8);
  const m0 = T.S09 + .55, m1 = w('L09', 12), land = w('L09', 13);
  ticker(T.S09, DUR, (t) => {
    const p = smooth((t - m0) / (m1 - m0)) , amp = 1 - smooth((t - land) / .55);
    const xe = G0[0] + (G1[0] - G0[0]) * p; let d = '';
    for (let x = G0[0]; x <= xe + .01; x += 8) { const k = (x - G0[0]) / (G1[0] - G0[0]);
      const y = pred(x) - amp * k * (26 + 14 * Math.sin(x / 38) + 8 * Math.sin(x / 13 + 1.3)); d += (d ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }
    $('meas').setAttribute('d', p > 0 ? d : '');
    if (p > 0) { const k = (xe - G0[0]) / (G1[0] - G0[0]); $('measK').setAttribute('cx', xe); $('measK').setAttribute('cy', pred(xe) - amp * k * (26 + 14 * Math.sin(xe / 38) + 8 * Math.sin(xe / 13 + 1.3))); }
  });
  tl.set('#measK', { opacity: 1 }, m0);
  tl.fromTo('#measT', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .3 }, m1 - .2);
  tl.fromTo('#landR', { opacity: 1, scale: .6 }, { opacity: 0, scale: 2, duration: .7, ease: 'expo.out', transformOrigin: '50% 50%', immediateRender: false }, land + .45);
  showCorner('lb1', w('L09', 8)); }

// =============== kinetic type under the card (narrated words only) ===============
kword('GPS', 1.0, w('L01', 11) - .02);
kword('SLOW', w('L01', 11), T.S02 - .05, true);
kword('DISTANCE', w('L02', 5), w('L02', 10) - .02);
kword('TIMING', w('L02', 10), T.S03 - .05);
kword('BILLIONTHS', w('L03', 6), T.S04 - .05, true);
kword('CIRCLE', w('L04', 3), w('L04', 13) - .02);
kword('WEAKER', w('L04', 13), w('L05', 9) - .02, true);
kword('FASTER', w('L05', 9), T.S06 - .05, true);
kword('SLOWS', w('L06', 2), w('L06', 11) - .02);
kword('38', w('L06', 11), T.S07 - .05, true, [0, 38, 2]);
kword('EACH DAY', w('L07', 4), w('L07', 13) - .02);
kword('10 KM', w('L07', 13), T.S08 - .05, true, [0, 10, 2]);
kword('1977', w('L08', 1), w('L08', 10) - .02, true, [1900, 1977, 4]);
kword('OFF', w('L08', 10), T.S09 - .05, true);
kword('MEASURED', w('L09', 0), w('L09', 13) - .02);
kword('PREDICTED', w('L09', 13), null, true);

})();
