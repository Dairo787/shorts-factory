// WireFocus "Sold Out by Noon", rich version. Running object: your market table with 50 cupcakes, a price card and the
// cash box. Example: costs $60 + $20 + $30 = $110. At $3: $150 in, $40 kept. At $4, if all 50 still sell: $200, $90 kept.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, coin, lamp, win, plant, sparks, plate, shot, path, line } = R;
  const at = (w, n) => G.at(w, n), F = 1330, TY = F - 250;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  function cupcake(c, x, y, s, lit = 1, a = 1) {
    put(c, x, y, c => { c.save(); line(c, lit, 3); c.fillStyle = '#111'; path(c, [[-s * .36, -s * .42], [s * .36, -s * .42], [s * .26, 0], [-s * .26, 0]], true); c.fill(); c.stroke(); c.fillStyle = grey(lit * .95); c.beginPath(); c.arc(0, -s * .45, s * .4, Math.PI, 0); c.closePath(); c.fill(); c.restore(); disc(c, 0, -s * .88, s * .09, grey(lit)); }, { a });
  }
  // the stall: awning, table, 50 cupcakes (n left), price card, cash box with its amount
  function stall(c, { n = 50, price = '$3', cash, flip = 1, lit = 1, sign } = {}) {
    rect(c, 190, 360, 700, 70, .6, { r: 8 }); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#0d0d0d' : grey(.6); c.beginPath(); c.moveTo(190 + i * 87.5, 430); c.lineTo(277.5 + i * 87.5, 430); c.arc(233.75 + i * 87.5, 430, 43.75, 0, Math.PI); c.fill(); }
    seg(c, [[205, 430], [205, F]], .45, 8); seg(c, [[875, 430], [875, F]], .45, 8); text(c, 540, 396, 'CUPCAKES', 44, .95);
    rect(c, 230, TY, 640, 26, .9, { r: 6 }); seg(c, [[260, TY + 26], [260, F]], .7, 9); seg(c, [[840, TY + 26], [840, F]], .7, 9); rect(c, 230, TY + 26, 640, 90, .35, { r: 4 });
    for (let i = 0; i < n; i++) { const col = i % 10, row = Math.floor(i / 10); cupcake(c, 270 + col * 44 + (row % 2) * 8, TY - 2 - row * 44, 40, lit); }
    if (price) { seg(c, [[780, 470], [780, 530]], .6, 3); put(c, 780, 600, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 22; rect(c, -80, -68, 160, 136, null, { fill: '#fff', r: 16 }); c.restore(); text(c, 0, 0, price, 90, 0, { dark: true }); }, { sx: Math.max(.08, flip), sy: 1, r: .05 }); }
    if (cash != null) { rect(c, 720, TY - 140, 180, 140, 1, { r: 14, lw: 6 }); seg(c, [[735, TY - 100], [885, TY - 100]], .7, 4); text(c, 810, TY - 48, '$' + Math.round(cash), 62, 1); }
    if (sign) put(c, 520, TY - 110, c => { rect(c, -170, -62, 340, 124, 1, { fill: grey(.95), r: 14 }); text(c, 0, 0, sign, 62, 0, { dark: true }); }, { r: -.06 });
  }
  function market(c, far, sun = .3) {
    far(.25, c => { for (let i = 0; i < 6; i++) { const x = -200 + i * 270; path(c, [[x, 760], [x + 110, 660], [x + 220, 760]], true); c.fillStyle = grey(.09); c.fill(); rect(c, x + 20, 760, 180, 380, .1, { lw: 3 }); } disc(c, lerp(120, 540, sun), 260 - sun * 60, 60, grey(.35 + .4 * sun)); glow(c, lerp(120, 540, sun), 260 - sun * 60, 220, .12); });
    c.save(); line(c, .25, 3); c.beginPath(); c.moveTo(-100, 250); c.quadraticCurveTo(540, 370, 1180, 250); c.stroke(); c.restore(); for (let i = 0; i < 12; i++) disc(c, 40 + i * 92, 265 + Math.sin(Math.PI * i / 11) * 48, 9, grey(.6));
  }
  const buyer = (c, x0, k = 0) => { const x = x0 - 30; fig(c, x, F, 300, { lit: .5, armL: x > 540 ? [-.3, -.15] : null, armR: x > 540 ? null : [.3, -.15] }); if (k > 0) cupcake(c, x + (x > 540 ? -90 : 90), F - 190, 60, .8, k); };
  const you = (c, o = {}) => fig(c, 185, F, 320, { lit: 1, ...o });

  // S1: "By noon your fifty cupcakes are gone, and the cash box holds a hundred fifty dollars."
  shot(0, L(1), [[0, 540, 760, 1.02], [at('gone'), 540, 750, 1.06], [at('cash'), 600, 760, 1.1], [L(1), 580, 750, 1.04]], (c, t, far) => {
    market(c, far, ramp(t, 0, 2.5));
    const sold = clamp(ramp(t, .15, at('gone') - .1)) * 50;
    stall(c, { n: 50 - Math.floor(sold), cash: 3 * Math.floor(sold) });
    for (let i = 0; i < 5; i++) { const q = (t - .2 - i * .32) / .6; if (q > 0 && q < 1) { cupcake(c, lerp(500, 980, q), TY - 60 - Math.sin(q * Math.PI) * 260, 52); coin(c, lerp(900, 810, q), 700 + q * q * 260, 26); } }
    buyer(c, 970, ramp(t, .6, .2)); you(c, { armR: [.4, -.2 - .12 * Math.sin(t * 11) * (sold < 50 ? 1 : 0)] });
    const p = ramp(t, at('noon') - .05, .25); if (p > 0) plate(c, 380, 560, 'NOON', p, { size: 80, dark: true });
    sparks(c, 810, TY - 70, ramp(t, at('dollars'), .6), 12, 200);
  });
  // S2: "It feels like a great Saturday, until you count what's yours."
  shot(L(1), L(2), [[L(1), 460, 770, 1.06], [at('until'), 540, 760, 1.04], [at('yours'), 570, 760, 1.08], [L(2), 575, 760, 1.09]], (c, t, far) => {
    market(c, far, 1); const q = ramp(t, at('until') - .1, .4);
    stall(c, { n: 0, cash: 150, sign: q > .5 ? null : 'SOLD OUT' });
    const hop = Math.abs(Math.sin((t - L(1)) * 8)) * 50 * (1 - q); fig(c, 190 + 300 * ease(ramp(t, at('count') - .4, .6)), F - hop, 340, { lit: 1, armL: q < .5 ? [-.3, -.45] : null, armR: q < .5 ? [.3, -.45] : [.42, -.05] });
    if (q < 1) sparks(c, 400, 620, (t * .9) % 1, 10, 220);
    const y = ramp(t, at('whats') - .05, .25); if (y > 0) plate(c, 420, 540, "WHAT'S YOURS?", y, { size: 66 });
    if (q > 0) { disc(c, 810, TY - 70, 120 * q, null, 1, 10); seg(c, [[810 + 85, TY + 15], [810 + 160, TY + 90]], q, 22); }
  }, { arrive: 'right' });
  // S3: "Ingredients, boxes and the table fee already ate a hundred ten of it."
  shot(L(2), L(3), [[L(2), 540, 750, 1.08], [at('boxes'), 540, 750, 1.05], [at('table'), 540, 740, 1.03], [at('ate'), 540, 720, 1.0], [L(3), 540, 720, 1.04]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); seg(c, [[40, 420], [1040, 420]], .2, 8); for (let i = 0; i < 8; i++) rect(c, 70 + i * 125, 340, 70, 80, .18, { r: 10, lw: 3 }); });
    const a = [at('ingredients') - .1, at('boxes') - .1, at('table') - .1], xs = [200, 540, 880], cost = [60, 20, 30];
    const left = 150 - a.reduce((s, x, i) => s + cost[i] * ease(ramp(t, x + .15, .35)), 0);
    text(c, 540, 260, '$' + Math.round(left), 150, 1); text(c, 540, 355, 'LEFT IN THE BOX', 34, .65);
    a.forEach((x, i) => { const k = ramp(t, x, .25); if (k <= 0) return; put(c, xs[i], 700, c => {
      rect(c, -140, -170, 280, 340, .8, { r: 20 });
      if (i === 0) { rect(c, -75, -80, 150, 160, 1, { r: 40, lw: 7 }); seg(c, [[-40, -80], [-55, -120], [55, -120], [40, -80]], 1, 7); text(c, 0, 5, 'FLOUR', 34, 1); }
      if (i === 1) { rect(c, -85, -40, 170, 110, 1, { r: 6, lw: 7 }); seg(c, [[-85, -40], [-50, -100], [120, -100], [85, -40]], 1, 7); seg(c, [[85, 70], [120, 10], [120, -100]], 1, 7); }
      if (i === 2) { rect(c, -95, -50, 190, 24, 1, { r: 6, lw: 7 }); seg(c, [[-70, -26], [-70, 80]], 1, 10); seg(c, [[70, -26], [70, 80]], 1, 10); text(c, 0, -100, 'FEE', 50, 1); }
      text(c, 0, 130, '$' + cost[i], 72, 1); }, { s: back(k) });
      for (let j = 0; j < 3; j++) { const q = (t - x - .1 - j * .12) / .45; if (q > 0 && q < 1) coin(c, lerp(540, xs[i], q), lerp(420, 640, q * q), 28); } });
    const n = ramp(t, at('ate') - .05, .25); if (n > 0) plate(c, 660, 990, 'COSTS $110', n, { size: 66 });
    const sag = ramp(t, at('ate'), .5); fig(c, 220, F, 310, { lit: 1, lean: .1 * sag, armR: [.25, lerp(-.2, .2, sag)], armL: [-.1, .2] });
  }, { arrive: 'down' });
  // S4: "You worked all morning to keep forty."
  shot(L(3), L(4), [[L(3), 540, 740, 1.02], [at('keep'), 560, 750, 1.08], [at('forty') + .2, 580, 750, 1.14], [L(4), 580, 750, 1.16]], (c, t, far) => {
    const h = lerp(5, 12, ramp(t, L(3), at('keep') - L(3))), an = h / 12 * 6.283;
    far(.35, c => { win(c, 60, 270, 340, 340, { p: lerp(.05, .6, ramp(t, L(3), 1.3)), kind: 'sun', day: ramp(t, L(3), 1.3) * .6, lit: .3 }); });
    disc(c, 800, 420, 130, '#0d0d0d', .8, 8); for (let i = 0; i < 12; i++) disc(c, 800 + Math.sin(i / 12 * 6.283) * 105, 420 - Math.cos(i / 12 * 6.283) * 105, 5, grey(.7)); seg(c, [[800, 420], [800 + Math.sin(an) * 65, 420 - Math.cos(an) * 65]], 1, 12); seg(c, [[800, 420], [800 + Math.sin(an * 12) * 95, 420 - Math.cos(an * 12) * 95]], .8, 6);
    rect(c, 90, F - 250, 520, 30, .8, { r: 8 }); seg(c, [[120, F - 220], [120, F]], .6, 8); seg(c, [[580, F - 220], [580, F]], .6, 8);
    for (let i = 0; i < 12; i++) cupcake(c, 130 + (i % 6) * 58, F - 256 - Math.floor(i / 6) * 58, 56, .8, ramp(t, L(3) + i * .09, .15));
    const w = Math.sin(t * 9) * .06 * (1 - ramp(t, at('keep'), .2)); fig(c, 730, F, 370, { lit: 1, armL: [-.4, -.02 + w], armR: [.05, .1] });
    const k = ramp(t, at('forty') - .1, .25); if (k > 0) { plate(c, 760, 700, 'KEPT $40', k, { size: 80 }); }
  }, { arrive: 'left' });
  // S5: "Go back to that morning and charge four dollars a cupcake instead of three."
  shot(L(4), L(5), [[L(4), 540, 760, 1.0], [at('charge'), 620, 720, 1.1], [at('four') + .3, 660, 690, 1.16], [L(5), 560, 750, 1.02]], (c, t, far) => {
    const rw = ease(ramp(t, at('go') - .1, at('morning', 2) - at('go') + .2)); market(c, far, 1 - rw);
    const k = ramp(t, at('four') - .15, .35);
    stall(c, { n: Math.floor(50 * rw), cash: 150 * (1 - rw), price: k > .5 ? '$4' : '$3', flip: Math.abs(1 - 2 * k) });
    if (rw > 0 && rw < 1) { text(c, 540, 560, '↺', 220, 1); }
    const r = ramp(t, at('morning', 2) - .1, .25) * (1 - ramp(t, at('charge') - .1, .2)); if (r > 0) plate(c, 430, 560, 'THAT MORNING', r, { size: 58, dark: true });
    sparks(c, 780, 600, ramp(t, at('four'), .6), 14, 250);
    const th = ramp(t, at('instead'), .3); if (th > 0) { plate(c, 420, 560, 'NOT $3', th, { size: 70, dark: true }); }
    you(c, { armR: k > 0 && k < 1 ? [.5, -.45] : [.4, -.25] });
  }, { arrive: 'up' });
  // S6: "Same fifty cupcakes, same hundred ten in costs. This time the box holds two hundred."
  shot(L(5), L(7), [[L(5), 500, 760, 1.04], [at('same', 2), 560, 750, 1.06], [L(6), 600, 770, 1.08], [at('two') + .3, 640, 780, 1.14], [L(7), 620, 780, 1.12]], (c, t, far) => {
    market(c, far, .5);
    const sold = ramp(t, at('time') - .1, at('two') - at('time') + .2) * 50;
    stall(c, { n: 50 - Math.floor(sold), price: '$4', cash: t < at('time') - .1 ? null : 4 * Math.floor(sold) });
    for (let i = 0; i < 6; i++) { const q = (t - at('time') - i * .18) / .5; if (q > 0 && q < 1) cupcake(c, lerp(450, 980, q), TY - 60 - Math.sin(q * Math.PI) * 240, 52); }
    const a = ramp(t, at('fifty', 3) - .1, .25), b = ramp(t, at('ten', 2) - .2, .25), gone = ramp(t, at('this') - .1, .2);
    if (a > 0 && gone < 1) plate(c, 420, 590, 'SAME 50', a * (1 - gone), { size: 70 });
    if (b > 0 && gone < 1) plate(c, 450, 760 - 0, 'COSTS $110', b * (1 - gone), { size: 50, dark: true });
    buyer(c, 970, ramp(t, at('time'), .2)); you(c, { armR: [.4, -.2], armL: t > at('two') ? [-.2, -.45] : null });
    sparks(c, 810, TY - 70, ramp(t, at('two'), .7), 14, 260);
  }, { arrive: 'right' });
  // S7: "Every extra dollar skips the cost pile and goes straight to you."
  shot(L(7), L(8), [[L(7), 540, 760, 1.04], [at('pile'), 540, 730, 1.0], [at('you', 4) - .2, 620, 760, 1.06], [L(8), 640, 760, 1.08]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); });
    for (let i = 0; i < 11; i++) { rect(c, 220, F - 44 - i * 42, 240, 38, .45, { r: 10, lw: 4 }); } text(c, 340, F - 520, 'COSTS $110', 48, .7);
    const a = at('extra') - .15; for (let i = 0; i < 10; i++) { const q = clamp((t - a - i * .2) / .75); if (q <= 0) continue; const x = lerp(-60, 790, q), y = lerp(600, F - 140, q * q) - Math.sin(q * Math.PI) * 420; if (q < 1) coin(c, x, y, 40, { txt: '+$1' }); }
    const got = clamp((t - a - .75) / 2); for (let i = 0; i < Math.round(got * 8); i++) coin(c, 900 + (i % 2) * 60, F - 40 - Math.floor(i / 2) * 55, 30);
    const p = ramp(t, at('straight') - .1, .25); if (p > 0) plate(c, 620, 320, 'STRAIGHT TO YOU', p, { size: 60 });
    const u = ramp(t, at('to', 2) - .1, .3); fig(c, 750, F, 390, { lit: 1, armL: mix([-.2, -.1], [-.3, -.45], u), armR: mix([.35, -.1], [.3, -.45], u) });
  }, { arrive: 'zoom', d: .36, fx: 810, fy: 900 });
  // S8: "You keep ninety instead of forty."
  shot(L(8), L(9), [[L(8), 540, 750, 1.06], [at('ninety'), 600, 730, 1.1], [L(9), 560, 730, 1.02]], (c, t, far) => {
    market(c, far, .6); const up = ease(ramp(t, at('ninety') - .25, .5)), f = ramp(t, at('forty', 2) - .1, .3);
    const bar = (x, v, lit, name) => { rect(c, x - 110, F - v * 6, 220, v * 6, lit, { fill: lit > .8 ? grey(.94) : '#0d0d0d', r: 12 }); text(c, x, F - v * 6 - 60, '$' + Math.round(v), 110, lit); text(c, x, F - v * 6 - 145, name, 46, lit); };
    bar(330, 40, lerp(.75, .45, f), 'AT $3'); bar(750, lerp(40, 90, up), 1, 'AT $4');
    sparks(c, 750, F - 600, ramp(t, at('ninety') + .1, .7), 12, 220);
    fig(c, 950, F, 240, { lit: 1, armL: [-.33, -.4 * up - .05] });
  }, { arrive: 'left' });
  // S9: "One dollar on the price more than doubled your Saturday."
  shot(L(9), L(10), [[L(9), 540, 740, 1.14], [at('price'), 540, 740, 1.08], [at('doubled'), 540, 720, 1.0], [L(10), 540, 720, 1.04]], (c, t, far) => {
    market(c, far, .8); const d = ramp(t, at('doubled') - .15, .3);
    put(c, 320, 540, c => { rect(c, -140, -110, 280, 220, .6, { r: 24 }); text(c, 0, 0, '$3', 130, .7); });
    put(c, 760, 540, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 26; rect(c, -140, -110, 280, 220, null, { fill: '#fff', r: 24 }); c.restore(); text(c, 0, 0, '$4', 130, 0, { dark: true }); }, { s: back(ramp(t, at('dollar', 2) - .2, .3)) });
    G.arrow(c, 480, 540, 600, 540, ramp(t, at('one') - .05, .3)); const p = ramp(t, at('price') - .1, .25); if (p > 0) text(c, 540, 300, '+ $1 A CUPCAKE', 62, p);
    if (d > 0) plate(c, 540, 790, 'KEPT: 2× AND MORE', d, { size: 60 });
    const hop = Math.abs(Math.sin(Math.max(0, t - at('doubled')) * 8)) * 60 * d; fig(c, 540, F - hop, 380, { lit: 1, armL: d > 0 ? [-.3, -.45] : [-.15, .05], armR: d > 0 ? [.3, -.45] : [.15, .05] });
  }, { arrive: 'up' });
  // S10: "That only works if buyers still want all fifty at four dollars."
  shot(L(10), L(11), [[L(10), 540, 760, 1.0], [at('buyers'), 620, 760, 1.06], [at('fifty', 4), 520, 750, 1.04], [L(11), 520, 750, 1.08]], (c, t, far) => {
    market(c, far, .5); stall(c, { n: 50, price: '$4' });
    const k = ease(ramp(t, at('buyers') - .5, .9)); buyer(c, lerp(1250, 960, k)); const k2 = ease(ramp(t, at('still') - .4, .8)); fig(c, lerp(-200, 110, k2), F, 280, { lit: .5 }); fig(c, lerp(1400, 1040, k2), F, 260, { lit: .35 });
    const iff = ramp(t, at('if') - .1, .25); if (iff > 0) plate(c, 430, 560, 'ONLY IF...', iff, { size: 72, dark: true });
    const q = ramp(t, at('want') - .05, .25); if (q > 0) for (let i = 0; i < 3; i++) put(c, 930 + i * 30, 900 - i * 100, c => text(c, 0, 0, '?', 80 + i * 14, 1), { s: back(ramp(t, at('want') + i * .18, .25)) });
    fig(c, 300, F - 0, 250, { lit: 1, armR: [.3, -.25] });
  }, { arrive: 'right' });
  // S11: "An empty table by noon hints they wanted more."
  shot(L(11), L(12), [[L(11), 540, 760, 1.08], [at('noon', 2), 540, 730, 1.02], [at('more', 2), 570, 750, 1.06], [L(12), 575, 750, 1.07]], (c, t, far) => {
    market(c, far, ramp(t, L(11), 1.4)); const e = ramp(t, at('empty') - .3, .8);
    stall(c, { n: Math.round(50 * (1 - e)), price: '$4' });
    const p = ramp(t, at('noon', 2) - .05, .25); if (p > 0) plate(c, 400, 560, 'EMPTY BY NOON', p, { size: 56, dark: true });
    const k = ease(ramp(t, at('hints') - .6, .9)); buyer(c, lerp(1300, 950, k)); fig(c, lerp(1500, 1050, k), F, 260, { lit: .35 });
    const w = ramp(t, at('wanted') - .05, .25); if (w > 0) plate(c, 840, 900, 'MORE?', w, { size: 62 });
    fig(c, 200, F, 300, { lit: 1, armL: [-.25, -.2], armR: [.25, -.2] });
  }, { arrive: 'fade' });
  // S12: the first picture again, with one change: the sellout is read as a price that was too low
  shot(L(12), G.dur + 1, [[L(12), 545, 750, 1.05], [at('winning'), 540, 750, 1.03], [at('discount') + .2, 550, 720, 1.06], [G.dur + .4, 540, 760, 1.02, 'lin']], (c, t, far) => {
    market(c, far, 1); const d = ramp(t, at('discount') - .1, .3), k = ramp(t, at('discount') + .35, .35);
    stall(c, { n: 0, cash: 150, price: k > .5 ? '$4?' : '$3', flip: Math.abs(1 - 2 * k), sign: d > 0 ? null : 'SOLD OUT' });
    const w = ramp(t, at('winning') - .05, .25) * (1 - d); if (w > 0) { plate(c, 500, 560, 'WINNING?', w, { size: 76 }); sparks(c, 500, 560, ramp(t, at('winning'), .7), 12, 280); }
    if (d > 0) { plate(c, 490, TY - 150, 'DISCOUNT', d, { size: 88 }); }
    buyer(c, 970, 1); const up = ramp(t, at('like') - .1, .3) * (1 - d); you(c, { armR: d > 0 ? [.42, -.3] : mix([.35, -.15], [.3, -.45], up), armL: up > 0 ? [-.1 - .2 * up, -.4 * up] : null });
  }, { arrive: 'left' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
