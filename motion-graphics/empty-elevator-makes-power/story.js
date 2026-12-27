// InfoMotion Daily: "Why an Empty Elevator Is Lighter Than Its Counterweight" (empty-elevator-makes-power), 2026-12-27.
// Diagram (car, ropes, wheel, weight stack), counters, a balance graph, bars and a power gauge. Every cue is a spoken word.
// The car, weights, building and gauge are generic drawings, not to scale. 1,000 kg car and 50 % share are example values.
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, lineS, clamp, smooth, X, tw, cam, drawIn, pop, fadeIn, fadeOut,
  ticker, count, tag, showTag, readout, corner, showCorner, scene, show, cutPop, commas, kword } = M;
const T = { A: 0, B: lineS('L04'), C: lineS('L08'), D: lineS('L11'), E: lineS('L13'), END: DUR };

// ---------- shared drawings ----------
function carSVG(x, y, wd, ht, id) {           // generic elevator car, top-left (x, y)
  return `<g id="${id}"><rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="14" fill="#2A3770" stroke="#C9D2E6" stroke-width="6"/>
    <rect x="${x + 18}" y="${y + 30}" width="${wd - 36}" height="${ht - 48}" rx="8" fill="#1A2350"/>
    <line x1="${x + wd / 2}" y1="${y + 30}" x2="${x + wd / 2}" y2="${y + ht - 18}" stroke="#4A5A9A" stroke-width="4"/>
    <rect x="${x + wd / 2 - 24}" y="${y + 8}" width="48" height="14" rx="5" fill="${AMB}" opacity=".7"/>
    <circle cx="${x + wd / 2}" cy="${y - 4}" r="9" fill="#C9D2E6"/></g>`;
}
function stackSVG(x, y, wd, ht, id, n = 10) { // counterweight: frame with metal plates and two tie rods
  let p = '';
  const ph = (ht - 24) / n;
  for (let i = 0; i < n; i++) p += `<rect id="${id}p${i}" x="${x + 10}" y="${(y + 12 + i * ph).toFixed(1)}" width="${wd - 20}" height="${(ph - 4).toFixed(1)}" rx="4" fill="#7C86A6"/>`;
  return `<g id="${id}"><rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="10" fill="#1A2350" stroke="#C9D2E6" stroke-width="6"/>${p}
    <line x1="${x + wd * .3}" y1="${y + 6}" x2="${x + wd * .3}" y2="${y + ht - 6}" stroke="#C9D2E6" stroke-width="3" opacity=".6"/>
    <line x1="${x + wd * .7}" y1="${y + 6}" x2="${x + wd * .7}" y2="${y + ht - 6}" stroke="#C9D2E6" stroke-width="3" opacity=".6"/>
    <circle cx="${x + wd / 2}" cy="${y - 4}" r="9" fill="#C9D2E6"/></g>`;
}
const person = (x, y, s, col) => `<circle cx="${x}" cy="${y - 20 * s}" r="${10 * s}" fill="${col}"/><rect x="${x - 12 * s}" y="${y - 6 * s}" width="${24 * s}" height="${34 * s}" rx="${10 * s}" fill="${col}"/>`;

