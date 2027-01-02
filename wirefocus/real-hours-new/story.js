// WireFocus "Real Hours", rich version. Running object: the $120 jacket, priced in clock blocks (hours of your life).
// Example maths: $20/hour; a fifth to taxes -> $16; 8 paid + 1 unpaid hour of driving -> $128 / 9 = about $14.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, hour, coin, lamp, win, desk, monitor, plant, cal, sparks, plate, shot, path, line } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  function jacket(c, x, y, s, lit = 1, a = 1) {
    put(c, x, y, c => {
      const u = s / 2; c.save(); line(c, lit, Math.max(4, s * .022)); c.fillStyle = '#101010';
      path(c, [[-u * .28, -u * .9], [-u * .62, -u * .78], [-u, -u * .2], [-u * .86, u * .55], [-u * .62, u * .5], [-u * .56, -u * .05], [-u * .56, u * .9], [u * .56, u * .9], [u * .56, -u * .05], [u * .62, u * .5], [u * .86, u * .55], [u, -u * .2], [u * .62, -u * .78], [u * .28, -u * .9], [0, -u * .5]], true);
      c.fill(); c.stroke(); c.restore();
      seg(c, [[0, -u * .5], [0, u * .9]], lit * .8, 4); seg(c, [[-u * .38, u * .3], [-u * .14, u * .3]], lit * .8, 4); seg(c, [[u * .14, u * .3], [u * .38, u * .3]], lit * .8, 4);
    }, { a });
  }
  // the shop page on a big phone; x,y = middle; btn = button text, press 0..1
  function shop(c, x, y, { s = 1, btn = 'BUY NOW', price = '$120', press = 0, a = 1 } = {}) {
    put(c, x, y, c => {
      c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; rect(c, -220, -370, 440, 740, 1, { r: 48, lw: 7 }); c.restore();
      rect(c, -60, -350, 120, 18, null, { fill: grey(.4), r: 9 }); jacket(c, 0, -150, 300, 1);
      text(c, 0, 80, price, 100, 1);
      put(c, 0, 240, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 24; rect(c, -175, -65, 350, 130, null, { fill: '#fff', r: 65 }); c.restore(); text(c, 0, 0, btn, btn.length > 8 ? 44 : 54, 0, { dark: true }); }, { s: 1 - .07 * press });
    }, { s, a });
  }
  // thumb: a finger coming from below-right, tip at x,y
  function thumb(c, x, y, lit = .9) { seg(c, [[x + 190, y + 240], [x + 70, y + 80], [x, y]], .25, 96); seg(c, [[x + 190, y + 240], [x + 70, y + 80], [x, y]], lit, 74); }
  function walls(c, far, o = .09) { far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], o, 2); }); }
  function bedroom(c, far) { walls(c, far); far(.3, c => { win(c, 40, 240, 250, 300, { p: .4, kind: 'moon', lit: .25 }); }); lamp(c, 560, 60, { on: 1, top: -400, w: 420, toY: F, a: .06 }); plant(c, 990, F, 1, .4); }

  // S1: "Your thumb is over Buy now, and the jacket costs a hundred and twenty dollars."
  shot(0, L(1), [[0, 540, 760, 1.04], [at('buy'), 570, 800, 1.1], [at('jacket'), 550, 700, 1.04], [at('costs') + .2, 550, 730, 1.08], [L(1), 550, 740, 1.1]], (c, t, far) => {
    bedroom(c, far);
    shop(c, 600, 640, { s: 1 });
    const hov = Math.sin(t * 5) * 10, k = ease(ramp(t, 0, at('buy')));
    thumb(c, lerp(760, 700, k), lerp(1070, 990, k) + hov);
    G.ring(c, 600, 880, ramp(t, at('buy'), .7), 260); G.ring(c, 600, 410, ramp(t, at('jacket'), .7), 240);
    const p = ramp(t, at('hundred') - .05, .25); if (p > 0) plate(c, 600, 240, '$120', p, { size: 110 });
    fig(c, 180, F, 380, { lit: 1, armR: [.26, -.2] });
  });
  // S2: "Price it in hours of your life, and it costs more than it looks."
  shot(L(1), L(2), [[L(1), 540, 780, 1.0], [at('hours'), 540, 730, 1.06], [at('more'), 540, 690, 1.08], [L(2), 540, 700, 1.1]], (c, t, far) => {
    walls(c, far); rect(c, 240, 280, 600, 900, .35, { fill: '#090909', r: 10, lw: 5 }); rect(c, 220, 230, 640, 70, .55, { r: 8 }); text(c, 540, 266, 'SHOP', 44, .65);
    lamp(c, 540, 320, { on: 1, top: 300, w: 300, toY: 1180, a: .09 });
    seg(c, [[540, 340], [540, 420]], .6, 5); jacket(c, 540, 610, 430, 1);
    const q = ramp(t, at('price') - .05, .25), sw = ramp(t, at('hours') - .15, .3), sq = Math.abs(1 - 2 * sw);
    if (q > 0) put(c, 540, 950, c => { rect(c, -200, -75, 400, 150, 1, { fill: grey(.96), r: 18 }); text(c, 0, 0, sw > .5 ? '? HOURS' : '$120', sw > .5 ? 72 : 90, 0, { dark: true }); }, { s: back(q), sy: back(q) * Math.max(.08, sq), sx: back(q) });
    const m = ramp(t, at('more') - .1, .3);
    for (let i = 0; i < 6; i++) hour(c, 207 + i * 95, 1110, 82, { lit: 1, a: ramp(t, at('life') - .1 + i * .08, .2) });
    for (let i = 0; i < 2; i++) if (m > 0) hour(c, 777 + i * 95, 1110, 82, { lit: .55, solid: false, a: m });
    fig(c, 165, F, 165, { lit: 1, armR: [.2, -.3] });
  }, { arrive: 'left' });
  // S3: "Say you earn twenty dollars an hour, so it looks like six hours of work."
  shot(L(2), L(3), [[L(2), 500, 770, 1.08], [at('hour'), 520, 760, 1.04], [at('six'), 540, 690, 1.0], [L(3), 540, 680, 1.03]], (c, t, far) => {
    walls(c, far); far(.3, c => { win(c, 760, 620, 250, 250, { p: .5, kind: 'sun', day: .5, lit: .25 }); });
    desk(c, 590, F, 760, 220, .7); monitor(c, 760, F - 220, 260, .8, .35, 3, t);
    const ty = .03 * Math.sin(t * 14); fig(c, 260, F - 20, 430, { lit: 1, side: true, armR: [.33, .0 + ty], armL: [.38, .05 - ty] });
    const e = ramp(t, at('twenty', 2) - .05, .25); if (e > 0) plate(c, 300, 760, '$20 / HOUR', e, { size: 70, dark: true });
    jacket(c, 540, 310, 240, .9);
    const s = at('looks', 2) - .1, d = at('work') - s;
    for (let i = 0; i < 6; i++) { const k = ramp(t, s + i * d / 7, .25); if (k > 0) hour(c, 165 + i * 150, lerp(470, 550, out(k)), 120, { lit: 1, a: k }); }
    const n = ramp(t, at('six') - .05, .25); if (n > 0) plate(c, 760, 760, '6 HOURS?', n, { size: 60 });
  }, { arrive: 'right' });
  // S4: "But twenty is what you're paid, and the jacket comes out of what you keep."
  shot(L(3), L(4), [[L(3), 540, 760, 1.1], [at('jacket', 2), 540, 730, 1.0], [L(4), 540, 760, 1.08]], (c, t, far) => {
    walls(c, far); const k = ease(ramp(t, at('comes') - .15, .5)), keep = ramp(t, at('keep') - .1, .25);
    lamp(c, 540, 120, { on: 1, top: -400, w: 460, toY: F, a: .08 });
    // pay slip
    put(c, lerp(540, 300, k), 520, c => { rect(c, -200, -220, 400, 440, .8, { r: 14, lw: 5 }); text(c, 0, -160, 'PAY', 50, .8); text(c, 0, -40, '$20', 130, 1); for (let i = 0; i < 3; i++) rect(c, -150, 60 + i * 44, 300 - i * 50, 16, null, { fill: grey(.25), r: 8 }); }, { r: -.04, s: 1 - .12 * k });
    put(c, lerp(1350, 780, k), 520, c => { text(c, 0, -165, 'YOU KEEP', 50, .9); rect(c, -170, -110, 340, 300, 1, { r: 26, lw: 7 }); text(c, 0, 40, '?', 150, 1); }, { s: 1 + .12 * pulse(t, at('keep'), .5) });
    const j = ramp(t, at('jacket', 2) - .15, .4); jacket(c, lerp(540, 780, k), lerp(1500, 900, j), 210, 1, j);
    if (keep > 0) { plate(c, 780, 1100, 'FROM THIS', keep, { size: 56 }); G.arrow(c, 780, 775, 780, 730, keep); }
    const reach = ramp(t, at('comes') - .1, .3); fig(c, 330, F, 380, { lit: 1, armR: mix([.1, .1], [.5, -.25], reach) });
  }, { arrive: 'down' });
  // S5: "Say about a fifth goes to taxes, which leaves you sixteen."
  shot(L(4), L(5), [[L(4), 540, 730, 1.0], [at('taxes'), 600, 740, 1.06], [at('sixteen'), 480, 720, 1.1], [L(5), 470, 715, 1.12]], (c, t, far) => {
    walls(c, far); const cut = ease(ramp(t, at('fifth') - .05, .35)), go = ease(ramp(t, at('goes') - .05, .6));
    // the tax counter: a pillared building
    put(c, 850, 1030, c => { path(c, [[-150, -140], [0, -220], [150, -140]], true); c.fillStyle = '#0d0d0d'; c.fill(); seg(c, [[-150, -140], [0, -220], [150, -140], [-150, -140]], .6, 5); for (let i = 0; i < 4; i++) seg(c, [[-105 + i * 70, -130], [-105 + i * 70, 20]], .55, 16); rect(c, -150, 20, 300, 30, .6, { r: 4 }); });
    text(c, 850, 1150, 'TAXES', 54, .85);
    for (let i = 0; i < 5; i++) { const x = 130 + i * 162; if (i < 4) coin(c, x, 500, 70, { txt: '$4' }); else { const px = lerp(x + 24 * cut, 850, go), py = lerp(500, 900, go) - Math.sin(go * Math.PI) * 160; coin(c, px, py, 70, { txt: '$4', a: 1 - ramp(go, .8, .2) }); } }
    const f = ramp(t, at('fifth') - .05, .25) * (1 - ramp(t, at('sixteen') - .1, .2)); if (f > 0) plate(c, 480, 300, 'ONE FIFTH', f, { size: 76, dark: true });
    const s = ramp(t, at('sixteen') - .05, .25); if (s > 0) { plate(c, 454, 300, '$16 AN HOUR', s, { size: 80 }); seg(c, [[60, 600], [60, 625], [685, 625], [685, 600]], .9 * s, 6); }
    const hit = pulse(t, at('taxes'), .6); fig(c, 330, F, 380, { lit: 1, armL: mix([-.2, -.1], [-.3, -.35], hit), armR: mix([.2, -.1], [.45, -.2], go * (1 - ramp(t, at('leaves'), .3))) });
  }, { arrive: 'right' });
  // S6: "Then there's the drive to work and back, one hour a day, unpaid."
  const car = (c, x, y, dir) => put(c, x, y, c => { c.save(); line(c, 1, 6); c.fillStyle = '#0d0d0d'; path(c, [[-140, -30], [-140, -80], [-80, -90], [-50, -145], [55, -145], [90, -90], [135, -75], [140, -30]], true); c.fill(); c.stroke(); c.restore(); seg(c, [[-75, -90], [85, -90]], 1, 4); seg(c, [[0, -143], [0, -90]], 1, 4); disc(c, 0, -112, 17, '#fff'); for (const w of [-80, 80]) disc(c, w, -30, 30, '#0a0a0a', 1, 8); }, { sx: dir, sy: 1 });
  shot(L(5), L(6), [[L(5), 500, 800, 1.04], [at('work', 2), 600, 780, 1.06], [at('back'), 520, 770, 1.04], [at('unpaid'), 540, 710, 1.1], [L(6), 540, 700, 1.12]], (c, t, far) => {
    far(.4, c => { for (let i = 0; i < 10; i++) { const h = 220 + 360 * [.4, .9, .55, .75, .3, .85, .6, .95, .45, .7][i], x = -200 + i * 150; rect(c, x, F - h - 130, 130, h, .16, { fill: '#080808', lw: 2, r: 2 }); } });
    seg(c, [[-200, F - 125], [1300, F - 125]], .4, 4); for (let i = 0; i < 12; i++) { const x = ((i * 140 - t * 260) % 1680 + 1680) % 1680 - 300; seg(c, [[x, F - 40], [x + 70, F - 40]], .45, 8); }
    const a = at('drive') - .2, there = ease(ramp(t, a, at('back') - a - .1)), ret = ease(ramp(t, at('back'), .8));
    rect(c, 850, F - 360, 180, 235, .6, { r: 6, lw: 4 }); text(c, 940, F - 320, 'WORK', 36, .75);
    const x = t < at('back') ? lerp(160, 760, there) : lerp(760, 260, ret), hop = Math.abs(Math.sin(t * 9)) * 6;
    car(c, x, F - 20 - hop, t < at('back') ? 1 : -1);
    const h = ramp(t, at('one') - .1, .3); hour(c, 540, 500, 260 * back(h), { lit: 1, turn: t * 5, a: h, label: '1 HR' });
    const u = ramp(t, at('unpaid') - .1, .25); if (u > 0) plate(c, 540, 750, 'UNPAID  $0', u, { size: 84, dark: true });
    const d = ramp(t, at('drive') - .05, .25) * (1 - h); if (d > 0) plate(c, 540, 500, 'THE DRIVE', d, { size: 70, dark: true });
  }, { arrive: 'left' });
  // S7: "Eight paid hours plus that drive is nine, so each hour pays closer to fourteen."
  const blk = i => [220 + (i % 3) * 180, 330 + Math.floor(i / 3) * 180];
  shot(L(6), L(7), [[L(6), 520, 720, 1.04], [at('nine') - .1, 540, 700, 1.08], [at('pays'), 540, 730, 1.0], [L(7), 540, 740, 1.08]], (c, t, far) => {
    walls(c, far);
    for (let i = 0; i < 8; i++) { const k = ramp(t, at('eight') - .15 + i * .09, .2); if (k > 0) hour(c, ...blk(i), 150 * back(k), { lit: .9 }); }
    const d = ease(ramp(t, at('plus') - .1, .6)); if (d > 0) { const [x, y] = blk(8); hour(c, lerp(1300, x, d), y, 150, { lit: .6, solid: false }); text(c, lerp(1300, x, d), y + 108, 'DRIVE', 32, .8); }
    const n = ramp(t, at('nine') - .05, .25) * (1 - ramp(t, at('each') - .15, .2)); if (n > 0) plate(c, 850, 340, '9 HOURS', n, { size: 60 });
    const e = ramp(t, at('each') - .1, .3); if (e > 0) text(c, 860, 340, '$128 ÷ 9', 54, e);
    const p = ramp(t, at('closer') - .1, .3); if (p > 0) { text(c, 540, 930, '≈ $' + Math.round(lerp(16, 14, ease(ramp(t, at('closer'), .6)))), 200, p); text(c, 540, 1055, 'PER REAL HOUR', 40, .7 * p); }
    const push = pulse(t, at('plus'), .7); fig(c, 150, F, 250, { lit: 1, armR: mix([.15, -.2], [.4, -.35], push) });
    fig(c, 930, F, 250, { lit: 1, armL: [-.2 - .1 * p, -.3 * p] });
  }, { arrive: 'up' });
  // S8: "At fourteen dollars an hour, the jacket takes more than eight hours to earn."
  shot(L(7), L(8), [[L(7), 540, 760, 1.08], [at('takes'), 540, 720, 1.0], [at('eight', 2), 540, 700, 1.06], [L(8), 540, 710, 1.1]], (c, t, far) => {
    walls(c, far); lamp(c, 540, 60, { on: 1, top: -400, w: 440, toY: F, a: .09 });
    const r = at('jacket', 3), fill = clamp(ramp(t, r + .1, at('earn', 2) - r - .1)) * 8.4;
    text(c, 300, 300, '$14 / HOUR', 54, .9);
    jacket(c, 780, 420, 300, 1);
    for (let i = 0; i < 9; i++) { const x = 180 + (i % 3) * 165, y = 500 + Math.floor(i / 3) * 165, q = clamp(fill - i);
      hour(c, x, y, 140, { lit: .25, solid: false }); if (q > 0) { c.save(); c.beginPath(); c.rect(x - 70, y - 70, 140 * q, 140); c.clip(); hour(c, x, y, 140, { lit: 1, turn: t * 3 }); c.restore(); } }
    const n = ramp(t, at('eight', 2) - .1, .25); if (n > 0) plate(c, 800, 720, '8+ HOURS', n, { size: 60 });
    const work = Math.sin(t * 8) * .06; desk(c, 800, F, 380, 190, .6); monitor(c, 830, F - 190, 180, .7, .3, 3, t); fig(c, 620, F, 310, { lit: 1, side: true, armR: [.35, .02 + work], armL: [.38, .04 - work] });
  }, { arrive: 'zoom', d: .38, fx: 780, fy: 420 });
  // S9: "That's almost everything you take home from a full nine-hour day."
  shot(L(8), L(9), [[L(8), 540, 740, 1.02], [at('home'), 540, 770, 1.06], [L(9), 540, 730, 1.1]], (c, t, far) => {
    walls(c, far); far(.3, c => { win(c, 760, 250, 240, 240, { p: .65, kind: 'moon', lit: .25 }); });
    const m = ease(ramp(t, at('home') - .3, 1.0));
    text(c, 420, 300, 'A 9-HOUR DAY: $128', 52, .9);
    const W0 = 880, x0 = 100; rect(c, x0, 420, W0, 190, .8, { r: 18, lw: 5 });
    const k = out(ramp(t, at('everything') - .2, .8)); c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x0 + 8, 428, (W0 - 16) * (120 / 128) * k, 174, 12); c.fill(); c.restore();
    if (k > .6) { text(c, 490, 515, 'JACKET $120', 64, 0, { dark: true }); text(c, 945, 660, '$8 LEFT', 40, .85, { align: 'right' }); seg(c, [[945, 625], [945, 612]], .8, 5); }
    const j = ramp(t, at('take') - .1, .4); jacket(c, lerp(540, 660, m), lerp(900, 930, m), 330, 1, j);
    const walk = ease(ramp(t, at('take'), 1.2)), x = lerp(120, 360, walk), hop = Math.abs(Math.sin(walk * Math.PI * 3)) * 24 * (walk < 1 ? 1 : 0);
    fig(c, x, F - hop, 360, { lit: 1, armR: walk > .8 ? [.45, -.2] : [.15, .05] });
    rect(c, 860, F - 420, 170, 420, .35, { r: 6 }); disc(c, 885, F - 200, 9, grey(.5)); text(c, 945, F - 460, 'HOME', 38, .6);
  }, { arrive: 'right' });
  // S10: the first picture again, one change: the button says 1 WORKDAY and the thumb pulls back
  shot(L(9), G.dur + 1, [[L(9), 560, 740, 1.08], [at('workday'), 590, 790, 1.12], [at('stop') + .2, 540, 760, 1.04], [G.dur + .4, 540, 760, 1.0, 'lin']], (c, t, far) => {
    bedroom(c, far);
    const sw = ramp(t, at('button') + .2, .35), flip = Math.abs(1 - 2 * sw), st = ease(ramp(t, at('thumb', 2) - .1, at('stop') - at('thumb', 2) + .4));
    shop(c, 600, 640, { btn: sw > .5 ? '1 WORKDAY' : 'BUY NOW', press: 1 - flip });
    thumb(c, lerp(700, 880, st), lerp(990, 1150, st) + Math.sin(t * 5) * 10 * (1 - st));
    sparks(c, 600, 880, ramp(t, at('workday'), .7), 14, 300); G.ring(c, 600, 880, ramp(t, at('stop'), .7), 280);
    const p = ramp(t, at('stop') - .05, .25); if (p > 0) plate(c, 600, 240, 'WAIT.', p, { size: 110 });
    fig(c, 180, F, 380, { lit: 1, armR: mix([.26, -.2], [.06, .12], st), lean: -.06 * st });
  }, { arrive: 'left' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
