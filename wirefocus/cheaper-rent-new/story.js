// WireFocus "The Cheaper Rent", rich version. Running object: the $1,400 apartment (A) next to the $1,550 one (B).
// Example maths: A $1,400 + utilities $200 + parking $75 + fee $50 = $1,725. B $1,550 + electricity $75 = $1,625.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, price, coin, lamp, win, plant, cal, plate, sparks, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  const example = (c) => { rect(c, 360, 170, 360, 62, .4, { r: 31, lw: 3 }); text(c, 540, 201, 'EXAMPLE', 32, .75, { sp: 6 }); };
  // building front; x = left edge; on = windows lit
  function block(c, x, name, { lit = .5, on = .3, y = 450 } = {}) {
    rect(c, x, y, 370, F - y, lit, { r: 10, lw: 6, fill: '#0a0a0a' }); rect(c, x - 16, y - 30, 402, 34, lit, { r: 6 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const lamp_ = (r * 2 + i) % 3 === 0; rect(c, x + 36 + i * 108, y + 240 + r * 140, 78, 96, lit * .7, { r: 4, lw: 4, fill: grey(lamp_ ? on : .05) }); }
    rect(c, x + 140, F - 130, 90, 130, lit, { r: 4 }); text(c, x + 185, y + 60, name, 60, lit + .3);
  }
  const street = (c, a = 1) => { for (let i = 0; i < 12; i++) rect(c, -280 + i * 140, 300 + ((i * 97) % 240), 120, 1000, .1, { fill: '#070707', lw: 2, r: 2 }); disc(c, 540, 290, 40, grey(.8 * a)); };
  function paper(c, x, y, w, h, lit = .9) { rect(c, x - w / 2, y - h / 2, w, h, lit, { r: 10, lw: 5, fill: '#0e0e0e' }); }
  // a bill: white slip with name and amount
  function bill(c, x, y, name, amount, { s = 1, r = 0, a = 1 } = {}) {
    put(c, x, y, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 18; c.fillStyle = '#f2f2f2'; c.beginPath(); c.roundRect(-300, -62, 600, 124, 12); c.fill(); c.restore(); text(c, -270, 0, name, 40, 0, { dark: true, align: 'left' }); text(c, 270, 0, amount, 58, 0, { dark: true, align: 'right' }); }, { s, r, a });
  }
  const check = (c, x, y, k) => { if (k > 0) put(c, x, y, c => { disc(c, 0, 0, 46, '#fff'); seg(c, [[-20, 2], [-5, 18], [24, -16]], 0, 12); }, { s: back(k) }); };
  const car = (c, x, y, lit = .9) => { c.save(); line(c, lit, 6); c.fillStyle = '#0d0d0d'; path(c, [[x - 130, y - 30], [x - 130, y - 70], [x - 76, y - 78], [x - 50, y - 130], [x + 45, y - 130], [x + 76, y - 78], [x + 128, y - 66], [x + 128, y - 30]], true); c.fill(); c.stroke(); c.restore(); for (const q of [-75, 75]) disc(c, x + q, y - 30, 28, '#0a0a0a', lit, 8); };

  // S1: "Of the two apartments on your list, one rents for a hundred and fifty dollars less."
  shot(0, L(1), [[0, 540, 760, .98], [at('one') - .1, 520, 760, 1.02], [at('hundred') - .1, 525, 720, 1.04], [L(1), 525, 720, 1.05]], (c, t, far) => {
    far(.4, c => street(c));
    const less = ramp(t, at('less') - .2, .3);
    block(c, 80, 'A', { lit: .7, on: .3 + .5 * less }); block(c, 630, 'B', { lit: lerp(.7, .35, less) });
    price(c, 265, 620, 300, '$1,400', { lit: 1, y0: 520, solid: less > .5 }); price(c, 815, 620, 300, '$1,550', { lit: lerp(1, .4, less), y0: 520 });
    if (less > 0) plate(c, 265, 360, '$150 LESS', less, { size: 58, r: 0 });
    const look = wave(t, .6); fig(c, 540, F + 20, 400, { lit: 1, lean: .06 * look * (1 - less) - .06 * less, armR: [.1, -.02], armL: less > 0 ? mix([-.1, .1], [-.35, -.22], out(less)) : [-.08, .08] });
    put(c, 600, F - 165, c => { paper(c, 0, 0, 76, 100); for (let i = 0; i < 3; i++) seg(c, [[-22, -24 + i * 24], [22, -24 + i * 24]], .8, 5); }, { r: .08 });
  });
  // S2a: "That's eighteen hundred dollars a year,"  Twelve months, each drops in $150.
  shot(L(1), at('so') - .1, [[L(1), 540, 740, 1], [at('so'), 540, 700, 1.1]], (c, t) => {
    const n = 12 * ramp(t, L(1), at('year') - L(1));
    for (let i = 0; i < 12; i++) { const x = 180 + (i % 4) * 240, y = 400 + Math.floor(i / 4) * 190, k = clamp(n - i); rect(c, x - 95, y - 75, 190, 150, k > 0 ? .8 : .25, { r: 14 }); text(c, x, y - 42, 'M' + (i + 1), 32, k > 0 ? .8 : .3);
      if (k > 0) put(c, x, y + 22, c => coin(c, 0, 0, 44, { txt: '$150' }), { s: back(k) }); }
    text(c, 540, 1060, money(150 * Math.round(n)), 150, 1); text(c, 540, 1180, 'A YEAR', 52, .7);
    for (const [x, s] of [[110, 1], [970, -1]]) glow(c, x, F, 200, .1);
  }, { arrive: 'up' });
  // S2b: "so you sign for the cheaper one."
  const T2 = at('so') - .1;
  shot(T2, L(2), [[T2, 540, 900, 1.15], [at('sign', 1) + .3, 520, 960, 1.4], [L(2), 520, 940, 1.5]], (c, t, far) => {
    far(.4, c => { for (let i = 0; i < 8; i++) seg(c, [[-120 + i * 190, 100], [-120 + i * 190, F]], .08, 2); win(c, 100, 420, 300, 300, { p: .6, kind: 'sun', day: .6, lit: .3 }); }); lamp(c, 600, 480, { on: 1, top: -200, w: 300, toY: F, a: .09 });
    rect(c, 240, F - 200, 600, 30, .8, { r: 8 }); seg(c, [[280, F - 170], [280, F]], .7, 10); seg(c, [[800, F - 170], [800, F]], .7, 10);
    paper(c, 640, F - 300, 230, 190); text(c, 640, F - 360, 'LEASE', 44, 1); for (let i = 0; i < 2; i++) seg(c, [[565, F - 310 + i * 30], [715, F - 310 + i * 30]], .45, 5);
    const s = ramp(t, at('sign') - .05, .7); c.save(); line(c, 1, 5); c.beginPath(); for (let i = 0; i <= 40 * s; i++) { const x = 565 + i * 3.6, y = F - 240 + Math.sin(i * .9) * 14 * (1 - i / 60); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
    const px = 565 + 144 * s, py = F - 240 + Math.sin(s * 36) * 10; fig(c, 400, F - 10, 420, { lit: 1, side: true, armR: [(px - 475) / 420, (py - 40 - (F - 10 - 189)) / 420] }); seg(c, [[px, py], [px - 20, py - 66]], 1, 9);
    const key = back(ramp(t, at('one', 2) - .1, .3)); if (key > 0) put(c, 640, F - 480, c => { disc(c, -40, 0, 34, null, 1, 12); seg(c, [[-6, 0], [80, 0], [80, 30]], 1, 12); seg(c, [[48, 0], [48, 24]], 1, 12); glow(c, 0, 0, 140, .25); }, { s: key });
  }, { arrive: 'right' });
  // S3: "Then your first month brings bills the listing never showed you."  Envelopes pour in through the door.
  const T3 = L(2);
  function hall(c, t, open = 0) { for (let i = 0; i < 8; i++) seg(c, [[-120 + i * 190, 100], [-120 + i * 190, F]], .07, 2); lamp(c, 300, 300, { on: .9, top: -300, w: 300, toY: F, a: .08 }); rect(c, 680, 520, 300, 810, .6, { r: 6, lw: 7, fill: '#0c0c0c' }); rect(c, 740, 960, 180, 36, .9, { r: 8, fill: '#000' }); disc(c, 720, 1070, 13, grey(.8)); text(c, 830, 610, 'A', 70, .8); }
  function envelope(c, x, y, r, s = 1) { put(c, x, y, c => { rect(c, -70, -45, 140, 90, 1, { r: 8, fill: '#151515', lw: 5 }); seg(c, [[-70, -40], [0, 10], [70, -40]], 1, 5); }, { r, s }); }
  shot(T3, L(3), [[T3, 540, 860, 1.04], [at('bills'), 560, 900, 1.16], [at('listing'), 480, 880, 1.06], [L(3), 470, 880, 1.12]], (c, t) => {
    hall(c, t);
    const n = 9; for (let i = 0; i < n; i++) { const k = ramp(t, at('brings') - .15 + i * .19, .5); if (k <= 0) continue; const u = out(k), ex = 590 - (i % 5) * 75 + (i % 2) * 20, ey = F - 40 - Math.floor(i / 3) * 62 - (i % 2) * 14; envelope(c, lerp(830, ex, u), lerp(975, ey, k * k) - Math.sin(k * Math.PI) * 170, (1 - u) * 3 + (i % 3 - 1) * .18, lerp(.5, 1, u)); }
    const no = ramp(t, at('never') - .1, .3); if (no > 0) { put(c, 320, 520, c => { paper(c, 0, 0, 380, 240, .8); text(c, 0, -74, 'THE LISTING', 34, .7); text(c, 0, 6, '$1,400', 84, 1); text(c, 0, 82, 'NOTHING ELSE', 34, .8); }, { s: back(no), r: -.03 }); }
    const sh = ramp(t, at('bills'), .25); fig(c, 150, F, 380, { lit: 1, lean: -.08 * sh, armL: sh > 0 ? mix([-.1, .1], [-.2, -.38], sh) : null, armR: sh > 0 ? mix([.1, .1], [.22, -.4], sh) : null, squash: 1 + .05 * pulse(t, at('bills'), .5) });
  }, { arrive: 'left' });
  // S4: "Say your new place leaves every utility to you, plus parking and a monthly fee."  Bill after bill, you hold the pile.
  const T4 = L(3);
  shot(T4, L(4), [[T4, 540, 800, 1.04], [at('parking') - .1, 540, 780, 1.1], [L(4), 540, 760, 1.14]], (c, t, far) => {
    far(.4, c => { for (let i = 0; i < 6; i++) rect(c, -160 + i * 290, 300, 200, 850, .13, { fill: '#080808', lw: 3, r: 4 }); }); lamp(c, 540, 260, { on: 1, top: -400, w: 420, toY: F, a: .08 });
    const rows = [['UTILITIES', '+$200', at('utility') - .15, 390], ['PARKING', '+$75', at('parking') - .15, 530], ['MONTHLY FEE', '+$50', at('monthly') - .15, 670]];
    let w = 0; rows.forEach(([n, a, t0, y], i) => { const k = ramp(t, t0, .35); w += k; if (k > 0) bill(c, 540, y - (1 - out(k)) * 300, n, a, { r: (i - 1) * .025 * out(k) + (1 - out(k)) * .3, a: k * 2 }); });
    const press = w / 3; fig(c, 540, F, 430 - 40 * press, { lit: 1, squash: 1 - .06 * press - .05 * (pulse(t, rows[0][2] + .2) + pulse(t, rows[1][2] + .2) + pulse(t, rows[2][2] + .2)), armL: [-.3, -.34 + .1 * press], armR: [.3, -.34 + .1 * press] });
    if (t > at('fee')) { text(c, 540, 820, 'EVERY MONTH', 48, 1); }
  }, { arrive: 'up' });
  // S5: "The other place includes water, heat and parking."  Tap, radiator, parked car, each ticked.
  const T5 = L(4);
  shot(T5, L(5), [[T5, 540, 760, 1], [at('water'), 500, 720, 1.1], [at('heat'), 580, 720, 1.1], [at('parking', 2), 540, 760, 1.04], [L(5), 540, 750, 1]], (c, t, far) => {
    far(.4, c => { for (let i = 0; i < 8; i++) seg(c, [[-120 + i * 190, 100], [-120 + i * 190, F]], .08, 2); }); text(c, 540, 390, 'B INCLUDES', 66, 1);
    const w = ramp(t, at('water') - .15, .3), h = ramp(t, at('heat') - .15, .3), p = ramp(t, at('parking', 2) - .25, .6);
    seg(c, [[150, 520], [300, 520], [300, 580]], lerp(.4, 1, w), 22); seg(c, [[220, 520], [220, 470], [190, 470], [250, 470]], lerp(.4, 1, w), 12); rect(c, 160, 760, 300, 50, .7, { r: 20 });
    if (w > 0) for (let i = 0; i < 6; i++) { const y = 600 + ((t * 420 + i * 27) % 160); disc(c, 300 + wave(t + i * .3, 2) * 4, y, 9, '#fff'); }
    for (let i = 0; i < 6; i++) rect(c, 640 + i * 54, 590, 42, 220, lerp(.4, 1, h), { r: 20, lw: 5 }); if (h > 0) for (let i = 0; i < 3; i++) { c.save(); line(c, .7 * h, 5); c.beginPath(); for (let j = 0; j <= 16; j++) { const y = 570 - j * 8, x = 690 + i * 100 + Math.sin(j * .7 - t * 6) * 16; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
    check(c, 300, 870, ramp(t, at('water'), .3)); check(c, 800, 870, ramp(t, at('heat'), .3));
    const cx = lerp(1300, 760, out(p)); car(c, cx, F - 6); seg(c, [[590, F - 180], [590, F]], .6, 8); rect(c, 545, F - 270, 90, 90, .9, { r: 12 }); text(c, 590, F - 225, 'P', 60, 1); check(c, 760, F - 220, ramp(t, at('parking', 2) + .15, .3));
    const e = ramp(t, at('parking', 2) + .35, .4); fig(c, 280, F, 340, { lit: 1, armR: e > 0 ? mix([.1, .1], [.34, -.2], e) : [.2, -.1] });
    if (e > 0) plate(c, 660, 975, 'ELECTRICITY +$75', e, { size: 44, r: 0, dark: true });
  }, { arrive: 'right' });
  // S6: "Add it all up, and each month the cheaper apartment costs a hundred dollars more."  Two stacks of blocks grow.
  const T6 = L(5);
  function tower(c, x, parts, k) { let y = 1150; parts.forEach(([v, lab, lit], i) => { const q = clamp(k * parts.length - i), h = Math.max(v * .33, 52); if (q <= 0) return; const yy = y - h - (1 - out(q)) * 260; rect(c, x - 140, yy + 3, 280, h - 6, null, { fill: grey(lit), r: 10 }); text(c, x, yy + h / 2, lab, h > 80 ? 44 : 36, 0, { dark: true }); y -= h; }); return y; }
  shot(T6, L(6), [[T6, 540, 760, 1], [at('cheaper', 2), 530, 700, 1.03], [at('hundred', 3), 525, 620, 1.04], [L(6), 525, 620, 1.05]], (c, t, far) => {
    far(.3, c => street(c, .5));
    const k = ramp(t, at('add') - .15, at('cheaper', 2) - at('add')), sum = ramp(t, at('cheaper', 2), .3), more = ramp(t, at('hundred', 3) - .1, .35);
    const ta = tower(c, 320, [[1400, '$1,400', .92], [200, '+$200', .75], [75, '+$75', .62], [50, '+$50', .5]], k), tb = tower(c, 760, [[1550, '$1,550', .6], [75, '+$75', .45]], k);
    rect(c, 130, 1150, 820, 20, .8, { r: 6 }); text(c, 320, 1225, 'A', 74, 1); text(c, 760, 1225, 'B', 74, .65);
    if (k >= 1) { put(c, 320, ta - 70, c => text(c, 0, 0, '$1,725', 100, 1), { s: back(sum) }); put(c, 760, tb - 70, c => text(c, 0, 0, '$1,625', 88, .7), { s: back(sum) }); }
    if (more > 0) { seg(c, [[470, ta], [930, ta]], .8, 4); seg(c, [[905, ta], [905, tb]], 1, 10); plate(c, 520, 300, 'A COSTS $100 MORE', more, { size: 58, r: 0 }); sparks(c, 320, ta - 70, ramp(t, at('more'), .6), 10, 230); }
  }, { arrive: 'zoom', d: .4, fx: 540, fy: 800 });
  // S7: "That eighteen hundred dollar saving is now a twelve hundred dollar loss."  The savings jar drains into debt.
  const T7 = L(6);
  shot(T7, L(7), [[T7, 540, 820, 1.08], [at('now'), 540, 800, 1.02], [at('twelve') + .2, 540, 780, 1.16], [L(7), 540, 780, 1.22]], (c, t, far) => {
    far(.4, c => { for (let i = 0; i < 8; i++) seg(c, [[-120 + i * 190, 100], [-120 + i * 190, F]], .08, 2); }); lamp(c, 640, 260, { on: 1, top: -400, w: 360, toY: F, a: .08 });
    const drain = ramp(t, at('now') - .2, at('loss') - at('now') + .2), neg = ramp(t, at('twelve') - .15, .25);
    rect(c, 470, 690, 340, 450, .9, { r: 60, lw: 8, fill: '#0b0b0b' }); rect(c, 520, 640, 240, 56, .9, { r: 12 }); rect(c, 450, 1140, 380, 24, .5, { r: 6 });
    for (let i = 0; i < 20; i++) { const a = clamp((20 - i) - drain * 20); if (a > 0) coin(c, 530 + (i % 4) * 74 + (Math.floor(i / 4) % 2) * 14, 1095 - Math.floor(i / 4) * 70, 34, { a }); }
    if (drain > 0 && drain < 1) for (let i = 0; i < 4; i++) { const k = (drain * 5 + i * .25) % 1; coin(c, 810 + k * 150, 1080 + k * k * 220, 34, { a: 1 - k * .5 }); }
    put(c, 640, 480, c => text(c, 0, 0, neg > 0 ? '−$1,200' : '+$1,800', 150, 1), { s: 1 + .18 * pulse(t, at('twelve') - .15, .4) }); text(c, 640, 585, neg > 0 ? 'LOSS A YEAR' : 'SAVING A YEAR', 46, .75);
    const h = ramp(t, at('loss') - .1, .3); fig(c, 240, F, 400, { lit: 1, lean: .08 * h, armL: h > 0 ? mix([-.1, .1], [.04, -.4], h) : null, armR: h > 0 ? mix([.1, .1], [-.04, -.4], h) : [.28, -.1], squash: 1 - .04 * h });
  }, { arrive: 'down' });
  // S8: the first picture with one change: A's bill hangs down to the street.
  const T8 = L(7);
  shot(T8, G.dur + 1, [[T8, 540, 760, .98], [at('bigger') - .1, 520, 760, 1.03], [G.dur + .4, 520, 760, 1.05, 'lin']], (c, t, far) => {
    far(.4, c => street(c));
    const k = ease(ramp(t, at('bigger') - .2, .6));
    block(c, 80, 'A', { lit: .8, on: .3 }); block(c, 630, 'B', { lit: .35 });
    price(c, 265, 620, 300, '$1,400', { lit: lerp(1, .55, k), y0: 520, solid: true }); price(c, 815, 620, 300, '$1,550', { lit: .5, y0: 520 });
    if (k > 0) { const h = 590 * k; c.save(); c.shadowColor = '#fff'; c.shadowBlur = 24; c.fillStyle = '#f2f2f2'; c.fillRect(120, 720, 290, h); c.restore();
      [['$1,400', 70], ['+$200', 160], ['+$75', 250], ['+$50', 340]].forEach(([s, y]) => { if (h > y + 30) text(c, 265, 720 + y, s, 48, 0, { dark: true }); });
      if (h > 500) { seg(c, [[150, 1110], [380, 1110]], .05, 5); text(c, 265, 1180, '$1,725', 74, 0, { dark: true }); } }
    fig(c, 590, F + 20, 400, { lit: 1, lean: -.05 * k, armL: mix([-.08, .08], [-.25, -.06], k), armR: [.1, .06] });
    if (t > at('bill') - .1) sparks(c, 265, 1180, ramp(t, at('bill') - .1, .6), 10, 200);
  }, { arrive: 'fade', d: .3 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay(c => example(c));
  G.overlay((c, t) => G.captions(c, t));
})();