// rig: wheel at (wx, wy) radius R; car hangs from x = wx - R, weights from x = wx + R; rope length keeps carTop + stTop = SUM
function rig(parent, p, o) {
  const { wx, wy, R, cw, ch, sw, sh, SUM } = o, lx = wx - R, rx = wx + R;
  let spokes = '';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; spokes += `<line x1="${wx}" y1="${wy}" x2="${(wx + Math.cos(a) * (R - 14)).toFixed(1)}" y2="${(wy + Math.sin(a) * (R - 14)).toFixed(1)}" stroke="#7C86A6" stroke-width="6"/>`; }
  add(parent, `<path d="M${wx - 150},${wy - R - 34} L${wx + 150},${wy - R - 34}" stroke="#33438A" stroke-width="14" stroke-linecap="round"/>
    <path d="M${wx},${wy - R - 34} L${wx},${wy}" stroke="#33438A" stroke-width="10"/>
    <path id="${p}rL" d="" stroke="#C9D2E6" stroke-width="5" fill="none"/><path id="${p}rR" d="" stroke="#C9D2E6" stroke-width="5" fill="none"/>
    <path id="${p}rT" d="M${lx},${wy} A${R},${R} 0 0 1 ${rx},${wy}" stroke="#C9D2E6" stroke-width="5" fill="none"/>
    <g id="${p}wh"><circle cx="${wx}" cy="${wy}" r="${R - 6}" fill="#1A2350" stroke="#C9D2E6" stroke-width="8"/>${spokes}</g>
    <circle id="${p}hub" cx="${wx}" cy="${wy}" r="22" fill="#C9D2E6" stroke="${NAVY}" stroke-width="4"/>
    <g id="${p}car">${carSVG(lx - cw / 2, 0, cw, ch, p + 'cb')}<g id="${p}ppl"></g></g>
    <g id="${p}st">${stackSVG(rx - sw / 2, 0, sw, sh, p + 'sb')}</g>`);
  const car = X(p + 'car'), st = X(p + 'st');
  return {
    lx, rx,
    set(ct) {                                // ct = car top y
      const stt = SUM - ct;
      car.y = ct; car.ap(); st.y = stt; st.ap();
      $(p + 'rL').setAttribute('d', `M${lx},${wy} L${lx},${(ct - 4).toFixed(1)}`);
      $(p + 'rR').setAttribute('d', `M${rx},${wy} L${rx},${(stt - 4).toFixed(1)}`);
      $(p + 'wh').setAttribute('transform', `rotate(${(-(ct) / R * 180 / Math.PI).toFixed(2)} ${wx} ${wy})`);
    }
  };
}

// =============== A (L01-L03): the rig; the empty car rises, the heavier stack sinks ===============
const A = scene('A');
add(A.cam, `<path d="M90,1004 L990,1004" stroke="#33438A" stroke-width="5"/>`);
const rA = rig(A.cam, 'a', { wx: 540, wy: 455, R: 110, cw: 230, ch: 250, sw: 120, sh: 270, SUM: 1220 });
tag(A.cam, 'tHeavy', 840, 760, 'heavier', 710, 760, AMB);
tag(A.cam, 'tEmpty', 205, 470, 'empty car', 318, 760, DIM);
tag(A.cam, 'tCW', 868, 600, 'counterweight', 710, 690, AMB);
show('A', 0, T.B);
{ const t1 = T.B;
  ticker(0, t1, (t) => rA.set(670 - 75 * smooth(t / (t1 - .2)))); }
showTag('tEmpty', w('L01', 1) + .9);
showTag('tHeavy', w('L01', 5));
tl.to('#tEmpty', { opacity: 0, duration: .25 }, w('L02', 2));
for (let i = 0; i < 10; i++) tl.to('#asbp' + i, { attr: { fill: AMB }, duration: .12 }, w('L02', 4) + i * .05);   // "metal": plates light up
tl.fromTo('#acb rect', { attr: { stroke: '#C9D2E6' } }, { attr: { stroke: CYN }, duration: .15, yoyo: true, repeat: 3 }, w('L02', 10));
tl.to('#tHeavy', { opacity: 0, duration: .25 }, lineS('L03'));
['arL', 'arT', 'arR'].forEach((id, k) => tl.to('#' + id, { attr: { stroke: CYN }, duration: .2 }, w('L03', 1) + k * .12));
tl.fromTo('#awh', { scale: 1 }, { scale: 1.08, duration: .15, yoyo: true, repeat: 1, transformOrigin: '540px 455px' }, w('L03', 5));
tl.to('#ahub', { attr: { fill: AMB }, duration: .2 }, w('L03', 5));
showTag('tCW', w('L03', 11));

// =============== B (L04-L07): counters: car 1,000 kg, +1,000 kg of passengers, weights = car + half = 1,500 kg ===============
const B = scene('B');
add(B.cam, carSVG(160, 490, 260, 290, 'bcar') + `<g id="bppl"></g>` + stackSVG(700, 470, 140, 320, 'bst', 12));
{ let m = ''; let k = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5 && k < 13; c++, k++) m += `<g id="bp${k}" opacity="0">${person(207 + c * 41, 580 + r * 72, .95, CYN)}</g>`;
  add('bppl', m); }
