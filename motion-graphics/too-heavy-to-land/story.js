// InfoMotion Daily: "Too Heavy to Land" (motion-graphics engine). Numbers from Boeing D6-58326-1 Rev F (747-400, CF6-80C2B1,
// heaviest option), Boeing's fuel jettison table and 14 CFR 25.1001 (writing/02-claim-ledger.md). Cues on spoken words.
'use strict';
(() => {
const { tl, $, add, AMB, CYN, COR, NAVY, GREY, DIM, w, at, lineS, smooth, clamp, X, tw, camV, cam, drawIn, pop, fadeIn, fadeOut, ticker, count,
  tag, showTag, brackets, showBr, readout, corner, showCorner, scene, show, cutPop, clock, commas, num, countUp, bars, growBars,
  graph, drawGraph, arrow, showArrow, kword, DUR } = M;
const T = { A: 0, B: lineS('L03'), C: lineS('L07'), D: lineS('L08'), E: lineS('L09'), F: lineS('L10'), END: DUR };
const lb = (v) => commas(Math.round(v)) + ' lb';

// generic airliner, top view, nose up, origin = centre; no livery, no logo
const jetSVG = () => `
  ${[-1, 1].map(s => `<g transform="scale(${s} 1)">
    <path d="M24,-50 L300,95 L300,128 L24,48 Z" fill="#AEB7CF"/>
    <rect x="96" y="-6" width="26" height="62" rx="12" fill="#7C86A6"/><rect x="196" y="40" width="26" height="62" rx="12" fill="#7C86A6"/>
    <path d="M16,215 L120,262 L120,280 L16,258 Z" fill="#AEB7CF"/></g>`).join('')}
  <rect x="-32" y="-300" width="64" height="580" rx="32" fill="#DCE2EE"/>
  <path d="M-32,-160 Q-32,-300 0,-300 Q32,-300 32,-160 Z" fill="#E8ECF4"/>
  <rect x="-16" y="-262" width="32" height="12" rx="6" fill="#3A4A86"/>
  <path d="M0,170 L0,276" stroke="#AEB7CF" stroke-width="10" stroke-linecap="round"/>`;

// =============== S1 (L01-L02): jet on a weight gauge; the fill rises past the landing limit ===============
const A = scene('A');
const GX = 800, G0 = 960, GH = 560, gy = (v) => G0 - v / 900000 * GH;
add(A.cam, `<g id="jetA"><g transform="translate(360 640) scale(.62)">${jetSVG()}</g></g>
  <rect x="${GX - 50}" y="${G0 - GH}" width="100" height="${GH}" rx="18" fill="#1C2654" stroke="#33438A" stroke-width="3"/>
  <rect id="gFill" x="${GX - 50}" y="${G0}" width="100" height="0" rx="18" fill="${CYN}"/>
  <rect id="gOver" x="${GX - 50}" y="${gy(630000)}" width="100" height="0" fill="${COR}"/>
  <path id="gLim" d="M${GX - 90},${gy(630000)} L${GX + 90},${gy(630000)}" stroke="${AMB}" stroke-width="6" stroke-dasharray="16 10" fill="none"/>`);
tag(A.cam, 'tLim', 610, gy(630000), 'landing limit', GX - 90, gy(630000), AMB);
brackets(A.cam, 'brX', GX, (gy(875000) + gy(630000)) / 2, 80, (gy(630000) - gy(875000)) / 2 + 14, COR, 6);
tag(A.cam, 'tX', 610, gy(875000) - 20, 'extra weight?', GX - 90, (gy(875000) + gy(630000)) / 2, COR);
show('A', 0, T.B);
{ const jet = X('jetA', 360, 640), up = 1.4;
  ticker(0, T.B, (t) => { jet.y = 10 * Math.sin(t * 1.3); jet.r = 2 * Math.sin(t * .8); jet.ap();
    const v = 875000 * smooth(t / up), top = gy(v);
    $('gFill').setAttribute('y', top.toFixed(1)); $('gFill').setAttribute('height', (G0 - top).toFixed(1));
    const over = t >= at('land') ? Math.max(0, gy(630000) - top) : 0;
    $('gOver').setAttribute('y', (gy(630000) - over).toFixed(1)); $('gOver').setAttribute('height', over.toFixed(1)); }); }
cam(A.cs, 1.06, 540, 665, 540, 665, 0, T.B, 'sine.inOut');
showTag('tLim', at('land'));
tl.fromTo('#gLim', { opacity: .3 }, { opacity: 1, duration: .15, yoyo: true, repeat: 3 }, at('land'));
showBr('brX', at('extra')); showTag('tX', at('extra') + .1);

// =============== S2 (L03-L06): takeoff vs landing bars; the gap is 245,000 lb; it is fuel ===============
const B = scene('B');
const BY = 940, BH = 520, bh = (v) => BH * v / 875000;
const b1 = bars(B.cam, 'bTL', { x: 170, y: BY, w: 740, h: BH, gap: 140, values: [875000, 630000], max: 875000, colors: [CYN, AMB], labels: ['takeoff', 'landing limit'], valueFmt: lb });
add(B.cam, `<rect id="gapR" x="170" y="${BY - bh(875000)}" width="300" height="${bh(875000) - bh(630000)}" rx="10" fill="${COR}" opacity="0"/>
  <path id="gapL" d="M150,${BY - bh(630000)} L500,${BY - bh(630000)}" stroke="${AMB}" stroke-width="5" stroke-dasharray="16 10" fill="none" opacity="0"/>
  <g id="drops" opacity="0">${[0, 1, 2, 3, 4, 5].map(i => `<path transform="translate(${215 + (i % 3) * 105} ${BY - bh(875000) + 50 + Math.floor(i / 3) * 90})" d="M0,-26 C10,-10 20,0 20,12 A20,20 0 0 1 -20,12 C-20,0 -10,-10 0,-26 Z" fill="#fff" opacity=".85"/>`).join('')}</g>`);
num(B.cam, 'nGap', 735, 395, 70, COR, { suffix: ' lb' });
arrow(B.cam, 'aGap', 560, 420, 486, 470, COR);
tag(B.cam, 'tFuel', 320, BY - bh(875000) - 70, 'fuel', 320, BY - bh(875000) + 20, CYN);
show('B', T.B, T.C); cutPop('B', T.B);
tl.set(['#bTLl0', '#bTLl1'], { opacity: 1 }, T.B);
growBars('bTL', b1, at('takeoff'), at('630,000') - at('takeoff'), 1.1);
tl.set('#gapL', { opacity: 1 }, at('630,000') + .3); drawIn($('gapL'), at('630,000') + .3, .5);
tl.to('#gapR', { opacity: .9, duration: .3 }, at('245,000'));
countUp('nGap', at('245,000'), .9, 0, 245000);
showArrow('aGap', at('245,000') + .2);
tl.to('#gapR', { attr: { fill: CYN }, duration: .35 }, at('fuel'));
tl.fromTo('#drops', { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .4, ease: 'back.out(2)', immediateRender: false }, at('fuel'));
showTag('tFuel', at('fuel') + .1);
fadeOut(['#nGap', '#aGap'], at('fuel'));

// =============== S3 (L07): full fuel vs the empty plane (standard tanks, no optional tail tank) ===============
const C = scene('C');
const b2 = bars(C.cam, 'bFE', { x: 170, y: 960, w: 740, h: 470, gap: 140, values: [360225, 394088], max: 394088, colors: [CYN, '#A2ABC4'], labels: ['full fuel', 'empty plane'], valueFmt: lb });
show('C', T.C, T.D); cutPop('C', T.C);
tl.set(['#bFEl0', '#bFEl1'], { opacity: 1 }, T.C);
growBars('bFE', b2, at('tanks'), at('empty') - at('tanks'), 1.1);

// =============== S4 (L08): example flight, weight burns down under the landing limit ===============
const GXo = 170, GYo = 380, GW = 760, GHh = 500, wy = (v) => (v - 500000) / 400000;   // graph y range 500k-900k lb
const flight = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [u, wy(875000 - 285000 * (u * .85 + .15 * u * u))]; });
function graphScene(id, upto, tagX) {
  const S = scene(id);
  graph(S.cam, id + 'g', GXo, GYo, GW, GHh, flight.slice(0, upto), CYN);
  add(S.cam, `<path id="${id}lim" d="M${GXo},${GYo + GHh - wy(630000) * GHh} L${GXo + GW},${GYo + GHh - wy(630000) * GHh}" stroke="${AMB}" stroke-width="5" stroke-dasharray="16 10" fill="none"/>
    <text x="${GXo - 18}" y="${GYo + 24}" text-anchor="end" font-size="26" fill="${DIM}" transform="rotate(-90 ${GXo - 30} ${GYo + 100})">weight</text>
    <text x="${GXo + GW}" y="${GYo + GHh + 46}" text-anchor="end" font-size="28" fill="${DIM}">flight time</text>`);
  tag(S.cam, id + 'tl', tagX, GYo + GHh - wy(630000) * GHh + 50, 'landing limit', null, null, AMB);
  corner(S.cam, id + 'ex', 64, 318, 'example flight', GREY);
  return S;
}
const D = graphScene('D', 21, 330);
show('D', T.D, T.E); cutPop('D', T.D);
tl.set('#Dtl', { opacity: 1 }, T.D + .2); pop('#DtlP', T.D + .2, .5);
showCorner('Dex', T.D + .1);
drawGraph('Dg', at('long') - .1, at('burn') + 1.2 - at('long'), 'power1.inOut');

