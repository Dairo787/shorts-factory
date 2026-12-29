// WireFocus "Sold Out by Noon" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: a market table with forty cupcakes and a cash box; the costs take their bite; a $3 tag becomes $4.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(4), L(7), L(10), L(12), G.dur + .5];
  const EX = (c, a = 1) => G.tag(c, W / 2, 205, 'Example', a, 22, '200,200,200');

  // one cupcake outline: liner + dome; a alpha, lit 0..1, dashed = missing
  function cupcake(c, x, y, s, { a = 1, lit = 1, dashed = false } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineWidth = Math.max(2, s * .07); c.lineJoin = 'round';
    c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; if (lit > .5 && !dashed) { c.shadowColor = '#fff'; c.shadowBlur = 12 * lit; }
    if (dashed) c.setLineDash([s * .12, s * .1]);
    c.beginPath(); c.moveTo(x - s * .38, y - s * .45); c.lineTo(x + s * .38, y - s * .45); c.lineTo(x + s * .28, y); c.lineTo(x - s * .28, y); c.closePath(); c.stroke();
    c.beginPath(); c.arc(x, y - s * .45, s * .4, Math.PI, 0); c.stroke(); c.restore();
  }
  // tray of 50 (10 x 5); gone = how many have sold (0..50), from the last one backwards
  function tray(c, cx, y, gone, { a = 1, dashedGone = false } = {}) {
    for (let i = 0; i < 50; i++) { const col = i % 10, row = Math.floor(i / 10), x = cx + (col - 4.5) * 52, yy = y - row * 50;
      const sold = i >= 50 - gone; cupcake(c, x, yy, 40, { a: a * (sold ? (dashedGone ? .5 : 0) : 1), dashed: sold && dashedGone, lit: .9 }); }
  }
  function table(c, cx, w, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 12;
    c.beginPath(); c.moveTo(cx - w / 2, F - 220); c.lineTo(cx + w / 2, F - 220); c.moveTo(cx - w / 2 + 30, F - 220); c.lineTo(cx - w / 2 + 30, F); c.moveTo(cx + w / 2 - 30, F - 220); c.lineTo(cx + w / 2 - 30, F); c.stroke(); c.restore();
  }
  // price tag with a hole and string; text e.g. '$3'
  function priceTag(c, x, y, s, text, { a = 1, rot = -.12 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
    c.fillStyle = '#060606'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 20; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-s * .55, -s * .3); c.lineTo(s * .35, -s * .3); c.lineTo(s * .6, 0); c.lineTo(s * .35, s * .3); c.lineTo(-s * .55, s * .3); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(s * .36, 0, s * .06, 0, Math.PI * 2); c.stroke(); c.shadowBlur = 0;
    c.font = `800 ${s * .34}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, -s * .1, 2); c.restore();
  }
  // cash box with a counter on its front
  function cashBox(c, x, y, val, a = 1, label = 'Cash box') {
    if (a <= 0) return; G.box(c, x, y, 260, 150, '', { a });
    G.counter(c, x, y - 75, val, 62, { a }); G.tag(c, x, y + 40, label, a, 20);
  }
  // stacked money bar: costs part (grey) + kept part (white), scale px per dollar
  function moneyBar(c, x, y, costs, kept, k, { a = 1, under, px = 4.2, w = 150 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    const hc = costs * px * clamp(k), hk = kept * px * clamp(k * 1.3 - .3);
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(x - w / 2, y - hc, w, hc, 6); c.fill();
    if (hk > 0) { c.fillStyle = '#f4f4f4'; c.shadowColor = '#fff'; c.shadowBlur = 26; c.beginPath(); c.roundRect(x - w / 2, y - hc - hk, w, hk, 6); c.fill(); c.shadowBlur = 0; }
    if (k > .3) { G.tag(c, x, y - hc / 2 + 8, 'Costs $' + costs, clamp(k * 2 - .6), 20, '230,230,230'); if (hk > 0) G.tag(c, x, y - hc - hk - 24, 'Kept $' + kept, clamp(k * 2 - 1), 26, '255,255,255'); }
    if (under) G.tag(c, x, y + 44, under, 1, 22);
    c.restore();
  }

  // S1 (L1-L2): fifty cupcakes gone by noon; $150 in the cash box; it feels great, until you count what's yours
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); table(c, 600, 640);
    G.pawn(c, 170, F, 230, { lit: .85, label: 'You', labelA: ramp(t, 1, .3) });
    const sold = 50 * ease(ramp(t, .3, at('dollars') - .3));
    tray(c, 600, F - 270, Math.floor(sold));
    cashBox(c, 600, 560, 3 * Math.floor(sold));
    const ky = ramp(t, at('yours') - .15, .3);
    G.pill(c, 600, 330, 'Sold out by noon', ramp(t, at('noon') - .1, .3) * (1 - ky), 28, true);
    G.pill(c, 600, 330, "What's yours?", ky, 28);
    EX(c, ramp(t, 1.2, .3));
  });

  // S2 (L3-L4): costs eat $110 of the $150; you keep $40 (one tall bar; each cost turns grey as it is named)
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 170, F, 230, { lit: .7, label: 'You' });
    const x = 600, y0 = 1110, px = 4.0, w = 170;
    const ki = ramp(t, at('ingredients') - .2, .4), kb = ramp(t, at('boxes') - .2, .4), kt = ramp(t, at('table') - .2, .4), k30 = ramp(t, at('forty') - .2, .35);
    const seg = [[60, 'Ingredients $60', ki], [20, 'Boxes $20', kb], [30, 'Table fee $30', kt], [40, '', 0]];
    let y = y0;
    seg.forEach(([v, name, k], i) => { const h = v * px, top = i === 3;
      c.save(); c.fillStyle = top ? '#f4f4f4' : `rgba(255,255,255,${lerp(.92, .2, k)})`; if (top || k < .5) { c.shadowColor = '#fff'; c.shadowBlur = top ? 20 + 20 * k30 : 14; }
      c.beginPath(); c.roundRect(x - w / 2, y - h + 3, w, h - 6, 6); c.fill(); c.restore();
      if (name) G.tag(c, x + w / 2 + 30, y - h / 2 + 8, name, clamp(k * 2), 22, '255,255,255');
      y -= h; });
    G.counter(c, x, 330, 150 - 60 * (ki >= 1) - 20 * (kb >= 1) - 30 * (kt >= 1), 110, { label: 'Left in the box' });
    G.pill(c, x, y - 40, 'You keep $40', k30, 26);
    EX(c);
  });

  // S3 (L5-L7): back to that morning, the tag goes from $3 to $4; same fifty, same costs; the box holds $200
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c); table(c, 600, 640);
    G.pawn(c, 170, F, 230, { lit: .85, label: 'You' });
    const kf = ramp(t, at('four') - .15, .25);
    priceTag(c, 860, 520, 220, kf > .5 ? '$4' : '$3', { rot: lerp(-.12, .1, kf) });
    G.ring(c, 860, 520, ramp(t, at('four'), .8), 200);
    const ks = ramp(t, at('same') - .2, .4);
    tray(c, 600, F - 270, 0, { a: ks });
    G.tag(c, 600, F - 530, 'Same 50 · same $110 costs', ks, 22, '255,255,255');
    const kb = ramp(t, at('two') - .8, .3);
    cashBox(c, 430, 470, lerp(150, 200, ease(ramp(t, at('two') - .6, .7))), kb);
    EX(c);
  });

  // S4 (L8-L10): every extra dollar skips the cost pile: $90 instead of $40; more than doubled
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c);
    const y = 1120;
    moneyBar(c, 340, y, 110, 40, ramp(t, S[3], .8), { under: 'At $3', px: 3.0 });
    moneyBar(c, 740, y, 110, 90, ramp(t, at('every') - .2, .9), { under: 'At $4', px: 3.0 });
    G.ring(c, 740, y - 110 * 3 - 45 * 3, ramp(t, at('ninety'), .9), 200);
    G.headline(c, [['More than', true], ['doubled', false]], 340, 90, ramp(t, at('doubled') - .15, .35));
    EX(c, 1);
  });

  // S5 (L11-L12): only if buyers still want all fifty at $4; an empty table by noon hints they wanted more
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c); table(c, 600, 640);
    const ke = ramp(t, at('empty') - 1.2, .5);
    tray(c, 600, F - 270, Math.round(50 * ke), { dashedGone: true });
    priceTag(c, 860, 520, 180, '$4', { a: 1 - clamp(ke * 3) });
    G.pill(c, 600, 380, 'If all 50 still sell', ramp(t, at('only') - .1, .3) * (1 - ke), 28, true);
    // a clock at noon and a "Sold out" sign on the empty table
    const kc = clamp(ke * 2 - 1); c.save(); c.globalAlpha *= kc; c.strokeStyle = '#fff'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 18;
    c.beginPath(); c.arc(860, 520, 80, 0, Math.PI * 2); c.moveTo(860, 520); c.lineTo(860, 462); c.stroke(); c.restore();
    G.tag(c, 860, 640, '12:00', kc, 22, '255,255,255');
    G.pill(c, 600, 840, 'Sold out', ramp(t, at('empty') - .15, .3), 30);
    G.tag(c, 600, 380, 'Buyers wanted more', ramp(t, at('empty'), .4), 24, '255,255,255');
  });

  // S6 (L13): the early sellout may have been a discount
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c); table(c, 600, 640);
    G.spotlight(c, 600, F - 220, .6);
    G.pawn(c, 170, F, 230, { lit: 1, label: 'You' });
    tray(c, 600, F - 270, 50, { dashedGone: true, a: .7 });
    const kd = ramp(t, at('discount') - .1, .35);
    priceTag(c, 600, 600, 220, '$3', { rot: -.08, a: 1 - clamp(kd * 1.5) });
    // stamp across the tag
    if (kd > 0) { c.save(); c.globalAlpha *= clamp(kd * 2); c.translate(600, 600); c.rotate(-.12); c.scale(lerp(1.4, 1, out(kd)), lerp(1.4, 1, out(kd)));
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.shadowColor = '#fff'; c.shadowBlur = 20; c.beginPath(); c.roundRect(-170, -38, 340, 76, 10); c.stroke();
      c.font = '800 46px "Inter Tight"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('DISCOUNT', 0, 3); c.restore(); }
    G.headline(c, [['Sold out', true], ['A discount?', false]], 370, 84, ramp(t, at('winning') - .1, .35));
    EX(c, 1);
  }, { push: .07 });

  G.overlay((c, t) => G.captions(c, t));
})();
