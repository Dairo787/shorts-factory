// WireFocus "Where the Payment Goes", rich version. Running object: your monthly payment block and your house.
// Example maths: $300,000 at a fixed 6.5% for 30 years (writing/02-claim-ledger.md).
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, desk, plate, shot, path, sparks, cal, plant } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const P = 300000, r = .065 / 12, PMT = P * r / (1 - (1 + r) ** -360);
  const curve = [0, 1].map(extra => { let b = P; return [P, ...Array.from({ length: 360 }, (_, i) => { b = b * (1 + r) - PMT; if (extra && (i + 1) % 12 === 0) b -= PMT; return (b = Math.max(0, b)); })]; });

  const ex = (c, x = 540, y = 180) => text(c, x, y, 'EXAMPLE: $300K LOAN · 6.5% · 30 YRS', 30, .6);
  // a block of money: x,y = middle
  const block = (c, x, y, w, h, s, { lit = 1, size = 56, a = 1 } = {}) => put(c, x, y, c => { rect(c, -w / 2, -h / 2, w, h, lit, { fill: grey(lit > .6 ? .93 : .08), r: 18 }); if (s) text(c, 0, 0, s, size, lit, { dark: lit > .6 }); }, { a });
  // x = middle, y = base; fill = share built in bricks
  function house(c, x, y, s, { lit = .9, fill = 0 } = {}) {
    const p = [[x - s / 2, y], [x - s / 2, y - s * .62], [x, y - s], [x + s / 2, y - s * .62], [x + s / 2, y]];
    c.save(); path(c, p, true); c.fillStyle = '#0b0b0b'; c.fill(); c.clip(); if (fill > 0) { const h = s * fill; c.fillStyle = grey(.75); c.fillRect(x - s / 2, y - h, s, h); for (let i = 0; i * 32 < h; i++) { seg(c, [[x - s / 2, y - i * 32], [x + s / 2, y - i * 32]], .2, 3); for (let q = 0; q < 7; q++) seg(c, [[x - s / 2 + q * 70 + (i % 2) * 35, y - i * 32], [x - s / 2 + q * 70 + (i % 2) * 35, y - i * 32 - 32]], .2, 3); } } c.restore();
    seg(c, [...p, p[0]], lit, 8); rect(c, x - s * .09, y - s * .28, s * .18, s * .28, lit, { r: 4 }); rect(c, x + s * .18, y - s * .45, s * .17, s * .15, lit, { fill: grey(.5), r: 4 });
  }
  function bank(c, x, y, lit = .6) { path(c, [[x - 130, y - 250], [x, y - 330], [x + 130, y - 250]], true); c.fillStyle = '#0b0b0b'; c.fill(); seg(c, [[x - 130, y - 250], [x, y - 330], [x + 130, y - 250], [x - 130, y - 250]], lit, 7); for (let i = -2; i < 3; i++) seg(c, [[x + i * 50, y - 235], [x + i * 50, y - 20]], lit, 18); rect(c, x - 140, y - 20, 280, 20, lit); text(c, x, y - 365, 'LENDER', 44, lit); }
  const room = c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); win(c, 80, 300, 270, 300, { p: .65, lit: .28 }); lamp(c, 640, 150, { on: .9, top: -400, w: 380, toY: F, a: .07 }); };
  function app(c, x, y, k, closed) { rect(c, x - 170, y - 260, 340, 520, .9, { fill: grey(.07), r: 46, lw: 7 }); if (closed < .5) { text(c, x, y - 190, 'HOME LOAN', 40, .8); block(c, x, y - 70, 280, 110, '$1,896', { lit: k > .5 ? 1 : .6 }); rect(c, x - 110, y + 70, 220, 90, 1, { fill: grey(k > .5 ? .93 : .08), r: 45 }); text(c, x, y + 115, k > .5 ? 'SENT' : 'PAY', 44, 1, { dark: k > .5 }); } }

  // S1: "You pay almost nineteen hundred dollars on your home loan, and you close the app."
  shot(0, L(1), [[0, 550, 750, 1.04], [at('home') - .2, 540, 750, 1], [at('close') - .1, 560, 730, 1.08], [L(1), 550, 750, 1.04]], (c, t, far) => {
    far(.35, room); const sent = ramp(t, at('pay') + .1, at('dollars') - at('pay')), closed = ramp(t, at('close') + .15, .35);
    house(c, 190, F - 200, 250, { lit: .7 }); desk(c, 190, F, 300, 200, .6);
    app(c, 770, 620, sent, closed); if (closed > 0) { text(c, 770, 620, 'CLOSED', 56, closed * .7); }
    for (let i = 0; i < 3; i++) { const k = ramp(t, at('dollars') + i * .15, .6); if (k > 0 && k < 1) coin(c, lerp(700, 190, k), lerp(540, F - 320, k) - Math.sin(k * Math.PI) * 260, 34); }
    const h = [.38, -.2 - .06 * pulse(t, at('pay'), .5)]; fig(c, 480, F, 440, { lit: 1, side: true, armR: closed < 1 ? h : null, squash: 1 + .04 * pulse(t, at('close'), .6) });
    text(c, 540, 215, '$1,896', 130, ramp(t, at('nineteen') - .1, .25) * (1 - closed)); ex(c, 540, 310);
    const d = ramp(t, at('app') - .05, .25); if (d > 0) plate(c, 540, 215, 'DONE?', d, { size: 80 });
  });

  // S2: "Your balance goes down by about two hundred and seventy."
  shot(L(1), L(2), [[L(1), 540, 750, 1], [at('down'), 540, 760, 1.05], [L(2), 520, 760, 1.12]], (c, t, far) => {
    far(.35, room); ex(c); const k = ease(ramp(t, at('down') - .1, at('seventy') - at('down') + .2));
    rect(c, 420, 290, 520, 300, .9, { fill: '#0a0a0a', r: 24 }); text(c, 680, 355, 'BALANCE', 44, .8); text(c, 680, 470, '$' + Math.round(300000 - 271 * k).toLocaleString('en-US'), 96, 1);
    house(c, 700, F, 380, { fill: .04 + .03 * k });
    const m = ramp(t, at('two') - .1, .25); if (m > 0) plate(c, 680, 700, '−$271', m, { size: 110 }); const q = ramp(t, at('goes'), .9); if (q > 0 && q < 1) block(c, 680, lerp(560, F - 60, q * q), 90, 44, '', { a: 1 });
    fig(c, 220, F, 440, { lit: 1, side: true, armR: m > 0 ? [.16, .16] : [.38, -.2], lean: .05 * m, squash: 1 - .05 * m });
  }, { arrive: 'right' });

  // S3: "Interest takes the other sixteen hundred, and interest gets paid first."
  shot(L(2), L(3), [[L(2), 540, 750, 1.04], [at('sixteen'), 520, 760, 1], [at('first') - .2, 480, 760, 1.06], [L(3), 480, 760, 1.08]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); ex(c);
    const cut = ramp(t, at('interest') - .1, .4), go = ease(ramp(t, at('takes'), at('sixteen') - at('takes') + .2));
    bank(c, 220, F, lerp(.5, .95, go)); house(c, 850, F, 250, { lit: .6, fill: .05 });
    // one $1,896 block splits: the big piece goes to the lender first, the small one waits
    if (cut <= 0) block(c, 540, 450, 760, 150, '$1,896 PAYMENT');
    else { const w = 760 * 1625 / 1896; block(c, lerp(160 + w / 2, 300, go), lerp(450, 690, go), lerp(w - 8, 440, go), 150, '$1,625', { size: 80 }); block(c, lerp(160 + w + (760 - w) / 2, 850, go), 450 + 30 * go, 110 + 60 * go, 150, '$271', { lit: lerp(1, .5, go), size: 48 }); }
    text(c, 300, 830, 'INTEREST', 60, ramp(t, at('sixteen'), .25)); const f = ramp(t, at('first') - .15, .25); if (f > 0) { plate(c, 300, 340, '1ST', f, { size: 110 }); text(c, 850, 340, '2ND', 60, f * .6); }
    const h = [lerp(.4, -.35, go), -.15]; fig(c, 590, F, 380, { lit: 1, side: false, armL: [-.38 + .05 * Math.sin(t * 5), lerp(-.35, -.05, go)], armR: go < .3 ? [.2, -.35] : null });
  }, { arrive: 'down' });

  // S4: "It's charged on what you still owe, and you still owe almost all of it."
  shot(L(3), L(4), [[L(3), 540, 760, 1.12], [at('owe') + .2, 540, 750, 1], [at('all') - .2, 540, 740, 1.06], [L(4), 540, 740, 1.1]], (c, t, far) => {
    far(.3, c => { win(c, 760, 900, 210, 220, { p: .4, lit: .25 }); }); ex(c);
    const k = ease(ramp(t, at('charged') - .1, at('owe') - at('charged') + .3)), full = ramp(t, at('all') - .15, .35);
    const h = 780 * 296647 / 300000 * k; rect(c, 120, 340, 840, 200, .7, { fill: '#0a0a0a', r: 20 }); rect(c, 136, 356, Math.max(8, 808 * k * 296647 / 300000), 168, null, { fill: grey(.92), r: 12 });
    text(c, 540, 270, 'WHAT YOU STILL OWE', 56, ramp(t, at('what') - .1, .25)); if (k > .6) text(c, 540, 440, '$296,647', 96, 0, { dark: true });
    const p = ramp(t, at('charged') - .15, .25); if (p > 0) for (let i = 0; i < 9; i++) { const q = (t * .9 + i / 9) % 1; text(c, 200 + i * 86, 640 + (1 - q) * 150, '%', 54, p * Math.sin(q * Math.PI)); }
    if (full > 0) plate(c, 540, 680, 'ALMOST ALL OF IT', full, { size: 64 });
    house(c, 540, F, 320, { lit: .8, fill: .06 }); fig(c, 220, F, 400, { lit: 1, armL: t > at('still') ? [-.1, -.52] : null, armR: t > at('still') ? [.14, -.52] : null, squash: 1 - .08 * full });
  }, { arrive: 'up' });

  // S5: "So a whole year of payments comes to about twenty-three thousand dollars. It takes a little over three thousand off the balance."
  shot(L(4), L(6), [[L(4), 540, 760, 1], [at('twenty-three') - .2, 500, 750, 1.06], [L(5), 540, 760, 1], [at('three') - .1, 620, 760, 1.1], [L(6), 620, 760, 1.13]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); ex(c);
    const a = at('year') - .25, n = Math.floor(clamp((t - a) / (at('dollars', 2) - a)) * 12.01);
    for (let i = 0; i < 12; i++) { const k = ramp(t, a + i * (at('dollars', 2) - a) / 12.5, .25); if (k <= 0) continue; const y = F - 40 - i * 62 - (1 - out(k)) * 400; block(c, 300, y, 280, 56, '$1,896', { size: 34 }); }
    text(c, 330, 380, '$' + (n >= 12 ? '22,754' : Math.round(n * PMT).toLocaleString('en-US')), 90, ramp(t, at('whole') - .1, .25)); text(c, 330, 470, n + ' PAYMENTS', 40, .75 * ramp(t, a, .3));
    const o = ramp(t, at('takes', 2) - .1, .3), go = ease(ramp(t, at('three') - .1, .6));
    if (o > 0) { for (let i = 0; i < 2; i++) { const y = F - 40 - i * 62, k = clamp(go * 2 - i); if (k > 0) block(c, lerp(300, 830, k), y - Math.sin(k * Math.PI) * 300, 280, i ? 45 : 56, '', {}); } text(c, 830, F - 230, '$3,353', 84, go); text(c, 830, F - 160, 'OFF BALANCE', 34, go * .8); }
    house(c, 760, 700, 260, { lit: .7, fill: .05 + .05 * go });
    fig(c, 560, F, 340, { lit: 1, armL: t < at('takes', 2) ? [-.24, -.3 - .1 * Math.abs(Math.sin(t * 5))] : null, armR: o > 0 ? [.22, -.05] : null });
  }, { arrive: 'right' });

  // S6: "Add one extra payment a year, and none of it goes to interest. Every dollar lands on the balance."
  shot(L(6), L(8), [[L(6), 520, 760, 1.04], [at('none'), 480, 760, 1.08], [at('every'), 540, 760, 1], [at('balance', 3) - .1, 550, 760, 1.05], [L(8), 550, 760, 1.07]], (c, t, far) => {
    far(.3, room); ex(c); const drop = ease(ramp(t, at('every') - .1, at('balance', 3) - at('every') + .1)), lift = ramp(t, at('add') - .1, .4);
    bank(c, 190, F, .35); house(c, 800, F, 340, { fill: .08 + .22 * ramp(t, at('lands') - .1, .7) });
    const no = ramp(t, at('none') - .05, .3); if (no > 0) { G.cross(c, 190, F - 170, 130, no, 1); text(c, 200, 660, '$0', 100, no); text(c, 200, 730, 'TO INTEREST', 36, no * .8); }
    const bx = lerp(470, 800, drop), by = lerp(lerp(900, 620, lift), F - 130, drop) - Math.sin(drop * Math.PI) * 120;
    if (lift > 0) block(c, bx, by, lerp(320, 240, drop), 130, '$1,896', { a: lift * 2, size: 70 }); text(c, 560, 260, '+1 PAYMENT A YEAR', 62, ramp(t, at('extra') - .1, .25));
    if (drop >= 1) { sparks(c, 800, F - 130, ramp(t, at('balance', 3) - .05, .7), 14, 300); plate(c, 760, 480, '100% BALANCE', ramp(t, at('balance', 3) - .05, .25), { size: 56 }); }
    const h = drop < .1 ? [.18, -.5] : [.28, -.25]; fig(c, 450, F, 440, { lit: 1, armR: t > at('add') ? h : [.12, .1], armL: lift > 0 && drop < .1 ? [-.2, -.48] : null });
  }, { arrive: 'down' });

  // S7: "A smaller balance means less interest next month, and every month after."
  shot(L(8), L(9), [[L(8), 500, 760, 1.08], [at('less'), 540, 760, 1], [at('every', 2) - .1, 560, 750, 1.05], [L(9), 580, 750, 1.08]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); ex(c);
    const sm = ease(ramp(t, at('smaller') - .1, .6)); text(c, 540, 270, 'SMALLER BALANCE', 58, ramp(t, at('smaller', 1), .25));
    rect(c, 130, 330, 820, 100, .6, { fill: '#0a0a0a', r: 16 }); rect(c, 144, 344, lerp(792, 620, sm), 72, null, { fill: grey(.92), r: 10 });
    const t0 = at('less') - .15;
    for (let i = 0; i < 6; i++) { const k = ramp(t, i < 1 ? t0 : at('next') - .1 + (i - 1) * (at('after') - at('next') + .2) / 5, .3); if (k <= 0) continue; const x = 170 + i * 148, h = (330 - i * 38) * out(k); rect(c, x - 56, 900 - h, 112, h, 1, { fill: grey(.8 - i * .05), r: 12 }); text(c, x, 955, 'M' + (i + 1), 36, .7); }
    text(c, 540, 1030, 'LESS INTEREST', 66, ramp(t, at('interest', 4) - .15, .25));
    const h = [.16, -.5 + .25 * ramp(t, at('next'), 1.5)]; fig(c, 200, F, 270, { lit: 1, side: true, armR: t > t0 ? h : null }); house(c, 860, F, 210, { fill: .3 });
  }, { arrive: 'left' });

  // S8: "Keep that up, and the thirty-year loan ends almost six years early. You'd skip about eighty-four thousand dollars of interest."
  const X = 150, Y = 1020, W = 780, H = 520;
  const line = (c, e, p, lit, dash) => { if (p <= 0) return; c.save(); if (dash) c.setLineDash([16, 12]); const pts = []; for (let m = 0; m <= 360 * p; m += 4) pts.push([X + m / 360 * W, Y - curve[e][m] / P * H]); seg(c, pts, lit, 8); c.restore(); const m = pts.at(-1); disc(c, m[0], m[1], 12, grey(lit)); };
  shot(L(9), L(11), [[L(9), 540, 750, 1], [at('early') - .2, 600, 770, 1.08], [L(10), 540, 750, 1], [at('eighty-four'), 540, 720, 1.06], [L(11), 540, 720, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) rect(c, -220 + i * 140, 900 - (i % 4) * 90, 110, 700, .1, { fill: '#080808', lw: 2 }); }); ex(c);
    seg(c, [[X, Y - H - 30], [X, Y], [X + W + 20, Y]], .5, 5); text(c, X + 40, Y + 45, 'YEAR 0', 30, .7); text(c, X + W - 40, Y + 45, 'YEAR 30', 30, .7); text(c, X + 110, Y - H - 70, 'BALANCE', 36, .8);
    const p = ease(ramp(t, at('keep') - .1, at('early') - at('keep') + .2)); line(c, 0, p, .45, true); line(c, 1, p, 1);
    text(c, 760, 500, '- - REGULAR', 32, .55 * ramp(t, at('thirty-year') - .1, .25)); text(c, 760, 560, '+1 A YEAR', 36, ramp(t, at('that'), .25));
    const e = ramp(t, at('six') - .1, .25), xe = X + W * 292 / 360; if (e > 0) { seg(c, [[xe, Y + 74], [X + W, Y + 74]], e, 10); seg(c, [[xe, Y - 20], [xe, Y + 74]], e, 5); text(c, 660, 1150, 'PAID OFF ALMOST 6 YRS EARLY', 38, e); G.ring(c, xe, Y, ramp(t, at('early') - .1, .9), 160); }
    const s = ramp(t, at('skip') - .1, .25); if (s > 0) { text(c, 540, 280, '$' + Math.round(83985 * ease(ramp(t, at('skip'), at('thousand', 3) - at('skip') + .2))).toLocaleString('en-US'), 128, s); text(c, 540, 365, 'INTEREST SKIPPED', 44, s * .85); }
    fig(c, 220, F, 250, { lit: 1, armL: s > 0 ? [-.2, -.45] : null, armR: e > 0 ? [.2, -.45] : null, squash: 1 + .05 * pulse(t, at('early'), .5) });
  }, { arrive: 'zoom', fx: 800, fy: 900 });

  // S9: "That extra payment is the only one that buys nothing but house."  The first picture again, with one change.
  shot(L(11), G.dur + 1, [[L(11), 600, 750, 1.04], [at('only'), 570, 750, 1], [at('house') - .2, 520, 760, 1.08], [G.dur + .4, 500, 760, 1.16]], (c, t, far) => {
    far(.35, room); const go = ease(ramp(t, at('buys') - .1, at('house') - at('buys') + .2)), build = ramp(t, at('nothing') - .1, 1);
    house(c, 220, F - 200, 300, { lit: 1, fill: .06 + .6 * build }); desk(c, 220, F, 340, 200, .6); app(c, 770, 560, 1, go > 0 ? 1 : 0);
    if (go < .05) block(c, 770, 490, 280, 110, '$1,896');
    else if (go < 1) block(c, lerp(770, 220, go), lerp(490, F - 300, go) - Math.sin(go * Math.PI) * 300, lerp(280, 150, go), lerp(110, 70, go), '$1,896', { size: 40 });
    const h = [lerp(.38, -.4, ramp(t, at('buys'), .5)), -.2]; fig(c, 520, F, 440, { lit: 1, side: false, armR: t < at('buys') ? h : null, armL: t >= at('buys') ? [-.35, -.25] : null, squash: 1 + .04 * pulse(t, at('house'), .6) });
    if (go >= 1) sparks(c, 220, F - 360, ramp(t, at('house') - .1, .8), 14, 260);
    text(c, 540, 220, 'EXTRA PAYMENT', 70, ramp(t, at('extra', 2) - .1, .25)); const n = ramp(t, at('house') - .1, .25); if (n > 0) plate(c, 320, 690, 'ALL HOUSE', n, { size: 70 });
  }, { arrive: 'up' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
