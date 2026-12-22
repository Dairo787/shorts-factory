// WireFocus "Where the Payment Goes" (glow-figure engine). Times anchored to narration lines/words.
// All numbers are example maths: $300,000 at a fixed 6.5% for 30 years (writing/02-claim-ledger.md).
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(1), L(3), L(4), L(6), L(8), L(11), G.dur + .5];
  const P = 300000, r = .065 / 12, PMT = P * r / (1 - (1 + r) ** -360);
  // balance after month m, with or without one extra payment a year
  const bal = (m, extra) => { let b = P; for (let k = 1; k <= m && b > 0; k++) { b = b * (1 + r) - PMT; if (extra && k % 12 === 0) b -= PMT; } return Math.max(0, b); };
  const curve = [0, 1].map(e => Array.from({ length: 361 }, (_, m) => bal(m, e)));
  const exampleTag = (c, k) => G.pill(c, W / 2, 230, 'Example: $300K loan · 6.5% · 30 yrs', k, 22, true);

  // glowing horizontal block (payment, interest, balance pieces)
  const block = (c, x, y, w, h, { lit = 1, a = 1, text, size = 26 } = {}) => {
    if (a <= 0 || w <= 0) return; c.save(); c.globalAlpha *= a;
    c.fillStyle = `rgba(255,255,255,${lerp(.18, .95, lit)})`; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 26 * lit; }
    c.beginPath(); c.roundRect(x, y, w, h, Math.min(10, w / 2)); c.fill(); c.shadowBlur = 0;
    if (text) { c.font = `800 ${size}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = lit > .5 ? '#0a0a0a' : 'rgba(255,255,255,.85)'; c.fillText(text, x + w / 2, y + h / 2 + 1); }
    c.restore();
  };
  // outline house with a roof; fill k = share owned outright (0..1), drawn from the bottom
  const house = (c, x, y, s, { a = 1, lit = .7, fill = 0 } = {}) => {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    const path = () => { c.beginPath(); c.moveTo(x - s / 2, y); c.lineTo(x - s / 2, y - s * .62); c.lineTo(x, y - s); c.lineTo(x + s / 2, y - s * .62); c.lineTo(x + s / 2, y); c.closePath(); };
    if (fill > 0) { c.save(); path(); c.clip(); c.fillStyle = 'rgba(255,255,255,.85)'; c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillRect(x - s / 2, y - s * fill, s, s * fill); c.restore(); }
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = 5; c.lineJoin = 'round'; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22; }
    path(); c.stroke(); c.restore();
  };

  // S1 (L01-L02): you push almost $1,900 toward the house; it goes through
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    const push = ease(ramp(t, .1, at('loan') - .1));
    G.pawn(c, 200 + push * 110, F, 300, { lit: 1, label: 'You' });
    block(c, 300 + push * 110, F - 150, 220, 110, { text: '$1,896' });
    house(c, 860, F, 280, { lit: .8 });
    exampleTag(c, ramp(t, 1, .3));
    G.tag(c, 410 + push * 110, F - 180, 'This month', ramp(t, at('loan') - .1, .3), 22);
    G.pill(c, W / 2, 560, 'Payment sent', ramp(t, at('app') - .05, .3), 34);
  });

  // S2 (L03-L04): the payment splits: $271 to the balance, $1,625 to interest, interest first
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c);
    exampleTag(c, 1);
    const sp = out(ramp(t, at('balance') - .1, .8)), fall = ease(ramp(t, at('interest') - .1, 1));
    const x0 = 140, wTot = 800, wInt = wTot * 1625 / 1896.2, y0 = 640;
    // interest piece drops and dims, balance sliver stays lit
    block(c, x0, y0 + fall * 260, wInt - 8 * sp, 120, { lit: lerp(1, .25, fall), text: fall > .3 ? '$1,625 interest' : '$1,896 payment', size: 34 });
    block(c, x0 + wInt, y0, wTot - wInt, 120, { lit: 1 });
    G.tag(c, x0 + wInt + (wTot - wInt) / 2, y0 - 40, '$271', sp, 34, '255,255,255');
    G.tag(c, x0 + wInt + (wTot - wInt) / 2, y0 + 170, 'To the balance', sp, 22);
    G.pill(c, W / 2, 1300, 'Interest gets paid first', ramp(t, at('first') - .05, .3), 28, true);
    house(c, W / 2, 540, 180, { a: .5, lit: .4 });
  });

  // S3 (L05): interest is charged on what you still owe: the whole bar
  G.scene(S[2], S[3], (c, lt, t) => {
    exampleTag(c, 1);
    const k = out(ramp(t, at('owe') - .2, .6)), y = 700;
    block(c, 140, y, 800 * 296647 / 300000, 160, { lit: lerp(.6, 1, k), text: 'Still owed', size: 40 });
    block(c, 140 + 800 * 296647 / 300000 + 6, y, 800 * 3353 / 300000, 160, { lit: .3 });
    G.tag(c, W / 2, y - 60, 'Interest is charged on all of this', k, 26, '255,255,255');
    G.ring(c, W / 2, y + 80, ramp(t, at('all', 1) - .1, 1), 460);
  });

  // S4 (L06): a whole year: $22,754 paid vs $3,353 off the balance
  G.scene(S[3], S[4], (c, lt, t) => {
    exampleTag(c, 1);
    const y = 1150, h = 640, kp = out(ramp(t, at('year') - .1, 1.2)), ko = out(ramp(t, at('three') - .1, .7));
    G.axis(c, 150, y, 780, h, .6);
    G.bar(c, 380, y, 180, h, kp, { top: '$22,754', under: 'Paid in a year' });
    G.bar(c, 700, y, 180, h, ko * 3353 / 22754, { under: 'Off the balance', lit: 1 });
    G.tag(c, 700, y - h * ko * 3353 / 22754 - 26, '$3,353', ko, 26, '255,255,255');
    for (let i = 0; i < 12; i++) block(c, 290 + (i % 6) * 32, 400 + Math.floor(i / 6) * 32, 24, 24, { a: ramp(t, S[3] + i * .12, .2), lit: .8 });
    G.tag(c, 380, 380, '12 payments', ramp(t, S[3], .3), 20);
  });

  // S5 (L07-L08): regular payment vs the extra one: the extra has no interest piece, all of it lands on the balance
  G.scene(S[4], S[5], (c, lt, t) => {
    exampleTag(c, 1);
    const x0 = 140, wTot = 800, wInt = wTot * 1625 / 1896.2;
    G.tag(c, W / 2, 470, 'Regular payment', 1, 22);
    block(c, x0, 500, wInt - 8, 110, { lit: .25, text: '$1,625 interest', size: 30 });
    block(c, x0 + wInt, 500, wTot - wInt, 110, { lit: 1 });
    G.tag(c, x0 + wInt + (wTot - wInt) / 2, 650, '$271', 1, 26, '255,255,255');
    const ke = out(ramp(t, at('add') - .1, .6)), kb = ramp(t, at('every') - .1, .4);
    G.tag(c, W / 2, 790, 'One extra payment', ke, 22);
    block(c, x0, 820, wTot * ke, 110, { lit: 1, text: kb > 0 ? '$1,896 to the balance' : '+$1,896', size: 34 });
    G.pill(c, W / 2, 1060, 'Extra: $0 to interest', ramp(t, at('none') - .05, .3), 28, true);
    G.tag(c, W / 2, 1150, 'If all of it goes to the balance', ramp(t, at('none'), .4), 20);
    G.ring(c, W / 2, 875, ramp(t, at('balance', 3) - .05, .9), 460);
  });

  // S6 (L09-L11): balance over 30 years: regular vs one extra payment a year
  G.scene(S[5], S[6], (c, lt, t) => {
    exampleTag(c, 1);
    const x0 = 150, y0 = 1140, cw = 780, ch = 600, p = out(ramp(t, at('smaller') - .1, at('early') - at('smaller') + .4));
    G.axis(c, x0, y0, cw, ch);
    G.tag(c, x0 + 20, y0 + 50, 'Year 0', 1, 22); G.tag(c, x0 + cw - 20, y0 + 50, 'Year 30', 1, 22);
    G.tag(c, x0 + 110, y0 - ch - 26, 'Balance owed', 1, 22);
    G.tag(c, 760, y0 - ch + 40, '- - Regular', p > 0 ? 1 : 0, 20); G.tag(c, 760, y0 - ch + 80, '—  Extra payment a year', ramp(t, at('smaller'), .4), 20, '255,255,255');
    G.chart(c, x0, y0, cw, ch, u => curve[0][Math.round(u * 360)] / P, p, { lit: .45, dash: true });
    G.chart(c, x0, y0, cw, ch, u => curve[1][Math.round(u * 360)] / P, p, { lit: 1 });
    const ke = ramp(t, at('early') - .2, .4), xe = x0 + cw * 292 / 360;
    if (ke > 0) { G.ring(c, xe, y0, ramp(t, at('early') - .1, 1), 160); G.tag(c, xe - 90, y0 + 100, 'Paid off: 24 yrs 4 mo', ke, 22, '255,255,255'); }
    const ks = ramp(t, at('skip') - .1, .3);
    if (ks > 0) G.counter(c, W / 2, 360, lerp(0, 83985, ease(ramp(t, at('skip'), 1.4))), 92, { a: ks, label: 'Interest skipped' });
  });

  // S7 (L12): the extra payment buys nothing but house
  G.scene(S[6], S[7], (c, lt, t) => {
    const k = ramp(t, at('house') - .1, .35);
    G.spotlight(c, W / 2 + 120, F, lerp(.4, 1, k));
    G.floor(c);
    G.pawn(c, 330, F, 280, { lit: lerp(.6, 1, k), label: 'You' });
    house(c, 640, F, 330, { lit: 1, fill: lerp(.08, .3, out(ramp(t, at('buys') - .1, .9))) });
    G.headline(c, [['Nothing but', true], ['house', false]], 520, 96, k, 1);
    G.ring(c, 640, F - 165, ramp(t, at('house'), 1), 320);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
