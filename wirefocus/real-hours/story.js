// WireFocus "Real Hours" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Example maths only: $120 jacket; $20/hour; a fifth to taxes -> $16; 8 paid hours + 1 unpaid hour of driving
// -> $128 / 9 h = $14.22; $120 / $14.22 = 8.4 h; $120 of $128 a day.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(3), L(5), L(7), L(9), G.dur + .5];
  const ex = (c, a = 1) => G.pill(c, W / 2, 230, 'Example', a, 24, true);

  // jacket outline (own helper): x,y = centre, s = width
  function jacket(c, x, y, s, a = 1, lit = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y);
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = 22; }
    const u = s / 2;
    c.beginPath();
    c.moveTo(-u * .28, -u * .9); c.lineTo(-u * .62, -u * .78); c.lineTo(-u, -u * .2); c.lineTo(-u * .86, u * .55);
    c.lineTo(-u * .66, u * .5); c.lineTo(-u * .58, -u * .05); c.lineTo(-u * .58, u * .9); c.lineTo(u * .58, u * .9);
    c.lineTo(u * .58, -u * .05); c.lineTo(u * .66, u * .5); c.lineTo(u * .86, u * .55); c.lineTo(u, -u * .2);
    c.lineTo(u * .62, -u * .78); c.lineTo(u * .28, -u * .9); c.lineTo(0, -u * .55); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(0, -u * .55); c.lineTo(0, u * .9); c.stroke();
    c.restore();
  }
  // big phone with the jacket, price and a button; btn = button text
  function shopPhone(c, x, y, h, { price = '$120', priceA = 1, btn = 'Buy now', btnK = 1, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    G.phone(c, x, y, h, { lit: 1, glowScreen: .25 });
    jacket(c, x, y - h * .2, h * .3, 1, 1);
    c.font = `800 ${h * .1}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.globalAlpha *= priceA; c.fillText(price, x, y + h * .07); c.globalAlpha /= Math.max(priceA, .001);
    G.pill(c, x, y + h * .3, btn, btnK, 26);
    c.restore();
  }
  // a row of hour blocks: n (may be fractional) filled of total, each bw wide
  function hours(c, x0, y, n, total, bw, { lit = 1, a = 1, gap = 10, h = 70, dimFrom = 99 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    for (let i = 0; i < total; i++) {
      const x = x0 + i * (bw + gap); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(x, y - h, bw, h, 8); c.stroke();
      const f = clamp(n - i); if (f <= 0) continue;
      c.fillStyle = i >= dimFrom ? 'rgba(255,255,255,.35)' : `rgba(255,255,255,${lerp(.4, .92, lit)})`;
      if (i < dimFrom) { c.shadowColor = '#fff'; c.shadowBlur = 18; }
      c.beginPath(); c.roundRect(x, y - h, bw * f, h, 8); c.fill(); c.shadowBlur = 0;
    }
    c.restore();
  }

  // S1 (L1-L2): thumb over Buy now on a $120 jacket; then priced in hours
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 230, F, 260, { lit: 1, label: 'You', labelA: ramp(t, .6, .3) });
    const hr = ramp(t, at('hours') - .1, .4);
    shopPhone(c, 660, 720, 760, { priceA: 1 - hr });
    G.pill(c, 660, 773, '? hours', hr, 40, true);
    // thumb dot hovering toward the button
    const k = ease(ramp(t, 0, 3)), tx = lerp(330, 640, k), ty = lerp(1060, 1020, k) + Math.sin(t * 4) * 6;
    c.save(); c.fillStyle = 'rgba(255,255,255,.85)'; c.shadowColor = '#fff'; c.shadowBlur = 30;
    c.beginPath(); c.ellipse(tx, ty, 30, 38, -.3, 0, Math.PI * 2); c.fill(); c.restore();
    ex(c, ramp(t, 1.2, .3));
  });

  // S2 (L3): $20 an hour -> looks like six hours
  G.scene(S[1], S[2], (c, lt, t) => {
    jacket(c, W / 2, 560, 300, 1, 1);
    G.tag(c, W / 2, 790, '$120 jacket', 1, 26, '255,255,255');
    G.pill(c, W / 2, 920, '$20 / hour', ramp(t, at('twenty', 2) - .05, .3));
    const n = 6 * out(ramp(t, at('looks', 2) - .2, 1.2));
    hours(c, 150, 1150, n, 6, 120);
    G.tag(c, W / 2, 1220, n > 5.9 ? '6 hours?' : '', 1, 30, '255,255,255');
    ex(c);
  });

  // S3 (L4-L5): paid $20 vs kept $16 (a fifth to taxes, example)
  G.scene(S[2], S[3], (c, lt, t) => {
    const kTax = ease(ramp(t, at('fifth') - .1, 1.2));
    G.tag(c, W / 2, 400, kTax > 0 ? 'What you keep' : "What you're paid", 1, 28, '255,255,255');
    G.counter(c, W / 2, 540, lerp(20, 16, kTax), 170);
    G.tag(c, W / 2, 680, 'per hour', 1, 26);
    // the hour as a bar: a fifth slides off
    const x0 = 190, bw = 700, y = 900, h = 90;
    c.save(); c.fillStyle = 'rgba(255,255,255,.9)'; c.shadowColor = '#fff'; c.shadowBlur = 22;
    c.beginPath(); c.roundRect(x0, y - h, bw * .8, h, 12); c.fill(); c.restore();
    c.save(); c.globalAlpha = 1 - kTax * .65; c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.roundRect(x0 + bw * .8 + 8 + kTax * 40, y - h + kTax * 160, bw * .2 - 8, h, 12); c.fill(); c.restore();
    G.tag(c, x0 + bw * .9 + 40, y + 215, 'Taxes: 1/5', kTax, 24);
    G.tag(c, x0 + bw * .4, y + 60, 'Kept', ramp(t, at('keep') - .1, .3), 24);
    G.pill(c, W / 2, 1270, 'Out of what you keep', ramp(t, at('keep') - .1, .3) * (1 - kTax), 26, true);
    ex(c);
  });

  // S4 (L6-L7): the day: 8 paid hours + 1 unpaid hour of driving -> $128 / 9 = about $14
  G.scene(S[3], S[4], (c, lt, t) => {
    G.tag(c, W / 2, 390, 'Your workday', 1, 28, '255,255,255');
    const n = 8 * out(ramp(t, S[3] - .2, 1));
    hours(c, 100, 640, n, 8, 84, { gap: 12 });
    G.tag(c, 100 + 4 * 96 - 6, 700, '8 paid hours', 1, 22);
    const kd = ramp(t, at('drive') - .1, .5);
    hours(c, 100 + 8 * 96 + 8, 640, kd, 1, 84, { dimFrom: 0 });
    G.tag(c, 100 + 8 * 96 + 50, 560, 'Drive', kd, 22);
    G.pill(c, 100 + 8 * 96 + 50, 730, 'Unpaid', ramp(t, at('unpaid') - .1, .3), 22, true);
    const kn = ramp(t, at('nine') - .1, .4);
    G.pill(c, W / 2, 880, '$128 ÷ 9 hours', kn, 30);
    const kf = ramp(t, at('pays') - .1, .4);
    if (kf > 0) G.counter(c, W / 2, 1080, lerp(16, 14.22, ease(kf)), 150, { a: kf, label: '≈ per real hour' });
    ex(c);
  });

  // S5 (L8-L9): the jacket takes 8.4 hours: almost a full nine-hour day's take-home
  G.scene(S[4], S[5], (c, lt, t) => {
    jacket(c, W / 2, 500, 230, 1, 1);
    G.tag(c, W / 2, 680, '$120 at $14.22 an hour', 1, 24, '255,255,255');
    const n = 8.44 * out(ramp(t, at('takes') - .2, 1.6));
    hours(c, 100, 920, n, 9, 84, { gap: 12 });
    G.tag(c, 100 + 4.5 * 96 - 6, 980, 'Your 9-hour day', 1, 22);
    G.pill(c, W / 2, 780, n > 8.4 ? '8.4 hours' : (n > .1 ? n.toFixed(1) + ' hours' : ''), n > .1 ? 1 : 0, 30);
    const kk = ramp(t, at('everything') - .1, .4);
    G.pill(c, W / 2, 1160, '$120 of $128 a day', kk, 30, true);
    G.ring(c, W / 2, 900, ramp(t, at('ninehour') - .1, 1), 330);
    ex(c);
  });

  // S6 (L10): the button says one workday; the thumb stops and pulls back
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    const sw = ramp(t, at('workday') - .1, .35);
    G.spotlight(c, 660, F, .4 + sw * .6);
    G.pawn(c, 230, F, 260, { lit: 1, label: 'You' });
    shopPhone(c, 660, 720, 760, { btn: sw > .5 ? '1 workday' : 'Buy now', btnK: sw > 0 && sw < 1 ? .6 + .4 * Math.abs(1 - 2 * sw) : 1 });
    const back = ease(ramp(t, at('stop') - .15, .6)), tx = lerp(640, 470, back), ty = lerp(1020, 1080, back);
    c.save(); c.fillStyle = 'rgba(255,255,255,.85)'; c.shadowColor = '#fff'; c.shadowBlur = 30;
    c.beginPath(); c.ellipse(tx, ty, 30, 38, -.3, 0, Math.PI * 2); c.fill(); c.restore();
    G.ring(c, 660, 948, ramp(t, at('stop') - .05, 1), 240);
    G.headline(c, [['Price:', true], ['one workday', false]], 238, 70, ramp(t, at('workday') - .05, .35));
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