readout(B.cam, 'roCar', 290, 868, 300, '0 kg', WHT);
readout(B.cam, 'roLoad', 290, 958, 300, '+0 kg', CYN);
readout(B.cam, 'roSt', 770, 868, 300, '0 kg', AMB);
corner(B.cam, 'cEx', 64, 318, 'example values', GREY);
tag(B.cam, 'tPpl', 290, 440, '13 people', null, null, CYN);
tag(B.cam, 'tF1', 770, 410, '= car', null, null, AMB);
tag(B.cam, 'tF2', 770, 410, '= car + ½ load', null, null, AMB);
show('B', T.B, T.C); cutPop('B', T.B);
showCorner('cEx', w('L04', 1));
{ const t0 = w('L04', 7) - .55; pop('#roCar', t0 - .1, .6);
  count(t0, .6, 0, 1000, (v) => { $('roCarT').textContent = commas(Math.round(v)) + ' kg'; }); }
{ const t0 = w('L05', 6) - .55; pop('#roLoad', t0 - .1, .6);
  for (let k = 0; k < 13; k++) pop('#bp' + k, w('L05', 4) + k * .06, .2);
  count(t0, .6, 0, 1000, (v) => { $('roLoadT').textContent = '+' + commas(Math.round(v)) + ' kg'; });
  showTag('tPpl', w('L05', 9)); }
tl.to('#tPpl', { opacity: 0, duration: .25 }, w('L06', 6));
showTag('tF1', w('L06', 7));
tl.set('#tF1', { opacity: 0 }, w('L06', 11)); showTag('tF2', w('L06', 11));
tl.fromTo('#roCar rect', { attr: { stroke: WHT } }, { attr: { stroke: AMB }, duration: .15, yoyo: true, repeat: 1 }, w('L06', 7));
for (let k = 0; k < 13; k++) if (k % 2 === 0) tl.to('#bp' + k, { opacity: .35, duration: .2 }, w('L06', 11));
for (let i = 0; i < 12; i++) tl.to('#bstp' + i, { attr: { fill: AMB }, duration: .1 }, w('L06', 3) + i * .04);
{ const t0 = w('L07', 7) - .6; pop('#roSt', t0 - .1, .6);
  count(t0, .6, 0, 1500, (v) => { $('roStT').textContent = commas(Math.round(v)) + ' kg'; });
  tl.fromTo('#bst', { scale: 1 }, { scale: 1.05, duration: .12, yoyo: true, repeat: 1, transformOrigin: '770px 630px' }, w('L07', 7)); }

// =============== C (L08-L10): balance graph: weights +500 empty, 0 at half load, car +500 at full load ===============
const C = scene('C');
const GX0 = 170, GX1 = 900, GY = (v) => 680 - v * 0.42;   // v in kg, + = weights heavier
add(C.cam, `<path d="M${GX0},430 L${GX0},930 L${GX1 + 30},930" stroke="#33438A" stroke-width="4" fill="none"/>
  <path d="M${GX0},680 L${GX1 + 30},680" stroke="#7C86A6" stroke-width="3" stroke-dasharray="14 12"/>
  <text x="${GX0 + 18}" y="440" font-size="30" fill="${AMB}">weights heavier</text>
  <text x="${GX0 + 18}" y="912" font-size="30" fill="${CYN}">car heavier</text>
  <text x="${GX1 + 30}" y="668" text-anchor="end" font-size="28" fill="${GREY}">balanced</text>
  <text id="xl0" x="${GX0}" y="978" text-anchor="middle" font-size="30" fill="${DIM}">empty</text>
  <text id="xl1" x="${(GX0 + GX1) / 2}" y="978" text-anchor="middle" font-size="30" fill="${DIM}" opacity="0">half load</text>
  <text id="xl2" x="${GX1}" y="978" text-anchor="middle" font-size="30" fill="${DIM}" opacity="0">full load</text>
  <path id="gl" d="" stroke="${AMB}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <circle id="gk" r="14" fill="#fff" stroke="${AMB}" stroke-width="5" opacity="0"/>`);
