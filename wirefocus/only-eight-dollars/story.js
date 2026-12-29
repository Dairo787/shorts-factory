// WireFocus "Only Eight Dollars" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: a pile of small receipts from your pocket, which becomes a monthly bill, then a deposit receipt.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(5), L(7), L(9), L(13), G.dur + .5];
  // example receipts (ledger E01): sum 65.00
  const R = [['Snack', '$4.00'], ['Coffee', '$6.50'], ['Lunch', '$12.00'], ['Fries', '$8.00'], ['Charger', '$14.00'], ['Game', '$9.50'], ['Candle', '$11.00']];

  // a paper receipt: w x h, zigzag bottom, item name and amount; rot radians; lit 0..1
  function receipt(c, x, y, w, h, item, amt, { a = 1, lit = 1, rot = 0, size = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot);
    c.fillStyle = '#070707'; c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = 3; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 18 * lit; }
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2);
    const n = 6; for (let i = 1; i <= n; i++) c.lineTo(w / 2 - (w / n) * (i - .5), h / 2 - (i % 2 ? 0 : 10) - 10 * ((i + 1) % 2 ? 0 : 1)), c.lineTo(w / 2 - (w / n) * i, h / 2);
    c.lineTo(-w / 2, -h / 2); c.closePath(); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = `rgba(255,255,255,${lerp(.25, .5, lit)})`;
    for (let i = 0; i < 3; i++) c.fillRect(-w * .36, -h * .3 + i * h * .1, w * (i === 1 ? .5 : .72), 3);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (item) { c.font = `600 ${Math.round(22 * size)}px Inter`; c.fillStyle = `rgba(255,255,255,${lerp(.5, .9, lit)})`; c.fillText(item.toUpperCase(), 0, h * .08); }
    if (amt) { c.font = `800 ${Math.round(34 * size)}px "Inter Tight"`; c.fillStyle = `rgba(255,255,255,${lerp(.55, 1, lit)})`; c.fillText(amt, 0, h * .28); }
    c.restore();
  }
  // a crumpled receipt (small, rotated, no text)
  const crumple = (c, x, y, s, rot, a = 1, lit = .8) => receipt(c, x, y, s, s * 1.2, '', '', { a, lit, rot });
  // the counter top the receipts land on
  function counter(c, x, w, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 14;
    c.beginPath(); c.moveTo(x - w / 2, F - 240); c.lineTo(x + w / 2, F - 240); c.moveTo(x - w / 2 + 30, F - 240); c.lineTo(x - w / 2 + 30, F); c.moveTo(x + w / 2 - 30, F - 240); c.lineTo(x + w / 2 - 30, F); c.stroke(); c.restore();
  }
  // savings account card: title, balance; lit 0..1
  function account(c, x, y, bal, { a = 1, lit = 1, w = 380 } = {}) {
    if (a <= 0) return; G.box(c, x, y, w, 210, '', { a, lit });
    G.tag(c, x, y - 150, 'Savings: own place', a * lerp(.5, 1, lit), 22, '255,255,255');
    G.counter(c, x, y - 75, bal, 78, { a: a * lerp(.45, 1, lit) });
  }
  const pile = (c, cx, y, a, k = 1) => {           // seven crumpled receipts settling on the counter, k 0..1 fall progress
    for (let i = 0; i < 7; i++) { const kk = out(clamp(k * 1.6 - i * .09)); const px = cx + (i - 3) * 44 + (i % 2 ? 12 : -10), py = lerp(y - 520 - i * 30, y - 34 - (i % 3) * 22, kk);
      crumple(c, px, py, 70, (i - 3) * .35 + kk * (i % 2 ? .4 : -.3), a * clamp(k * 6 - i * .5)); }
  };
  const EX = (c, a) => G.tag(c, W / 2, 205, 'Example', a, 22, '200,200,200');

  // S1 (L1-L2): pocket emptied, receipts hit the counter; none over $15
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); counter(c, 680, 520);
    G.pawn(c, 230, F, 250, { lit: .75, label: 'You', labelA: ramp(t, 1, .3) });
    pile(c, 680, F - 240, 1, ramp(t, 0, at('counter') + .4));
    const k15 = ramp(t, at('fifteen') - .15, .3);
    G.pill(c, 680, 560, 'None over $15', k15, 30, true);
    EX(c, k15);
  });

  // S2 (L3-L5): snack Monday, charger Thursday; only $8 at the register; savings for your own place still $0
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 200, F, 230, { lit: .7, label: 'You' });
    const kr = 1 - ramp(t, at('savings') - .4, .4);
    const k1 = out(ramp(t, at('snack') - .2, .4)), k2 = out(ramp(t, at('charger') - .2, .4));
    receipt(c, 520, 560, 220, 300, 'Snack · Mon', '$4.00', { a: k1 * kr, rot: -.08 });
    receipt(c, 800, 600, 220, 300, 'Charger · Thu', '$14.00', { a: k2 * kr, rot: .07 });
    const k8 = ramp(t, at('register') - .2, .4) * kr;
    G.box(c, 660, 1000, 300, 150, '', { a: k8 });
    G.counter(c, 660, 922, 8, 64, { a: k8 * ramp(t, at('eight') - .4, .3) });
    G.tag(c, 660, 830, 'Register', k8, 20);
    G.pill(c, 660, 1090, 'Only $8', ramp(t, at('only') - .1, .3) * kr, 28, true);
    const ka = ramp(t, at('savings') - .3, .4);
    account(c, 660, 860, 0, { a: ka, lit: .45 });
    G.pill(c, 660, 1000, 'Still $0', ramp(t, at('zero') - .15, .3), 28);
    EX(c, Math.max(k1, ka) * .9);
  });

  // S3 (L6-L7): laid side by side: $65 in a week; about $280 a month
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c);
    const kl = ramp(t, at('laid') - .1, .9);
    R.forEach(([it, amt], i) => { const k = out(clamp(kl * 2 - i * .15)); const row = i < 4 ? 0 : 1, col = row ? i - 4 : i;
      const x = row ? 300 + col * 240 : 180 + col * 240, y = row ? 900 : 620;
      receipt(c, x, lerp(y + 80, y, k), 200, 240, it, amt, { a: k, lit: .8, size: .9 }); });
    const k65 = ramp(t, at('sixtyfive') - .2, .3), km = ramp(t, at('month') - .5, .3);
    G.counter(c, W / 2, 300, lerp(0, 65, ease(ramp(t, at('sixtyfive') - .3, .8))), 110, { a: k65 * (1 - km), label: 'One week' });
    G.counter(c, W / 2, 300, lerp(65, 280, ease(ramp(t, at('two') - .1, 1.4))), 110, { a: km, label: 'About a month' });
    EX(c, 1);
  });

  // S4 (L8-L9): the pile becomes one monthly bill you never agreed to; it gets paid before your own place
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c);
    const km = ease(ramp(t, at('pile', 2) - .2, 1));
    for (let i = 0; i < 7; i++) crumple(c, lerp(180 + i * 120, 540, km), lerp(760, 620, km), 80, (i - 3) * .3 * (1 - km), 1 - km);
    receipt(c, 540, 600, lerp(160, 420, km), lerp(200, 560, km), 'Monthly bill', '$280', { a: km, lit: 1, size: 1.4 });
    G.pill(c, 540, 255, 'Never agreed to', ramp(t, at('agreed') - .1, .3), 30, true);
    const kp = ramp(t, at('paid') - .2, .4);
    account(c, 540, 1130, 0, { a: kp, lit: .4 });
    G.tag(c, 540, 1180, 'Paid last', ramp(t, at('last') - .1, .3), 26, '255,255,255');
    EX(c, 1);
  });

  // S5 (L10-L13): put it back; open the bank app; move the exact price; every time, move the eight
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c);
    const build = ramp(t, S[4], S[5] - S[4]);
    G.spotlight(c, 220, F, .3 + build * .7);
    G.pawn(c, 220, F, 240, { lit: lerp(.75, 1, build), label: 'You' });
    // shelf, item goes back on it
    const ksh = 1 - ramp(t, at('open') - .5, .3);
    c.save(); c.globalAlpha *= ksh; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(500, 620); c.lineTo(900, 620); c.stroke(); c.restore();
    const kb = ease(ramp(t, at('back') - .8, .9));
    G.box(c, lerp(380, 700, kb), lerp(980, 618, kb), 160, 130, '$8 buy', { a: ksh, lit: 1, size: 26 });
    G.tag(c, 700, 440, 'Back on the shelf', ramp(t, at('back') - .1, .3) * ksh, 22, '255,255,255');
    // bank app + savings account; deposits of $8
    const kp = ramp(t, at('open') - .15, .4);
    G.phone(c, 460, 760, 300, { a: kp, glowScreen: 1, text: '$8' });
    G.tag(c, 460, 580, 'Bank app', kp, 20);
    const d1 = ramp(t, at('move') - .1, .8), d2 = ramp(t, at('move', 2) - .1, .6), d3 = ramp(t, at('eight', 3) - .1, .6);
    const bal = 8 * (d1 >= 1) + 8 * (d2 >= 1) + 8 * (d3 >= 1);
    account(c, 790, 1000, bal, { a: kp, lit: lerp(.5, 1, clamp(bal / 24)), w: 330 });
    [d1, d2, d3].forEach(d => { if (d > 0 && d < 1) { const e = ease(d); cashFly(c, lerp(460, 790, e), lerp(760, 760, e) - Math.sin(e * Math.PI) * 120); } });
    G.pill(c, 790, 1060, 'Paid first', ramp(t, at('first') - .1, .3) * (1 - ramp(t, at('every', 2) - .3, .3)), 26, true);
    G.pill(c, 620, 330, 'Every time', ramp(t, at('every', 2) - .1, .3), 30);
    G.ring(c, 790, 900, ramp(t, at('eight', 3), .9), 240);
  }, { push: .08 });
  function cashFly(c, x, y) { G.cash(c, x, y + 40, 110, 1, { lit: 1 }); }

  // S6 (L14): the first receipt you keep says deposit
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    G.spotlight(c, 220, F, 1);
    G.pawn(c, 220, F, 240, { lit: 1, label: 'You' });
    const kr = out(ramp(t, at('receipt') - .3, .9));
    receipt(c, 680, lerp(1100, 820, kr), 300, lerp(60, 420, kr), 'Savings', '+$8.00', { a: clamp(kr * 3), lit: 1, size: 1.2 });
    const kd = ramp(t, at('deposit') - .1, .35);
    G.headline(c, [['Deposit', false]], 380, 130, kd);
    G.ring(c, 680, 820, ramp(t, at('deposit'), 1), 300);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
