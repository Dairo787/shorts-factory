// WireFocus "The Bag by the Door", rich version. One running object: the packed gym bag. It starts by the door and ends going through it.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, web, lamp, win, plant, cal, plate, sparks, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);
  const hop = (k, n = 3) => (k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * n)) * 22 : 0);

  // x,y = bottom middle; dust 0..1 = forgotten; zip = highlight the shut zipper
  function bag(c, x, y, s = 1, { lit = 1, r = 0, dust = 0, zip = 0 } = {}) {
    put(c, x, y, c => {
      c.save(); line(c, lit, 7); c.beginPath(); c.moveTo(-70, -125); c.bezierCurveTo(-64, -225, 64, -225, 70, -125); c.stroke(); c.restore();
      rect(c, -140, -135, 280, 135, lit, { r: 56, lw: 7, fill: '#101010' });
      for (const q of [-78, 78]) seg(c, [[q, -132], [q, -4]], lit * .65, 6);
      seg(c, [[-112, -94], [112, -94]], Math.max(lit * .8, zip), 5 + 4 * zip); for (let i = -100; i <= 100; i += 20) seg(c, [[i, -101], [i, -87]], Math.max(lit * .5, zip), 3);
      disc(c, -116, -94, 9 + 5 * zip, grey(Math.max(lit, zip))); seg(c, [[-116, -94], [-124, -66]], Math.max(lit, zip), 5);
      text(c, 0, -46, 'GYM', 44, lit);
      if (dust > 0) { web(c, -140, -135, 150, dust); put(c, 140, -10, c => web(c, 0, 0, 110, dust), { r: Math.PI }); }
    }, { s, r });
  }
  function door(c, x, { open = 0, lit = .55 } = {}) {
    const w = 270, h = 640, y = F - h;
    if (open > 0) { const g = c.createLinearGradient(0, y, 0, F); g.addColorStop(0, grey(1, .25 * open)); g.addColorStop(1, grey(1, .7 * open)); c.fillStyle = g; c.fillRect(x - w / 2, y, w, h); glow(c, x, F - 300, 620, .25 * open); }
    rect(c, x - w / 2 - 20, y - 20, w + 40, h + 20, lit, { fill: null, r: 4, lw: 7 });
    const lw = w * (1 - .82 * open); rect(c, x + w / 2 - lw, y, lw, h, lit, { r: 2, fill: '#0c0c0c' });
    if (open < .5) for (const q of [50, 350]) rect(c, x - 90, y + q, 180, 230, .22, { fill: null, r: 4, lw: 3 });
    disc(c, x + w / 2 - lw + 30, F - 300, 12, grey(.75));
  }
  function couch(c, x, { lit = .55, w = 430 } = {}) {
    rect(c, x - w / 2 + 30, F - 290, w - 60, 190, lit, { r: 40, lw: 6, fill: '#0e0e0e' });
    rect(c, x - w / 2 + 40, F - 140, w - 80, 90, lit, { r: 22, lw: 6, fill: '#121212' }); seg(c, [[x, F - 140], [x, F - 55]], lit * .7, 4);
    for (const s of [-1, 1]) { rect(c, x + s * (w / 2 - 34) - 36, F - 210, 72, 180, lit, { r: 30, lw: 6, fill: '#101010' }); seg(c, [[x + s * (w / 2 - 40), F - 30], [x + s * (w / 2 - 40), F]], lit, 8); }
  }
  function wall(c, night = 1) {
    for (let i = 0; i < 10; i++) seg(c, [[-260 + i * 180, -100], [-260 + i * 180, F]], .07, 2);
    seg(c, [[-400, 1180], [1500, 1180]], .14, 3);
    win(c, 70, 340, 300, 330, { p: .6, kind: night > .5 ? 'moon' : 'sun', day: 1 - night, lit: .3 });
  }
  // the apartment: couch left, door right
  function room(c, { open = 0, night = 1, dlit = .55, clit = .5 } = {}) {
    wall(c, night); seg(c, [[430, 820], [560, 820]], .35, 6); for (const q of [450, 495, 540]) seg(c, [[q, 820], [q + 8, 845]], .35, 5);
    lamp(c, 470, 230, { on: .7, top: -400, w: 380, toY: F, a: .07 }); couch(c, 250, { lit: clit }); door(c, 850, { open, lit: dlit });
  }
  function phone(c, x, y, k = 1) { glow(c, x, y, 120, .45 * k); rect(c, x - 30, y - 52, 60, 104, 1, { r: 10, fill: grey(.85), lw: 4 }); for (let i = 0; i < 4; i++) seg(c, [[x - 18, y - 30 + i * 18], [x + 18 - i * 4, y - 30 + i * 18]], .15, 5); }
  function clock(c, x, y, r, turn, lit = 1) { disc(c, x, y, r, '#0c0c0c', lit, 8); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; seg(c, [[x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8], [x + Math.sin(a) * r * .9, y - Math.cos(a) * r * .9]], lit * .7, 4); }
    seg(c, [[x, y], [x + Math.sin(turn) * r * .7, y - Math.cos(turn) * r * .7]], lit, 7); seg(c, [[x, y], [x + Math.sin(turn / 12 + 1.6) * r * .45, y - Math.cos(turn / 12 + 1.6) * r * .45]], lit, 11); }
  const BX = 590;

  // S1: "Your gym bag has been sitting by the front door since Sunday."
  shot(0, L(1), [[0, 600, 1060, 1.35], [at('door') - .2, 640, 930, 1.08], [L(1), 600, 880, 1]], (c, t) => {
    room(c); const sun = ramp(t, at('since'), .4);
    cal(c, 570, 650, 200, 'TODAY', sun > .5 ? 'SUN' : '...', { lit: .6 + .4 * sun });
    glow(c, BX, F - 80, 320, .18); bag(c, BX, F, 1 + .06 * pulse(t, at('bag'), .5), { r: .03 * wave(t, 2) * (1 - ramp(t, .5, .8)) });
  });
  // S2: "It's Thursday, and the zipper is still shut."  Pages tear off; the zipper lights up.
  shot(L(1), L(2), [[L(1), 580, 760, 1.05], [at('zipper') - .15, 590, 1090, 1.5], [L(2), 595, 1130, 1.72]], (c, t) => {
    room(c); const ds = ['SUN', 'MON', 'TUE', 'WED', 'THU'], u = clamp((t - L(1)) / (at('thursday') + .3 - L(1))) * 4, i = Math.min(3, Math.floor(u));
    cal(c, 590, 820, 220, 'TODAY', ds[i], { f: u >= 4 ? 1 : u % 1, next: ['TODAY', ds[i + 1]], lit: 1 });
    const z = ramp(t, at('zipper'), .3); bag(c, BX, F, 1.06, { zip: z }); if (z > 0) G.ring(c, BX - 120, F - 100, ramp(t, at('shut') - .1, .6), 110);
  }, { arrive: 'fade', d: .25 });
  // S3: "Every evening you walk right past it on your way to the couch."
  shot(L(2), L(3), [[L(2), 680, 960, 1.15], [at('past'), 600, 950, 1.15], [L(3), 420, 950, 1.12]], (c, t) => {
    const k = ease(ramp(t, L(2), at('couch') + .2 - L(2)));
    room(c, { open: .7 * (1 - ramp(t, L(2) + .15, .5)) }); bag(c, BX, F, 1, { lit: lerp(1, .8, k) });
    fig(c, lerp(900, 300, k), F - hop(k, 5) - 30 * ramp(k, .85, .15), 440, { lit: 1, lean: -.07 * (k < 1), side: true, armL: [-.12, .2 + .05 * wave(t, 2)], armR: [-.02, .22] });
  }, { arrive: 'right' });
  // S4: "The gym will be packed at this hour anyway, you tell yourself."  A thought bubble full of people.
  shot(L(3), L(4), [[L(3), 480, 840, 1], [at('packed') + .3, 540, 660, 1.14], [L(4), 545, 650, 1.2]], (c, t) => {
    room(c); bag(c, BX, F, 1, { lit: .7 });
    fig(c, 240, F - 100, 380, { lit: 1, armR: mix([.05, .1], [.08, -.38], ramp(t, at('tell') - .2, .3)) });
    const k = back(ramp(t, L(3) + .1, .35)); disc(c, 360, 880, 18 * k, '#0c0c0c', .8); disc(c, 420, 815, 30 * k, '#0c0c0c', .8);
    put(c, 590, 540, c => { rect(c, -350, -260, 700, 500, .85, { r: 120, lw: 6, fill: '#0b0b0b' }); text(c, 0, -190, 'GYM', 64, 1);
      for (let i = 0; i < 12; i++) { const q = back(ramp(t, at('gym', 2) - .1 + i * .11, .25)), x = -250 + (i % 6) * 100 + (i > 5 ? 40 : 0), y = i > 5 ? 180 : 60; if (q <= 0) continue;
        const up = wave(t + i * .13, 1.4) * .5 + .5; put(c, x, y, c => { fig(c, 0, 0, 150, { lit: .55, armL: [-.18, -.12 - .22 * up], armR: [.18, -.12 - .22 * up] }); seg(c, [[-46, -74 - 33 * up], [46, -74 - 33 * up]], .8, 7); }, { s: q }); } }, { s: k });
  });
  // S5: "You sit down for one minute to check your phone, still in your work shoes."
  shot(L(4), L(5), [[L(4), 360, 930, 1.2], [at('phone') - .1, 300, 920, 1.5], [at('work') - .1, 290, 1150, 1.75], [L(5), 290, 1160, 1.85]], (c, t) => {
    room(c); bag(c, BX + 40, F, .9, { lit: .55 });
    const sit = ease(ramp(t, at('sit') - .1, .45)), y = lerp(F - 10, F - 100, sit), x = lerp(360, 240, sit), ph = ramp(t, at('check') - .2, .3);
    fig(c, x, y, 380, { lit: 1, lean: .06 * sit, armR: ph > 0 ? mix([.1, .1], [.16, -.06], ph) : null, armL: ph > 0 ? mix([-.1, .1], [.15, .02], ph) : null });
    if (ph > 0) phone(c, x + 112, y - 200, ph);
    const sh = ramp(t, at('work') - .25, .3); for (const s of [-1, 1]) { const sx = x + s * 52; c.save(); c.fillStyle = grey(.3 + .7 * sh); c.shadowColor = '#fff'; c.shadowBlur = 20 * sh; c.beginPath(); c.moveTo(sx - 30, F - 4); c.quadraticCurveTo(sx - 34, F - 44, sx, F - 40); c.quadraticCurveTo(sx + 14, F - 24, sx + 52, F - 20); c.quadraticCurveTo(sx + 60, F - 4, sx + 44, F - 4); c.closePath(); c.fill(); c.restore(); seg(c, [[sx - 30, F - 4], [sx + 52, F - 4]], .1, 5); }
    if (t > at('one') - .1 && t < at('still')) plate(c, 330, 560, '1 MINUTE', ramp(t, at('one') - .1, .25), { size: 60, r: 0 });
  });
  // S6: "Three hours later, the gym closes without you."  The clock races, then the gym goes dark.
  shot(L(5), at('closes') - .15, [[L(5), 540, 700, 1.05], [at('closes'), 540, 640, 1.2]], (c, t) => {
    room(c, { night: 1 }); const u = ease(ramp(t, L(5), 1.1));
    clock(c, 600, 560, 220, u * 18.85, 1); text(c, 600, 860, '+' + Math.round(u * 3) + ' HOURS', 72, 1);
    fig(c, 240, F - 100, 380, { lit: .8, lean: .1, armR: [.16, -.06], armL: [.15, .02] }); phone(c, 352, F - 300);
    bag(c, BX + 40, F, .9, { lit: .55 });
  }, { arrive: 'zoom', d: .35, fx: 380, fy: 900 });
  shot(at('closes') - .15, L(6), [[at('closes') - .15, 540, 800, 1], [L(6), 540, 780, 1.1]], (c, t) => {
    const t0 = at('closes'); glow(c, 870, 250, 240, .2); disc(c, 870, 250, 54, '#fff'); disc(c, 894, 238, 46, '#050505');
    rect(c, 130, 480, 820, 850, .6, { r: 8, lw: 6, fill: '#0a0a0a' }); rect(c, 300, 390, 480, 140, .9, { r: 14, fill: '#0d0d0d' }); text(c, 540, 462, 'GYM', 100, 1);
    for (let i = 0; i < 3; i++) { const on = 1 - ramp(t, t0 + .05 + i * .22, .1), x = 180 + i * 250; rect(c, x, 610, 220, 300, .5, { r: 4, fill: grey(.04 + .55 * on) }); seg(c, [[x + 40, 760], [x + 180, 760]], on > .5 ? .1 : .25, 10); for (const q of [55, 165]) disc(c, x + q, 760, 34, grey(on > .5 ? .06 : .2)); }
    rect(c, 420, 990, 240, 340, .6, { r: 4 }); put(c, 540, 1100, c => { rect(c, -140, -50, 280, 100, 1, { r: 10, fill: '#fff' }); text(c, 0, 0, 'CLOSED', 58, 0, { dark: true }); }, { s: back(ramp(t, t0 + .2, .3)), r: -.05 });
  }, { arrive: 'right' });
  // S7: "That's four nights in a row the couch has won."  Score on the wall; you on the couch every night.
  const T7 = L(6);
  shot(T7, L(7), [[T7, 500, 760, 1], [at('couch', 2), 480, 780, 1.06], [L(7), 450, 800, 1.12]], (c, t) => {
    room(c); bag(c, BX + 40, F, .9, { lit: .7 });
    rect(c, 170, 210, 740, 420, .8, { r: 16, fill: '#0b0b0b' }); text(c, 360, 285, 'COUCH', 66, 1); text(c, 730, 285, 'BAG', 66, .6); seg(c, [[560, 240], [560, 600]], .35, 4);
    const n = 4 * ramp(t, T7 + .1, at('row') - T7 + .2); for (let i = 0; i < 4; i++) { const k = clamp(n - i); if (k > 0) seg(c, [[255 + i * 66, 400], [255 + i * 66, 400 + 150 * k]], 1, 14); }
    text(c, 730, 470, '0', 170, .6); const won = ramp(t, at('won') - .1, .25); if (won > 0) seg(c, [[225, 520], [lerp(225, 505, won), 420]], 1, 14);
    const up = pulse(t, at('won'), .6); fig(c, 240, F - 100 - 24 * up, 360, { lit: 1, lean: .08, armR: [.16, -.06] }); phone(c, 345, F - 290, .6); if (won > 0) sparks(c, 360, 420, ramp(t, at('won'), .5), 10, 220);
  }, { arrive: 'up' });
  // S8: "Give it a month, and the bag turns into furniture."  Calendar races, dust, a plant on top.
  const T8 = L(7);
  shot(T8, L(8), [[T8, 590, 850, 1.05], [at('bag', 2), 590, 1020, 1.35], [L(8), 590, 1030, 1.55]], (c, t) => {
    room(c, { dlit: .35 }); const u = clamp((t - T8) / 1.4) * 10, i = Math.floor(u);
    cal(c, 590, 760, 210, 'DAY', String(Math.min(30, 4 + i * 3)), { f: u >= 10 ? 1 : u % 1, next: ['DAY', String(Math.min(30, 7 + i * 3))], lit: .9 });
    const d = ramp(t, at('turns') - .2, .7), fu = ramp(t, at('furniture') - .15, .35);
    bag(c, BX, F, 1.1, { lit: lerp(1, .55, d), dust: d });
    if (fu > 0) { const y = lerp(700, F - 148, ease(fu)); rect(c, BX - 130, y - 14, 260, 20, .9, { r: 6 }); plant(c, BX - 50, y - 14, ramp(t, at('furniture'), .5), .9); rect(c, BX + 40, y - 70, 56, 56, .9, { r: 10 }); }
  }, { arrive: 'left' });
  // S9: "By the time you see the couch, the bag is already behind you."
  const T9 = L(8);
  shot(T9, L(9), [[T9, 520, 950, 1.1], [at('couch', 3), 440, 940, 1.22], [at('behind'), 540, 950, 1.1], [L(9), 560, 960, 1.16]], (c, t) => {
    const k = ease(ramp(t, T9, at('couch', 3) - T9)), b = ramp(t, at('behind') - .15, .3);
    room(c, { clit: lerp(.5, 1, ramp(t, at('couch', 3) - .1, .3) * (1 - b)) }); bag(c, 780, F, .9, { lit: lerp(.6, 1, b) });
    fig(c, lerp(900, 470, k), F - hop(k, 4), 440, { lit: 1, lean: -.06 * (k < 1), side: true, armL: [-.06 - .05 * wave(t, 2), .2], armR: [.04, .22] });
    if (b > 0) { G.arrow(c, 540, 760, 780, 1080, b, 1); text(c, 590, 690, 'BEHIND YOU', 66, b); }
  }, { arrive: 'right' });
  // S10: "So put the bag where you're headed."  You pick it up and carry it to the couch.
  const T10 = L(9);
  shot(T10, L(10), [[T10, 650, 950, 1.18], [at('where'), 520, 950, 1.08], [L(10), 400, 950, 1.2]], (c, t) => {
    const pick = ease(ramp(t, at('put') - .1, .35)), go = ease(ramp(t, at('bag', 4) + .05, L(10) - at('bag', 4) - .2));
    room(c, { clit: .8 }); const x = lerp(700, 420, go), s = 440;
    fig(c, x, F - hop(go, 3), s, { lit: 1, lean: -.1 * (1 - pick), side: true, armL: mix([-.35, .3], [-.38, .08], pick), armR: mix([-.25, .3], [-.24, .08], pick) });
    bag(c, lerp(520, x - 160, pick), lerp(F, F - 195 - hop(go, 3), pick), .75);
    const h = ramp(t, at('headed') - .35, .3); if (h > 0) { G.arrow(c, 450, 800, 250, 930, h, 1); text(c, 430, 720, 'WHERE YOU’RE HEADED', 50, h); }
  });
  // S11: "Tonight, before bed, set it on the couch."
  const T11 = L(10), SET = at('set') - .05;
  shot(T11, L(11), [[T11, 470, 780, 1], [SET, 380, 950, 1.25], [L(11), 300, 1000, 1.4]], (c, t) => {
    room(c, { clit: .8 }); const k = ease(ramp(t, SET, .5));
    plate(c, 340, 640, 'TONIGHT', ramp(t, T11, .25), { size: 66, r: 0 });
    fig(c, 430, F, 420, { lit: 1, side: true, lean: -.1 * pulse(t, SET, .8), armL: k < 1 ? mix([-.36, .06], [-.42, .18], k) : null, armR: k < 1 ? mix([-.22, .06], [-.3, .18], k) : null });
    bag(c, lerp(280, 240, k), lerp(F - 195, F - 135, k), .75); if (k >= 1) G.ring(c, 240, F - 190, ramp(t, SET + .5, .6), 180);
  }, { arrive: 'fade', d: .3 });
  // S12: "Tomorrow, to sit down, you'll have to lift it."  You come home; the bag is in your seat.
  const T12 = L(11);
  shot(T12, L(12), [[T12, 540, 900, 1.05], [at('sit', 2), 350, 960, 1.3], [L(12), 300, 990, 1.48]], (c, t) => {
    const k = ease(ramp(t, T12, at('sit', 2) - T12 + .2)), reach = ramp(t, at('lift') - .25, .3);
    room(c, { open: .8 * (1 - ramp(t, T12 + .3, .5)) }); bag(c, 250, F - 135, .8);
    plate(c, 330, 680, 'TOMORROW', ramp(t, T12, .25), { size: 66, r: 0 });
    fig(c, lerp(860, 450, k), F - hop(k, 4), 430, { lit: 1, side: true, lean: -.12 * reach, armL: reach > 0 ? mix([-.08, .2], [-.38, .12], reach) : [-.08, .2], armR: [.02, .22] });
    if (t > at('have') - .1) for (let i = 0; i < 2; i++) { const y = F - 370 - ((t * 60 + i * 30) % 60); seg(c, [[210, y + 24], [250, y], [290, y + 24]], 1, 8); }
  }, { arrive: 'right' });
  // S13/14: "So lift it. Don't put the fucking thing down."  The couch calls; the bag stays up.
  const T13 = L(12), DN = at("don't") - .05;
  shot(T13, L(14), [[T13, 360, 960, 1.4], [at('lift', 2) + .2, 390, 880, 1.22], [DN, 390, 880, 1.25], [at('down', 3) - .1, 450, 920, 1.5], [L(14), 450, 910, 1.55]], (c, t) => {
    const up = back(ramp(t, at('lift', 2) - .05, .4)), tempt = pulse(t, DN, .9) + pulse(t, at('thing') - .1, .9), strain = t > DN ? 4 * wave(t, 12) * (1 - ramp(t, at('down', 3) + .2, .3)) : 0;
    room(c, { clit: .5 + .5 * clamp(tempt) }); const h = [mix([-.38, .12], [-.2, -.62], up), mix([-.1, .2], [.2, -.62], up)];
    fig(c, 450 + strain, F, 430, { lit: 1, armL: h[0], armR: h[1], squash: 1 + .04 * pulse(t, at('lift', 2), .5) });
    bag(c, lerp(250, 450, up) + strain, lerp(F - 135, F - 450, up), .8);
    sparks(c, 450, F - 520, ramp(t, at('lift', 2) + .1, .6), 12, 240); G.ring(c, 450, F - 500, ramp(t, at('down', 3) - .1, .7), 260);
  });
  // S15: "Turn around."
  shot(L(14), L(15), [[L(14), 450, 900, 1.35], [L(15), 660, 880, 1.05]], (c, t) => {
    const turn = ramp(t, L(14) + .05, .35), op = ease(ramp(t, at('around') - .1, .6)), k = Math.cos(turn * Math.PI);
    room(c, { open: op, dlit: lerp(.55, 1, turn) });
    put(c, 450, F, c => { fig(c, 0, 0, 430, { lit: 1, armL: [-.2, -.62], armR: [.2, -.62] }); bag(c, 0, -450, .8); }, { sx: Math.max(.12, Math.abs(k)), sy: 1 });
    G.arrow(c, 520, 700, 760, 700, ramp(t, at('around') - .1, .35), 1);
  });
  // S16: the first picture with one change: the bag leaves through the open door, with you.
  const T16 = L(15);
  shot(T16, G.dur + 1, [[T16, 640, 900, 1.05], [at('through'), 660, 890, 1.12], [G.dur + .3, 680, 880, 1.22, 'lin']], (c, t) => {
    const k = ease(ramp(t, T16, at('door', 2) + .5 - T16));
    room(c, { open: 1, dlit: 1 }); cal(c, 570, 520, 210, 'DAY', '1', { lit: 1 });
    const x = lerp(470, 860, k), s = lerp(450, 390, k), y = F - hop(k, 4) - 20 * k;
    c.save(); fig(c, x, y, s, { lit: lerp(1, .15, ramp(k, .75, .25)), side: true, armR: [.24, .1], armL: [.28, .08] }); c.restore();
    bag(c, x + s * .36, y - s * .17, .72, { lit: lerp(1, .15, ramp(k, .75, .25)) });
    sparks(c, 850, F - 330, ramp(t, at('door', 2), .8), 14, 330);
  }, { arrive: 'fade', d: .3 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
