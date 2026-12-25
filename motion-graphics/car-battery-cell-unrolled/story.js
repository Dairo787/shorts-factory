// InfoMotion Daily: "Unroll One Car Battery Cell and the Strip Runs 3.4 Metres" (car-battery-cell-unrolled, 2026-12-25).
// One scene per beat, cuts on line starts, every cue on a spoken word. The can, spiral, layers and strip are generic
// drawings (no brand, not to scale); lengths and thicknesses follow the claim ledger (writing/02-claim-ledger.md).
'use strict';
(() => {
const { S, DUR, tl, gsap, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, rnd, clamp, smooth, X, tw, camV, cam, drawIn,
  pop, fadeIn, fadeOut, ticker, count, tag, showTag, brackets, showBr, readout, corner, showCorner, scene, show, cutPop, num, countUp,
  arrow, showArrow, kword } = M;

const T = {}; for (let i = 1; i <= 12; i++) T['L' + String(i).padStart(2, '0')] = lineS('L' + String(i).padStart(2, '0'));
const GRA = '#6B7699', GRA2 = '#4E5878', OXI = '#C9D2E6', OXI2 = '#9AA5C2', STEEL = '#AEB7CF', STEEL2 = '#7C86A6';
const LAYC = [GRA, CYN, OXI, CYN];                         // strip order: graphite sheet, film, oxide sheet, film

// ---------- shared drawings ----------
// Archimedean spiral of 4 interleaved arms (the wound strip seen from the top); returns svg
function spiralSVG(cx, cy, r0, r1, turns, sw) {
  let m = '';
  for (let k = 0; k < 4; k++) {
    let d = '';
    const N = Math.round(turns * 60);
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = u * turns * 2 * Math.PI + k * Math.PI / 2, r = r0 + (r1 - r0) * u + (r1 - r0) / turns * k / 4;
      d += (i ? ' L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1);
    }
    m += `<path d="${d}" stroke="${LAYC[k]}" stroke-width="${k % 2 ? sw * .55 : sw}" fill="none" stroke-linecap="round" ${k % 2 ? 'opacity=".9"' : ''}/>`;
  }
  return m;
}
// upright can, 3/4 view; top ellipse is a separate group (#<id>lid) so it can lift off
function canSVG(id, cx, top, wd, ht) {
  const rx = wd / 2, ry = wd * .17;
  return `<g id="${id}"><path d="M${cx - rx},${top} L${cx - rx},${top + ht} A${rx},${ry} 0 0 0 ${cx + rx},${top + ht} L${cx + rx},${top} Z" fill="${STEEL}"/>
    <path d="M${cx + rx * .35},${top} L${cx + rx * .35},${top + ht + ry * .94} A${rx},${ry} 0 0 0 ${cx + rx},${top + ht} L${cx + rx},${top} Z" fill="${STEEL2}" opacity=".55"/>
    <rect id="${id}sh" x="${cx - rx * .75}" y="${top + 10}" width="${wd * .12}" height="${ht - 10}" fill="#fff" opacity=".35"/>
    <ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="#1A2350"/>
    <g id="${id}in" opacity="0"><ellipse cx="${cx}" cy="${top}" rx="${rx - 8}" ry="${ry - 4}" fill="#26305E"/>
      ${[.82, .64, .46, .28].map((k, i) => `<ellipse cx="${cx}" cy="${top}" rx="${(rx - 8) * k}" ry="${(ry - 4) * k}" fill="none" stroke="${i % 2 ? CYN : GRA}" stroke-width="4"/>`).join('')}</g>
    <g id="${id}lid"><ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="#C9D1E0" stroke="${STEEL2}" stroke-width="3"/>
      <ellipse cx="${cx}" cy="${top}" rx="${rx * .3}" ry="${ry * .3}" fill="${STEEL}"/></g></g>`;
}
// isometric slab (one layer of the exploded view); top face at (cx, cy)
function slab(id, cx, cy, wd, col, col2, thick, op = 1) {
  const hw = wd / 2, hh = wd * .29;
  return `<g id="${id}" opacity="${op}"><path d="M${cx - hw},${cy} L${cx},${cy + hh} L${cx},${cy + hh + thick} L${cx - hw},${cy + thick} Z" fill="${col2}"/>
    <path d="M${cx + hw},${cy} L${cx},${cy + hh} L${cx},${cy + hh + thick} L${cx + hw},${cy + thick} Z" fill="${col2}" opacity=".7"/>
    <path id="${id}F" d="M${cx},${cy - hh} L${cx + hw},${cy} L${cx},${cy + hh} L${cx - hw},${cy} Z" fill="${col}" stroke="${NAVY}" stroke-width="3"/></g>`;
}

// =============== A (L01): the can, 46 mm counter, lid lifts, top view spiral ===============
const A = scene('A');
const CX = 290, CT = 470, CW = 230, CH = 400;
add(A.cam, `<path id="aLd1" d="M${CX - CW / 2},${CT} L640,${660 - 150}" stroke="${DIM}" stroke-width="3" stroke-dasharray="10 9" opacity="0"/>
  <path id="aLd2" d="M${CX + CW / 2},${CT} L700,${660 + 170}" stroke="${DIM}" stroke-width="3" stroke-dasharray="10 9" opacity="0"/>`);
add(A.cam, canSVG('can1', CX, CT, CW, CH));
add(A.cam, `<path id="wBr" d="M${CX - CW / 2},392 L${CX - CW / 2},372 L${CX + CW / 2},372 L${CX + CW / 2},392" stroke="${AMB}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="hBr" d="M128,${CT} L110,${CT} L110,${CT + CH} L128,${CT + CH}" stroke="${DIM}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0"/>`);
num(A.cam, 'wN', CX, 352, 56, AMB, { suffix: ' mm' });
add(A.cam, `<text id="hT" x="92" y="${CT + CH / 2}" text-anchor="middle" font-size="30" fill="${DIM}" transform="rotate(-90 92 ${CT + CH / 2})" opacity="0">80 mm</text>`);
add(A.cam, `<g id="topV" opacity="0"><circle cx="800" cy="660" r="190" fill="#0B1029" stroke="${STEEL}" stroke-width="10"/><g id="spA">${spiralSVG(800, 660, 20, 174, 6, 7)}</g></g>`);
show('A', 0, T.L02);
const can1 = X('can1', CX, CT + CH);
Object.assign(A.cs, camV(1.15, CX, 580, 540, 640)); A.cs.ap();
cam(A.cs, 1.1, CX, 580, 540, 640, 0, w('L01', 9), 'sine.inOut');
cam(A.cs, 1, 540, 665, 540, 665, w('L01', 9), .8, 'power2.inOut');
ticker(0, T.L02, (t) => {
  can1.r = 2.5 * Math.sin(t * 1.3); can1.ap();
  $('can1sh').setAttribute('x', CX - CW / 2 + 12 + ((t * 70) % (CW - 40)));
  $('spA').setAttribute('transform', `rotate(${(t * 40).toFixed(1)} 800 660)`);
});
{ const t0 = w('L01', 4);
  tl.set('#wBr', { opacity: 1 }, t0); drawIn($('wBr'), t0, .4);
  countUp('wN', t0, .7, 0, 46);
  tl.set(['#hBr', '#hT'], { opacity: 1 }, w('L01', 6)); drawIn($('hBr'), w('L01', 6), .4); }
{ const t0 = w('L01', 9), lid = X('can1lid', CX, CT);
  tw(lid, { y: -150, r: -14, duration: .5, ease: 'power2.in' }, t0);
  tl.to('#can1lid', { opacity: 0, duration: .25 }, t0 + .3);
  tl.set('#can1in', { opacity: 1 }, t0 + .15);
  const t1 = w('L01', 10);
  tl.set(['#aLd1', '#aLd2'], { opacity: .8 }, t1); drawIn($('aLd1'), t1, .35); drawIn($('aLd2'), t1, .35);
  tl.fromTo('#topV', { opacity: 0 }, { opacity: 1, duration: .35, immediateRender: false }, t1 + .05); }

// =============== B (L02): spiral fills the card, its end peels away, "? m" waits ===============
const B = scene('B');
add(B.cam, `<circle cx="430" cy="610" r="250" fill="#0B1029" stroke="${STEEL}" stroke-width="12"/><g id="spB">${spiralSVG(430, 610, 26, 228, 8, 8)}</g>
  <clipPath id="peelC"><rect id="peelR" x="430" y="300" width="0" height="700"/></clipPath>
  <g clip-path="url(#peelC)">${LAYC.map((c, k) => `<rect x="430" y="${842 + k * 12}" width="640" height="${k % 2 ? 5 : 9}" fill="${c}"/>`).join('')}</g>`);
readout(B.cam, 'roB', 800, 420, 240, '? m', AMB);
show('B', T.L02, T.L03); cutPop('B', T.L02);
ticker(T.L02, T.L03, (t) => { $('spB').setAttribute('transform', `rotate(${(-(t - T.L02) * 60).toFixed(1)} 430 610)`); });
tl.fromTo('#peelR', { attr: { width: 0 } }, { attr: { width: 640 }, duration: 1.4, ease: 'power2.inOut', immediateRender: false }, w('L02', 0));
pop('#roB', w('L02', 1), .5);
tl.fromTo('#roB', { scale: 1 }, { scale: 1.12, duration: .14, yoyo: true, repeat: 3, transformOrigin: '800px 420px' }, w('L02', 6));

// =============== C (L03-L06): a piece of strip explodes into four layers ===============
const C = scene('C');
const SX = 450, SW = 540, GAP = 100, BASE = 820;
const LY = [0, 1, 2, 3].map(i => BASE - (3 - i) * GAP);       // exploded top-face y per layer
const thick = [24, 8, 24, 8], cols2 = [GRA2, '#2A8C99', OXI2, '#2A8C99'];
for (let i = 3; i >= 0; i--) add(C.cam, slab('ly' + i, SX, BASE - (3 - i) * 14, SW, LAYC[i], cols2[i], thick[i], i % 2 ? .85 : 1));
tag(C.cam, 'tGr', 870, LY[0] + 4, 'graphite', SX + SW / 2 - 20, LY[0] + 4, DIM);
tag(C.cam, 'tOx', 860, LY[2] + 4, 'nickel oxide', SX + SW / 2 - 20, LY[2] + 4, DIM);
tag(C.cam, 'tF1', 900, LY[1] + 4, 'film', SX + SW / 2 - 20, LY[1] + 4, CYN);
tag(C.cam, 'tF2', 900, LY[3] + 4, 'film', SX + SW / 2 - 20, LY[3] + 4, CYN);
num(C.cam, 'n4', 150, 400, 96, AMB, { anchor: 'middle' });
show('C', T.L03, T.L07); cutPop('C', T.L03);
Object.assign(C.cs, camV(1.15, SX, 760, 540, 700)); C.cs.ap();
cam(C.cs, 1, 540, 665, 540, 665, T.L03 + .02, 1.0, 'power2.out');
{ const t0 = w('L03', 7);
  for (let i = 0; i < 4; i++) { const st = X('ly' + i); tw(st, { y: (LY[i] - (BASE - (3 - i) * 14)), duration: .75, ease: 'expo.inOut' }, t0 + i * .1); }
  countUp('n4', t0, .6, 0, 4); }
// graphite: both faces coated
{ const t0 = w('L04', 5); showTag('tGr', t0);
  tl.fromTo('#ly0F', { attr: { fill: GRA } }, { attr: { fill: '#8C96B3' }, duration: .18, yoyo: true, repeat: 1 }, t0);
  tl.to(['#ly1', '#ly2', '#ly3'], { opacity: .35, duration: .25 }, t0);
  tl.to(['#ly1', '#ly3'], { opacity: .85, duration: .25 }, w('L06', 0));
  tl.to('#ly2', { opacity: 1, duration: .25 }, w('L05', 1));
  tl.to('#ly0', { opacity: .45, duration: .25 }, w('L05', 1)); }
{ const t0 = w('L05', 5); showTag('tOx', t0);
  tl.fromTo('#ly2F', { attr: { fill: OXI } }, { attr: { fill: '#fff' }, duration: .18, yoyo: true, repeat: 1 }, t0); }
{ const t0 = w('L06', 3); showTag('tF1', t0); showTag('tF2', t0 + .15);
  tl.to(['#ly0', '#ly2'], { opacity: 1, duration: .25 }, t0);
  for (const i of [1, 3]) { const st = X('ly' + i, SX, LY[i]); tw(st, { sx: 1.06, duration: .2, yoyo: true, repeat: 1 }, w('L06', 11) + (i - 1) * .05); } }

// =============== D (L07): side view; the film slides out, the sheets touch, a coral short ===============
const D = scene('D');
add(D.cam, `<g id="dG"><rect x="140" y="470" width="800" height="90" rx="12" fill="${GRA}"/></g>
  <g id="dF"><rect x="140" y="604" width="800" height="18" rx="9" fill="${CYN}"/></g>
  <g id="dO"><rect x="140" y="666" width="800" height="90" rx="12" fill="${OXI}"/></g>
  <g id="spark" opacity="0"><circle cx="540" cy="613" r="60" fill="${COR}" opacity=".35"/>
    <path d="M540,540 L560,595 L615,580 L575,620 L620,660 L555,640 L540,700 L525,640 L460,660 L505,620 L465,580 L520,595 Z" fill="${COR}"/></g>`);
tag(D.cam, 'tSh', 540, 880, 'short circuit', 540, 690, COR);
corner(D.cam, 'cG', 64, 318, 'graphite sheet', DIM);
add(D.cam, `<text id="oT" x="1000" y="812" text-anchor="end" font-size="30" fill="${DIM}" opacity="0">oxide sheet</text>`);
show('D', T.L07, T.L08); cutPop('D', T.L07);
showCorner('cG', T.L07 + .1); tl.to('#oT', { opacity: 1, duration: .3 }, T.L07 + .25);
{ const f = X('dF'), g = X('dG'), o = X('dO'), t0 = w('L07', 2);
  tw(f, { x: -1000, duration: .45, ease: 'power3.in' }, t0);
  const t1 = w('L07', 3);
  tw(g, { y: 53, duration: .3, ease: 'power3.in' }, t1);
  tw(o, { y: -53, duration: .3, ease: 'power3.in' }, t1);
  const t2 = w('L07', 7);
  const sk = X('spark', 540, 613, { s: .2 }); tl.set('#spark', { opacity: 1 }, t2); tw(sk, { s: 1, duration: .3, ease: 'back.out(3)' }, t2);
  tl.fromTo('#spark', { opacity: 1 }, { opacity: .55, duration: .12, yoyo: true, repeat: 5 }, t2 + .3);
  showTag('tSh', t2 + .1); }

// =============== E (L08): the film up close; lithium ions pass through its pores ===============
const E = scene('E');
const PORES = [180, 330, 480, 630, 780, 920];
add(E.cam, `<rect x="40" y="350" width="1000" height="110" fill="${GRA}"/><rect x="40" y="820" width="1000" height="110" fill="${OXI}"/>
  <g id="film"><rect x="40" y="600" width="1000" height="80" fill="${CYN}" opacity=".85"/>
  ${PORES.map(x => `<rect x="${x - 18}" y="600" width="36" height="80" rx="10" fill="#131B3F"/>`).join('')}</g>
  <g id="ions"></g>`);
let im = ''; for (let i = 0; i < 18; i++) im += `<g id="ion${i}" opacity="0"><circle r="15" fill="${AMB}"/><text y="8" text-anchor="middle" font-size="20" font-weight="700" fill="${NAVY}">+</text></g>`;
add('ions', im);
tag(E.cam, 'tPo', 480, 545, 'pore', PORES[2], 612, CYN);
corner(E.cam, 'cIon', 64, 318, 'lithium ions', AMB);
show('E', T.L08, T.L09); cutPop('E', T.L08);
showCorner('cIon', w('L08', 1));
showTag('tPo', w('L08', 6));
{ const t0 = w('L08', 1);
  ticker(T.L08, T.L09, (t) => {
    for (let i = 0; i < 18; i++) {
      const el = $('ion' + i), p = ((t - t0) * .55 + i / 18 * 1.7) % 1.7, x = PORES[i % 6], u = clamp(p, 0, 1);
      if (t < t0) { el.setAttribute('opacity', 0); continue; }
      const y = 470 + u * 340, wob = (1 - smooth(Math.abs(u - .5) * 2)) * 0 + (u < .32 || u > .68 ? Math.sin(i * 2.1 + u * 9) * 30 * (u < .32 ? (.32 - u) * 3 : (u - .68) * 3) : 0);
      el.setAttribute('transform', `translate(${(x + wob).toFixed(1)} ${y.toFixed(1)})`); el.setAttribute('opacity', p < 1 ? 1 : 0);
    }
  }); }

// =============== F (L09): thickness; the graphite sheet against a 1 mm ruler, counter 0.25 mm ===============
const F = scene('F');
const RX = 150, RW = 760;                                  // 1 mm = 760 px
const gW = RW * .258, oW = RW * .17;
add(F.cam, `<rect id="fG" x="${RX}" y="420" width="${gW.toFixed(1)}" height="250" rx="6" fill="${GRA}"/>
  <rect x="${(RX + gW + 4).toFixed(1)}" y="420" width="6" height="250" fill="${CYN}"/>
  <rect id="fO" x="${(RX + gW + 14).toFixed(1)}" y="420" width="${oW.toFixed(1)}" height="250" rx="6" fill="${OXI}"/>
  <rect x="${(RX + gW + oW + 18).toFixed(1)}" y="420" width="6" height="250" fill="${CYN}"/>
  <rect x="${RX}" y="790" width="${RW}" height="44" rx="10" fill="#1C2654" stroke="#33438A" stroke-width="3"/>
  <rect id="fQ" x="${RX}" y="790" width="${RW / 4}" height="44" rx="10" fill="${AMB}"/>
  ${[0, 1, 2, 3, 4].map(k => `<line x1="${RX + k * RW / 4}" y1="834" x2="${RX + k * RW / 4}" y2="${k % 4 ? 856 : 868}" stroke="#7C86A6" stroke-width="${k % 4 ? 3 : 5}"/>`).join('')}
  <text x="${RX + RW}" y="910" text-anchor="end" font-size="34" font-weight="700" fill="${DIM}">1 mm</text>
  <text x="${RX}" y="910" font-size="34" font-weight="700" fill="${DIM}">0</text>`);
add(F.cam, `<rect id="brG" x="${RX - 10}" y="410" width="${(gW + 20).toFixed(1)}" height="270" rx="12" fill="none" stroke="${AMB}" stroke-width="5" opacity="0"/>`);
tag(F.cam, 'tFG', RX + gW / 2, 368, 'graphite', null, null, DIM);
num(F.cam, 'qN', 760, 590, 100, AMB, { suffix: ' mm' });
show('F', T.L09, T.L10); cutPop('F', T.L09);
showTag('tFG', w('L09', 5)); tl.set('#brG', { opacity: 1 }, w('L09', 2)); drawIn($('brG'), w('L09', 2), .5);
tl.fromTo('#fQ', { attr: { width: 0 } }, { attr: { width: RW / 4 }, duration: .7, ease: 'power3.out', immediateRender: false }, w('L09', 11));
tl.set('#fQ', { attr: { width: 0 } }, T.L09 - .001);
countUp('qN', w('L09', 9), .9, 0, .25, (v) => v.toFixed(2));

// =============== G (L10): double the roll's width, the strip grows four times ===============
const G = scene('G');
add(G.cam, `<g id="gS"><circle cx="270" cy="540" r="100" fill="#0B1029" stroke="${STEEL}" stroke-width="8"/>${spiralSVG(270, 540, 14, 88, 3, 6)}</g>
  <g id="gB"><circle cx="700" cy="540" r="200" fill="#0B1029" stroke="${STEEL}" stroke-width="10"/>${spiralSVG(700, 540, 20, 184, 6, 6)}</g>
  <path id="gBr1" d="M170,668 L170,684 L370,684 L370,668" stroke="${DIM}" stroke-width="4" fill="none" opacity="0"/>
  <path id="gBr2" d="M500,764 L500,780 L900,780 L900,764" stroke="${AMB}" stroke-width="5" fill="none" opacity="0"/>
  <rect id="gb1" x="150" y="850" width="180" height="34" rx="10" fill="${GRA}" opacity="0"/>
  <rect id="gb2" x="150" y="930" width="720" height="34" rx="10" fill="${GRA}" opacity="0"/>`);
tag(G.cam, 'tW1', 270, 730, 'width', null, null, DIM);
tag(G.cam, 'tW2', 700, 828 - 6, 'x2 width', null, null, AMB);
num(G.cam, 'gN1', 360, 880, 40, DIM, { anchor: 'start', prefix: 'strip x' });
num(G.cam, 'gN2', 890, 962, 54, AMB, { anchor: 'start', prefix: 'x' });
show('G', T.L10, T.L11); cutPop('G', T.L10);
{ const t0 = w('L10', 0), gb = X('gB', 700, 540);
  tl.set('#gB', { opacity: 0 }, T.L10 - .001);
  tl.set('#gB', { opacity: 1 }, t0);
  tl.fromTo(gb, { s: .5 }, { s: 1, duration: .7, ease: 'back.out(1.4)', onUpdate: gb.ap, immediateRender: false }, t0);
  Object.assign(gb, { s: .5 }); gb.ap();
  tl.set('#gBr1', { opacity: 1 }, T.L10 + .1); drawIn($('gBr1'), T.L10 + .1, .3); showTag('tW1', T.L10 + .15);
  tl.set('#gBr2', { opacity: 1 }, w('L10', 2)); drawIn($('gBr2'), w('L10', 2), .35); showTag('tW2', w('L10', 2) + .05);
  const t1 = w('L10', 8);
  tl.set('#gb1', { opacity: 1 }, t1); tl.fromTo('#gb1', { attr: { width: 0 } }, { attr: { width: 180 }, duration: .4, immediateRender: false }, t1);
  countUp('gN1', t1 + .2, .2, 1, 1);
  const t2 = w('L10', 10);
  tl.set('#gb2', { opacity: 1 }, t2); tl.fromTo('#gb2', { attr: { width: 0 } }, { attr: { width: 720 }, duration: w('L10', 12) - t2 + .3, ease: 'power2.inOut', immediateRender: false }, t2);
  countUp('gN2', t2, w('L10', 12) - t2 + .3, 1, 4); }

// =============== H (L11-L12): the strip unrolls across the card, 3.4 m; then the can fits along it 40+ times ===============
const H = scene('H');
const R0 = 165, R1 = 905, YS = [440, 610, 780], RR = 85;
const PD = `M${R0},${YS[0]} L${R1},${YS[0]} A${RR},${RR} 0 0 1 ${R1},${YS[1]} L${R0},${YS[1]} A${RR},${RR} 0 0 0 ${R0},${YS[2]} L${R1},${YS[2]}`;
add(H.cam, `<path id="stripBg" d="${PD}" stroke="#1C2654" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path id="strip" d="${PD}" stroke="${GRA}" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path id="stripC" d="${PD}" stroke="${CYN}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
  <g id="roll"><circle cx="${R0}" cy="${YS[0]}" r="44" fill="#0B1029" stroke="${STEEL}" stroke-width="6"/><g id="rollS">${spiralSVG(R0, YS[0], 6, 36, 3, 4)}</g></g>
  <g id="mTicks"></g><g id="cans"></g>
  <circle id="tip" r="16" fill="#fff" stroke="${GRA}" stroke-width="5" opacity="0"/>`);
num(H.cam, 'mN', 540, 960, 96, AMB, { suffix: ' m' });
num(H.cam, 'cN', 540, 960, 96, AMB, { prefix: 'x' });
const SP = $('strip'), SL = SP.getTotalLength(), PXM = SL / 3.4;
{ let m = ''; for (let k = 1; k <= 3; k++) { const p = SP.getPointAtLength(k * PXM);
    m += `<g id="mt${k}" opacity="0"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="9" fill="${AMB}"/><text x="${Math.min(960, p.x).toFixed(1)}" y="${(p.y - 30).toFixed(1)}" text-anchor="middle" font-size="28" font-weight="700" fill="${AMB}">${k} m</text></g>`; }
  add('mTicks', m); }
// cans lying end to end: 80 mm each, along the strip
const CANPX = PXM * .08, NC = Math.floor(SL / CANPX);
{ let m = ''; for (let i = 0; i < NC; i++) { const s = (i + .5) * CANPX, p = SP.getPointAtLength(s), q = SP.getPointAtLength(Math.min(SL, s + 1)), r = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    m += `<g id="cn${i}" opacity="0" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${r.toFixed(1)})"><rect x="${-CANPX / 2 + 2}" y="-21" width="${CANPX - 4}" height="42" rx="8" fill="${STEEL}" stroke="${NAVY}" stroke-width="3"/><ellipse cx="${CANPX / 2 - 6}" cy="0" rx="7" ry="19" fill="#C9D1E0"/></g>`; }
  add('cans', m); }
tag(H.cam, 'tCan', 300, 372, '80 mm can', null, null, DIM);
show('H', T.L11); cutPop('H', T.L11);
SP.style.strokeDasharray = SL; $('stripC').style.strokeDasharray = SL;
const U0 = T.L11 + .15, U1 = w('L11', 9) + .35;
ticker(T.L11, DUR, (t) => {
  const k = smooth((t - U0) / (U1 - U0)), L = SL * k;
  SP.style.strokeDashoffset = SL - L; $('stripC').style.strokeDashoffset = SL - L;
  const p = SP.getPointAtLength(Math.max(.1, L)); $('tip').setAttribute('cx', p.x); $('tip').setAttribute('cy', p.y);
  $('rollS').setAttribute('transform', `rotate(${(-k * 900).toFixed(1)} ${R0} ${YS[0]})`);
  $('mNV').textContent = (3.4 * k).toFixed(1);
  for (let j = 1; j <= 3; j++) $('mt' + j).setAttribute('opacity', L >= j * PXM ? 1 : 0);
});
tl.set(['#tip', '#mN'], { opacity: 1 }, U0);
tl.set('#tip', { opacity: 0 }, U1 + .05);
tl.fromTo('#mN', { scale: 1 }, { scale: 1.12, duration: .12, yoyo: true, repeat: 1, transformOrigin: '540px 930px' }, U1);
// L12: the number swaps to the can count; cans pop end to end, the count lands on 40 on "40", then "40+"
{ const t0 = w('L12', 0), t40 = w('L12', 4), dt = (t40 - t0) / 40;
  tl.to('#mN', { opacity: 0, duration: .2 }, t0 - .1);
  tl.to(['#strip', '#stripC'], { opacity: .45, duration: .3 }, t0);
  tl.to('#roll', { opacity: 0, duration: .3 }, t0);
  tl.to('#mTicks', { opacity: 0, duration: .3 }, t0);
  showTag('tCan', t0);
  tl.set('#cN', { opacity: 1 }, t0);
  for (let i = 0; i < NC; i++) { const ti = i < 40 ? t0 + (i + 1) * dt : t40 + .12 + (i - 39) * .12; pop('#cn' + i, ti, .3, 'back.out(2)', .22); }
  count(t0, t40 - t0 + dt * .5, 0, 40, (v) => { $('cNV').textContent = Math.min(40, Math.round(v)); }, 'none');
  tl.call(() => {}, [], t40);
  ticker(t40 + .3, DUR, (t) => { $('cNV').textContent = t >= t40 + .3 + (NC - 40) * .12 ? '40+' : '40'; });
  tl.fromTo('#cN', { scale: 1 }, { scale: 1.15, duration: .14, yoyo: true, repeat: 1, transformOrigin: '540px 930px' }, w('L12', 12)); }

// =============== kinetic type under the card (narrated words only) ===============
kword('CELL', w('L01', 3), w('L01', 4) - .02);
kword('46', w('L01', 4), w('L01', 10) - .02, true, [0, 46, 2]);
kword('SPIRAL', w('L01', 10), T.L02 - .05);
kword('HOW FAR', w('L02', 1), T.L03 - .05, true);
kword('STRIP', w('L03', 4), w('L03', 7) - .02);
kword('FOUR LAYERS', w('L03', 7), T.L04 - .05, true);
kword('GRAPHITE', w('L04', 5), T.L05 - .05);
kword('OXIDE', w('L05', 5), w('L05', 8) - .02);
kword('NICKEL', w('L05', 8), T.L06 - .05);
kword('FILMS', w('L06', 3), w('L06', 11) - .02);
kword('APART', w('L06', 11), T.L07 - .05, true);
kword('TOUCHED', w('L07', 3), w('L07', 7) - .02);
kword('SHORT-CIRCUIT', w('L07', 7), T.L08 - .05);
kword('IONS', w('L08', 1), w('L08', 6) - .02);
kword('PORES', w('L08', 6), T.L09 - .05);
kword('THICKEST', w('L09', 2), w('L09', 11) - .02);
kword('QUARTER', w('L09', 11), T.L10 - .05, true);
kword('DOUBLE', w('L10', 0), w('L10', 12) - .02);
kword('FOUR TIMES', w('L10', 12), T.L11 - .05, true);
kword('UNROLLED', w('L11', 0), w('L11', 9) - .02);
kword('3.4 METRES', w('L11', 9), T.L12 - .05, true);
kword('40 TIMES', w('L12', 4), w('L12', 12) - .02, true, [0, 40, 2]);
kword('TALL', w('L12', 12), null, true);

})();