readout(C.cam, 'roBal', 720, 380, 300, '0 kg', AMB);
show('C', T.C, T.D); cutPop('C', T.C);
{ const tA = w('L08', 3), tB0 = w('L09', 0), tB1 = w('L09', 3) + .3, tC0 = w('L10', 0), tC1 = w('L10', 14);
  // u = load share 0..1 along the line, vEnd = value shown at the empty end (counts up on "500")
  const st = (t) => {
    const up = smooth((t - tA) / .6);
    let u = 0; if (t > tB0) u = .5 * smooth((t - tB0) / (tB1 - tB0)); if (t > tC0) u = .5 + .5 * smooth((t - tC0) / (tC1 - tC0));
    return { up, u };
  };
  ticker(T.C, T.D, (t) => {
    const { up, u } = st(t), v0 = 500 * up;
    const vAt = (k) => v0 - 1000 * k * up;
    let d = '';
    for (let k = 0; k <= u + 1e-6; k += .01) d += (d ? ' L' : 'M') + (GX0 + (GX1 - GX0) * k).toFixed(1) + ',' + GY(vAt(k)).toFixed(1);
    d += ` L${(GX0 + (GX1 - GX0) * u).toFixed(1)},${GY(vAt(u)).toFixed(1)}`;
    $('gl').setAttribute('d', up > 0 ? d : '');
    const v = vAt(u), x = GX0 + (GX1 - GX0) * u, y = GY(v);
    $('gk').setAttribute('cx', x); $('gk').setAttribute('cy', y);
    $('gk').setAttribute('stroke', v < -1 ? CYN : AMB);
    const r = Math.round(Math.abs(v) / 5) * 5;
    $('roBalT').textContent = (r === 0 ? '0' : commas(r)) + ' kg';
    $('roBalT').setAttribute('fill', v < -1 ? CYN : AMB);
    $('roBal').querySelector('rect').setAttribute('stroke', v < -1 ? CYN : AMB);
  });
  tl.set('#gk', { opacity: 1 }, T.C + .1); pop('#roBal', T.C + .15, .6);
  tl.to('#xl1', { opacity: 1, duration: .25 }, w('L09', 2));
  tl.to('#xl2', { opacity: 1, duration: .25 }, w('L10', 2));
  tl.fromTo('#gk', { attr: { r: 14 } }, { attr: { r: 24 }, duration: .15, yoyo: true, repeat: 1 }, w('L09', 10));
  tl.fromTo('#gk', { attr: { r: 14 } }, { attr: { r: 24 }, duration: .15, yoyo: true, repeat: 1 }, tC1); }

// =============== D (L11-L12): motor load: 2,000 kg without weights, cut to 500 kg ===============
const D = scene('D');
const BY = 900, BH = (v) => v * 0.2;
add(D.cam, `<path d="M150,${BY} L930,${BY}" stroke="#33438A" stroke-width="4"/>
  <rect id="b1g" x="230" y="${BY - BH(2000)}" width="220" height="${BH(2000)}" rx="12" fill="none" stroke="${COR}" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>
  <rect id="b1" x="230" y="${BY}" width="220" height="0" rx="12" fill="${COR}"/>
  <rect id="b2" x="630" y="${BY}" width="220" height="0" rx="12" fill="${AMB}"/>
  <rect id="b2g" x="630" y="${BY - BH(2000)}" width="220" height="${BH(2000)}" rx="12" fill="none" stroke="${COR}" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>
  <text id="v1" class="big" x="340" y="${BY - 20}" text-anchor="middle" font-size="58" fill="${COR}" opacity="0">0 kg</text>
  <text id="v2" class="big" x="740" y="${BY - 20}" text-anchor="middle" font-size="58" fill="${AMB}" opacity="0">0 kg</text>
  <text id="l1" x="340" y="955" text-anchor="middle" font-size="32" fill="${DIM}" opacity="0">no weights</text>
  <text id="l2" x="740" y="955" text-anchor="middle" font-size="32" fill="${DIM}" opacity="0">with weights</text>`);
