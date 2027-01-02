// WireFocus "The Circled Date", rich version. Running objects: the January 1 page with its ink ring, and the "next year" list.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, web, coin, lamp, win, desk, plant, plate, sparks, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);

  // hand-drawn ring, p 0..1
  function ring(c, x, y, r, p, { lit = 1, a = 1, lw = 12 } = {}) {
    if (p <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, lw); c.beginPath();
    for (let i = 0; i <= 66 * p; i++) { const u = i / 60, an = -2.2 + u * Math.PI * 2, rr = r * (1 + .06 * Math.sin(u * 9) + .05 * u), px = x + Math.cos(an) * rr * 1.12, py = y + Math.sin(an) * rr * .9; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); c.restore();
  }
  // a hand toward px,py without stretching the arm; returns [arm, handPoint]
  function reach(x, s, px, py, max = .42) { let dx = (px - x) / s - .16, dy = (py - (F - s * .45)) / s; const q = Math.min(1, max / Math.hypot(dx, dy)); const h = [dx * q, dy * q]; return [h, hand(x, F, s, 1, h)]; }
  // wall page; x,y = middle, w wide
  function page(c, x, y, w, month, day, { lit = .9, p = 1, ringLit = 1, ringDrop = 0, dust = 0 } = {}) {
    const h = w * 1.1; seg(c, [[x, y - h / 2 - 50], [x - w * .3, y - h / 2]], lit * .5, 3); seg(c, [[x, y - h / 2 - 50], [x + w * .3, y - h / 2]], lit * .5, 3); disc(c, x, y - h / 2 - 50, 8, grey(lit));
    rect(c, x - w / 2, y - h / 2, w, h, lit, { r: 18, lw: 6, fill: '#0c0c0c' }); c.fillStyle = grey(lit * .9); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h * .22, [18, 18, 0, 0]); c.fill();
    text(c, x, y - h * .385, month, w * .11, 0, { dark: true }); text(c, x, y + h * .12, day, w * .46, lit);
    ring(c, x, y + h * .12 + ringDrop * 500, w * .3, p, { lit: ringLit, a: 1 - ringDrop });
    if (dust > 0) { web(c, x - w / 2, y - h / 2 + h * .22, w * .5, dust); put(c, x + w / 2, y + h / 2, c => web(c, 0, 0, w * .35, dust), { r: Math.PI }); }
  }
  // the "next year" list
  function list(c, x, y, w, items, written, { tick = [], hi = -1, lit = .9, out_ = [] } = {}) {
    rect(c, x - w / 2, y, w, 130 + items.length * 100, lit, { r: 14, lw: 5, fill: '#0c0c0c' }); text(c, x, y + 58, 'NEXT YEAR', 46, lit);
    items.forEach((s, i) => { const k = clamp(written - i), yy = y + 150 + i * 100; if (k <= 0 || out_[i]) return; c.save(); c.beginPath(); c.rect(x - w / 2, yy - 45, w * k, 90); c.clip();
      if (i === hi) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - w / 2 + 22, yy - 40, w - 44, 80, 10); c.fill(); }
      text(c, x - w / 2 + 110, yy, s, 40, lit, { align: 'left', dark: i === hi }); rect(c, x - w / 2 + 46, yy - 22, 44, 44, i === hi ? .05 : lit * .8, { r: 6, fill: null, lw: 4 }); if (tick[i] > 0) seg(c, [[x - w / 2 + 54, yy], [x - w / 2 + 68, yy + 14], [x - w / 2 + 96, yy - 26]], i === hi ? 0 : 1, 9); c.restore(); });
  }
  function back_(c, t, night = 1, lp = 300) {
    for (let i = 0; i < 10; i++) seg(c, [[-260 + i * 180, -100], [-260 + i * 180, F]], .07, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3);
    lamp(c, lp, 170, { on: .8, top: -400, w: 340, toY: F, a: .07 });
  }
  const dayTile = (c, x, y, s, d, k) => { rect(c, x - s / 2, y - s / 2, s, s, lerp(.4, 1, k), { r: 14, fill: grey(.06 + .9 * k), lw: 5 }); text(c, x, y, d, s * .45, k > .5 ? 0 : .7, { dark: k > .5 }); };

  // S1: "January first is circled on your calendar, and that's when it all starts."  Your hand draws the ring.
  shot(0, L(1), [[0, 540, 760, 1], [at('circled') + .4, 555, 750, 1.04], [at('starts'), 545, 740, 1.01], [L(1), 540, 740, 1]], (c, t) => {
    back_(c, t, 1, 250); const p = .12 + .88 * ease(ramp(t, .15, at('circled') + .7 - .15)); glow(c, 640, 760, 500, .12 + .2 * pulse(t, at('starts'), .9));
    page(c, 640, 680, 480, 'JANUARY', '1', { p });
    const an = -2.2 + p * Math.PI * 2, px = 640 + Math.cos(an) * 166, py = 743 + Math.sin(an) * 134, done = ramp(t, at('circled') + .8, .35), s = 420, x = 240;
    const h = mix(reach(x, s, px, py)[0], [.16, -.1], done);
    const [hx, hy] = hand(x, F, s, 1, h); if (done < 1) seg(c, [[hx, hy], [lerp(px, hx + 40, done), lerp(py, hy - 110, done)]], 1, 12);
    fig(c, x, F, s, { lit: 1, lean: .05 * (1 - done), side: true, armR: h });
    sparks(c, 640, 743, ramp(t, at('starts'), .6), 12, 270);
  });
  // S2: "Which makes the rest of December a free pass."  The days before it grey out under a ticket.
  shot(L(1), L(2), [[L(1), 540, 760, 1], [at('free'), 540, 730, 1.08], [L(2), 540, 720, 1.12]], (c, t) => {
    back_(c, t, 1, 800); text(c, 540, 260, 'DECEMBER', 80, .9);
    for (let i = 0; i < 31; i++) { const x = 180 + (i % 7) * 120, y = 390 + Math.floor(i / 7) * 110, k = ramp(t, L(1) + .1 + i * .02, .2); if (k <= 0) continue; rect(c, x - 48, y - 45, 96, 90, i > 25 ? .6 : .35, { r: 10, lw: 3, fill: '#0b0b0b' }); text(c, x, y, String(i + 1), 34, i > 25 ? .75 : .45); }
    const fp = ramp(t, at('free') - .2, .3), s = 380; fig(c, 260, F, s, { lit: 1, armR: fp > 0 ? mix([.1, .1], [.5, -.2], out(fp)) : null, armL: [-.2, -.42], lean: -.06 });
    if (fp > 0) put(c, 640, 1090, c => { rect(c, -260, -100, 520, 200, 1, { r: 24, fill: '#fff' }); seg(c, [[-170, -80], [-170, 80]], .1, 4); text(c, 40, 0, 'FREE PASS', 78, 0, { dark: true }); }, { s: back(fp), r: -.07 + .02 * wave(t, 1.4) });
  }, { arrive: 'right' });
  // S3: "You order takeout again, because the diet starts on the first anyway."
  const T3 = L(2);
  shot(T3, L(3), [[T3, 540, 860, 1.06], [at('takeout') + .2, 480, 950, 1.28], [at('diet'), 620, 800, 1.1], [L(3), 610, 780, 1.14]], (c, t) => {
    back_(c, t, 1, 420); rect(c, 700, 500, 300, 830, .6, { r: 30, lw: 6, fill: '#0c0c0c' }); seg(c, [[700, 800], [1000, 800]], .5, 5); seg(c, [[735, 680], [735, 760]], .8, 10); seg(c, [[735, 840], [735, 960]], .8, 10);
    const d = back(ramp(t, at('diet') - .1, .3)); if (d > 0) put(c, 850, 650, c => { rect(c, -110, -90, 220, 180, 1, { r: 8, fill: '#fff' }); text(c, 0, -34, 'DIET', 58, 0, { dark: true }); text(c, 0, 40, 'JAN 1', 52, 0, { dark: true }); disc(c, 0, -90, 16, '#111', 1, 4); }, { s: d, r: .05 });
    desk(c, 400, F, 560, 240, .7);
    const n = ramp(t, at('order') - .2, .4), m = ramp(t, at('again') - .2, .4);
    [[520, n, 1], [380, m, .8]].forEach(([x, k, s]) => { if (k <= 0) return; const y = F - 240 - (1 - out(k)) * 600; put(c, x, y, c => { c.save(); line(c, 1, 5); c.fillStyle = '#0d0d0d'; path(c, [[-70, -140], [70, -140], [54, 0], [-54, 0]], true); c.fill(); c.stroke(); path(c, [[-70, -140], [-40, -176], [40, -176], [70, -140]]); c.stroke(); c.beginPath(); c.arc(0, -176, 30, Math.PI, 0); c.stroke(); c.restore(); }, { s }); });
    if (n >= 1) for (let i = 0; i < 2; i++) { c.save(); line(c, .6, 5); c.beginPath(); for (let j = 0; j < 12; j++) { const y = F - 425 - j * 9, x = 490 + i * 60 + Math.sin(j * .6 - t * 5) * 12; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
    const bite = (t * 1.6) % 1, eat = t > at('again'); fig(c, 250, F - 10, 400, { lit: 1, side: true, armR: eat ? mix([.38, .02], [.1, -.28], Math.sin(bite * Math.PI)) : [.32, .05] });
  }, { arrive: 'left' });
  // S4: "The business idea goes on next year's list, in your neatest handwriting."
  const T4 = L(3), IT = ['BUSINESS IDEA', 'GYM', 'SAVE MONEY'];
  shot(T4, L(4), [[T4, 540, 780, 1.04], [at('list'), 600, 700, 1.2], [L(4), 600, 690, 1.26]], (c, t) => {
    back_(c, t, 1, 700); const w = ease(ramp(t, at('idea') - .2, at('handwriting') - at('idea') + .5));
    list(c, 650, 420, 560, IT, w);
    const bulbK = ramp(t, at('idea') - .2, .3) * (1 - ramp(t, at('list'), .4)); if (bulbK > 0) R.bulb(c, 250, 620, 200, bulbK);
    const x = 250, s = 400, px = 480 + 300 * clamp(w), py = 570 + 6 * wave(t, 5), [h, [hx, hy]] = reach(x, s, px, py); seg(c, [[hx, hy], [px, py]], 1, 10); fig(c, x, F, s, { lit: 1, side: true, armR: h });
  }, { arrive: 'up' });
  // S5: "It feels like planning, and planning feels like progress."  The bar fills; your feet have not moved.
  const T5 = L(4);
  shot(T5, L(5), [[T5, 540, 780, 1], [at('progress'), 540, 700, 1.14], [L(5), 540, 700, 1.18]], (c, t) => {
    back_(c, t, 1, 540); const k = ramp(t, T5 + .2, at('progress') - T5);
    text(c, 540, 400, k > .95 ? 'PROGRESS' : 'PLANNING', 90, 1); rect(c, 130, 490, 820, 90, .9, { r: 45, lw: 6 }); rect(c, 142, 502, Math.max(66, 796 * k), 66, null, { r: 33, fill: '#fff' });
    for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; put(c, 200 + i * 340, 760 - q * 60, c => { rect(c, -70, -55, 140, 110, .6, { r: 10 }); for (let j = 0; j < 3; j++) seg(c, [[-40, -22 + j * 24], [40, -22 + j * 24]], .6, 5); }, { a: Math.sin(q * Math.PI) }); }
    rect(c, 300, F - 70, 480, 70, .7, { r: 16 }); for (let i = 0; i < 9; i++) { const x = 320 + ((i * 56 - t * 260) % 440 + 440) % 440; seg(c, [[x, F - 55], [x - 20, F - 15]], .45, 5); }
    const st = Math.sin(t * 9); fig(c, 540, F - 70, 380, { lit: 1, side: true, lean: .08, armL: [-.18 * st - .05, .16], armR: [.18 * st + .05, .16] }); glow(c, 540, 535, 300, .2 * k);
  }, { arrive: 'right' });
  // S6: "Last January had a circle too. Three weeks in, it was a ring of ink around a day."
  const T6 = L(5);
  shot(T6, L(7), [[T6, 540, 740, 1], [at('circle'), 540, 730, 1.05], [L(6), 540, 750, 1.04], [at('ring'), 540, 750, 1.07], [L(7), 540, 750, 1.1]], (c, t) => {
    back_(c, t, 1, 200); const u = ramp(t, L(6), at('ink') - L(6)), d = Math.round(lerp(1, 22, u)), dim = ramp(t, at('it'), .6);
    text(c, 540, 270, 'LAST YEAR', 70, .8); page(c, 560, 700, 560, 'JANUARY', String(d), { lit: lerp(.9, .4, dim), p: ramp(t, at('circle') - .5, .6), ringLit: 1, dust: ramp(t, at('three'), 1) });
    for (let i = 0; i < 4; i++) { const k = (u * 5 + i / 4) % 1; if (u > 0 && u < 1) put(c, 300 - k * 150 + i * 160, 850 + k * k * 400, c => rect(c, -55, -45, 110, 90, .7, { r: 8 }), { r: -k * 3, a: 1 - k }); }
    fig(c, 190, F, 330, { lit: .8, lean: -.04, armR: dim > .3 ? null : [.2, -.35], armL: null });
    if (t > at('three') - .1) plate(c, 700, 1170, 'WEEK 3', ramp(t, at('three') - .1, .3), { size: 56, r: 0, dark: true });
  }, { arrive: 'down' });
  // S7: "The first of January is an ordinary morning with a nicer number."
  const T7 = L(7);
  shot(T7, L(8), [[T7, 540, 800, 1.1], [at('ordinary'), 520, 780, 1], [at('number'), 620, 720, 1.12], [L(8), 620, 720, 1.16]], (c, t) => {
    back_(c, t, 0, 900); const s = ramp(t, T7, 2); win(c, 90, 360, 400, 420, { p: .1 + .3 * s, kind: 'sun', day: .3 + .6 * s, lit: .5 });
    const drop = ease(ramp(t, at('ordinary') - .1, 1)); page(c, 760, 650, 360, 'JANUARY', '1', { ringDrop: drop, p: 1 });
    rect(c, 70, F - 190, 620, 150, .6, { r: 20, lw: 6, fill: '#0d0d0d' }); seg(c, [[70, F - 40], [70, F]], .6, 10); seg(c, [[690, F - 40], [690, F]], .6, 10); rect(c, 90, F - 230, 170, 60, .7, { r: 28 });
    const up = ease(ramp(t, T7 + .3, .7)); fig(c, 380, F - 150, 340, { lit: 1, lean: lerp(-.5, 0, up), armL: [-.24, -.3 * up], armR: [.24, -.3 * up] });
    put(c, 850, F - 120, c => { disc(c, 0, 0, 70, '#0c0c0c', .8, 7); seg(c, [[0, 0], [0, -44]], .9, 7); seg(c, [[0, 0], [30, 14]], .9, 9); for (const q of [-1, 1]) disc(c, q * 52, -66, 22, grey(.7)); }, { r: t < T7 + .8 ? wave(t, 11) * .08 : 0 }); seg(c, [[850, F - 50], [850, F]], .5, 8);
  }, { arrive: 'zoom', d: .4, fx: 700, fy: 700 });
  // S8: "Pick one line from next year's list. The one you could finish before dinner."
  const T8 = L(8), IT2 = ['BUSINESS IDEA', 'CLEAN DESK', 'SAVE MONEY'];
  shot(T8, L(10), [[T8, 560, 750, 1], [at('line') + .2, 560, 700, 1.06], [at('finish'), 540, 760, 1.02], [L(10), 540, 750, 1.05]], (c, t) => {
    back_(c, t, 1, 640); const pick = ease(ramp(t, at('one') + .15, .5)), sun = ramp(t, at('could'), at('dinner') - at('could') + .2);
    win(c, 70, 260, 330, 300, { p: lerp(.45, .92, sun), kind: 'sun', day: .8 - .5 * sun, lit: .4 });
    list(c, 690, 420, 520, IT2, 3, { out_: [0, pick > 0, 0] });
    const x = 270, s = 400, p = mix([690, 670], [590, 950], pick), h = mix([.2, 0], reach(x, s, p[0] - 200, p[1])[0], ramp(t, T8 + .1, .35));
    if (pick > 0 && pick < 1) { const [hx, hy] = hand(x, F, s, 1, h); seg(c, [[hx, hy], [p[0] - 195, p[1]]], 1, 6); }
    fig(c, x, F, s, { lit: 1, side: true, armR: h, armL: pick > .9 ? [.12, -.1] : null });
    if (pick > 0) put(c, p[0] + 40 * pick, p[1], c => { rect(c, -200, -46, 400, 92, 1, { r: 10, fill: '#fff' }); text(c, 0, 0, 'CLEAN DESK', 46, 0, { dark: true }); }, { s: lerp(1.1, 1, pick) + .08 * pulse(t, at('one', 2), .4), r: -.04 * pick });
    const d = ramp(t, at('before') - .1, .3); if (d > 0) plate(c, 760, 1150, 'BEFORE DINNER', d, { size: 52, r: 0, dark: true });
  }, { arrive: 'left' });
  // S9: "Do it today. Tomorrow, take the next line."  The desk gets cleared; the next strip comes off.
  const T9 = L(10), TM = L(11);
  shot(T9, L(12), [[T9, 540, 880, 1.06], [at('today') + .2, 520, 900, 1.08], [TM + .3, 540, 780, 1.02], [L(12), 550, 760, 1.05]], (c, t) => {
    back_(c, t, 1, 420); const sw = ramp(t, at('do'), at('today') + .3 - at('do')), tm = ramp(t, TM - .1, .3), nx = ease(ramp(t, at('take') - .1, .5));
    plate(c, 330, 420, tm > .5 ? 'TOMORROW' : 'TODAY', Math.max(ramp(t, at('today') - .1, .25) * (1 - tm), tm), { size: 62, r: 0 });
    list(c, 730, 500, 500, ['BUSINESS IDEA', 'SAVE MONEY'], 2, { out_: [nx > 0, 0] });
    desk(c, 400, F, 620, 250, .8); const y = F - 250;
    for (let i = 0; i < 7; i++) { const u = clamp(sw * 7 - i); put(c, 300 + i * 55 + u * (500 + i * 20), y - 22 - (i % 3) * 20 + u * u * 300, c => rect(c, -48, -20, 96, 40, .6, { r: 4 }), { r: (i % 3 - 1) * .2 + u * 3, a: 1 - u }); }
    const push = sw > 0 && sw < 1 ? wave(t, 2.5) * .1 : 0, x = 190;
    fig(c, x, F - 10, 420, { lit: 1, side: true, armR: tm < .5 ? [.4 + push, .02] : mix([.3, 0], [.45, -.28], nx) });
    if (sw >= 1 && tm < .5) { sparks(c, 420, y - 40, ramp(t, at('today') + .3, .6), 10, 220); put(c, 430, y - 90, c => { disc(c, 0, 0, 55, '#fff'); seg(c, [[-24, 2], [-6, 22], [30, -20]], 0, 14); }, { s: back(ramp(t, at('today') + .2, .3)) }); }
    if (nx > 0) { const p = mix([730, 650], [420, 880], nx); put(c, p[0], p[1], c => { rect(c, -200, -46, 400, 92, 1, { r: 10, fill: '#fff' }); text(c, 0, 0, 'BUSINESS IDEA', 44, 0, { dark: true }); }, { r: -.04 }); }
  }, { arrive: 'right' });
  // S10: "Every day left in December counts."  Each day is a step up.
  const T10 = L(12), STEPS = ['27', '28', '29', '30', '31'];
  const stairX = i => 190 + i * 175, stairY = i => F - 130 - i * 105;
  function stairs(c, k) { STEPS.forEach((d, i) => { const q = clamp(k * 5 - i); rect(c, stairX(i) - 80, stairY(i), 160, F - stairY(i), lerp(.35, .9, q), { r: 6, lw: 4, fill: grey(.04 + .1 * q) }); dayTile(c, stairX(i), stairY(i) + 58, 110, d, q); }); }
  shot(T10, L(13), [[T10, 500, 800, 1], [L(13), 560, 720, 1.06]], (c, t) => {
    back_(c, t, 1, 880); text(c, 540, 300, 'DECEMBER', 70, .9);
    const k = ramp(t, T10 + .1, at('counts') - T10); stairs(c, k);
    const u = clamp(k * 5 - .3, 0, 4), i = Math.floor(u), f = u - i, x = lerp(stairX(i), stairX(Math.min(4, i + 1)), f), y = lerp(stairY(i), stairY(Math.min(4, i + 1)), ease(f)) - Math.sin(f * Math.PI) * 60;
    fig(c, x, y, 300, { lit: 1, armL: [-.22, -.3], armR: [.22, -.3] }); sparks(c, stairX(4), stairY(4) - 300, ramp(t, at('counts'), .6), 10, 200);
  }, { arrive: 'up' });
  // S11: the first picture with one change: when January arrives you are already on top of the steps.
  const T11 = L(13);
  shot(T11, G.dur + 1, [[T11, 540, 760, 1], [at('started') - .1, 560, 740, 1.04], [G.dur + .4, 570, 720, 1.1, 'lin']], (c, t) => {
    back_(c, t, 1, 250); glow(c, 700, 500, 500, .16); page(c, 760, 430, 300, 'JANUARY', '1', { p: 1 });
    STEPS.forEach((d, i) => { const x = 140 + i * 130, y = F - 110 - i * 80; rect(c, x - 62, y, 124, F - y, .8, { r: 6, lw: 4, fill: '#101010' }); dayTile(c, x, y + 44, 72, d, 1); });
    const go = ease(ramp(t, T11, at('already') - T11 + .3)); const x = lerp(470, 790, go), y = lerp(F - 110 - 2 * 80, F - 430, go) - Math.sin(go * Math.PI) * 60;
    rect(c, 728, F - 430, 250, 430, .8, { r: 6, lw: 4, fill: '#101010' }); const up = ramp(t, at('started') - .15, .3);
    fig(c, x + 45 * go, y, 320, { lit: 1, armL: up > 0 ? mix([-.1, .1], [-.28, -.4], up) : null, armR: up > 0 ? mix([.1, .1], [.2, -.4], up) : null, squash: 1 + .05 * pulse(t, at('started'), .4) });
    if (up > 0) plate(c, 360, 640, 'STARTED', up, { size: 84, r: -.05 });
    sparks(c, x + 45, y - 330, ramp(t, at('started'), .7), 12, 240);
  }, { arrive: 'fade', d: .3 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
