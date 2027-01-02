// WireFocus "The Payday Balance", rich version. Running object: the $1,800 balance. The bills already sit inside it;
// pull them out, cut the rest into 14 days of $30, and a $60 dinner eats two of them. Example maths.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, coin, lamp, win, desk, plant, cal, sparks, plate, shot, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const money = v => '$' + Math.round(v).toLocaleString('en-US');
  const BILLS = [['RENT', 950], ['CAR', 250], ['INSURANCE', 120], ['PHONE', 60]];

  function room(c, far, extra) { far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); win(c, 80, 300, 300, 330, { p: .5, kind: 'sun', day: .45, lit: .28 }); extra && extra(c); }); }
  // the bank app on a big phone; x,y = middle
  function app(c, x, y, val, { label = 'BALANCE', a = 1, s = 1, lit = 1 } = {}) {
    put(c, x, y, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; rect(c, -210, -300, 420, 600, lit, { r: 46, lw: 7 }); c.restore();
      rect(c, -60, -280, 120, 18, null, { fill: grey(.4), r: 9 }); text(c, 0, -170, label, 36, .65);
      text(c, 0, -50, val, val.length > 5 ? 112 : 130, 1);
      for (let i = 0; i < 3; i++) rect(c, -150, 70 + i * 62, [300, 240, 270][i], 30, null, { fill: grey(.22), r: 10 }); }, { a, s });
  }
  // a bill: sheet of paper with name and amount
  function bill(c, x, y, i, { lit = 1, a = 1, r = 0, s = 1 } = {}) {
    put(c, x, y, c => { rect(c, -105, -78, 210, 156, lit, { r: 10, lw: 5 }); text(c, 0, -36, BILLS[i][0], i === 2 ? 27 : 34, lit); text(c, 0, 24, money(BILLS[i][1]), 52, lit); }, { a, r, s });
  }
  // the balance as one long tank: left = free, right = bills inside (k = shown, gone = pulled out)
  function tank(c, y, ks, gone) {
    const x = 90, w = 900, h = 190, px = v => w * v / 1800;
    rect(c, x - 12, y - 12, w + 24, h + 24, .6, { r: 20, lw: 5 });
    const used = BILLS.reduce((s, b, i) => s + b[1] * (1 - gone[i]), 0), total = 420 + used;
    c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, px(total), h, 12); c.fill(); c.restore();
    let xr = x + px(total);
    for (let i = 3; i >= 0; i--) { const cw = px(BILLS[i][1] * (1 - gone[i])); xr -= cw; if (ks[i] <= 0 || cw < 6) continue;
      c.save(); c.globalAlpha *= clamp(ks[i]); rect(c, xr + 4, y + 8, cw - 8, h - 16, .8, { r: 6, lw: 4 }); c.restore(); }
  }
  // one day as a calendar tile worth $30; dead = crossed out
  function day(c, x, y, { k = 1, val = '$30', dead = 0, s = 1 } = {}) {
    if (k <= 0) return; put(c, x, y, c => { const on = dead < .5; rect(c, -58, -62, 116, 124, on ? .95 : .35, { fill: on ? grey(.94) : '#0d0d0d', r: 14, lw: 4 });
      if (val) text(c, 0, 8, val, 44, on ? 0 : .35, { dark: on }); if (dead > 0) G.cross(c, 0, 0, 34, dead); }, { s: back(k) * s });
  }
  const slot = i => [150 + (i % 7) * 130, 520 + Math.floor(i / 7) * 150];
  const checks = (c, n) => { for (let i = 0; i < 14; i++) day(c, ...slot(i), n(i)); };

  // S1: "Payday hits, and your bank app shows eighteen hundred dollars."
  const hello = (c, t, far, val, label, last) => {
    room(c, far);
    lamp(c, 560, 130, { on: 1, top: -400, w: 420, toY: F, a: .07 }); plant(c, 985, F, 1, .45);
    const hold = last ? [.34, -.18] : mix([.16, .12], [.34, -.18], out(ramp(t, .1, .4)));
    app(c, 690, 670, val, { label });
    fig(c, 270, F, 430, { lit: 1, armR: hold });
  };
  shot(0, L(1), [[0, 540, 760, 1.0], [at('eighteen'), 560, 720, 1.07], [L(1), 570, 710, 1.1]], (c, t, far) => {
    const v = lerp(700, 1800, ease(ramp(t, at('shows'), at('dollars') - at('shows'))));
    hello(c, t, far, t < at('shows') ? '$ · · ·' : money(v), 'BALANCE');
    for (let i = 0; i < 14; i++) { const q = ramp(t, i * .07, 1.1); if (q > 0 && q < 1) coin(c, 130 + (i * 197) % 820, -40 + q * q * 500 + (i % 3) * 60, 30, { a: 1 - q }); }
    const pk = ramp(t, at('payday') - .02, .25) * (1 - ramp(t, at('bank') - .1, .2)); if (pk > 0) plate(c, 540, 250, 'PAYDAY', pk, { size: 120 });
    sparks(c, 690, 620, ramp(t, at('dollars') - .05, .6), 12, 340);
  });
  // S2: "So tonight, dinner out feels fine."
  const table2 = c => { seg(c, [[640, F], [640, F - 190]], .8, 10); seg(c, [[560, F], [720, F]], .8, 8); rect(c, 500, F - 215, 280, 26, .85, { r: 8 }); seg(c, [[590, F - 215], [590, F - 262]], .8, 5); seg(c, [[565, F - 292], [590, F - 262], [615, F - 292]], .8, 5); disc(c, 700, F - 226, 34, '#0a0a0a', .7, 4); };
  shot(L(1), L(2), [[L(1), 520, 760, 1.04], [at('dinner'), 590, 740, 1.08], [L(2), 550, 730, 1.1]], (c, t, far) => {
    far(.4, c => { rect(c, 330, 420, 720, 720, .22, { r: 12 }); for (let i = 0; i < 3; i++) rect(c, 370 + i * 225, 600, 190, 400, .15, { r: 4, lw: 3 }); win(c, 40, 140, 250, 230, { p: .6, kind: 'moon', lit: .28 }); });
    const d = ramp(t, at('dinner') - .1, .25); if (d > 0) put(c, 690, 470, c => { rect(c, -250, -65, 500, 130, .95, { r: 18 }); text(c, 0, 0, 'DINNER OUT', 60, 1); }, { s: back(d) });
    table2(c); glow(c, 590, F - 300, 160, .3 + .15 * Math.sin(t * 9));
    const walk = ease(ramp(t, L(1) - .1, at('feels') - L(1))), x = lerp(60, 300, walk), hop = Math.abs(Math.sin(walk * Math.PI * 3)) * 26 * (walk < 1 ? 1 : 0), ok = ramp(t, at('fine') - .1, .25);
    fig(c, x, F - hop, 420, { lit: 1, armL: ok > 0 ? mix([-.1, .1], [-.3, -.4], ok) : null, armR: [.2, -.02] });
    app(c, x + 180, F - 190, '$1,800', { s: .27 }); sparks(c, x, F - 470, ramp(t, at('fine') - .05, .6), 9, 120);
  }, { arrive: 'left' });
  // S3: "But that number can't show you what's already waiting for the money."
  shot(L(2), L(3), [[L(2), 540, 700, 1.15], [at('already'), 540, 740, 1.0], [L(3), 540, 730, 1.03]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) rect(c, -200 + i * 190, 200, 150, 940, .09, { fill: '#080808', lw: 2 }); });
    const w = ramp(t, at('already') - .25, .9);
    [[240, 520, -.16], [850, 480, .14], [200, 900, .1], [880, 880, -.1]].forEach(([x, y, r], i) => { const k = ease(clamp(w * 1.8 - i * .22)), sx = x < 540 ? -260 : 1340;
      put(c, lerp(sx, x, k), y + 8 * Math.sin(t * 3 + i), c => { rect(c, -105, -78, 210, 156, .6, { r: 10 }); text(c, 0, 0, '?', 90, .85); }, { r, a: k }); });
    app(c, 540, 700, '$1,800', { s: lerp(1.1, .95, w) });
    const m = ramp(t, at('waiting') - .05, .25); if (m > 0) plate(c, 540, 1130, 'WAITING', m, { size: 90 });
  }, { arrive: 'zoom', d: .4, fx: 640, fy: 700 });
  // S4: "Next week, rent takes nine hundred and fifty. Your car, insurance and phone bills take four hundred thirty more."
  const bx = [200, 430, 660, 890], drop = [at('rent') - .1, at('car') - .1, at('insurance') - .1, at('phone') - .1];
  shot(L(3), L(5), [[L(3), 520, 770, 1.0], [at('nine'), 500, 760, 1.05], [L(4), 540, 750, 1.0], [at('four'), 560, 770, 1.05], [L(5), 540, 760, 1.02]], (c, t, far) => {
    room(c, far); const ks = drop.map(a => ramp(t, a + .25, .25));
    const nw = ramp(t, at('next') - .1, .3) * (1 - drop.length * 0) * (1 - ramp(t, L(4) - .2, .2)); if (nw > 0) plate(c, 540, 270, 'NEXT WEEK', nw, { size: 80, dark: true });
    const t4 = ramp(t, at('four') - .1, .3); if (t4 > 0) plate(c, 540, 270, '+ $430 MORE', t4, { size: 80 });
    tank(c, 850, ks, [0, 0, 0, 0]); text(c, 540, 1100, '$1,800', 90, 1);
    drop.forEach((a, i) => { const q = ease(ramp(t, a, .45)); if (q <= 0) return; bill(c, bx[i], lerp(-100, 560 + (i % 2) * 40, q), i, { r: (i % 2 ? .06 : -.06) * q, s: 1 + .12 * pulse(t, a + .35, .35) });
      const xs = [90 + 900 * (420 + 475) / 1800, 90 + 900 * (420 + 950 + 125) / 1800, 90 + 900 * (420 + 1200 + 60) / 1800, 90 + 900 * (1770) / 1800];
      const k = ramp(t, a + .3, .3); if (k > 0) seg(c, [[bx[i], 650 + (i % 2) * 40], [lerp(bx[i], xs[i], k), lerp(650 + (i % 2) * 40, 840, k)]], .45, 3); });
  }, { arrive: 'up' });
  // S5: "None of them has left your account yet, so the balance still looks full."
  shot(L(5), L(6), [[L(5), 540, 760, 1.05], [at('still'), 540, 740, 1.0], [L(6), 540, 730, 1.07]], (c, t, far) => {
    room(c, far); lamp(c, 540, 120, { on: 1, top: -400, w: 500, toY: F, a: .08 });
    const full = ramp(t, at('looks') - .2, .4);
    app(c, 540, 540, '$1,800', { s: .85 });
    c.save(); c.globalAlpha *= 1 - .55 * full; tank(c, 850, [1, 1, 1, 1], [0, 0, 0, 0]); ['950', '250', '120', '60'].forEach((v, i) => i < 3 && text(c, [538, 838, 930][i], 945, '$' + v, i ? 26 : 50, .8)); c.restore();
    if (full > 0) plate(c, 540, 945, 'LOOKS FULL', full, { size: 90 });
    const ny = ramp(t, at('left') - .15, .3) * (1 - full); if (ny > 0) plate(c, 540, 945, 'NOT PAID YET', ny, { size: 66, dark: true });
    fig(c, 170, F, 260, { lit: 1, armR: full > .5 ? [.2, -.2] : [.1, .1] }); fig(c, 930, F, 200, { lit: .25 });
  }, { arrive: 'fade' });
  // S6: "Take them out, and what's left is four hundred twenty."
  const pull = [at('take', 2) - .15, at('take', 2) + .1, at('them', 2) + .1, at('out') ];
  shot(L(6), L(7), [[L(6), 540, 760, 1.04], [at('four', 2) - .2, 500, 740, 1.08], [L(7), 480, 750, 1.12]], (c, t, far) => {
    room(c, far);
    const g = pull.map(a => ease(ramp(t, a, .55))), val = 1800 - BILLS.reduce((s, b, i) => s + b[1] * g[i], 0);
    const done = ramp(t, at('twenty') - .05, .3);
    text(c, 540, 380, money(val), 190 + 30 * pulse(t, at('twenty'), .4), 1); text(c, 540, 500, done > .5 ? 'LEFT' : 'TAKE OUT THE BILLS', 40, .7);
    tank(c, 760, [1, 1, 1, 1], g);
    g.forEach((q, i) => { if (q > 0 && q < 1) bill(c, lerp(850 - i * 80, 1250, q), lerp(760, 250 + i * 120, q), i, { r: q * 1.2, a: 1 - q * .6 }); });
    const yank = Math.max(...pull.map(a => pulse(t, a, .35)));
    fig(c, 820 + 60 * yank, F, 360, { lit: 1, lean: .1 * yank, armL: mix([-.2, -.35], [-.05, -.4], yank), armR: mix([.1, -.4], [.3, -.35], yank) });
    sparks(c, 195, 855, ramp(t, at('twenty'), .6), 12, 220);
  }, { arrive: 'right' });
  // S7: "That has to last all fourteen days until your next paycheck."
  shot(L(7), L(8), [[L(7), 540, 730, 1.02], [at('fourteen'), 540, 700, 1.06], [at('paycheck'), 580, 760, 1.04], [L(8), 590, 760, 1.06]], (c, t, far) => {
    room(c, far); text(c, 540, 280, '$420', 150, 1);
    const a = at('last') - .2, b = at('days') - a; checks(c, i => ({ k: ramp(t, a + i * b / 14, .2), val: '' }));
    const p = ramp(t, at('paycheck') - .2, .3); if (p > 0) put(c, 870, 860, c => { rect(c, -110, -60, 220, 120, 1, { fill: grey(.95), r: 14 }); text(c, 0, 0, 'PAY', 66, 0, { dark: true }); }, { s: back(p) });
    const n = ramp(t, at('fourteen') - .05, .25); if (n > 0) plate(c, 450, 880, '14 DAYS', n, { size: 90 });
    const i = Math.min(13, Math.max(0, Math.floor((t - a) / b * 14))), [x] = slot(i);
    fig(c, lerp(160, 880, ramp(t, a, b + .8)), F, 300, { lit: 1, armR: [.15, -.45], lean: .04 });
  }, { arrive: 'down' });
  // S8: "So you never had eighteen hundred to spend. What you had was thirty dollars a day."
  shot(L(8), L(10), [[L(8), 540, 760, 1.08], [at('eighteen', 2), 540, 730, 1.12], [L(9), 540, 720, 1.0], [at('thirty', 2), 540, 690, 1.06], [L(10), 540, 700, 1.1]], (c, t, far) => {
    room(c, far);
    const x = ramp(t, at('never') - .05, .4), gone = ramp(t, L(9) - .25, .3);
    if (gone < 1) { put(c, 540, 560, c => { text(c, 0, 0, '$1,800', 240, 1); G.cross(c, 0, 0, 150, x); }, { a: 1 - gone, s: 1 - .3 * gone }); }
    checks(c, i => { const a = at('what') - .2 + i * .04; return { k: ramp(t, a, .2), val: t > at('thirty', 2) - .1 + i * .035 ? '$30' : '', s: 1 }; });
    const p = ramp(t, at('thirty', 2) - .1, .25); if (p > 0) plate(c, 540, 880, '$30 A DAY', p, { size: 110 });
    const h = out(ramp(t, at('thirty', 2), .35)), no = pulse(t, at('never'), .8);
    fig(c, 540, F, 330, { lit: 1, lean: .06 * Math.sin(no * 9), armL: h > 0 ? mix([-.05, .1], [-.28, -.35], h) : [-.2, -.05], armR: h > 0 ? mix([.05, .1], [.28, -.35], h) : [.2, -.05] });
  }, { arrive: 'left' });
  // S9: "The dinner out on payday already ate two of those days."
  shot(L(10), L(11), [[L(10), 540, 800, 1.06], [at('ate') - .2, 540, 740, 1.0], [L(11), 520, 720, 1.05]], (c, t, far) => {
    far(.35, c => { win(c, 720, 850, 260, 260, { p: .4, kind: 'moon', lit: .25 }); });
    lamp(c, 640, 820, { on: 1, top: -400, w: 300, toY: F - 200, a: .09 });
    const a = at('ate') - .1, q = [ease(ramp(t, a, .6)), ease(ramp(t, a + .3, .6))];
    for (let i = 0; i < 14; i++) { const [x, y] = slot(i); day(c, x, y - 190, { dead: i < 2 ? ramp(q[i], .5, .5) : 0 }); if (i < 2 && q[i] > 0 && q[i] < 1) day(c, lerp(x, 640, q[i]), lerp(y - 190, F - 250, q[i]), { s: 1 - q[i] * .6 }); }
    table2(c);
    const r = ramp(t, at('dinner', 2) - .1, .3); if (r > 0) put(c, 870, 930, c => { rect(c, -105, -95, 210, 190, 1, { r: 8 }); text(c, 0, -50, 'DINNER', 34, .9); text(c, 0, 28, '$60', 82, 1); }, { r: .07, s: back(r) });
    const two = ramp(t, at('two') - .05, .25); if (two > 0) plate(c, 360, 860, '2 DAYS GONE', two, { size: 60 });
    const chew = Math.sin(t * 7) * .04; fig(c, 400, F, 360, { lit: 1, armR: [.34, .02 + chew], armL: [.3, .08] });
    fig(c, 950, F, 300, { lit: .4, armL: [-.2, -.05] });
  }, { arrive: 'right' });
  // S10: "On your next payday, subtract every bill due before the next one lands."
  shot(L(11), L(12), [[L(11), 540, 760, 1.0], [at('subtract'), 540, 730, 1.07], [L(12), 540, 750, 1.04]], (c, t, far) => {
    room(c, far);
    const s = at('subtract'), g = [0, 1, 2, 3].map(i => ease(ramp(t, s + i * .45, .45))), val = 1800 - BILLS.reduce((v, b, i) => v + b[1] * g[i], 0);
    const np = ramp(t, at('next', 2) - .1, .25) * (1 - ramp(t, s - .2, .2)); if (np > 0) plate(c, 540, 300, 'NEXT PAYDAY', np, { size: 80 });
    if (t > s - .1) text(c, 540, 330, money(val), 170, 1);
    g.forEach((q, i) => bill(c, lerp(200 + i * 227, 1300, q), 590 - Math.sin(q * Math.PI) * 120, i, { r: q * .8, a: 1 - q * q }));
    desk(c, 540, F, 880, 200, .7);
    const w = Math.max(...[0, 1, 2, 3].map(i => pulse(t, s + i * .45, .4)));
    fig(c, 200, F, 430, { lit: 1, armR: mix([.35, -.1], [.6, -.35], w), armL: [.2, .05] });
    const m = ramp(t, at('before') - .1, .3); if (m > 0) plate(c, 660, 1000, 'MINUS THE BILLS', m, { size: 52, dark: true });
  }, { arrive: 'up' });
  // S11: "Then divide what's left by the days until that paycheck."
  shot(L(12), L(13), [[L(12), 540, 750, 1.08], [at('days', 3), 540, 710, 1.0], [L(13), 540, 720, 1.05]], (c, t, far) => {
    room(c, far); const d = at('divide') - .1, q = ease(ramp(t, d + .2, .8));
    put(c, 540, 330, c => { rect(c, -200, -90, 400, 180, 1, { fill: grey(.95), r: 24 }); text(c, 0, 0, '$420', 120, 0, { dark: true }); }, { s: 1 - .1 * q, a: 1 });
    if (t > d) for (let i = 0; i < 14; i++) { const [x, y] = slot(i), k = ease(ramp(t, d + i * .05, .45)); day(c, lerp(540, x, k), lerp(330, y + 40, k), { k, val: t > at('until', 2) - .2 + i * .04 ? '$30' : '' }); }
    const p = ramp(t, d, .25); if (p > 0) plate(c, 540, 880, '÷ 14 DAYS', p, { size: 80, dark: true });
    const chop = pulse(t, d, .45); fig(c, 540, F, 330, { lit: 1, armR: mix([.15, -.15], [.02, -.6], chop), armL: mix([-.15, -.15], [-.02, -.6], chop) });
  }, { arrive: 'zoom', d: .36, fx: 540, fy: 600 });
  // S12: the first picture again, with one change: the app says what a day is worth
  shot(L(13), G.dur + 1, [[L(13), 570, 710, 1.1], [at('balance', 2), 560, 720, 1.07], [G.dur + .4, 540, 760, 1.0, 'lin']], (c, t, far) => {
    const sw = at('number', 2) - .05, k = ramp(t, sw, .35), flip = Math.abs(1 - 2 * k);
    hello(c, t, far, k > .5 ? '$30' : '$1,800', k > .5 ? 'A DAY' : 'BALANCE', true);
    if (k > 0 && k < 1) glow(c, 690, 620, 420, .5 * (1 - flip));
    sparks(c, 690, 620, ramp(t, sw + .2, .7), 14, 370);
    const n = ramp(t, at('never', 2) - .05, .3); if (n > 0) plate(c, 540, 250, 'YOUR REAL NUMBER', n, { size: 66 });
  }, { arrive: 'right' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