corner(D.cam, 'cMot', 64, 318, 'what the motor lifts', GREY);
show('D', T.D, T.E); cutPop('D', T.D);
showCorner('cMot', w('L11', 4));
{ const a0 = w('L11', 8), a1 = w('L11', 10) + .1, b0 = w('L12', 3), b1 = w('L12', 5), b2 = w('L12', 13) + .05;
  const setBar = (id, vid, v) => { $(id).setAttribute('y', BY - BH(v)); $(id).setAttribute('height', BH(v));
    $(vid).setAttribute('y', BY - BH(v) - 20); $(vid).textContent = commas(Math.round(v / 10) * 10) + ' kg'; };
  ticker(T.D, T.E, (t) => {
    setBar('b1', 'v1', 2000 * smooth((t - a0) / (a1 - a0)));
    const v2 = t < b1 ? 2000 * smooth((t - b0) / (b1 - b0)) : 2000 - 1500 * smooth((t - b1) / (b2 - b1));
    setBar('b2', 'v2', v2); });
  tl.set(['#v1'], { opacity: 1 }, a0);
  tl.set('#l1', { opacity: 1 }, T.D + .05); tl.to('#b1g', { opacity: .8, duration: .3 }, T.D + .1); tl.to('#b1g', { opacity: 0, duration: .2 }, a1);
  tl.set(['#v2', '#l2'], { opacity: 1 }, b0);
  tl.set('#b2g', { opacity: .8 }, b1); }

