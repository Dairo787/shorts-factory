// WireFocus "Why Your Raise Disappears", rich version. Running object: your money jar. Every raise pours in,
// spending drains it to the same line. Decide first and a part stays.
// Example only: $250 a month for 20 years at an assumed 7% a year is about $130,000.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, coin, lamp, win, desk, plant, cal, sparks, plate, shot, path, line } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  // the money jar: x = middle, y = bottom, s = height, lvl 0..1 coins inside
  function jar(c, x, y, s, lvl, { lit = 1, label, a = 1 } = {}) {
    put(c, x, y, c => {
      const w = s * .72; c.save(); c.beginPath(); c.roundRect(-w / 2, -s, w, s, s * .16); c.clip();
      const h = s * clamp(lvl); c.fillStyle = grey(.14); c.fillRect(-w / 2, -h, w, h);
      for (let r = 0; r * s * .085 < h; r++) for (let i = 0; i < 5; i++) { const cx = -w / 2 + w * (i + .5 + (r % 2 ? .25 : -.15)) / 5; c.fillStyle = grey(lit * (.95 - ((i + r) % 3) * .14)); c.beginPath(); c.ellipse(cx, -r * s * .085 - s * .045, w * .11, s * .045, 0, 0, 7); c.fill(); }
      c.restore();
      rect(c, -w / 2, -s, w, s, lit, { fill: null, r: s * .16, lw: 7 }); rect(c, -w * .36, -s - s * .11, w * .72, s * .11, lit, { r: 6, lw: 6 });
      if (label) text(c, 0, s * .16, label, s * .14, lit);
    }, { a });
  }
  // coins falling from y0 to y1 between time a and a+d
  function pour(c, t, x, y0, y1, a, d, n = 7, sp = 46) { for (let i = 0; i < n; i++) { const q = (t - a - i * d / n) / .5; if (q > 0 && q < 1) coin(c, x + ((i * 53) % 5 - 2) * sp / 2, lerp(y0, y1, q * q), 27, { sq: .5 + .5 * Math.abs(Math.cos(q * 5 + i)) }); } }
  function kitchen(c, far, day = .4) { far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); win(c, 70, 300, 280, 310, { p: .55, kind: 'sun', day, lit: .28 }); rect(c, 420, 260, 190, 240, .16, { r: 6, lw: 3 }); }); lamp(c, 640, 120, { on: 1, top: -400, w: 420, toY: F, a: .07 }); }
  const table = c => desk(c, 640, F, 620, 230, .65);
  const letter = (c, x, y, head, k = 1) => put(c, x, y, c => { rect(c, -150, -105, 300, 210, 1, { r: 10, lw: 6 }); text(c, 0, -50, head, 52, 1); text(c, 0, 25, '+ $', 64, .8); }, { s: back(k), r: -.05, a: k * 3 });

  // S1: "You got a raise last year."  the first picture: the raise letter, the jar, the table
  shot(0, L(1), [[0, 540, 760, 1.04], [at('raise'), 540, 720, 1.08], [L(1), 560, 740, 1.06]], (c, t, far) => {
    kitchen(c, far); table(c);
    letter(c, 400, 560, 'RAISE', .6 + .4 * ramp(t, 0, .25));
    jar(c, 760, F - 230, 300, lerp(.18, .62, ease(ramp(t, at('raise'), 1.0))));
    pour(c, t, 760, 250, 950, at('raise') - .2, 1.0, 9);
    sparks(c, 400, 560, ramp(t, at('raise'), .6), 12, 240);
    const up = out(ramp(t, at('raise') - .1, .3)); fig(c, 240, F, 400, { lit: 1, armR: mix([.35, -.1], [.25, -.55], up), armL: mix([.05, .1], [-.2, -.45], up) });
  });
  // S2: "So why does the end of the month feel exactly the same?"
  shot(L(1), L(2), [[L(1), 560, 740, 1.06], [at('month'), 600, 740, 1.04], [L(2), 640, 760, 1.14]], (c, t, far) => {
    kitchen(c, far, .1); table(c);
    const d = ramp(t, L(1), at('month') - L(1) + .3), day = Math.round(lerp(1, 31, ease(d)));
    cal(c, 360, 520, 260, 'MONTH', String(day), { lit: 1, f: 1 });
    jar(c, 760, F - 230, 300, lerp(.62, .18, ease(ramp(t, L(1) + .1, at('feel') - L(1)))));
    for (let i = 0; i < 6; i++) { const q = (t - L(1) - .2 - i * .3) / .5; if (q > 0 && q < 1) coin(c, 870 + q * 320, F - 380 - Math.sin(q * 3) * 130 + i * 10, 26); }
    const s = ramp(t, at('same') - .05, .25); if (s > 0) plate(c, 700, 540, 'SAME', s, { size: 110 });
    fig(c, 240, F, 400, { lit: 1, armL: mix([-.1, .1], [-.28, -.25], s), armR: mix([.1, .1], [.3, -.28], s) });
  }, { arrive: 'right' });
  // S3: "Think back to your first real paycheck. It felt like a fortune."
  shot(L(2), L(4), [[L(2), 540, 790, 1.14], [at('paycheck'), 540, 750, 1.04], [at('fortune') - .3, 540, 720, 1.0], [L(4), 540, 710, 1.04]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); cal(c, 860, 300, 180, 'YEAR', '1', { lit: .35 }); });
    rect(c, 80, F - 120, 360, 60, .5, { r: 14 }); seg(c, [[80, F - 120], [80, F]], .5, 8); seg(c, [[440, F - 60], [440, F]], .5, 8);
    const p = ramp(t, at('first') - .15, .35), f = out(ramp(t, at('fortune') - .15, .4));
    if (p > 0) put(c, 540, 480, c => { rect(c, -270, -130, 540, 260, 1, { r: 16, lw: 6 }); text(c, 0, -70, 'FIRST PAYCHECK', 46, .8); text(c, 0, 40, '$ $ $', 120, 1); }, { s: back(p) * (1 + .12 * f) });
    for (let i = 0; i < 16; i++) { const q = (t - at('fortune') - (i % 8) * .09) / .9; if (q > 0 && q < 1) coin(c, 90 + (i * 131) % 900, 150 + q * q * 1000, 30, { sq: .4 + .6 * Math.abs(Math.cos(q * 6 + i)) }); }
    const hop = Math.abs(Math.sin(Math.max(0, t - at('fortune')) * 7)) * 60 * f; fig(c, 720, F - hop, 420, { lit: 1, squash: 1 + .04 * f, armL: mix([-.4, -.2], [-.3, -.5], f), armR: mix([.1, .1], [.3, -.5], f) });
  }, { arrive: 'left' });
  // S4: "Then the raises came, and something quietly changed."
  shot(L(4), L(5), [[L(4), 500, 780, 1.04], [at('quietly'), 560, 720, 1.0], [L(5), 580, 710, 1.06]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) rect(c, -200 + i * 190, 200, 150, 940, .09, { fill: '#080808', lw: 2 }); });
    const ks = [0, 1, 2].map(i => ramp(t, at('raises') - .15 + i * .35, .35));
    ks.forEach((k, i) => { const x = 480 + i * 190, h = 170 + i * 170; if (k <= 0) return; rect(c, x - 90, F - h * out(k), 180, h * out(k), .75, { r: 8 }); text(c, x, F - h - 60, 'RAISE', 44, k); });
    const q = ramp(t, at('something') - .1, .9);
    fig(c, 230, F, 340, { lit: 1, armR: [.2, -.25] });
    jar(c, 200, 600, 240, lerp(.5, .2, ease(q)), { lit: .9 });
    const ch = ramp(t, at('changed') - .1, .25); if (ch > 0) plate(c, 300, 760, 'QUIETLY', ch, { size: 60, dark: true });
  }, { arrive: 'up' });
  // S5-S7: one upgrade per line; the same jar drains a step each time
  const jarAt = (c, t, lv) => jar(c, 880, 720, 250, lv);
  shot(L(5), L(6), [[L(5), 540, 760, 1.04], [L(6), 520, 740, 1.12]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    const k = out(ramp(t, at('nicer') - .15, .6));
    rect(c, 110, F - 720 * k, 560, 720 * k, .75, { r: 10, lw: 6 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const y = F - 640 + r * 190, on = ramp(t, at('apartment') - .2 + (r * 3 + i) * .05, .2); if (k > .9) rect(c, 160 + i * 170, y, 120, 130, .7, { fill: grey(.1 + .75 * on * (r === 0 && i === 1 ? 1 : .25)), r: 6 }); }
    const n = ramp(t, at('apartment') - .05, .25); if (n > 0) plate(c, 390, 450, 'NICER PLACE', n, { size: 62 });
    jarAt(c, t, lerp(.75, .55, ease(ramp(t, at('apartment') - .3, .8)))); pour(c, t, 880, 720, 960, at('nicer'), .9, 7, 30);
    fig(c, 850, F, 340, { lit: 1, armL: mix([-.1, .1], [-.35, -.35], k) });
  }, { arrive: 'right' });
  shot(L(6), L(7), [[L(6), 540, 760, 1.06], [L(7), 530, 730, 1.14]], (c, t, far) => {
    far(.3, c => { win(c, 80, 300, 260, 300, { p: .5, kind: 'moon', lit: .25 }); });
    const k = out(ramp(t, at('newer') - .15, .4));
    put(c, lerp(-200, 410, k), 680, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; rect(c, -170, -310, 340, 620, 1, { r: 50, lw: 8 }); c.restore(); rect(c, -50, -290, 100, 18, null, { fill: grey(.4), r: 9 }); for (let i = 0; i < 9; i++) rect(c, -125 + (i % 3) * 92, -220 + Math.floor(i / 3) * 95, 66, 66, null, { fill: grey(.75 * ramp(t, at('phone') - .25 + i * .04, .2)), r: 16 }); text(c, 0, 180, 'NEW', 90, 1); }, { r: -.06 });
    sparks(c, 410, 680, ramp(t, at('phone') - .1, .6), 14, 380);
    jarAt(c, t, lerp(.55, .4, ease(ramp(t, at('phone') - .2, .6)))); pour(c, t, 880, 720, 960, at('newer'), .6, 6, 30);
    fig(c, 780, F, 380, { lit: 1, armL: [-.4, -.3] });
  }, { arrive: 'left' });
  shot(L(7), L(8), [[L(7), 520, 780, 1.08], [at('deserve'), 520, 740, 1.04], [L(8), 520, 740, 1.08]], (c, t, far) => {
    far(.35, c => { rect(c, 60, 260, 960, 880, .18, { r: 12 }); for (let i = 0; i < 4; i++) rect(c, 100 + i * 230, 360, 190, 360, .14, { r: 4, lw: 3 }); });
    lamp(c, 450, 500, { on: 1, top: -400, w: 300, toY: F - 200, a: .1 }); desk(c, 450, F, 420, 210, .75);
    const n = Math.floor(clamp((t - at('eating')) / .3, 0, 5));
    for (let i = 0; i < n; i++) { const y = F - 235 - i * 34; put(c, 450, y, c => { c.beginPath(); c.ellipse(0, 0, 110, 22, 0, 0, 7); c.fillStyle = '#111'; c.fill(); line(c, .9, 5); c.stroke(); }); }
    const d = ramp(t, at('deserve') - .15, .25); if (d > 0) plate(c, 430, 620, 'YOU DESERVE IT', d, { size: 56 });
    const chew = Math.sin(t * 8) * .04; fig(c, 180, F, 380, { lit: 1, armR: [.35, -.02 + chew] }); fig(c, 720, F, 300, { lit: .4, armL: [-.25, -.05] });
    jarAt(c, t, lerp(.4, .18, ease(ramp(t, at('eating'), 1.6)))); pour(c, t, 880, 720, 960, at('more'), 1.0, 6, 30);
  }, { arrive: 'up' });
  // S8: "None of it felt like a big decision."
  shot(L(8), L(9), [[L(8), 540, 730, 1.12], [at('big'), 540, 760, 1.0], [L(9), 540, 760, 1.03]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) rect(c, -200 + i * 190, 200, 150, 940, .08, { fill: '#080808', lw: 2 }); });
    const items = [['RENT +', 240], ['PHONE +', 540], ['DINNERS +', 840]];
    items.forEach(([n, x], i) => { const k = ramp(t, at('none') - .1 + i * .25, .25), y = 520 + (i % 2) * 110 + Math.sin(t * 2.5 + i) * 10; if (k > 0) plate(c, x, y, n, k, { size: 44, dark: true }); });
    const b = ramp(t, at('big') - .1, .25); if (b > 0) plate(c, 540, 300, 'NO BIG DECISION', b, { size: 62 });
    jar(c, 780, F, 340, .18); const sh = pulse(t, at('decision'), .8); fig(c, 330, F, 380, { lit: 1, armL: mix([-.15, .05], [-.33, -.25], sh), armR: mix([.15, .05], [.33, -.25], sh) });
  }, { arrive: 'fade' });
  // S9: "But every time your income went up, your spending rose to meet it."
  shot(L(9), L(10), [[L(9), 540, 760, 1.0], [at('spending'), 560, 720, 1.05], [L(10), 560, 700, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 8; i++) seg(c, [[-100, 300 + i * 140], [1200, 300 + i * 140]], .07, 2); });
    const a = [at('every') - .1, at('income') - .05, at('went') + .05], b = [at('spending') - .1, at('rose') - .05, at('meet') - .15];
    const inc = 210 + a.reduce((s, x) => s + 170 * ease(ramp(t, x, .3)), 0), sp = 140 + b.reduce((s, x) => s + 193 * ease(ramp(t, x, .3)), 0);
    rect(c, 240, F - inc, 230, inc, 1, { fill: grey(.9), r: 12 }); rect(c, 610, F - sp, 230, sp, .9, { r: 12 });
    text(c, 355, F - inc - 55, 'INCOME', 52, 1); text(c, 725, F - sp - 55, 'SPENDING', 52, .9);
    const m = ramp(t, at('meet') + .1, .3); if (m > 0) { c.save(); c.setLineDash([16, 12]); seg(c, [[240, F - inc], [240 + 600 * m, F - inc]], 1, 5); c.restore(); }
    const p = Math.max(...b.map(x => pulse(t, x, .35))); fig(c, 940, F, 330, { lit: 1, lean: -.07 * p, side: true, armL: [-.3 - .1 * p, -.2 - .15 * p], armR: [-.35 - .1 * p, -.15 - .15 * p] });
  }, { arrive: 'right' });
  // S10: "In one survey, nearly half of Americans earning over a hundred thousand said they live paycheck to paycheck."
  shot(L(10), L(11), [[L(10), 540, 730, 1.12], [at('half'), 540, 740, 1.0], [at('paycheck', 2), 540, 730, 1.05], [L(11), 540, 730, 1.08]], (c, t, far) => {
    far(.3, c => { rect(c, 60, 220, 960, 920, .14, { r: 14 }); });
    const h = ramp(t, at('half') - .1, .8);
    for (let i = 0; i < 10; i++) { const x = 140 + (i % 5) * 200, y = i < 5 ? 1020 : F; fig(c, x, y, 250, { lit: lerp(.3, 1, i < 5 ? clamp(h * 5 - i) : 0) * (i === 4 ? .75 : 1) }); }
    const n = ramp(t, at('nearly') - .1, .25); if (n > 0) plate(c, 540, 270, 'NEARLY HALF', n, { size: 100 });
    text(c, 540, 400, 'EARNING $100K+', 58, ramp(t, at('earning') - .05, .25)); text(c, 540, 480, 'PAYCHECK TO PAYCHECK', 50, ramp(t, at('paycheck', 2) - .05, .25)); text(c, 540, 555, 'one 2024 survey', 34, .55 * ramp(t, at('survey') - .05, .25), {});
  }, { arrive: 'zoom', d: .36, fx: 540, fy: 900 });
  // S11-S12: "A bigger salary doesn't build wealth. The gap between what you earn and what you spend does."
  shot(L(11), L(13), [[L(11), 540, 750, 1.06], [at('wealth'), 540, 720, 1.02], [at('gap'), 560, 730, 1.0], [at('does', 2) - .1, 520, 700, 1.12], [L(13), 520, 700, 1.14]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    const big = ease(ramp(t, at('bigger') - .1, .6)), x = ramp(t, at('build') - .05, .3), spend = ease(ramp(t, at('spend') - .3, .6)), g = ramp(t, at('gap') - .1, .3);
    const earn = 420 + 260 * big, sp = t < at('gap') ? earn - 10 : lerp(earn - 10, 440, spend);
    rect(c, 200, F - earn, 230, earn, 1, { fill: grey(.9), r: 12 }); text(c, 315, F - earn - 55, 'EARN', 52, 1);
    rect(c, 590, F - sp, 230, sp, .8, { r: 12 }); text(c, 705, F - sp + 60, 'SPEND', 52, .85);
    if (g > 0) { c.save(); c.setLineDash([16, 12]); rect(c, 590, F - earn, 230, Math.max(0, earn - sp - 8), 1, { fill: grey(.25, g), r: 12 }); c.restore(); if (earn - sp > 110) text(c, 705, F - (earn + sp) / 2, 'GAP', 70, g); }
    const w = ramp(t, at('does', 2) - .2, .3); if (w > 0) plate(c, 500, 310, 'BUILDS WEALTH', w, { size: 70 });
    if (x > 0 && t < at('gap')) plate(c, 500, 310, 'NOT WEALTH', x, { size: 70, dark: true });
    fig(c, 910, F, 300, { lit: 1, armL: g > 0 ? [-.33, -.4] : [-.2, -.1] });
  }, { arrive: 'left' });
  // S13-S15: "Picture two people who each take home $500 more a month. One spends all of it. The other invests half."
  const two = (c, t, drain, inv) => {
    jar(c, 300, 760, 250, lerp(.7, .05, drain), { lit: lerp(1, .6, drain) });
    jar(c, 780, 760, 250, lerp(.7, .45, inv));
    fig(c, 300, F, 370, { lit: lerp(1, .5, drain), armL: drain > 0 && drain < 1 ? [-.35, -.3] : null, armR: drain > 0 && drain < 1 ? [.35, -.3] : null });
    const put_ = pulse(t, at('invests') - .1, 1.2); fig(c, 780, F, 370, { lit: 1, armR: inv > 0 ? mix([.25, -.1], [.42, -.15], put_) : null });
  };
  shot(L(13), L(16), [[L(13), 540, 750, 1.02], [at('five') + .2, 540, 720, 1.08], [at('spends') - .1, 450, 770, 1.1], [at('other') + .1, 640, 780, 1.1], [L(16), 600, 760, 1.04]], (c, t, far) => {
    far(.3, c => { win(c, 400, 260, 280, 280, { p: .5, kind: 'sun', day: .4, lit: .22 }); }); seg(c, [[540, 600], [540, F]], .25, 3);
    const m = ramp(t, at('five') - .1, .25); for (const x of [300, 780]) if (m > 0) plate(c, x, 350, '+$500', m, { size: 70 });
    const drain = ease(ramp(t, at('spends') - .05, 1.0)), inv = ease(ramp(t, at('invests') - .1, .8));
    two(c, t, drain, inv);
    for (let i = 0; i < 7; i++) { const q = (t - at('spends') - i * .13) / .55; if (q > 0 && q < 1) coin(c, 300 - 60 - q * 240, 660 - Math.sin(q * 3) * 150 + i * 8, 26); }
    const pt = ramp(t, at('invests') - .3, .3); if (pt > 0) { plant(c, 970, F, .25 + .25 * inv, .9); }
    for (let i = 0; i < 6; i++) { const q = (t - at('invests') - i * .12) / .55; if (q > 0 && q < 1) coin(c, lerp(840, 970, q), lerp(660, F - 60, q) - Math.sin(q * 3.14) * 180, 24); }
    if (drain > .5) text(c, 300, 850, 'SPENDS IT ALL', 44, .8); if (inv > .3) text(c, 780, 850, 'INVESTS HALF', 44, 1);
    const e = ramp(t, at('enjoys') - .1, .3); if (e > 0) sparks(c, 780, 420, ramp(t, at('enjoys'), .8), 12, 240);
  }, { arrive: 'right' });
  // S16: "Twenty years later, that half could be worth around a hundred and thirty thousand dollars."
  shot(L(16), L(17), [[L(16), 540, 780, 1.1], [at('half', 3), 540, 730, 1.0], [at('thirty') + .3, 540, 690, 1.08], [L(17), 540, 690, 1.12]], (c, t, far) => {
    far(.3, c => { win(c, 70, 520, 250, 280, { p: (t * 1.1) % 1, kind: 'sun', day: .4, lit: .25 }); });
    const k = ease(ramp(t, at('twenty'), at('thousand', 2) - at('twenty'))), yr = Math.round(20 * ease(ramp(t, at('twenty'), 1.2)));
    cal(c, 880, 640, 220, 'YEARS', String(yr), { lit: .9, f: 1 });
    // the tree grown from the invested half
    const h = 100 + 460 * k; seg(c, [[540, F - 60], [540, F - 60 - h]], .9, 16 + 20 * k); rect(c, 450, F - 70, 180, 70, .7, { r: 8 });
    for (let i = 0; i < 16; i++) { const q = clamp(k * 1.5 - i * .06); if (q <= 0) continue; const an = i * 2.4, r = 40 + (i % 5) * 34, x = 540 + Math.cos(an) * r * 1.4 * q, y = F - 60 - h + Math.sin(an) * r * .7 * q; seg(c, [[540, F - 60 - h * .82], [x, y]], .5, 5); coin(c, x, y, 30 * q); }
    const v = ease(ramp(t, at('around') - .3, at('thousand', 2) - at('around') + .3));
    if (t > at('worth') - .2) { text(c, 540, 300, '≈ $' + (Math.round(lerp(30, 130, v)) * 1000).toLocaleString('en-US'), 120, 1); text(c, 540, 400, 'EXAMPLE · 7% A YEAR', 36, .7); }
    fig(c, 240, F, 330, { lit: 1, armR: [.3, -.35 - .1 * k] });
  }, { arrive: 'up' });
  // S17-S18: "Same raise. Only one of them got richer."
  shot(L(17), L(19), [[L(17), 540, 730, 1.0], [at('only') - .1, 540, 740, 1.04], [at('richer') - .2, 590, 760, 1.05], [L(19), 600, 760, 1.07]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    const s = ramp(t, at('same', 2) - .05, .25); for (const x of [300, 780]) if (s > 0) plate(c, x, 370, 'RAISE', s, { size: 66, dark: x < 500 && t > at('only') });
    const r = ramp(t, at('one', 3) - .15, .4); lamp(c, 780, 150, { on: r, top: -400, w: 260, toY: F, a: .13 });
    two(c, t, 1, 1); plant(c, 970, F, .5 + .4 * ramp(t, at('richer') - .2, .6), .9);
    sparks(c, 780, 640, ramp(t, at('richer') - .1, .7), 14, 290);
  }, { arrive: 'down' });
  // S19-S20: "Your next raise is coming. Your lifestyle already has plans for it."
  shot(L(19), L(21), [[L(19), 520, 730, 1.06], [L(20), 540, 750, 1.0], [at('plans'), 540, 730, 1.06], [L(21), 540, 730, 1.08]], (c, t, far) => {
    kitchen(c, far); table(c);
    const come = ease(ramp(t, at('next') - .2, at('coming') - at('next') + .3)); letter(c, lerp(1300, 520, come), 520 + Math.sin(t * 4) * 12, 'NEXT RAISE', 1);
    jar(c, 780, F - 230, 260, .2);
    const grab = [['NEW CAR?', 820, 280, at('lifestyle')], ['BIG TV?', 260, 320, at('already')], ['TRIP?', 850, 760, at('plans') - .1]];
    grab.forEach(([n, x, y, a], i) => { const k = ramp(t, a - .05, .25); if (k > 0) { plate(c, x, y, n, k, { size: 48, dark: true }); const r = ease(ramp(t, a + .15, .6)); seg(c, [[x, y], [lerp(x, 520 + (i - 1) * 90, r), lerp(y, 520 + (i === 2 ? 90 : -90), r)]], .7, 8); disc(c, lerp(x, 520 + (i - 1) * 90, r), lerp(y, 520 + (i === 2 ? 90 : -90), r), 18, '#fff'); } });
    fig(c, 240, F, 400, { lit: 1, armR: [.35, -.2 - .15 * pulse(t, at('coming'), .6)] });
  }, { arrive: 'left' });
  // S21: the first picture again, with one change: part of the money goes aside first
  shot(L(21), G.dur + 1, [[L(21), 540, 740, 1.08], [at('goes'), 550, 750, 1.05], [G.dur + .4, 540, 760, 1.04, 'lin']], (c, t, far) => {
    kitchen(c, far); table(c);
    letter(c, 400, 520, 'NEXT RAISE', 1);
    const d = ramp(t, at('decide') - .05, .3), m = ease(ramp(t, at('money') - .15, .8));
    jar(c, 760, F - 230, 300, lerp(.2, .45, m));
    put(c, 570, F - 230, c => jar(c, 0, 0, 180, lerp(0, .75, m)), { s: back(d) });
    if (d > 0) text(c, 570, F - 165, 'FIRST', 50, d);
    for (let i = 0; i < 9; i++) { const q = (t - at('money') + .2 - i * .12) / .55; if (q > 0 && q < 1) coin(c, lerp(400, i % 3 === 2 ? 760 : 570, q), lerp(560, F - (i % 3 === 2 ? 480 : 390), q) - Math.sin(q * 3.14) * 140, 28); }
    sparks(c, 570, F - 330, ramp(t, at('first', 2) - .05, .7), 12, 190);
    const p = ramp(t, at('decide') - .05, .25); if (p > 0) plate(c, 540, 270, 'DECIDE FIRST', p, { size: 80 });
    const point = out(ramp(t, at('where') - .1, .3)); fig(c, 230, F, 400, { lit: 1, armR: mix([.35, -.2], [.42, -.12], point) });
  }, { arrive: 'right' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
