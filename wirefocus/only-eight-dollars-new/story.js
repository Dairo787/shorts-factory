// WireFocus "Only Eight Dollars", rich version. Running object: the small crumpled receipts from the jacket pocket.
// Example receipts (ledger E01): sum $65.00.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, coin, lamp, win, desk, cal, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330, T = F - 230;        // T = counter top
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const reach = (x, y, s, sgn, p) => [(p[0] - x - sgn * s * .16) / s, (p[1] - y + s * .45) / s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const ITEMS = [['SNACK', '$4.00'], ['COFFEE', '$6.50'], ['LUNCH', '$12.00'], ['FRIES', '$8.00'], ['CHARGER', '$14.00'], ['GAME', '$9.50'], ['CANDLE', '$11.00']];

  function wall(c, k = .09) { for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, -200], [-240 + i * 195, F]], k, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3); }
  function counter(c, x = 540, w = 760) { rect(c, x - w / 2, T, w, 26, .8, { r: 6 }); rect(c, x - w / 2 + 25, T + 26, w - 50, 204, .4, { fill: '#080808', r: 4 }); }
  // a paper receipt; y = middle. flat 0 = crumpled, 1 = smooth
  function receipt(c, x, y, w, h, { item, amt, flat = 1, r = 0, a = 1, lit = 1 } = {}) {
    put(c, x, y, c => {
      const pts = [[-w / 2, -h / 2], [w / 2, -h / 2]], j = (1 - flat) * w * .16;
      for (let i = 1; i < 4; i++) pts.push([w / 2 + (i % 2 ? -j : j), -h / 2 + h * i / 4]);
      for (let i = 0; i <= 6; i++) pts.push([w / 2 - w * i / 6, h / 2 - (i % 2 ? 14 : 0)]);
      for (let i = 3; i > 0; i--) pts.push([-w / 2 + (i % 2 ? j : -j), -h / 2 + h * i / 4]);
      c.save(); line(c, lit, 4); c.fillStyle = '#121212'; path(c, pts, true); c.fill(); c.stroke(); c.restore();
      if (flat < .8) { seg(c, [[-w * .3, -h * .2], [w * .1, h * .05], [-w * .15, h * .25]], lit * .7, 3); seg(c, [[w * .3, -h * .3], [w * .05, 0]], lit * .7, 3); return; }
      for (let i = 0; i < 2; i++) seg(c, [[-w * .34, -h * .32 + i * h * .11], [w * (i ? .1 : .34), -h * .32 + i * h * .11]], lit * .5, 4);
      if (item) text(c, 0, h * .03, item, Math.min(34, w * .17), lit * .8);
      if (amt) text(c, 0, h * .25, amt, Math.min(64, w * .27), lit);
    }, { r, a });
  }
  // the savings jar for your own place, y = bottom
  function jar(c, x, y, n, lit = .9) { rect(c, x - 90, y - 210, 180, 210, lit, { fill: '#0b0b0b', r: 30, lw: 5 }); rect(c, x - 62, y - 240, 124, 30, lit, { r: 8 });
    for (let i = 0; i < n; i++) coin(c, x - 45 + (i % 3) * 45, y - 32 - Math.floor(i / 3) * 44, 23);
    path(c, [[x - 34, y - 295], [x, y - 330], [x + 34, y - 295]]); c.save(); line(c, lit, 5); c.stroke(); c.restore(); rect(c, x - 24, y - 297, 48, 40, lit, { r: 2 }); }
  function jacket(c, x, y, out_ = 0) {       // hanging on a hook, y = hook
    disc(c, x, y, 10, '#fff'); c.save(); line(c, .7, 5); c.fillStyle = '#0e0e0e'; path(c, [[x - 40, y + 20], [x - 140, y + 80], [x - 165, y + 330], [x - 110, y + 340], [x - 100, y + 200], [x - 100, y + 430], [x + 100, y + 430], [x + 100, y + 200], [x + 110, y + 340], [x + 165, y + 330], [x + 140, y + 80], [x + 40, y + 20], [x, y + 90]], true); c.fill(); c.stroke(); c.restore();
    seg(c, [[x, y + 90], [x, y + 430]], .5, 3); rect(c, x + 22, y + 270, 66, 16, .9, { r: 3 }); if (out_) seg(c, [[x + 55, y + 286], [x + 55 + 40 * out_, y + 286 + 60 * out_], [x + 88, y + 286]], .9, 5);
  }
  const heap = (i) => [430 + i * 62 + (i % 2 ? 14 : -10), T - 40 - (i % 3) * 26];

  // S1: you empty your jacket pocket; receipts hit the counter
  shot(0, L(1), [[0, 540, 800, 1.04], [at('pocket'), 580, 760, 1.08], [at('hits'), 520, 830, 1.08], [L(1), 540, 850, 1.14]], (c, t) => {
    wall(c); lamp(c, 520, 250, { top: -300, w: 400, a: .11 }); counter(c, 620, 640); const pull = out(ramp(t, .05, .5));
    jacket(c, 790, 420, pull);
    for (let i = 0; i < 7; i++) { const k = ramp(t, .2 + i * .36, .65); if (k <= 0) continue; const p = mix([840, 720], heap(i), k); receipt(c, p[0], p[1] - Math.sin(k * Math.PI) * 180, 90, 100, { flat: 0, r: k * 6 + i, lit: .95 }); }
    fig(c, 240, F, 440, { lit: 1, lean: .05, armR: mix([.14, .2], [.46, -.2], out(ramp(t, at('empty') - .1, .3))) });
    const n = ramp(t, at('crumpled') - .1, .25); if (n > 0) plate(c, 390, 390, 'RECEIPTS', n, { size: 74 });
    sparks(c, 600, T - 40, ramp(t, at('counter') - .1, .6), 12, 260);
  });

  // S2: you smooth them flat, and not one is over $15
  shot(L(1), L(2), [[L(1), 540, 860, 1.12], [at('not'), 540, 780, 1], [L(2), 540, 760, 1.04]], (c, t) => {
    wall(c); lamp(c, 540, 230, { top: -300, w: 450, a: .12 }); counter(c, 540, 900);
    const xs = [230, 440, 650, 860], f = i => ramp(t, at('smooth') - .1 + i * .34, .3);
    [0, 1, 2, 4].forEach((n, i) => receipt(c, xs[i], T - 230, 180, 250, { item: ITEMS[n][0], amt: ITEMS[n][1], flat: f(i), r: (1 - f(i)) * .5, lit: .95 }));
    const i = clamp(Math.floor((t - at('smooth')) / .34), 0, 3), sm = t < at('not') ? Math.sin(t * 14) * 50 : 0;
    const x = lerp(300, 820, ramp(t, at('smooth'), 1.3));
    fig(c, x - 130, F + 70, 330, { lit: 1, armR: t < at('not') ? reach(x - 130, F + 70, 330, 1, [x + sm - 20, T - 110]) : null });
    const m = ramp(t, at('fifteen') - .15, .25); if (m > 0) plate(c, 540, 440, 'MAX $15', m, { size: 100 });
    for (let k = 0; k < 4; k++) { const q = ramp(t, at('one') + k * .16, .25); if (q > 0) put(c, xs[k] + 55, T - 350, c => { disc(c, 0, 0, 30, '#fff'); seg(c, [[-13, 2], [-3, 13], [16, -12]], 0, 7); }, { s: back(q) }); }
  }, { arrive: 'zoom', d: .34, fx: 540, fy: 850 });

  // S3: Monday's gas station snack, Thursday's second phone charger
  shot(L(2), L(3), [[L(2), 360, 770, 1.06], [at('snack'), 380, 750, 1.08], [at('thursdays'), 900, 750, 1.08], [L(3), 940, 760, 1.1]], (c, t) => {
    wall(c); for (const x of [300, 980]) { lamp(c, x, 200, { top: -300, w: 250, a: .08 }); for (const y of [520, 720]) { seg(c, [[x - 220, y], [x + 220, y]], .45, 6); for (let i = 0; i < 6; i++) rect(c, x - 200 + i * 70, y - 64 - (i % 2) * 14, 46, 60 + (i % 2) * 14, .25, { r: 6 }); } }
    rect(c, 110, 240, 380, 100, .9, { r: 10 }); text(c, 300, 290, 'GAS', 60, 1); rect(c, 790, 240, 380, 100, .9, { r: 10 }); text(c, 980, 290, 'PHONES', 60, 1);
    const g = ramp(t, at('snack') - .25, .35), ph = ramp(t, at('charger') - .3, .35), x = lerp(220, 840, ease(ramp(t, at('thursdays') - .35, .7)));
    const hp = [x + 140, F - 370];
    fig(c, x, F, 430, { lit: 1, armR: reach(x, F, 430, 1, hp) });
    if (t < at('thursdays')) put(c, hp[0] + 20, hp[1] - 30, c => { rect(c, -36, -50, 72, 100, 1, { r: 16, fill: '#222' }); text(c, 0, 0, 'CHIPS', 20, 1); }, { a: g }); else put(c, hp[0] + 20, hp[1] - 30, c => { rect(c, -30, -34, 60, 68, 1, { r: 12 }); seg(c, [[0, 34], [0, 70], [30, 90]], 1, 7); seg(c, [[-12, -34], [-12, -58]], 1, 7); seg(c, [[12, -34], [12, -58]], 1, 7); }, { a: ph });
    if (g > 0) { receipt(c, 440, 920, 190, 230, { item: 'SNACK', amt: '$4.00', a: g * 2 * (1 - ramp(t, at('thursdays') - .2, .3)), r: .08 }); plate(c, 300, 420, 'MONDAY', g, { size: 58 }); }
    if (ph > 0) { receipt(c, 1090 - 30, 920, 190, 230, { item: 'CHARGER', amt: '$14.00', a: ph * 2, r: -.07 }); plate(c, 980, 420, 'THURSDAY', ph, { size: 58 }); }
    const s = ramp(t, at('second') - .1, .25); if (s > 0) plate(c, 900, 640, '#2', s, { size: 70, dark: true });
  }, { arrive: 'right' });

  // S4: at every register you shrugged: it is only $8
  shot(L(3), L(4), [[L(3), 540, 790, 1], [at('shrugged'), 500, 780, 1.04], [at('eight'), 525, 730, 1.05], [L(4), 530, 730, 1.07]], (c, t) => {
    wall(c); lamp(c, 780, 260, { top: -300, w: 250, a: .08 }); const ring = pulse(t, at('register'), .4);
    fig(c, 900, F - 10, 390, { lit: .45, tie: true, armL: [-.34, -.05] });
    counter(c, 750, 420); rect(c, 660, T - 120, 200, 120, .8, { r: 12 }); rect(c, 690, T - 220 - ring * 10, 140, 80, .9, { r: 8 }); text(c, 760, T - 180 - ring * 10, '$8.00', 44, 1);
    const sh = out(ramp(t, at('shrugged') - .1, .3));
    fig(c, 335, F, 450, { lit: 1, squash: 1 - .06 * pulse(t, at('shrugged'), .6), armL: sh > 0 ? mix([-.1, .1], [-.34, -.16], sh) : null, armR: sh > 0 ? mix([.1, .1], [.34, -.16], sh) : null });
    const o = ramp(t, at('only') - .1, .25); if (o > 0) plate(c, 410, 550, 'ONLY $8', o, { size: 100, r: -.06 });
    for (let i = 0; i < 3; i++) { const k = ramp(t, at('every') + i * .4, .5); if (k > 0 && k < 1) receipt(c, lerp(760, 190, k), lerp(T - 240, 760, k) - Math.sin(k * 3.14) * 130, 80, 100, { flat: 0, r: k * 5 }); }
  }, { arrive: 'left' });

  // S5: the savings account for your own place still says $0
  shot(L(4), L(5), [[L(4), 500, 780, 1.04], [at('own'), 600, 700, 1.08], [at('zero'), 640, 680, 1.16], [L(5), 650, 690, 1.2]], (c, t) => {
    wall(c); rect(c, 90, 420, 250, F - 420, .25, { r: 6 }); disc(c, 305, 880, 12, grey(.35)); win(c, 400, 260, 180, 180, { p: .6, lit: .25 });
    rect(c, 430, 500, 470, 320, .95, { r: 24, fill: '#0c0c0c' }); text(c, 665, 560, 'YOUR OWN PLACE', 40, ramp(t, at('own') - .4, .3) * .9 + .1); text(c, 665, 700, '$0', 180, lerp(.5, 1, ramp(t, at('zero') - .1, .2))); text(c, 665, 780, 'SAVINGS', 32, .6);
    jar(c, 780, F - 20, 0, .65);
    fig(c, 300, F, 440, { lit: 1, armR: [.34, -.3 + .05 * pulse(t, at('opened'), .5)] }); rect(c, 395, 900 - 10, 60, 110, .9, { r: 12 });
    sparks(c, 665, 700, ramp(t, at('zero') - .05, .6), 12, 270); G.cross(c, 665, 700, 40, 0);
    const s = ramp(t, at('still') - .1, .25); if (s > 0) plate(c, 520, 940, 'STILL', s, { size: 56, dark: true });
  }, { arrive: 'right' });

  // S6: laid side by side, the receipts total $65
  const SPOT = [[200, 620], [427, 620], [653, 620], [880, 620], [313, 900], [540, 900], [767, 900]];
  shot(L(5), L(6), [[L(5), 540, 770, 1.06], [at('total'), 540, 720, 1], [L(6), 540, 700, 1.06]], (c, t) => {
    wall(c); lamp(c, 540, 150, { top: -300, w: 520, a: .1 }); rect(c, 60, 470, 960, 590, .35, { r: 20 });
    let sum = 0;
    ITEMS.forEach(([it, amt], i) => { const a = at('laid') - .1 + i * .24, k = out(ramp(t, a, .35)); sum += k * parseFloat(amt.slice(1)); if (k > 0) receipt(c, SPOT[i][0], SPOT[i][1] - (1 - k) * 240, 200, 250, { item: it, amt, a: k * 2, r: (1 - k) * .4, lit: .9 }); });
    const q = ramp(t, at('total') - .1, .25); plate(c, 540, 330, '$' + Math.round(sum), 1, { size: 120 + 30 * pulse(t, at('sixty-five'), .6), r: 0 });
    if (q > 0) text(c, 540, 190, 'ONE WEEK', 54, q);
    fig(c, 150, F + 40, 280, { lit: 1, armR: t < at('total') ? [.36, -.42 + .08 * Math.sin(t * 12)] : [.14, -.5] });
    sparks(c, 540, 330, ramp(t, at('dollars', 3) - .2, .6), 14, 380);
  }, { arrive: 'down' });

  // S7: keep that pace: about $280 a month
  shot(L(6), L(7), [[L(6), 540, 740, 1], [at('two'), 540, 720, 1.08], [L(7), 540, 700, 1.12]], (c, t) => {
    wall(c); const W = ['WEEK 1', 'WEEK 2', 'WEEK 3', 'WEEK 4'], amt = 65 + Math.round(215 * ease(ramp(t, at('pace') - .1, at('eighty') - at('pace') + .2)));
    W.forEach((w, i) => { const x = 200 + i * 227, k = ramp(t, at('keep') - .1 + i * .55, .3); cal(c, x, 420, 180, 'WEEK', String(i + 1), { lit: lerp(.3, 1, k) });
      for (let j = 0; j < 5; j++) { const q = ramp(t, at('keep') + i * .55 + j * .07, .3); if (q > 0) receipt(c, x + (j % 2 ? 12 : -12), lerp(530, F - 70 - j * 56, q), 130, 78, { flat: 0, r: (j % 2 ? .3 : -.25), lit: .7 }); } });
    plate(c, 540, 670, '$' + amt, 1, { size: 140, r: -.03 });
    const m = ramp(t, at('month') - .4, .25); if (m > 0) plate(c, 540, 820, 'A MONTH', m, { size: 60, dark: true });
    text(c, 540, 220, 'ABOUT', 54, ramp(t, at('about') - .1, .3));
    fig(c, 110, F, 220, { lit: 1 }); fig(c, 970, F, 220, { lit: .3 });
  }, { arrive: 'right' });

  // S8: the pile is a monthly bill you never agreed to
  shot(L(7), L(8), [[L(7), 540, 840, 1.08], [at('bill'), 540, 730, 1], [at('agreed'), 560, 730, 1.06], [L(8), 560, 720, 1.1]], (c, t) => {
    wall(c); lamp(c, 640, 180, { top: -300, w: 380, a: .11 });
    rect(c, 850, 380, 180, F - 380, .3, { r: 6 }); rect(c, 880, 800, 120, 24, .7, { r: 4 });
    const m = ease(ramp(t, at('pile', 2) - .1, at('bill') - at('pile', 2) + .2));
    for (let i = 0; i < 7; i++) { const p = mix([240 + i * 100, T - 30 - (i % 3) * 30], [640, 640], m); if (m < 1) receipt(c, p[0], p[1], 100, 120, { flat: 0, r: i + m * 3, a: 1 - m * m }); }
    if (m > .2) { receipt(c, 640, 640, 180 + 230 * m, 220 + 360 * m, { a: m }); text(c, 640, 570, 'MONTHLY', 56, m); text(c, 640, 640, 'BILL', 56, m); text(c, 640, 760, '$280', 120, m); }
    const no = ramp(t, at('never') - .1, .25);
    fig(c, 230, F, 430, { lit: 1, lean: -.07 * no, armL: no > 0 ? mix([-.1, .1], [-.3, -.4], no) : null, armR: no > 0 ? mix([.1, .1], [.3, -.4], no) : null });
    if (no > 0) plate(c, 640, 300, 'NEVER AGREED', no, { size: 70, r: .05 });
  }, { arrive: 'up' });

  // S9: your own place gets paid last
  function queue(c, t, k, count) {      // k 0 = your place at the back, 1 = at the front
    const NAMES = ['SNACK', 'COFFEE', 'GAME'];
    NAMES.forEach((n, i) => { const x = lerp(300 + i * 200, 530 + i * 195, k); receipt(c, x, F - 150, 180, 240, { item: n, amt: '$', lit: .55 }); });
    const x = lerp(915, 320, k), y = F - 30 - Math.sin(k * Math.PI) * 420; glow(c, x, y - 150, 220, .2); jar(c, x, y, count, 1);
  }
  shot(L(8), L(9), [[L(8), 530, 780, 1], [at('paid', 1), 540, 770, 1.02], [at('last'), 550, 780, 1.04], [L(9), 550, 790, 1.04]], (c, t) => {
    wall(c); rect(c, 60, 440, 200, 200, .8, { r: 12 }); text(c, 160, 500, 'PAID', 48, 1); text(c, 160, 580, String(1 + Math.floor(ramp(t, L(8), 1.5) * 2.99)), 80, 1);
    queue(c, t, 0, 0); const s = ramp(t, at('own', 2) - .1, .25); if (s > 0) plate(c, 760, 760, 'YOUR PLACE', s, { size: 56 });
    const l = ramp(t, at('last') - .1, .25); if (l > 0) plate(c, 620, 400, 'LAST', l, { size: 140, r: -.05 });
    fig(c, 140 + 20 * ramp(t, L(8), 1.5), F + 20, 280, { lit: 1 });
  }, { arrive: 'left' });

  // S10: today, put the next small buy back
  shot(L(9), L(10), [[L(9), 520, 780, 1.04], [at('buy'), 590, 740, 1.1], [L(10), 600, 730, 1.14]], (c, t) => {
    wall(c); lamp(c, 760, 200, { top: -300, w: 300, a: .12 }); for (const y of [560, 760, 960]) { seg(c, [[560, y], [1000, y]], .55, 7); for (let i = 0; i < 5; i++) if (!(y === 760 && i === 1)) rect(c, 590 + i * 80, y - 90, 56, 84, .3, { r: 8 }); }
    const k = ease(ramp(t, at('put') - .1, at('back') - at('put') + .2)), p = mix([420, 820], [698, 710], k);
    fig(c, 300, F, 450, { lit: 1, lean: .08 * k, armR: k < .99 ? reach(300, F, 450, 1, [p[0] - 30, p[1] + 20]) : mix(reach(300, F, 450, 1, [660, 760]), [.12, .12], ramp(t, at('back'), .4)) });
    rect(c, p[0] - 35, p[1] - 60, 70, 110, 1, { fill: '#fff', r: 12 }); text(c, p[0], p[1] - 5, '$8', 40, 0, { dark: true });
    const d = ramp(t, at('today') - .1, .25); if (d > 0) plate(c, 360, 350, 'TODAY', d, { size: 100 });
    const b = ramp(t, at('back') - .05, .25); if (b > 0) { plate(c, 700, 450, 'PUT BACK', b, { size: 60, dark: true }); sparks(c, 698, 710, ramp(t, at('back'), .6), 12, 160); }
  }, { arrive: 'right' });

  // S11: open your bank app and move that price to savings
  function phone(c, x, y, big, sm) { rect(c, x - 150, y - 290, 300, 580, 1, { r: 44, fill: '#0c0c0c', lw: 7 }); text(c, x, y - 225, 'BANK', 44, .9); text(c, x, y - 60, big, 110, 1); rect(c, x - 110, y + 110, 220, 90, null, { fill: '#fff', r: 45 }); text(c, x, y + 155, sm, 46, 0, { dark: true }); }
  shot(L(10), L(11), [[L(10), 480, 770, 1], [at('move'), 540, 760, 1.04], [at('savings', 2), 620, 780, 1.1], [L(11), 630, 780, 1.12]], (c, t) => {
    wall(c); lamp(c, 790, 280, { top: -300, w: 240, a: .12 }); const tap = pulse(t, at('move') - .1, .5), go = ramp(t, at('move'), at('savings', 2) - at('move') + .3);
    const op = out(ramp(t, at('open') - .1, .35)); put(c, 380, 640, c => phone(c, 0, 0, '$8', 'MOVE'), { s: lerp(.6, 1, op) });
    sparks(c, 380, 795, ramp(t, at('move') - .05, .5), 10, 170);
    fig(c, 130, F + 20, 400, { lit: 1, armR: reach(130, F + 20, 400, 1, [290, 900 - tap * 60]) });
    counter(c, 800, 320); const n = go > .95 ? 1 : 0; jar(c, 800, T, n);
    if (go > 0 && go < 1) { const p = mix([380, 560], [800, T - 200], ease(go)); coin(c, p[0], p[1] - Math.sin(go * Math.PI) * 260, 60, { txt: '$8' }); }
    const s = ramp(t, at('savings', 2) - .1, .25); if (s > 0) plate(c, 780, 590, '+$8', s, { size: 90 });
  }, { arrive: 'up' });

  // S12: your own place gets paid first
  shot(L(11), L(12), [[L(11), 550, 780, 1.04], [at('first'), 530, 760, 1], [L(12), 530, 750, 1.04]], (c, t) => {
    wall(c); const k = ease(ramp(t, at('own', 3) - .15, at('paid', 2) - at('own', 3) + .4)); queue(c, t, k, 1);
    const f = ramp(t, at('first') - .1, .25); if (f > 0) { plate(c, 450, 520, 'FIRST', f, { size: 150, r: -.05 }); sparks(c, 320, F - 180, ramp(t, at('first'), .6), 12, 220); }
    fig(c, 135, F + 20, 300, { lit: 1, armR: f > 0 ? [.24, -.42] : [.3, .05] });
  }, { arrive: 'left' });

  // S13: every time it is only $8, move the eight
  shot(L(12), L(13), [[L(12), 540, 780, 1.04], [at('move', 2), 560, 750, 1], [L(13), 580, 750, 1.12]], (c, t) => {
    wall(c); lamp(c, 760, 220, { top: -300, w: 340, a: .13 }); counter(c, 760, 380);
    const hits = [at('every', 2), at('only', 2) + .1, at('eight', 2), at('move', 2), at('eight', 3)], n = hits.filter(a => t > a + .45).length;
    jar(c, 760, T, n, 1); plate(c, 760, 600, '$' + n * 8, 1, { size: 100, r: 0 });
    hits.forEach(a => { const k = ramp(t, a, .45); if (k > 0 && k < 1) { const p = mix([380, F - 500], [760, T - 220], k); coin(c, p[0], p[1] - Math.sin(k * Math.PI) * 240, 46, { txt: '$8' }); } });
    const flick = Math.max(...hits.map(a => pulse(t, a - .1, .35)));
    fig(c, 280, F, 450, { lit: 1, lean: .06 * flick, armR: [.38 + .04 * flick, -.2 - .25 * flick] });
    const e = ramp(t, at('every', 2) - .1, .25); if (e > 0) plate(c, 420, 340, 'EVERY TIME', e, { size: 74 });
  }, { arrive: 'right' });

  // S14: the first picture with one change: the receipt says deposit
  shot(L(13), G.dur + 1, [[L(13), 540, 800, 1.04], [at('pocket', 2), 580, 760, 1.08], [at('deposit') - .1, 530, 720, 1.04], [G.dur + .5, 530, 700, 1.1, 'lin']], (c, t) => {
    wall(c); lamp(c, 520, 250, { top: -300, w: 400, a: .14 }); counter(c, 620, 640); const k = ease(ramp(t, at('receipt') - .15, at('says', 2) - at('receipt') + .3));
    jacket(c, 790, 420, 1); jar(c, 400, T, 5, .8);
    const p = mix([845, 760], [610, 640], k);
    fig(c, 220, F, 440, { lit: 1, armR: mix([.46, -.2], [.5, -.42], k) });
    receipt(c, p[0], p[1] - Math.sin(k * Math.PI) * 140, lerp(90, 330, k), lerp(100, 420, k), { r: (1 - k) * 2, lit: 1 });
    if (k > .8) { const d = ramp(t, at('deposit') - .1, .25); text(c, 610, 700, '+$8.00', 74, 1); if (d > 0) plate(c, 610, 590, 'DEPOSIT', d, { size: 62, dark: true }); }
    sparks(c, 610, 640, ramp(t, at('deposit'), .7), 16, 330);
  }, { arrive: 'fade', d: .4 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
