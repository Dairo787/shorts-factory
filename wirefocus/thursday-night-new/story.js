// WireFocus "Thursday Night", rich version. Running object: a jar holding the week's $100 budget (example).
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, desk, plate, shot, path, sparks, cal } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  // every amount leaves the jar at its word: $40 in four days, then $35 + $30 + $15 + $35 + $25 on the weekend
  const SPEND = [[at('forty'), 40], [at('dinner', 2), 35], [at('drinks'), 30], [at('ride'), 15], [at('brunch'), 35], [at('delivery'), 25]];
  const left = t => 100 - SPEND.reduce((s, [a, v]) => s + v * ease(ramp(t, a, .5)), 0);
  function jar(c, x, y, v, k = 1, t = 0) {                     // x = middle, y = bottom, 260 x 340
    rect(c, x - 130, y - 320, 260, 320, .9, { fill: grey(.04), r: 44, lw: 7 }); rect(c, x - 100, y - 350, 200, 32, .9, { r: 8 });
    const h = 296 * clamp(v / 100); if (h > 4) { c.fillStyle = grey(.82); c.beginPath(); c.roundRect(x - 118, y - 12 - h, 236, h, h > 60 ? 30 : 6); c.fill(); }
    const n = Math.round(v), s = n < 0 ? '$' + -n + ' OVER' : '$' + n; put(c, x, y - 400, c => text(c, 0, 0, s, n < 0 ? 66 : 82, 1), { s: k });
    if (n < 0) { c.save(); c.setLineDash([12, 10]); rect(c, x - 118, y + 12, 236, Math.min(60, -n * .75), 1, { fill: null, r: 10 }); c.restore(); }
  }
  const jr = (c, t, x = 780, y = 800) => jar(c, x, y, left(t), 1 + .12 * Math.max(...SPEND.map(([a]) => pulse(t, a, .6))), t);
  const ex = (c, x = 160, y = 190) => text(c, x, y, 'EXAMPLE', 30, .55);
  const bubble = (c, x, y, s, k) => put(c, x, y, c => { rect(c, -140, -55, 280, 110, 1, { fill: grey(.95), r: 36 }); path(c, [[-70, 50], [-110, 95], [-20, 52]], true); c.fillStyle = grey(.95); c.fill(); text(c, 0, 0, s, 48, 0, { dark: true }); }, { s: back(k), a: k * 2 });
  function days(c, cx, y, lit, w = 112) { ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => { const x = cx + (i - 3) * (w + 12), k = clamp(lit[i] || 0); rect(c, x - w / 2, y - w / 2, w, w, lerp(.4, 1, k), { fill: grey(lerp(.04, .92, k)), r: 14 }); text(c, x, y, d, 48, .8, { dark: k > .5 }); }); }
  const room = (c, o = {}) => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); win(c, 70, 410, 240, 270, { p: o.p ?? .6, kind: o.kind || 'moon', day: o.day || 0, lit: .3 }); lamp(c, 780, 150, { on: .8, top: -400, w: 300, toY: F, a: .06 }); };

  // S1: "By Thursday night, your budget is winning. Forty dollars spent in four days, and you feel careful."
  shot(0, L(2), [[0, 540, 760, 1], [at('winning'), 560, 740, 1.08], [at('forty'), 540, 750, 1], [L(2), 540, 760, 1.05]], (c, t, far) => {
    far(.4, room); ex(c); desk(c, 780, F, 420, 230, .7); jr(c, t, 780, F - 232);
    const d = at('four') - .2; days(c, 540, 250 + 10, [1, 1, 1, ramp(t, at('thursday'), .3), 0, 0, 0].map((v, i) => (i < 3 ? 1 : v)), 108);
    for (let i = 0; i < 4; i++) { const k = ramp(t, d + i * .18, .25); if (k > 0) text(c, 180 + i * 120, 345, '$10', 36, k); }
    const w = ramp(t, at('winning') - .1, .3), cf = ramp(t, at('careful') - .15, .3);
    fig(c, 310, F, 440, { lit: 1, armL: w > 0 ? mix([-.05, .1], [-.2, -.5], w * (1 - cf)) : null, armR: w > 0 ? mix([.05, .1], [.2, -.5], w * (1 - cf)) : [.1, .1], squash: 1 + .05 * pulse(t, at('winning'), .5) });
    if (w > 0) plate(c, 310, 640, cf > .5 ? 'CAREFUL' : 'WINNING', cf > .5 ? cf : w, { size: 64, dark: cf > .5 });
    for (let i = 0; i < 4; i++) { const q = ramp(t, at('forty') - .1 + i * .12, .7); if (q > 0 && q < 1) coin(c, lerp(700, 450, q), F - 420 - Math.sin(q * Math.PI) * 260, 40, { a: 1 - q * q }); }
  });

  // S2: "Then on Friday, a friend texts about dinner."
  shot(L(2), L(3), [[L(2), 540, 760, 1.04], [at('texts'), 520, 760, 1.1], [L(3), 500, 760, 1.14]], (c, t, far) => {
    far(.4, c => room(c, { p: .3 })); ex(c); days(c, 540, 260, [1, 1, 1, 1, ramp(t, at('friday') - .1, .3), 0, 0], 108);
    desk(c, 790, F, 380, 230, .7); jr(c, t, 790, F - 232);
    const k = ramp(t, at('texts') - .1, .25), h = [lerp(.1, .42, k), lerp(.05, -.2, k)];
    fig(c, 300, F, 440, { lit: 1, side: true, armR: h, lean: .04 * k }); const [hx, hy] = hand(300, F, 440, 1, h);
    const buzz = t > at('texts') && t < at('about') ? Math.sin(t * 60) * 6 : 0; rect(c, hx - 10 + buzz, hy - 100, 80, 140, 1, { fill: grey(.14 + .2 * k), r: 14, lw: 5 });
    bubble(c, 420, 620, 'Dinner?', ramp(t, at('about') - .15, .3)); if (k > 0) G.ring(c, hx + 30, hy - 30, ramp(t, at('texts'), .8), 160);
    const fr = ramp(t, at('friend') - .1, .35); if (fr > 0) { put(c, 170, 480, c => { disc(c, 0, 0, 74, '#0d0d0d', .8, 5); fig(c, 0, 62, 118, { lit: .6 }); }, { s: back(fr) }); text(c, 170, 400 - 14, 'FRIEND', 30, fr * .8); }
  }, { arrive: 'right' });

  // S3: "Dinner turns into drinks, and drinks turn into a ride home."  One long street: table, bar, car.
  shot(L(3), L(4), [[L(3), 540, 760, 1.05], [at('drinks') - .25, 560, 760, 1.05], [at('drinks') + .35, 1640, 760, 1.05], [at('ride') - .35, 1660, 760, 1.08], [at('ride') + .25, 2740, 760, 1.02], [L(4), 2800, 760, 1.06]], (c, t, far) => {
    far(.25, c => { for (let i = 0; i < 16; i++) { rect(c, -700 + i * 330, 260 + (i % 3) * 120, 260, 1100, .12, { fill: '#080808', lw: 3 }); for (let q = 0; q < 6; q++) if ((q + i) % 3 === 0) { c.fillStyle = grey(.2); c.fillRect(-660 + i * 330 + (q % 2) * 110, 380 + q * 90, 50, 40); } } });
    const jx = lerp(780, 1880, ease(ramp(t, at('drinks') - .25, .6))) + lerp(0, 1100, ease(ramp(t, at('ride') - .35, .6))); ex(c, jx + 60, 250);
    // table
    lamp(c, 430, 380, { on: 1, top: -400, w: 300, toY: F, a: .09 }); fig(c, 600, F - 30, 380, { lit: .5 }); desk(c, 440, F, 460, 200, .8); disc(c, 380, F - 218, 44, grey(.75)); disc(c, 500, F - 218, 44, grey(.75));
    const eat = .5 + .5 * Math.sin(t * 8); fig(c, 200, F, 430, { lit: 1, side: true, armR: [.38, -.05 - .15 * eat] }); text(c, 380, 560, 'DINNER', 70, ramp(t, at('dinner', 2) - .1, .25)); text(c, 380, 640, '$35', 54, ramp(t, at('dinner', 2), .25));
    // bar
    for (let i = 0; i < 9; i++) rect(c, 1130 + i * 66, 560 + (i % 2) * 40, 34, 120 - (i % 2) * 40, .35, { r: 8, lw: 3 }); seg(c, [[1110, 690], [1730, 690]], .5, 8);
    rect(c, 1250, F - 250, 420, 250, .7, { r: 10 }); const cl = ease(ramp(t, at('drinks') + .1, .4)), g = (x, y) => { path(c, [[x - 30, y - 70], [x + 30, y - 70], [x, y - 30]], true); c.fillStyle = grey(.9); c.fill(); seg(c, [[x, y - 30], [x, y]], 1, 5); seg(c, [[x - 20, y], [x + 20, y]], 1, 5); };
    const ax = lerp(.3, .46, cl), ay = lerp(-.1, -.3, cl); fig(c, 1310, F, 440, { lit: 1, armR: [ax, ay] }); fig(c, 1640, F, 400, { lit: .5, armL: [-ax, ay] }); for (const [x, s, sg] of [[1310, 440, 1], [1640, 400, -1]]) { const [hx, hy] = hand(x, F, s, sg, [sg * ax, ay]); g(hx, hy); }
    if (cl >= 1) sparks(c, 1475, F - 400, ramp(t, at('drinks') + .45, .5), 9, 90); text(c, 1440, 330, 'DRINKS', 70, ramp(t, at('drinks') - .1, .25)); text(c, 1440, 410, '$30', 54, ramp(t, at('drinks'), .25));
    // ride home
    const roll = ease(ramp(t, at('ride') - .1, 1.1)), cx = 2520 + 160 * roll; path(c, [[cx - 260, F - 60], [cx - 250, F - 180], [cx - 150, F - 200], [cx - 90, F - 330], [cx + 120, F - 330], [cx + 190, F - 200], [cx + 260, F - 180], [cx + 260, F - 60]], true); c.fillStyle = '#0b0b0b'; c.fill(); c.strokeStyle = grey(.95); c.lineWidth = 7; c.stroke();
    fig(c, cx - 20, F - 150, 190, { lit: 1 }); for (const w of [-160, 160]) { disc(c, cx + w, F - 60, 60, '#0a0a0a', .95, 8); seg(c, [[cx + w, F - 60], [cx + w + Math.cos(roll * 14) * 55, F - 60 + Math.sin(roll * 14) * 55]], .7, 5); }
    text(c, 2640, 330, 'RIDE HOME', 70, ramp(t, at('ride') - .1, .25)); text(c, 2640, 410, '$15', 54, ramp(t, at('ride'), .25));
    jar(c, jx + 60, 780, left(t), 1, t);
  }, { arrive: 'left' });

  // S4: "Saturday brunch follows, and on Sunday you order delivery."
  shot(L(4), L(5), [[L(4), 540, 760, 1.05], [at('sunday') - .3, 560, 760, 1.08], [at('sunday') + .3, 1640, 760, 1.04], [L(5), 1640, 760, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) { win(c, -300 + i * 420, 230, 230, 250, { p: .4, kind: 'sun', day: .6, lit: .2, seed: i }); } });
    days(c, 540, 220, [1, 1, 1, 1, 1, ramp(t, at('saturday') - .1, .3), 0], 100); days(c, 1640, 220, [1, 1, 1, 1, 1, 1, ramp(t, at('sunday') - .1, .3)], 100);
    ex(c, 150, 330); fig(c, 560, F - 30, 360, { lit: .5 }); desk(c, 420, F, 440, 210, .8); disc(c, 360, F - 225, 50, grey(.8)); rect(c, 470, F - 290, 60, 80, .9, { r: 10 });
    fig(c, 180, F, 420, { lit: 1, side: true, armR: [.38, -.1 - .12 * Math.sin(t * 7)] }); text(c, 360, 470, 'BRUNCH', 70, ramp(t, at('brunch') - .1, .25)); text(c, 360, 550, '$35', 54, ramp(t, at('brunch'), .25));
    jar(c, 780, 820, left(t), 1, t);
    rect(c, 1150, F - 190, 400, 190, .6, { fill: '#0a0a0a', r: 44 }); rect(c, 1150, F - 300, 130, 300, .6, { r: 40 });
    rect(c, 1980, F - 640, 120, 640, .5, { r: 6 }); const ring = at('order') - .1, come = ease(ramp(t, ring, .9)), bx = lerp(2080, 1640, come);
    fig(c, bx + 130, F, 380, { lit: .5, armL: [-.22, .04] }); rect(c, bx - 60, F - 220, 150, 110, 1, { fill: grey(.1), r: 12 }); text(c, bx + 15, F - 165, 'FOOD', 40, 1);
    fig(c, 1360, F, 420, { lit: 1, side: true, armR: [.42, -.12] }); rect(c, 1470, F - 290, 60, 110, 1, { fill: grey(.25), r: 10 });
    text(c, 1420, 470, 'DELIVERY', 70, ramp(t, at('delivery') - .15, .25)); text(c, 1420, 550, '$25', 54, ramp(t, at('delivery'), .25));
    jar(c, 1870, 820, left(t), 1, t);
  }, { arrive: 'down' });

  // S5: "By Sunday night, the weekend has spent a hundred and forty dollars. That's more than three times ... So your ... week ends eighty dollars over."
  const stackOf = (c, x, n, lit) => { for (let i = 0; i < n; i++) rect(c, x - 100, F - 32 - i * 36, 200, 30, lit, { fill: grey(lit * .8), r: 12, lw: 3 }); };
  shot(L(5), L(8), [[L(5), 540, 760, 1], [at('forty', 2), 560, 740, 1.07], [at('three'), 540, 760, 1], [L(7), 540, 760, 1.02], [at('eighty'), 640, 760, 1.12], [L(8), 640, 760, 1.14]], (c, t, far) => {
    far(.35, c => { room(c, { p: .55 }); }); ex(c, 560, 200);
    const w = ease(ramp(t, at('weekend') - .1, at('forty', 2) - at('weekend') + .35)), four = ramp(t, at('weekend'), .6), n = Math.round(14 * w);
    stackOf(c, 300, Math.round(4 * four), .45); stackOf(c, 620, n, 1);
    text(c, 300, F - 200, '$40', 60, four * .8); text(c, 300, F - 270, 'MON-THU', 34, four * .7);
    text(c, 620, F - n * 36 - 60, '$' + n * 10, 90, ramp(t, at('weekend') - .1, .2)); text(c, 620, F - n * 36 - 145, 'WEEKEND', 40, ramp(t, at('weekend'), .3) * .8);
    const th = ramp(t, at('three') - .1, .25) * (1 - ramp(t, L(7), .2)); if (th > 0) { plate(c, 310, 760, '3×+', th, { size: 110 }); for (let i = 1; i < 4; i++) { c.save(); c.setLineDash([14, 10]); seg(c, [[200, F - i * 144], [730, F - i * 144]], th * .9, 4); c.restore(); } }
    const o = ramp(t, at('eighty') - .2, .3); if (o > 0) { c.save(); c.setLineDash([18, 12]); seg(c, [[180, F - 360], [760, F - 360]], 1, 6); c.restore(); text(c, 300, F - 400, '$100 BUDGET', 40, o); plate(c, 830, 520, '$80 OVER', o, { size: 64 }); }
    const sk = pulse(t, at('eighty'), .9); fig(c, 900, F, 400, { lit: 1, armL: o > 0 ? [-.16, -.38] : null, armR: o > 0 ? [.16, -.38] : null, squash: 1 - .08 * o + .03 * sk });
  }, { arrive: 'up' });

  // S6: "Every dollar of that happened after Thursday."
  shot(L(8), L(9), [[L(8), 540, 760, 1], [at('thursday', 2), 590, 700, 1.1], [L(9), 600, 700, 1.13]], (c, t, far) => {
    far(.35, room); const k = ease(ramp(t, at('happened') - .1, .8)), lit = [0, 1, 2, 3, 4, 5, 6].map(i => (i < 4 ? .25 : ramp(t, at('every') + (i - 4) * .25, .3)));
    days(c, 540, 620, lit, 122); for (let i = 0; i < 12; i++) { const q = ramp(t, at('every') + i * .09, .6); if (q > 0) coin(c, 680 + (i % 4) * 80 + ((i / 4) | 0) * 14, lerp(150, 740 + ((i / 4) | 0) * 62, out(q)), 30); }
    const x = 540 + .5 * 134; seg(c, [[x + 1, 430], [x + 1, lerp(430, 960, k)]], 1, 10); text(c, 350, 470, '$40', 80, .6); text(c, 820, 470, '$140', 110, ramp(t, at('that'), .3));
    text(c, 540, 260, 'ALL AFTER THURSDAY', 70, ramp(t, at('after') - .1, .25));
    fig(c, 260, F, 340, { lit: 1, side: true, armR: [.25, -.5] });
  }, { arrive: 'zoom', fx: 640, fy: 600 });

  // S7: "Skipping a coffee on a Tuesday saves you a few dollars. One unplanned weekend can undo a month of skipped coffees."
  const cup = (c, x, y, s, lit) => { path(c, [[x - s * .35, y - s * .7], [x + s * .35, y - s * .7], [x + s * .25, y], [x - s * .25, y]], true); c.fillStyle = grey(lit * .85); c.fill(); rect(c, x - s * .42, y - s * .86, s * .84, s * .18, lit, { fill: grey(lit * .6), r: 6, lw: 3 }); };
  shot(L(9), L(10), [[L(9), 540, 760, 1.04], [at('saves'), 500, 760, 1.14], [L(10), 500, 750, 1.16]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); win(c, 700, 330, 300, 330, { p: .35, kind: 'sun', day: .6, lit: .3 }); });
    rect(c, 180, 290, 420, 100, .8, { r: 12 }); text(c, 390, 340, 'COFFEE', 56, .9); text(c, 390, 450, 'TUESDAY', 60, ramp(t, at('tuesday') - .1, .25));
    fig(c, 830, F - 100, 360, { lit: .5, armL: [-.3, .02] }); desk(c, 640, F, 420, 220, .8); cup(c, 660, F - 222, 150, .9);
    const no = ramp(t, at('skipping'), .35), walk = ease(ramp(t, at('tuesday'), 1.4)), x = lerp(430, 320, walk);
    fig(c, x, F, 440, { lit: 1, side: false, armR: no > 0 ? mix([.05, .1], [.25, -.22], no) : null, lean: -.05 * no });
    if (no > 0) G.cross(c, 660, F - 290, 70, ramp(t, at('coffee') - .1, .4), 1);
    const s = ramp(t, at('saves') - .1, .3); rect(c, 150, 760, 150, 130, .8 * s, { fill: null, r: 30 }); rect(c, 175, 742, 100, 18, .8 * s, { r: 6 }); for (let i = 0; i < 3; i++) { const q = ramp(t, at('few') - .2 + i * .15, .6); if (q > 0) coin(c, lerp(x + 60, 185 + i * 40, q), lerp(F - 300, 860, q) - Math.sin(q * Math.PI) * 120, 24); }
    text(c, 220, 700, '+ A FEW DOLLARS', 36, ramp(t, at('few'), .3));
  }, { arrive: 'right' });
  shot(L(10), L(11), [[L(10), 540, 760, 1], [at('undo'), 540, 740, 1.06], [L(11), 540, 720, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); });
    rect(c, 120, 300, 840, 600, .6, { fill: '#080808', r: 24, lw: 5 }); text(c, 540, 365, 'A MONTH OF SKIPPED COFFEES', 40, .9);
    const wipe = ramp(t, at('undo') - .1, at('coffees', 1) - at('undo') + .2);
    for (let i = 0; i < 30; i++) { const x = 200 + (i % 6) * 136, y = 510 + Math.floor(i / 6) * 86, q = clamp(wipe * 34 - i); if (q < 1) cup(c, x, y - q * 40, 72, lerp(1, .1, q)); else { c.save(); c.setLineDash([6, 6]); rect(c, x - 28, y - 58, 56, 56, .3, { fill: null, r: 8, lw: 3 }); c.restore(); } }
    const u = ease(ramp(t, at('weekend', 2) - .35, .5)); put(c, lerp(1300, 760, u), 1120 - 30 * pulse(t, at('undo'), .5), c => { rect(c, -200, -110, 400, 220, 1, { fill: grey(.92), r: 24 }); text(c, 0, -35, 'ONE', 56, 0, { dark: true }); text(c, 0, 40, 'WEEKEND', 66, 0, { dark: true }); }, { r: -.05 });
    text(c, 760, 1270, 'UNPLANNED', 36, ramp(t, at('unplanned') - .1, .3) * .8);
    fig(c, 270, F, 360, { lit: 1, armL: wipe > 0 ? [-.2, -.3] : null, armR: wipe > 0 ? [.2, -.3] : null, lean: -.06 * wipe });
  }, { arrive: 'down' });

  // S8: "So give the weekend its own number on Friday morning, before the first text arrives."
  shot(L(11), L(12), [[L(11), 540, 760, 1], [at('number') + .2, 500, 730, 1.1], [at('before'), 540, 770, 1], [L(12), 520, 750, 1.08]], (c, t, far) => {
    far(.4, c => room(c, { p: .22, kind: 'sun', day: .8 })); days(c, 540, 220, [1, 1, 1, 1, 1, ramp(t, at('weekend', 3) - .1, .3), ramp(t, at('weekend', 3), .3)], 108);
    text(c, 200, 760, 'FRIDAY', 56, ramp(t, at('friday', 2) - .15, .25)); text(c, 200, 820, 'MORNING', 40, ramp(t, at('morning') - .1, .25) * .8);
    const wr = ramp(t, at('number') - .35, .6); rect(c, 470, 420, 420, 380, 1, { fill: '#0a0a0a', r: 16, lw: 6 }); disc(c, 680, 420, 14, grey(1)); text(c, 680, 490, 'WEEKEND', 52, 1); text(c, 680, 580, 'LIMIT', 40, .7);
    seg(c, [[540, 640], [lerp(540, 820, wr), 640]], .9, 8); if (wr > 0 && wr < 1) sparks(c, lerp(540, 820, wr), 630, (t * 3) % 1, 7, 40); const s = ramp(t, at('number'), .25); if (s > 0) plate(c, 680, 720, 'SET', s, { size: 80 });
    const h = [.34 + .06 * Math.sin(t * 14) * (wr > 0 && wr < 1), -.3]; fig(c, 280, F, 440, { lit: 1, side: true, armR: t < at('before') ? h : [.1, .1] });
    const tx = ramp(t, at('text') - .05, .3); desk(c, 780, F, 360, 220, .7); const bz = tx > 0 && t < at('arrives') + .4 ? Math.sin(t * 55) * 5 : 0; rect(c, 740 + bz, F - 262, 130, 40, .9, { fill: grey(.1 + .5 * tx), r: 10 }); bubble(c, 790, 950, 'Dinner?', tx);
  }, { arrive: 'left' });

  // S9: "Then the budget that was winning on Thursday is still winning on Sunday."  The first picture again, with one change.
  shot(L(12), G.dur + 1, [[L(12), 540, 760, 1], [at('still') , 540, 750, 1.04], [G.dur + .4, 560, 740, 1.12]], (c, t, far) => {
    far(.4, room); ex(c); desk(c, 780, F, 420, 230, .7); const v = 60;                               // Thursday's $60 is still there on Sunday
    jar(c, 780, F - 232, v, 1 + .14 * pulse(t, at('sunday', 3), .6), t);
    days(c, 540, 260, [1, 1, 1, 1, ramp(t, at('still'), .3), ramp(t, at('winning', 3) - .1, .3), ramp(t, at('sunday', 3) - .15, .3)], 108);
    const w = ramp(t, at('winning', 3) - .15, .3);
    fig(c, 310, F, 440, { lit: 1, armL: w > 0 ? mix([-.05, .1], [-.2, -.5], w) : null, armR: w > 0 ? mix([.05, .1], [.2, -.5], w) : [.1, .1], squash: 1 + .06 * pulse(t, at('sunday', 3), .5) });
    if (t > at('still') - .1) plate(c, 310, 640, 'STILL WINNING', ramp(t, at('still'), .25), { size: 56 }); else plate(c, 310, 640, 'WINNING', ramp(t, at('winning', 2) - .1, .3), { size: 64 });
    sparks(c, 780, F - 640, ramp(t, at('sunday', 3), .7), 12, 190);
  }, { arrive: 'up' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