// =============== E (L13-L15): empty car rises, weights fall, the motor brakes as a generator, power to the building ===============
const E = scene('E');
add(E.cam, `<path d="M90,1004 L990,1004" stroke="#33438A" stroke-width="5"/>`);
const rE = rig(E.cam, 'e', { wx: 400, wy: 455, R: 100, cw: 200, ch: 220, sw: 110, sh: 240, SUM: 1250 });
// gauge: left = power out (cyan), right = power in (amber); needle angle -90..90 from vertical
const GC = [810, 590], GRr = 130;
const arcP = (a0, a1) => { const p = (a) => [GC[0] + GRr * Math.sin(a * Math.PI / 180), GC[1] - GRr * Math.cos(a * Math.PI / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)},${y0.toFixed(1)} A${GRr},${GRr} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
add(E.cam, `<g id="gauge"><path d="${arcP(-90, 0)}" stroke="${CYN}" stroke-width="22" fill="none" opacity=".75"/>
  <path d="${arcP(0, 90)}" stroke="${AMB}" stroke-width="22" fill="none" opacity=".75"/>
  <line x1="${GC[0]}" y1="${GC[1] - GRr - 18}" x2="${GC[0]}" y2="${GC[1] - GRr + 18}" stroke="#fff" stroke-width="4"/>
  <text x="${GC[0] - GRr}" y="${GC[1] + 44}" text-anchor="middle" font-size="28" fill="${CYN}">power out</text>
  <text x="${GC[0] + GRr}" y="${GC[1] + 44}" text-anchor="middle" font-size="28" fill="${AMB}">power in</text>
  <line id="ndl" x1="${GC[0]}" y1="${GC[1]}" x2="${GC[0]}" y2="${GC[1] - GRr + 26}" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
  <circle cx="${GC[0]}" cy="${GC[1]}" r="14" fill="#fff"/></g>
  <g id="bld"><rect x="735" y="770" width="170" height="234" rx="8" fill="#1A2350" stroke="#C9D2E6" stroke-width="5"/>
  ${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect class="win" x="${757 + c * 50}" y="${792 + r * 50}" width="32" height="30" rx="4" fill="#33438A"/>`).join('')).join('')}</g>
  <path id="cab" d="M400,455 L400,335 L600,335 L600,880 L735,880" stroke="${CYN}" stroke-width="7" fill="none" stroke-linejoin="round" opacity="0"/>
  <g id="dots"></g>`);
add('dots', [0, 1, 2, 3, 4, 5].map(i => `<circle id="dt${i}" r="9" fill="#fff" opacity="0"/>`).join(''));
tag(E.cam, 'tMot', 230, 360, 'motor', 400, 455, CYN);
tag(E.cam, 'tRegen', 850, 718, 'regenerative drive', null, null, CYN);
show('E', T.E); cutPop('E', T.E);
{ const t0 = w('L13', 1), t1 = DUR - .2;
  ticker(T.E, DUR, (t) => rE.set(760 - 180 * smooth((t - t0) / (t1 - t0)))); }
tl.set('#ecar', {}, T.E);
for (let i = 0; i < 10; i++) tl.to('#esbp' + i, { attr: { fill: AMB }, duration: .1 }, w('L13', 8) + i * .04);
{ const nd = { a: 40 }, f = () => $('ndl').setAttribute('transform', `rotate(${nd.a.toFixed(1)} ${GC[0]} ${GC[1]})`); f();
  tl.fromTo(nd, { a: 40 }, { a: 0, duration: .6, ease: 'power2.inOut', onUpdate: f, immediateRender: false }, w('L13', 1));
  tl.to(nd, { a: -40, duration: .5, ease: 'power2.out', onUpdate: f }, w('L15', 2));
  tl.to(nd, { a: -72, duration: .6, ease: 'back.out(1.6)', onUpdate: f }, w('L15', 9)); }
showTag('tMot', w('L14', 1));
tl.to('#ehub', { attr: { fill: COR }, duration: .25 }, w('L14', 5));
tl.to('#ehub', { attr: { fill: CYN }, duration: .25 }, w('L15', 9));
tl.fromTo('#ehub', { attr: { r: 22 } }, { attr: { r: 32 }, duration: .2, yoyo: true, repeat: 3 }, w('L15', 9));
tl.to('#tMot', { opacity: 0, duration: .25 }, w('L15', 1));
showTag('tRegen', w('L15', 2));
{ const t0 = w('L15', 10), el = $('cab'), L = el.getTotalLength();
  tl.set('#cab', { opacity: 1 }, t0 - .4); drawIn(el, t0 - .4, .5, 'power2.out');
  for (let i = 0; i < 6; i++) { tl.set('#dt' + i, { opacity: 1 }, t0);
    ticker(t0, DUR, (t) => { const q = el.getPointAtLength(((t - t0) * 520 + i * L / 6) % L); $('dt' + i).setAttribute('cx', q.x); $('dt' + i).setAttribute('cy', q.y); }); }
  tl.to('#bld .win', { attr: { fill: CYN }, duration: .15, stagger: .05 }, w('L15', 13)); }

// =============== kinetic type under the card (narrated words only) ===============
kword('EMPTY', .3, w('L01', 5) - .02);
kword('LIGHTER', w('L01', 5), T.A + lineS('L02') - .05, true);
kword('WHY?', w('L02', 1), lineS('L03') - .05);
kword('ROPES', w('L03', 1), w('L03', 5) - .02);
kword('WHEEL', w('L03', 5), T.B - .05);
kword('1,000 KG', w('L04', 7), T.B + (lineS('L05') - T.B) - .05, true);
kword('PASSENGERS', w('L05', 9) - .3, lineS('L06') - .05);
kword('ENGINEERS', w('L06', 0), w('L06', 11) - .02);
kword('HALF', w('L06', 11), lineS('L07') - .05, true);
kword('1,500 KG', w('L07', 7), T.C - .05, true);
kword('500', w('L08', 5), lineS('L09') - .05, true, [0, 500, 3]);
kword('HALFWAY', w('L09', 3), w('L09', 10) - .32);
kword('BALANCE', w('L09', 10) - .3, lineS('L10') - .05);
kword('SAME 500', w('L10', 13), T.D - .05, true);
kword('WITHOUT', w('L11', 0), w('L11', 10) - .02);
kword('2,000 KG', w('L11', 10), lineS('L12') - .05, true);
kword('AT MOST 500', w('L12', 11), T.E - .05, true);
kword('EMPTY CAR UP', w('L13', 3), w('L13', 11) - .02);
kword('FALLING', w('L13', 11), lineS('L14') - .05);
kword('BRAKE', w('L14', 5), lineS('L15') - .05);
kword('GENERATOR', w('L15', 9), w('L15', 13) - .02, true);
kword('ELECTRICITY', w('L15', 13), null, true);
})();