// =============== S5 (L09): turning back right after takeoff: still over the limit ===============
const E = graphScene('E', 3, 760);
const tipY = GYo + GHh - flight[2][1] * GHh, limY = GYo + GHh - wy(630000) * GHh, tipX = GXo + flight[2][0] * GW;
add(E.cam, `<path id="uTurn" d="M${tipX + 10},${tipY - 10} C${tipX + 120},${tipY - 90} ${tipX + 200},${tipY + 40} ${tipX + 110},${tipY + 70}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/>`);
arrow(E.cam, 'aE', tipX, tipY + 26, tipX, limY - 8, COR, 7);
tag(E.cam, 'tE', tipX + 340, (tipY + limY) / 2 + 20, 'still over', tipX + 8, (tipY + limY) / 2, COR);
show('E', T.E, T.F);
tl.set(['#Etl', '#Eex'], { opacity: 1 }, T.E);
drawGraph('Eg', T.E, .6, 'power2.out');
tl.set('#uTurn', { opacity: 1 }, at('turns') + .2); drawIn($('uTurn'), at('turns') + .2, .5);
showArrow('aE', at('still') - .1, .4); showTag('tE', at('still') + .1);

// =============== S6 (L10-L11): fuel streams from the wings; the 15-minute rule ===============
const F = scene('F');
const JX = 400, JY = 640, JS = .82, tips = [[JX - 231 * JS, JY + 106 * JS], [JX + 231 * JS, JY + 106 * JS]];   // outer wing trailing edge (generic, no nozzle claimed)
add(F.cam, `<g id="streams"></g><g id="jetF"><g transform="translate(${JX} ${JY}) scale(${JS})">${jetSVG()}</g></g>`);
const P = Array.from({ length: 2 * 26 }, (_, i) => i);
add('streams', P.map(i => `<circle id="pt${i}" r="0" fill="${CYN}"/>`).join(''));
tag(F.cam, 'tDump', 250, 420, 'fuel dump', tips[0][0], tips[0][1], CYN);
const ck = clock(F.cam, 'ck15', 850, 470, 120, AMB, `<circle cx="850" cy="470" r="104" fill="#131B3F"/>`);
readout(F.cam, 'ro15', 850, 660, 230, '0 min', AMB);
add(F.cam, `<text id="rule" x="850" y="740" text-anchor="middle" font-size="26" fill="${DIM}" opacity="0">14 CFR 25.1001</text>`);
tl.set('#ck15', { opacity: 0 }, 0); tl.set('#ck15', { opacity: 1 }, at('15') - .25);
show('F', T.F, null); cutPop('F', T.F);
{ const t0 = at('dump');
  ticker(T.F, DUR, (t) => {
    P.forEach((i) => { const side = i % 2, k = Math.floor(i / 2), age = ((t - t0) * 1.2 + k / 26) % 1, on = t >= t0 + k / 26 / 1.2;
      const [x, y] = tips[side], el = $('pt' + i);
      el.setAttribute('cx', (x + (side ? 1 : -1) * age * 40).toFixed(1)); el.setAttribute('cy', (y + age * 380).toFixed(1));
      el.setAttribute('r', on ? (5 + 9 * age).toFixed(1) : 0); el.setAttribute('opacity', (1 - age).toFixed(2)); });
    const c0 = at('15') - .2; ck.set(t < c0 ? 0 : 360 * smooth((t - c0) / 1.4));
  }); }
