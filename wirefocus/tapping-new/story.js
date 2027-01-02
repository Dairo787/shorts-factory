// WireFocus "Why Tapping Feels Free", rich version. Running object: a $1,000 TV, paid in twenties or by a tap.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, desk, monitor, plate, shot, path, sparks } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  // ---------- small props ----------
  const bill = (c, x, y, w, { lit = 1, r = 0, a = 1 } = {}) => put(c, x, y, c => { rect(c, -w / 2, -w * .24, w, w * .48, lit, { fill: grey(lit > .8 ? .92 : .08), r: 6 }); disc(c, 0, 0, w * .14, null, lit > .8 ? 0 : lit, 3); text(c, 0, 0, '$20', w * .2, lit, { dark: lit > .8 }); }, { r, a });
  const stack = (c, x, y, n, w = 150, lit = 1) => { for (let i = 0; i < n; i++) rect(c, x - w / 2 + (i % 2) * 4, y - 14 - i * 11, w, 12, lit, { fill: grey(.75 * lit), r: 3, lw: 2 }); };
  const phone = (c, x, y, h, { lit = 1, on = 0, txt } = {}) => { rect(c, x - h * .27, y - h / 2, h * .54, h, lit, { fill: grey(.04 + .1 * on), r: h * .09, lw: 5 }); if (txt) text(c, x, y, txt, h * .15, 1); };
  function shop(c, t, far) {
    far(.35, c => { for (let r = 0; r < 3; r++) { seg(c, [[-200, 330 + r * 230], [1300, 330 + r * 230]], .16, 5); for (let i = 0; i < 7; i++) rect(c, -140 + i * 190, 190 + r * 230, 140, 130, .14, { fill: '#080808', lw: 3 }); } });
    lamp(c, 540, 150, { on: 1, top: -400, w: 420, toY: F, a: .08 });
  }
  const counter = (c, x = 540) => { rect(c, x - 300, F - 200, 600, 200, .7, { r: 8 }); rect(c, x - 320, F - 222, 640, 26, .85, { r: 6 }); };
  const tv = (c, x, y, s = 1, lit = 1) => put(c, x, y, c => { rect(c, -150, -190, 300, 180, lit, { fill: grey(.14), r: 10, lw: 6 }); seg(c, [[-70, 0], [70, 0]], lit, 8); seg(c, [[0, -10], [0, 0]], lit, 8); seg(c, [[-100, -60], [-40, -150]], .5, 5); rect(c, -80, -132, 160, 60, lit, { fill: '#0a0a0a', r: 8 }); text(c, 0, -102, '$1,000', 40, 1); }, { s });
  const ghostBills = (c, t, x0, y0, x1, y1, a) => { if (a <= 0) return; for (let i = 0; i < 6; i++) { const k = (t * .8 + i / 6) % 1; bill(c, lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 180, 110, { r: Math.sin(i + k * 4) * .3, a: a * Math.sin(k * Math.PI) * 1.6 }); } };

  // S1: "Counting out a thousand dollars in twenties would make you wince."
  shot(0, L(1), [[0, 540, 780, 1], [at('twenties'), 540, 800, 1.04], [L(1), 540, 770, 1.05]], (c, t, far) => {
    shop(c, t, far);
    const n = Math.round(50 * ease(ramp(t, -.15, at('twenties') + .4))), w = ramp(t, at('wince') - .1, .25);
    fig(c, 800, F - 120, 400, { lit: .45, tie: true }); counter(c); tv(c, 790, F - 222, .9);
    stack(c, 520, F - 222, Math.ceil(n / 4), 170);
    const k = (t * 3.2) % 1, dealing = t < at('wince') - .15;
    if (dealing) bill(c, lerp(330, 520, k), F - 420 + k * k * 120 - Math.sin(k * Math.PI) * 60, 130, { r: (k - .5) * .4 });
    fig(c, 250 - 10 * w, F + 10, 460, { lit: 1, lean: -.13 * w + .04 * (1 - w), squash: 1 - .09 * pulse(t, at('wince') - .1, .6), side: true, armR: mix([.4, -.02 + .06 * Math.sin(t * 20) * dealing], [.0, -.42], w), armL: w > .5 ? [.1, -.4] : [.36, .04] });
    text(c, 540, 400, '$' + (n * 20).toLocaleString('en-US'), 150, 1); text(c, 540, 500, n + ' TWENTIES', 40, .7);
    if (w > 0) for (const [dx, dy] of [[-90, -10], [-70, -70], [-20, -100]]) seg(c, [[210 + dx * .8, F - 430 + dy * .8], [210 + dx * 1.35, F - 430 + dy * 1.35]], w, 7);
  });

  // S2: "Tapping your phone for the same thousand barely registers."
  shot(L(1), L(2), [[L(1), 540, 800, 1.1], [at('thousand'), 570, 790, 1.04], [L(2), 540, 780, 1.08]], (c, t, far) => {
    shop(c, t, far);
    const tap = at('phone') + .15, k = ease(ramp(t, tap - .35, .35)), go = ease(ramp(t, at('thousand'), .8));
    fig(c, 830, F - 120, 400, { lit: .45, tie: true }); counter(c);
    rect(c, 540, F - 310, 90, 88, .8, { r: 10 }); tv(c, lerp(770, 420, go), F - 222 - Math.sin(go * Math.PI) * 140, .9);
    const h = [lerp(.25, .52, k), lerp(0, -.12, k)];
    fig(c, 190, F + 10, 460, { lit: 1, side: true, armR: h, squash: 1 + .02 * pulse(t, at('barely'), .6) });
    const [hx, hy] = hand(190, F + 10, 460, 1, h); phone(c, hx + 25, hy - 30, 120, { on: t > tap ? 1 : 0 });
    const r = ramp(t, tap, .8); if (r > 0) G.ring(c, 585, F - 270, r, 200);
    if (t > tap) plate(c, 540, 500, 'BEEP', ramp(t, tap, .25), { size: 90 });
    text(c, 540, 380, '$1,000', 130, ramp(t, at('thousand') - .1, .2));
    const q = ramp(t, at('barely'), .4); if (q > 0) { rect(c, 290, 590, 500, 30, .6, { r: 15 }); rect(c, 290, 590, 30 + 20 * pulse(t, at('registers'), .6), 30, null, { fill: grey(1), r: 15 }); text(c, 540, 660, 'FEELING', 34, .7 * q); }
  }, { arrive: 'right' });

  // S3: "When you pay with cash, you watch your money leave. The stack in your hand gets thinner, and you feel it."
  shot(L(2), L(4), [[L(2), 540, 780, 1], [at('watch'), 570, 790, 1.06], [at('stack'), 530, 800, 1.1], [at('feel'), 525, 780, 1.12], [L(4), 525, 775, 1.13]], (c, t, far) => {
    shop(c, t, far);
    const give = [at('pay'), at('cash'), at('watch'), at('money'), at('leave'), at('stack'), at('hand'), at('thinner')];
    const gone = give.reduce((a, g) => a + ramp(t, g, .4), 0), ow = pulse(t, at('feel') - .05, .8);
    counter(c, 700); fig(c, 900, F - 120, 380, { lit: .45, tie: true, armL: [-.3, .05] });
    give.forEach((g, i) => { const k = ramp(t, g, .45); if (k > 0) bill(c, lerp(470, 700, ease(k)), lerp(F - 330, F - 245 - i * 12, k) - Math.sin(k * Math.PI) * 130, 120, { r: (1 - k) * .4, lit: k < 1 ? 1 : .6 }); });
    fig(c, 240, F + 10, 470, { lit: 1, side: true, lean: .02 - .12 * ow, armR: [.45, -.08], armL: [.34, -.05] });
    stack(c, 470, F - 210, Math.round(15 - gone * 1.6), 150);
    const th = ramp(t, at('thinner'), .3) * (1 - ramp(t, at('feel'), .3)); if (th > 0) { seg(c, [[575, F - 260], [590, F - 260], [590, F - 210], [575, F - 210]], th, 6); }
    if (ow > 0) { sparks(c, 470, F - 240, ramp(t, at('feel') - .05, .7), 11, 190); plate(c, 430, 540, 'OUCH', ramp(t, at('feel'), .25), { size: 80 }); }
  }, { arrive: 'left' });

  // S4: "But when you tap, nothing in your hand changes. The money still leaves."
  shot(L(4), L(6), [[L(4), 540, 780, 1], [at('hand', 2), 530, 800, 1.08], [at('money', 2), 560, 740, 1.08], [L(6), 560, 730, 1.1]], (c, t, far) => {
    shop(c, t, far);
    const tap = at('tap'), leave = at('money', 2) - .05, k = ease(ramp(t, leave, 1)), hl = pulse(t, at('nothing'), 1.6);
    rect(c, 500, 330, 470, 330, .8, { fill: '#080808', r: 24, lw: 6 }); text(c, 735, 390, 'YOUR BALANCE', 34, .7);
    text(c, 735, 500, '$' + Math.round(lerp(1000, 0, k) / 10) * 10 === '$0' ? '$0' : '$' + (Math.round(lerp(1000, 0, k) / 10) * 10).toLocaleString('en-US'), 104, 1);
    rect(c, 540, 580, 390, 34, .5, { r: 12 }); if (k < 1) rect(c, 546, 586, 378 * (1 - k), 22, null, { fill: grey(1), r: 8 });
    const h = [.42, -.18]; fig(c, 270, F + 10, 470, { lit: 1, side: true, armR: h, lean: .04 * pulse(t, tap - .1, .4) });
    const [hx, hy] = hand(270, F + 10, 470, 1, h); phone(c, hx + 30 + 40 * pulse(t, tap - .1, .4), hy - 20, 150, { on: 1 });
    rect(c, 600, F - 260, 100, 100, .6, { r: 10 }); desk(c, 680, F, 320, 160, .6); G.ring(c, 640, F - 220, ramp(t, tap, .8), 170);
    if (hl > 0) { c.save(); c.setLineDash([14, 10]); disc(c, hx + 20, hy - 20, 110, null, hl, 5); c.restore(); }
    for (let i = 0; i < 6; i++) { const q = ramp(t, leave + i * .14, .7); if (q > 0 && q < 1) bill(c, lerp(700, 1140, q), 640 + Math.sin(q * 5 + i) * 40 + i * 30, 120, { r: q * .6, a: 1 - q * q }); }
  }, { arrive: 'right' });

  // S5: "Your brain doesn't feel it the same way. And when paying hurts less, people pay more."
  const gauge = (c, x, y, v, label) => { c.save(); c.strokeStyle = grey(.6); c.lineWidth = 12; c.beginPath(); c.arc(x, y, 165, Math.PI, 2 * Math.PI); c.stroke(); c.restore(); const a = Math.PI * (1.04 + .92 * v); seg(c, [[x, y], [x + Math.cos(a) * 140, y + Math.sin(a) * 140]], 1, 10); disc(c, x, y, 20, grey(1)); text(c, x, y + 56, label, 44, .9); };
  shot(L(6), L(8), [[L(6), 540, 760, 1.02], [at('way'), 540, 740, 1.08], [at('people'), 540, 770, 1], [L(8), 540, 760, 1.06]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); win(c, 820, 900, 190, 170, { p: .6, lit: .25 }); });
    const more = ramp(t, at('people') - .1, .3);
    if (more < 1) { c.save(); c.globalAlpha = 1 - more; text(c, 540, 300, 'HOW MUCH IT STINGS', 46, .9); gauge(c, 300, 640, lerp(0, .9, back(ramp(t, at('feel', 2) - .3, .5))), 'CASH'); gauge(c, 780, 640, .06 + .1 * pulse(t, at('same', 2), .6) + .03 * Math.sin(t * 8), 'TAP'); c.restore(); }
    if (more > 0) { desk(c, 720, F, 460, 150, .7); const n = [at('people') - .05, at('pay', 2) - .1, at('pay', 2) + .15, at('more') - .05, at('more') + .25];
      n.forEach((s, i) => { const k = ramp(t, s, .35); if (k > 0) { const y = F - 150 - 112 - i * 118 - (1 - out(k)) * 500; rect(c, 640 - (i % 2) * 24 + 10, y, 180, 112, 1, { fill: grey(.1), r: 8 }); seg(c, [[740 - (i % 2) * 24, y], [740 - (i % 2) * 24, y + 112]], .7, 10); text(c, 690 - (i % 2) * 24, y + 60, '$', 50, 1); } });
      text(c, 300, 450, 'HURTS LESS', 50, ramp(t, at('less') - .2, .3)); text(c, 300, 530, 'PAY MORE', 70, ramp(t, at('more') - .1, .2)); }
    const h = more > .5 ? [.42, -.15 - .1 * pulse(t, at('more'), .6)] : [.12, -.45]; fig(c, 290, F, 440, { lit: 1, side: true, armR: t > at('brain') - .1 ? h : null, lean: .03 * Math.sin(t * 2) });
  }, { arrive: 'up' });

  // S6: "In one experiment, people bid on the exact same basketball tickets. The ones told to pay by card offered about twice as much..."
  const ticket = (c, x, y, k = 1) => put(c, x, y, c => { rect(c, -150, -70, 300, 140, 1, { fill: grey(.9), r: 14 }); c.strokeStyle = '#0a0a0a'; c.lineWidth = 5; c.beginPath(); c.arc(-85, 0, 40, 0, 7); c.moveTo(-125, 0); c.lineTo(-45, 0); c.moveTo(-85, -40); c.lineTo(-85, 40); c.stroke(); text(c, 45, -18, 'TICKETS', 40, 0, { dark: true }); text(c, 45, 28, 'SAME SEATS', 24, 0, { dark: true }); }, { s: k });
  shot(L(8), L(10), [[L(8), 540, 720, 1.12], [at('basketball'), 540, 700, 1.16], [at('card') - .2, 540, 780, 1], [at('twice'), 540, 760, 1.04], [L(10), 540, 760, 1.06]], (c, t, far) => {
    far(.4, c => { for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) disc(c, -100 + i * 130 + r * 55, 900 + r * 70, 26, '#0c0c0c', .16, 3); });
    lamp(c, 540, 140, { on: 1, top: -400, w: 420, toY: F, a: .08 });
    ticket(c, 540, 380 + 6 * Math.sin(t * 2), lerp(.6, 1, back(ramp(t, at('one', 1) - .1, .4))) * (1 + .12 * pulse(t, at('tickets'), .5)));
    const up = out(ramp(t, at('bid') - .15, .35)), card = ease(ramp(t, at('card') - .2, 1.3)), cash = ease(ramp(t, at('cash', 2) - .6, .6));
    const bar = (x, h, name, lit) => { rect(c, x - 80, F - 20 - h, 160, h, lit, { fill: grey(lit * .7), r: 10 }); text(c, x, F - 60 - h, name, 48, 1); };
    const tb = ramp(t, at('card') - .25, .3); if (tb > 0) { bar(390, Math.max(10, 220 * clamp(tb * .6 + cash * .4)), 'CASH', .45); bar(690, Math.max(10, 220 * tb * .6 + 308 * card), 'CARD', 1); }
    for (const [x, lit, s, d] of [[170, .55, -1, 0], [910, 1, 1, .2]]) { const u = ramp(t, at('bid') - .15 + d, .3), h = [-s * .04, lerp(0, -.6, u) - (s > 0 ? .08 * card : 0)]; fig(c, x, F, 390, { lit, side: false, armL: s > 0 && u > 0 ? h : null, armR: s < 0 && u > 0 ? h : null });
      if (u > 0) { const [hx, hy] = hand(x, F, 390, -s, h); disc(c, hx, hy - 48, 48, grey(.08), lit, 5); text(c, hx, hy - 48, s > 0 ? 'C' : '$', 46, lit); } }
    const x2 = ramp(t, at('twice') - .05, .25); if (x2 > 0) plate(c, 690, 560, '≈ 2×', x2, { size: 100 });
  }, { arrive: 'zoom', fx: 540, fy: 700 });

  // S7: "Bigger reviews find the pull is real, but usually much smaller than that."
  shot(L(10), L(11), [[L(10), 540, 760, 1], [at('real'), 500, 760, 1.08], [L(11), 600, 760, 1.12]], (c, t, far) => {
    far(.35, c => { for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) rect(c, -150 + i * 115, 200 + r * 190 + ((i * 3) % 4) * 12, 60, 160, .14, { fill: '#080808', lw: 3, r: 3 }); });
    desk(c, 540, F, 900, 170, .7);
    for (let i = 0; i < 9; i++) { const k = ramp(t, at('bigger') - .1 + i * .11, .3); if (k > 0) rect(c, 150 + (i % 3) * 8, F - 192 - i * 24 - (1 - out(k)) * 300, 250, 22, .8, { r: 4 }); }
    text(c, 285, F - 470, 'BIG REVIEWS', 40, ramp(t, at('reviews') - .2, .3));
    const sh = ease(ramp(t, at('smaller') - .15, .7)), h = lerp(480, 190, sh);
    rect(c, 700, F - 192 - h, 170, h, 1, { fill: grey(.8), r: 10 }); c.save(); c.setLineDash([16, 12]); rect(c, 700, F - 672, 170, 480, .45, { fill: null, r: 10 }); c.restore();
    text(c, 785, 580, 'THE PULL', 44, 1); const re = ramp(t, at('real') - .05, .25); if (re > 0) plate(c, 400, 480, 'REAL', re, { size: 80 });
    const sm = ramp(t, at('smaller'), .25); if (sm > 0) plate(c, 540, 300, 'BUT SMALLER', sm, { size: 70, dark: true });
  }, { arrive: 'left' });

  // S8: "Think about your own week. The coffee you tapped. The food delivery. The subscription you forgot you had. None of it felt like spending."
  const STOP = [300, 1200, 2100], taps = [at('coffee'), at('delivery'), at('subscription')];
  const cup = (c, x, y) => { rect(c, x - 45, y - 110, 90, 110, 1, { fill: grey(.85), r: 10 }); rect(c, x - 54, y - 130, 108, 22, 1, { r: 6 }); seg(c, [[x - 12, y - 145], [x + 4, y - 170], [x - 10, y - 195]], .6, 5); };
  shot(L(11), L(16), [[L(11), 540, 790, .95], [at('coffee') - .1, 540, 780, 1.08], [at('food'), 1440, 780, 1.08], [at('subscription'), 2340, 780, 1.06], [at('forgot') + .2, 2340, 770, 1.12], [at('none') - .25, 2340, 770, 1.1], [at('none') + .35, 1500, 760, .4], [L(16), 1500, 760, .41]], (c, t, far) => {
    far(.25, c => { for (let i = 0; i < 14; i++) rect(c, -700 + i * 330, 380 + (i % 3) * 90, 250, 1000, .12, { fill: '#080808', lw: 3 }); });
    // cafe, door, sofa
    rect(c, 560, 760, 400, 60, .8, { r: 10 }); text(c, 760, 790, 'COFFEE', 44, .9); rect(c, 600, F - 200, 320, 200, .6, { r: 8 }); cup(c, 690, F - 200);
    rect(c, 1580, 640, 270, 690, .5, { r: 8 }); disc(c, 1810, 1000, 10, grey(.7)); const d = ramp(t, at('food'), .5); rect(c, 1480 + 60 * (1 - d), F - 190, 220, 190, 1, { fill: grey(.08), r: 14 }); text(c, 1590 + 60 * (1 - d), F - 95, 'FOOD', 52, 1);
    rect(c, 2430, 560, 350, 280, .9, { fill: grey(.08), r: 20 }); text(c, 2605, 640, 'STREAMING', 44, .9); path(c, [[2575, 690], [2575, 780], [2655, 735]], true); c.fillStyle = grey(.9); c.fill(); text(c, 2605, 890, 'RENEWS MONTHLY', 30, .6);
    const web = 1 - ramp(t, at('forgot'), .5) * .3; R.web(c, 2430, 560, 130, web);
    STOP.forEach((x, i) => { const k = pulse(t, taps[i], .6), h = [.4, -.14 - .06 * k]; fig(c, x, F, 420, { lit: 1, side: true, armR: h, lean: .04 * k }); const [hx, hy] = hand(x, F, 420, 1, h); phone(c, hx + 28, hy - 20, 130, { on: t > taps[i] ? 1 : .2, txt: t > taps[i] + .1 ? 'OK' : '' }); G.ring(c, hx + 28, hy - 20, ramp(t, taps[i], .8), 190);
      const q = ramp(t, taps[i] + .15, .8); if (q > 0) coin(c, x + 90 + 40 * q, hy - 100 - 320 * out(q), 44, { a: 1 - q * .4 }); });
    const no = ramp(t, at('felt') - .1, .3); if (no > 0) text(c, 1440, 130, 'FELT LIKE NOTHING', 130, no);
    const wk = ramp(t, at('think') - .05, .3) * (1 - ramp(t, at('coffee'), .3)); if (wk > 0) text(c, 540, 420, 'YOUR WEEK', 90, wk);
  }, { arrive: 'down' });

  // S9: "That's how money disappears without a single big mistake."
  shot(L(16), L(17), [[L(16), 540, 770, 1], [at('disappears'), 540, 760, 1.06], [L(17), 540, 780, 1.16]], (c, t, far) => {
    far(.35, c => { win(c, 80, 300, 300, 330, { p: .6, lit: .25 }); }); lamp(c, 700, 250, { on: .8, top: -400, w: 330, toY: F, a: .08 });
    desk(c, 680, F, 500, 200, .7); const n = [0, 1, 2, 3, 4, 5, 6, 7];
    const left = 1 - ramp(t, at('money', 3) - .1, at('mistake') - at('money', 3) + .3);
    rect(c, 540, F - 590, 280, 390, .85, { fill: grey(.05), r: 40, lw: 7 }); rect(c, 570, F - 625, 220, 36, .85, { r: 8 }); for (let i = 0; i < Math.round(left * 12); i++) coin(c, 590 + (i % 4) * 60 + (Math.floor(i / 4) % 2) * 12, F - 240 - Math.floor(i / 4) * 66, 30);
    n.forEach(i => { const q = ramp(t, at('money', 3) + i * .2, .8); if (q > 0 && q < 1) coin(c, 680 + Math.sin(i * 2) * 260 * q, F - 630 - 270 * q, 30, { a: 1 - q }); });
    fig(c, 240, F, 430, { lit: 1, side: true, armR: left < .15 ? [.1, -.45] : null, lean: -.05 * ramp(t, at('mistake'), .3) });
    const z = ramp(t, at('single') - .1, .3); if (z > 0) { text(c, 540, 330, 'NO BIG MISTAKE', 74, z); text(c, 540, 420, 'just small taps', 40, .7 * z); }
  }, { arrive: 'right' });

  // S10: "You don't have to go back to cash."
  shot(L(17), L(18), [[L(17), 540, 780, 1.1], [L(18), 540, 780, 1.02]], (c, t, far) => {
    shop(c, t, far); const k = ease(ramp(t, at('back') - .1, .6)), h = [.4, -.16];
    counter(c, 720); stack(c, lerp(470, 700, k), F - 222, 12, 170, lerp(1, .35, k));
    fig(c, 250, F + 10, 460, { lit: 1, side: true, armR: h }); const [hx, hy] = hand(250, F + 10, 460, 1, h); phone(c, hx + 30, hy - 20, 150, { on: 1 });
    const q = ramp(t, at('cash', 3) - .15, .25); if (q > 0) plate(c, 540, 450, 'KEEP THE TAP', q, { size: 76 });
  }, { arrive: 'left' });

  // S11: "Picture the bills leaving your hand before you tap. If it still feels worth it, buy it." First picture again, one change.
  shot(L(18), G.dur + 1, [[L(18), 540, 780, 1], [at('hand', 3), 520, 800, 1.08], [at('worth'), 560, 790, 1.04], [G.dur + .5, 540, 780, 1.1]], (c, t, far) => {
    shop(c, t, far); const buy = at('buy') - .05, k = ease(ramp(t, buy - .1, .3)), go = ease(ramp(t, buy + .25, .6)), im = ramp(t, at('bills') - .15, .3) * (1 - ramp(t, buy - .2, .3));
    fig(c, 830, F - 120, 400, { lit: .45, tie: true }); counter(c); rect(c, 540, F - 310, 90, 88, .8, { r: 10 });
    tv(c, lerp(780, 430, go), F - 222 - Math.sin(go * Math.PI) * 140, .9 * (1 + .1 * pulse(t, at('worth'), .6)));
    const h = [lerp(.22, .52, k), lerp(-.25, -.12, k)];
    fig(c, 190, F + 10, 460, { lit: 1, side: true, armR: h, squash: 1 + .04 * pulse(t, buy + .6, .4) }); const [hx, hy] = hand(190, F + 10, 460, 1, h); phone(c, hx + 25, hy - 30, 120, { on: t > buy ? 1 : .2 });
    ghostBills(c, t, hx + 40, hy - 60, 760, F - 300, im);
    if (im > 0) text(c, 540, 380, '$1,000', 130, im);
    const w = ramp(t, at('worth') - .1, .3) * (1 - ramp(t, buy, .2)); if (w > 0) text(c, 540, 500, 'WORTH IT?', 72, w);
    G.ring(c, 585, F - 270, ramp(t, buy + .15, .8), 200); if (t > buy + .2) plate(c, 540, 450, 'YOUR CHOICE', ramp(t, buy + .2, .25), { size: 72 });
  }, { arrive: 'up' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
