// WireFocus "The Cheaper Rent" (glow-figure engine). Times anchored to narration lines/words.
// Every number is example maths (writing/02-claim-ledger.md, writing/rent-example.py):
// A: $1,400 rent + utilities $200 + parking $75 + fee $50 = $1,725. B: $1,550 rent + electricity $75 = $1,625.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(4), L(5), L(6), L(7) + .25, G.dur + .5];
  const exampleTag = (c, k = 1) => G.pill(c, W / 2, 210, 'Example figures', k, 24, true);
  const glowFill = (c, lit) => { c.fillStyle = `rgba(255,255,255,${lerp(.18, .95, lit)})`; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 24 * lit; } };

  // listing card: outline, small house icon, big rent, "per month", a name under it
  const listing = (c, x, y, w, h, rent, { lit = 1, a = 1, name, size = 76 } = {}) => {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round'; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22 * lit; }
    c.fillStyle = '#060606'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 18); c.fill(); c.stroke();
    const hs = h * .26, hx = x, hy = y - h * .12;                                  // house icon
    c.beginPath(); c.moveTo(hx - hs / 2, hy); c.lineTo(hx - hs / 2, hy - hs * .6); c.lineTo(hx, hy - hs); c.lineTo(hx + hs / 2, hy - hs * .6); c.lineTo(hx + hs / 2, hy); c.closePath(); c.stroke();
    c.shadowBlur = 0; c.font = `800 ${size}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = `rgba(255,255,255,${lerp(.45, 1, lit)})`; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 30 * lit; }
    c.fillText(rent, x, y + h * .16); c.shadowBlur = 0; c.restore();
    G.tag(c, x, y + h * .34, 'Rent / month', a * lerp(.5, 1, lit), 18);
    if (name) G.tag(c, x, y + h / 2 + 46, name, a, 22);
  };
  // bill block: a glowing bar with its label, dropping in with k 0..1
  const bill = (c, x, y, w, h, text, k, { lit = 1 } = {}) => {
    if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k * 2); const yy = y - (1 - out(k)) * 20;
    glowFill(c, lit); c.beginPath(); c.roundRect(x - w / 2, yy - h / 2, w, h, 12); c.fill(); c.shadowBlur = 0;
    c.font = `800 ${Math.round(h * .42)}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = lit > .5 ? '#0a0a0a' : '#eee';
    c.fillText(text, x, yy + 2); c.restore();
  };
  // check mark row, k 0..1
  const check = (c, x, y, text, k) => {
    if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k * 2); c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 16;
    const p = out(k); c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x - 6, y + 14); if (p > .4) c.lineTo(lerp(x - 6, x + 22, (p - .4) / .6), lerp(y + 14, y - 16, (p - .4) / .6)); c.stroke(); c.restore();
    G.tag(c, x + 150, y + 10, text, clamp(k * 2), 28, '255,255,255');
  };

  // S1 (L01-L02): two listings, one $150 less; you sign for the cheaper one
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    exampleTag(c, ramp(t, 1, .3));
    const kin = out(ramp(t, .05, .6)), sign = ramp(t, at('sign') - .1, .5);
    listing(c, 300 - (1 - kin) * 200, 600, 360, 400, '$1,400', { lit: lerp(.85, 1, sign), name: 'Apartment A' });
    listing(c, 780 + (1 - kin) * 200, 600, 360, 400, '$1,550', { lit: lerp(.85, .35, sign), name: 'Apartment B' });
    G.pill(c, 300, 340, '−$150', ramp(t, at('less') - .05, .3), 32);
    G.tag(c, W / 2, 940, '$150 × 12 = $1,800 a year', ramp(t, at('eighteen') - .05, .3), 30, '255,255,255');
    const walk = ease(ramp(t, at('so') - .1, at('cheaper') - at('so') + .3));
    G.pawn(c, lerp(540, 300, walk), F, 230, { lit: 1, label: 'You' });
    G.pill(c, 300, 820, 'Signed', ramp(t, at('one', 2) - .05, .3), 30, true);
  });

  // S2 (L03-L04): the first month: bills drop under the cheaper apartment
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); exampleTag(c);
    listing(c, 330, 480, 340, 340, '$1,400', { name: 'Apartment A' });
    G.pill(c, 780, 400, 'First month', ramp(t, at('month') - .05, .3), 30, true);
    G.pawn(c, 780, F, 230, { lit: lerp(1, .7, ramp(t, at('bills'), .5)), label: 'You' });
    const x = 330, w = 380;
    bill(c, x, 790, w, 76, 'Utilities  +$200', ramp(t, at('utility') - .1, .5));
    bill(c, x, 890, w, 76, 'Parking  +$75', ramp(t, at('parking') - .1, .5));
    bill(c, x, 990, w, 76, 'Monthly fee  +$50', ramp(t, at('fee') - .1, .5));
    G.tag(c, x, 1090, 'Every month', ramp(t, at('fee') + .2, .4), 22);
  });

  // S3 (L05): the other place includes water, heat and parking; only electricity extra
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c); exampleTag(c);
    listing(c, 750, 480, 340, 340, '$1,550', { name: 'Apartment B' });
    G.tag(c, 330, 380, 'Included', ramp(t, at('includes') - .1, .3), 24);
    check(c, 200, 470, 'Water', ramp(t, at('water') - .1, .4));
    check(c, 200, 560, 'Heat', ramp(t, at('heat') - .1, .4));
    check(c, 200, 650, 'Parking', ramp(t, at('parking', 2) - .1, .4));
    bill(c, 750, 800, 380, 76, 'Electricity  +$75', ramp(t, at('parking', 2) + .3, .5));
    G.pawn(c, 330, F, 230, { lit: 1, label: 'You' });
  });

  // S4 (L06): the real monthly totals: stacked bars, A $1,725 above B $1,625
  G.scene(S[3], S[4], (c, lt, t) => {
    exampleTag(c);
    const base = 1180, sc = .38, xa = 330, xb = 750, bw = 240;          // 1 px per $2.6
    const ka = out(ramp(t, at('add') - .1, at('cheaper', 2) - at('add') + .3)), kb = out(ramp(t, at('add') + .2, at('cheaper', 2) - at('add') + .3));
    const stack = (x, parts, k) => { let y = base; parts.forEach(([v, txt, lit], i) => { const h = v * sc * k; if (h <= 0) return;
      c.save(); glowFill(c, lit); c.beginPath(); c.roundRect(x - bw / 2, y - h + 3, bw, h - 6, 8); c.fill(); c.restore();
      if (txt && h > 40) G.tag(c, x, y - h / 2 + 8, txt, 1, 20, lit > .5 ? '10,10,10' : '230,230,230'); y -= h; }); return y; };
    const ta = stack(xa, [[1400, 'Rent $1,400', .9], [200, '+$200', .5], [75, '+$75', .4], [50, '', .3]], ka);
    const tb = stack(xb, [[1550, 'Rent $1,550', .9], [75, '+$75', .4]], kb);
    G.axis(c, 120, base, 840, 0, 1);
    G.tag(c, xa, base + 50, 'Cheaper rent (A)', 1, 22); G.tag(c, xb, base + 50, 'Higher rent (B)', 1, 22);
    if (ka > .95) G.counter(c, xa, ta - 70, 1725, 64, { a: ramp(t, at('cheaper', 2) - .05, .3) });
    if (kb > .95) G.counter(c, xb, tb - 70, 1625, 64, { a: ramp(t, at('cheaper', 2) - .05, .3) });
    const kl = ramp(t, at('hundred', 3) - .2, .4);                          // dashed line at A's top shows the gap
    if (kl > 0 && ka > .95) { c.save(); c.globalAlpha = kl; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(xa + bw / 2 + 6, ta); c.lineTo(xb - bw / 2 - 6, ta); c.stroke(); c.restore();
      G.pill(c, W / 2, 1300, 'A costs $100 more a month', kl, 26, true); }
    G.tag(c, W / 2, 330, 'Real cost per month', 1, 24);
  });

  // S5 (L07): the saving flips: +$1,800 a year becomes -$1,200 a year
  G.scene(S[4], S[5], (c, lt, t) => {
    exampleTag(c);
    const k1 = ramp(t, S[4] + .05, .3), x = ramp(t, at('now') - .1, .4), k2 = ramp(t, at('twelve') - .1, .35);
    G.headline(c, [['+$1,800 a year', false]], 520, 92, k1, lerp(1, .35, x));
    G.tag(c, W / 2, 600, 'The saving you expected', k1 * lerp(1, .5, x), 22);
    G.cross(c, W / 2, 520, 70, x, .9);
    G.arrow(c, W / 2, 660, W / 2, 800, ramp(t, at('now'), .4));
    G.headline(c, [['−$1,200 a year', false]], 900, 104, k2, 1);
    G.tag(c, W / 2, 985, 'What it really costs you', k2, 22, '255,255,255');
    G.ring(c, W / 2, 900, ramp(t, at('twelve'), 1), 420);
    G.pawn(c, W / 2, F + 40, 170, { lit: lerp(1, .5, k2), label: 'You' });
  });

  // S6 (L08): payoff: the cheaper rent came with the bigger bill
  G.scene(S[5], S[6], (c, lt, t) => {
    const k = ramp(t, at('bigger') - .1, .35);
    G.spotlight(c, 300, F, lerp(.4, 1, k));
    G.floor(c);
    exampleTag(c);
    listing(c, 300, 840, 300, 300, '$1,400', { lit: lerp(.6, 1, k), size: 64 });
    G.pawn(c, 760, F, 230, { lit: 1, label: 'You' });
    G.headline(c, [['Cheaper rent', true]], 340, 80, ramp(t, S[5], .4), 1);
    G.headline(c, [['Bigger bill', false]], 470, 104, k, 1);
    G.ring(c, 300, 840, ramp(t, at('bill'), 1), 300);
  }, { push: .07 });

  G.overlay((c, t) => G.captions(c, t));
})();