showTag('tDump', at('dump') + .1);
const jet = X('jetF', JX, JY);
tw(jet, { x: -40, y: 20, s: .9, duration: .8, ease: 'power2.inOut' }, lineS('L11'));
pop('#ro15', at('15') - .1, .6);
count(at('15') - .2, 1.4, 0, 15, (v) => { $('ro15T').textContent = Math.round(v) + ' min'; });
fadeIn('#rule', at('missed'), .3, 6);

// =============== kinetic type under the card (narrated words only) ===============
kword('WEIGHS', .3, at('land') - .02);
kword('LAND', at('land'), T.B - .05, true);
kword('875,000', at('875,000'), lineS('L04') - .05, true);
kword('630,000', at('630,000'), lineS('L05') - .05, true);
kword('245,000', at('245,000'), lineS('L06') - .05, true);
kword('FUEL', at('fuel'), T.C - .05, true);
kword('FULL\nTANKS', at('full'), at('empty') - .02);
kword('EMPTY\nPLANE', at('empty'), T.D - .05, true);
kword('BURN', at('burn'), T.E - .05);
kword('STILL\nOVER', at('still'), T.F - .05, true);
kword('DUMP', at('dump'), lineS('L11') - .05, true);
kword('15\nMINUTES', at('15'), null, true);
})();
