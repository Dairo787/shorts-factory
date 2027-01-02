// WireFocus "Why Saving Feels Impossible", rich version. Running object: a coin and a savings jar; and the older you.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, coin, lamp, win, desk, cal, sparks, plate, shot } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const reach = (x, y, s, sgn, p) => [(p[0] - x - sgn * s * .16) / s, (p[1] - y + s * .45) / s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  function wall(c, k = .09) { for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, -200], [-240 + i * 195, F]], k, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3); }
  function jar(c, x, y, n, lit = .85) {                          // y = bottom
    rect(c, x - 85, y - 190, 170, 190, lit, { fill: '#0b0b0b', r: 30, lw: 5 }); rect(c, x - 60, y - 220, 120, 30, lit, { r: 8 });
    for (let i = 0; i < n; i++) coin(c, x - 40 + (i % 3) * 40, y - 30 - Math.floor(i / 3) * 40, 22);
  }
  // the older you: stooped, white hair, a cane
  function old(c, x, y, s, lit = 1) {
    fig(c, x, y, s, { lit, lean: .1, squash: .93, armR: [.2, .14] });
    seg(c, [[x + s * .38, y - s * .28], [x + s * .42, y]], lit * .8, 8);
    for (let i = -2; i <= 2; i++) seg(c, [[x + s * .07 + i * s * .06, y - s * .88], [x + s * .07 + i * s * .085, y - s * .95 + Math.abs(i) * s * .02]], lit, 6);
  }
  function portrait(c, x, y, k, lit = 1) {                       // framed aged face on an easel, y = bottom of frame
    seg(c, [[x - 90, y], [x - 150, F]], .5, 7); seg(c, [[x + 90, y], [x + 150, F]], .5, 7);
    rect(c, x - 180, y - 420, 360, 420, lit, { fill: '#101010', r: 8, lw: 8 });
    put(c, x, y - 12, c => old(c, -30, 0, 320, .85), {});
    if (k < 1) { c.fillStyle = grey(.34); c.fillRect(x - 184, y - 424 + 428 * k, 368, 428 * (1 - k)); }
  }
  // the room: calendar of "start next month", jar on the table
  function room(c, t, o) {
    wall(c); win(c, 90, 330, 280, 320, { p: o.p ?? .6, lit: .35 }); lamp(c, 620, 190, { top: -300, w: 300, a: .07 });
    cal(c, 830, 440, 210, 'START', o.month, { f: o.f, next: o.next, lit: .85 });
    desk(c, 730, F, 420, 200, .6); jar(c, 750, F - 200, o.coins);
  }

  // S1-S2: saving can always start next month; a new reason to wait
  shot(0, L(2), [[0, 540, 790, 1.02], [at('month') - .2, 600, 740, 1.1], [L(1), 540, 780, 1], [at('reason'), 560, 730, 1.07], [L(2), 560, 720, 1.1]], (c, t) => {
    const a = at('month') - .15, b = at('month', 2) - .1, second = t >= b;
    room(c, t, { month: second ? 'APR' : 'MAR', next: second ? ['START', 'MAY'] : ['START', 'APR'], f: second ? ramp(t, b, .7) : ramp(t, a, .7), coins: 0 });
    const try1 = ramp(t, at('start') - .4, .6) * (1 - ramp(t, a, .35)), hp = mix([470, F - 250], [680, F - 470], ease(try1));
    fig(c, 330, F, 460, { lit: 1, lean: .06 * try1, armR: reach(330, F, 460, 1, hp) }); coin(c, hp[0] + 10, hp[1] - 24, 34);
    [['NEW PHONE', 'reason', 560, 330, -.08], ['SALE', 'to', 540, 520, .07], ['A TRIP', 'wait', 590, 680, -.05]].forEach(([s, w, x, y, r]) => { const k = ramp(t, at(w) - .15, .25); if (k > 0) plate(c, x, y, s, k, { size: 48, r }); });
  });

  // S3: not laziness: a couch, crossed out
  shot(L(2), L(3), [[L(2), 540, 820, 1.04], [L(3), 540, 780, 1.1]], (c, t) => {
    wall(c); win(c, 660, 330, 300, 320, { p: .4, lit: .3 }); lamp(c, 360, 300, { top: -300, w: 330, a: .08 });
    rect(c, 170, F - 300, 740, 170, .5, { r: 40 }); rect(c, 140, F - 170, 800, 140, .6, { r: 30 }); for (const x of [200, 880]) seg(c, [[x, F - 30], [x, F]], .6, 10);
    const up = out(ramp(t, at('laziness') - .15, .5));
    fig(c, 500, lerp(F - 110, F, up), 440, { lit: 1, lean: -.35 * (1 - up), armL: [-.18, .05], armR: [.18, .05] });
    for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; if (up < .5) text(c, 600 + k * 120, 850 - k * 260, 'Z', 60 + i * 14, 1 - k); }
    const x = ramp(t, at('not') - .05, .4); plate(c, 540, 400, 'LAZY?', ramp(t, at('might') - .1, .25), { size: 90, r: 0, dark: true }); G.cross(c, 540, 400, 120, x);
  }, { arrive: 'left' });

  // S4: something stranger is going on in your head
  shot(L(3), L(4), [[L(3), 540, 740, .95], [L(4), 540, 650, 1.22]], (c, t) => {
    wall(c, .07); glow(c, 540, 620, 520, .16);
    disc(c, 540, 620, 300, '#0d0d0d', .9, 8); rect(c, 450, 890, 180, 200, null, { fill: '#0d0d0d' }); seg(c, [[450, 900], [440, 1060], [200, 1180], [190, F]], .9, 8); seg(c, [[630, 900], [640, 1060], [880, 1180], [890, F]], .9, 8);
    const k = ramp(t, at('something') - .1, .6);
    for (let i = 0; i < 11; i++) { const an = i / 11 * 6.283, r = i % 2 ? 150 : 112; disc(c, 540 + Math.cos(an) * r, 590 + Math.sin(an) * r * .7, 62 + 5 * Math.sin(t * 5 + i), '#141414', lerp(.35, .8, k), 5); }
    const q = ramp(t, at('stranger') - .1, .3); if (q > 0) put(c, 540, 590, c => text(c, 0, 0, '?', 200, 1), { s: back(q), r: .08 * Math.sin(t * 5) });
    sparks(c, 540, 590, ramp(t, at('going') - .1, .6), 14, 330); sparks(c, 540, 590, ramp(t, at('head') - .1, .6), 11, 300);
  }, { arrive: 'zoom', d: .4, fx: 500, fy: 900 });

  // S5: you now / you in ten years; the "me" signal of the future one goes quiet
  function wave(c, x, y, t, amp) { rect(c, x - 140, y - 90, 280, 180, .7, { r: 14 }); const pts = []; for (let i = 0; i <= 40; i++) pts.push([x - 120 + i * 6, y + Math.sin(i * .8 + t * 9) * 62 * amp * Math.sin(i / 40 * Math.PI)]); seg(c, pts, lerp(.35, 1, amp), 6); }
  shot(L(4), L(5), [[L(4), 400, 830, 1.15], [at('ten') + .2, 540, 780, 1], [at('brain'), 540, 700, 1.05], [L(5), 560, 690, 1.05]], (c, t) => {
    wall(c); const path = ramp(t, at('ten') - .2, .8); seg(c, [[360, F - 14], [lerp(360, 730, path), F - 14]], .9, 8);
    if (path > .5) plate(c, 540, 950, '10 YEARS', ramp(t, at('ten'), .25), { size: 48, r: 0, dark: true });
    const q = ease(ramp(t, at('goes') - .1, .9)), w = ramp(t, at('brain') - .3, .3);
    fig(c, 270, F, 400, { lit: 1, armR: t > at('picture') && t < at('and') ? [.3, -.2] : null });
    const pop = ramp(t, at('yourself') - .1, .35); if (pop > 0) put(c, 810, F, c => old(c, 0, 0, 390, lerp(.9, .3, q)), { a: pop });
    if (w > 0) { wave(c, 270, 520, t, .9); wave(c, 800, 520, t, lerp(.9, .06, q)); text(c, 270, 380, '"ME"', 56, 1); text(c, 800, 380, '"ME"', 56, lerp(1, .4, q)); }
  }, { arrive: 'right' });

  // S6: one small brain-scan study
  shot(L(5), L(6), [[L(5), 540, 800, 1], [at('brain-scan') + .5, 560, 770, 1.04], [L(6), 585, 700, 1.1]], (c, t) => {
    wall(c); lamp(c, 320, 260, { top: -300, w: 320, a: .08 });
    const in_ = ease(ramp(t, at('one') - .2, 1.2));
    disc(c, 300, F - 310, 250, '#0d0d0d', .75, 10); disc(c, 300, F - 310, 170, '#050505', .55, 6); rect(c, 220, F - 90, 160, 90, .6);
    const bx = lerp(640, 420, in_); rect(c, bx - 190, F - 290, 400, 34, .8); seg(c, [[bx + 120, F - 256], [bx + 120, F]], .6, 10);
    put(c, bx + 110, F - 318, c => fig(c, 0, 0, 300, { lit: 1 }), { r: -Math.PI / 2 });
    rect(c, 640, 360, 340, 300, .85, { r: 16 }); seg(c, [[810, 660], [810, 760]], .5, 8);
    for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; disc(c, 810 + Math.cos(an) * 70, 500 + Math.sin(an) * 52, 40, '#141414', .5, 4); }
    const see = ramp(t, at('see') - .15, .3); if (see > 0) { glow(c, 810, 500, 120, .6 * (1 - ramp(t, at('it') , .5))); disc(c, 810, 500, 30, grey(lerp(1, .22, ramp(t, at('it'), .5))), 1); plate(c, 810, 720, '"ME" SPOT', see, { size: 38, r: 0, dark: true }); }
  }, { arrive: 'down' });

  // S7: biggest drop, most impatient with money
  shot(L(6), L(7), [[L(6), 540, 800, 1], [at('impatient'), 570, 800, 1.04], [L(7), 585, 800, 1.06]], (c, t) => {
    wall(c); lamp(c, 780, 300, { top: -300, w: 250, a: .1 }); desk(c, 540, F, 900, 160, .6);
    const d = ease(ramp(t, at('drop') - .25, .7)), grab = ease(ramp(t, at('impatient') - .15, .4));
    [[200, .15], [450, .4], [780, .9]].forEach(([x, drop], i) => {
      rect(c, x - 55, 400, 110, 240, .55, { r: 10 }); const h = 220 * (1 - drop * d); rect(c, x - 45, 630 - h, 90, h, null, { fill: grey(i === 2 ? 1 : .55), r: 6 });
      const hp = i === 2 ? mix([x + 90, F - 250], [x + 60, F - 380], grab) : null;
      fig(c, x, F - 10, i === 2 ? 380 : 340, { lit: i === 2 ? 1 : .45, lean: i === 2 ? .12 * grab : 0, armR: i === 2 && grab > 0 ? reach(x, F - 10, 380, 1, hp) : null });
      if (i === 2) { if (grab > .05) G.cash(c, hp[0] + 16, hp[1] + 20, 130, 3); else G.cash(c, x + 120, F - 160, 130, 3); } else G.cash(c, x + 80, F - 160, 100, 3, { lit: .5 });
    });
    text(c, 450, 340, '"ME" SIGNAL', 44, .8);
    const n = ramp(t, at('money') - .6, .25); if (n > 0) plate(c, 780, 750, 'NOW!', n, { size: 70 });
  }, { arrive: 'right' });

  // S8: saving feels like paying for someone else
  shot(L(7), L(8), [[L(7), 480, 800, 1.06], [L(8), 620, 780, 1.1]], (c, t) => {
    wall(c); win(c, 90, 330, 280, 320, { p: .7, lit: .3 }); lamp(c, 330, 220, { top: -300, w: 260, a: .08 });
    const give = ease(ramp(t, at('paying') - .25, .6)), no = ramp(t, at('else') - .15, .3), hp = mix([440, F - 210], [590, F - 270], give * (1 - .5 * no));
    old(c, 780, F, 380, .3);
    fig(c, 320, F, 450, { lit: 1, lean: .08 * give - .1 * no, armR: reach(320, F, 450, 1, hp) }); coin(c, hp[0] + 26, hp[1] - 6, 40);
    const q = ramp(t, at('someone') - .1, .25); if (q > 0) { plate(c, 760, 760, 'SOMEONE ELSE?', q, { size: 46, r: -.05 }); }
    for (let i = 0; i < 3; i++) { const k = ramp(t, at('saving') + i * .35, .3); if (k > 0) text(c, 690 + i * 90, 600 - i * 40, '?', 90, .5 * k); }
  }, { arrive: 'left' });

  // S9-S10: researchers show an aged picture of your own face
  shot(L(8), L(10), [[L(8), 520, 800, .98], [L(9), 540, 780, 1.02], [at('aged'), 590, 720, 1.08], [L(10), 595, 700, 1.1]], (c, t) => {
    wall(c); rect(c, 80, 300, 360, 230, .35, { r: 10 }); for (let i = 0; i < 4; i++) seg(c, [[110, 350 + i * 45], [380 - i * 40, 350 + i * 45]], .35, 5);
    lamp(c, 740, 250, { top: -300, w: 300, a: .1 });
    const roll = ease(ramp(t, L(8) - .1, 1.1)), x = lerp(1250, 750, roll), k = ramp(t, at('aged') - .2, .45);
    portrait(c, x, F - 240, k); const pull = ramp(t, at('aged') - .35, .3) * (1 - ramp(t, at('face'), .4));
    fig(c, x + 235, F, 370, { lit: .55, tie: true, armL: pull > 0 ? [-.45, -.25 + .3 * k] : [-.32, -.05] });
    const look = ramp(t, at('face') - .3, .4);
    fig(c, 260, F, 440, { lit: 1, lean: .08 * look, armR: look > 0 ? mix([.1, .1], [.34, -.26], out(look)) : null });
    const y = ramp(t, at('own') - .1, .25); if (y > 0) plate(c, x, 420, 'YOU, OLDER', y, { size: 52, r: 0 });
    sparks(c, x, 690, ramp(t, at('face') - .1, .6), 14, 300);
  }, { arrive: 'right' });

  // S11: split an imaginary thousand dollars
  shot(L(10), L(11), [[L(10), 540, 800, 1], [at('thousand'), 540, 760, 1.08], [L(11), 540, 780, 1.1]], (c, t) => {
    wall(c); lamp(c, 540, 250, { top: -300, w: 420, a: .09 }); desk(c, 540, F, 900, 230, .65);
    const ask = ramp(t, at('asked') - .2, .3), split = ease(ramp(t, at('split') - .1, .7)), amt = ramp(t, at('thousand') - .15, .25);
    fig(c, 900, F + 10, 340, { lit: .45, tie: true, armL: ask > 0 ? [-.35, -.05] : null });
    for (const [x, n] of [[230, 'NOW'], [640, 'RETIRE']]) { rect(c, x - 110, F - 310, 220, 80, .7, { r: 10 }); text(c, x, F - 270, n, 46, .9); }
    const L1 = [lerp(410, 250, split), F - 340], R1 = [lerp(470, 620, split), F - 340];
    G.cash(c, L1[0], L1[1] + 20, 180, 5); G.cash(c, R1[0], R1[1] + 20, 180, 5);
    fig(c, 440, F + 60, 420, { lit: 1, armL: reach(440, F + 60, 420, -1, [L1[0] + 60, L1[1] + 20]), armR: reach(440, F + 60, 420, 1, [R1[0] - 60, R1[1] + 20]) });
    if (amt > 0) plate(c, 540, 470, '$1,000', amt, { size: 130, r: -.04 });
    const im = ramp(t, at('imaginary') - .1, .3); text(c, 540, 330, 'IMAGINARY', 52, .8 * im);
  }, { arrive: 'up' });

  // S12: about twice as much toward retirement
  shot(L(11), L(12), [[L(11), 510, 800, 1.02], [at('put') - .1, 540, 780, 1], [at('twice'), 560, 765, 1.05], [L(12), 565, 760, 1.06]], (c, t) => {
    wall(c); desk(c, 540, F, 940, 130, .6);
    for (const [x, n, lit, w] of [[290, 'SAW TODAY', .5, 'seen'], [760, 'SAW OLDER', 1, 'older']]) {
      const a = ramp(t, at(w) - .4, .3); rect(c, x - 150, 330, 300, 90, lit, { r: 10 }); text(c, x, 375, n, 46, lit * a + .2);
    }
    fig(c, 290, 560, 110, { lit: .6 }); put(c, 750, 550, c => old(c, 0, 0, 100, 1));
    const n1 = Math.floor(3 * ramp(t, at('put') - .1, .6)), n2 = Math.floor(6 * ramp(t, at('put') - .1, at('much') - at('put') + .2));
    for (let i = 0; i < n1; i++) coin(c, 290, F - 165 - i * 62, 40); for (let i = 0; i < n2; i++) coin(c, 760, F - 165 - i * 62, 40);
    fig(c, 140, F - 130, 260, { lit: .45 }); fig(c, 930, F - 130, 260, { lit: 1, armL: [-.3, -.2] });
    const two = ramp(t, at('twice') - .1, .25); if (two > 0) plate(c, 540, 720, '≈ 2×', two, { size: 120 });
    text(c, 540, F - 60, 'TOWARD RETIREMENT', 40, .8);
  }, { arrive: 'right' });

  // S13-S14: nothing about the money changed; only how real the future person felt
  shot(L(12), L(14), [[L(12), 430, 820, 1.08], [at('changed') + .2, 500, 800, 1.04], [at('how'), 580, 760, 1.05], [L(14), 605, 750, 1.09]], (c, t) => {
    wall(c); lamp(c, 760, 250, { top: -300, w: 280, on: ramp(t, L(13), .6), a: .14 }); desk(c, 420, F, 440, 180, .6);
    G.cash(c, 500, F - 180, 220, 7); fig(c, 230, F, 420, { lit: 1, armR: t < L(13) ? reach(230, F, 420, 1, [390, F - 220]) : mix([.14, .18], [.36, -.15], out(ramp(t, at('real') - .2, .4))) });
    const same = ramp(t, at('money') - .2, .25); if (same > 0) plate(c, 450, 540, 'SAME MONEY', same, { size: 66, r: -.04 });
    const real = ease(ramp(t, at('real') - .2, 1.1));
    old(c, 780, F, 410, lerp(.22, 1, real)); glow(c, 780, F - 250, 300, .2 * real); sparks(c, 780, F - 380, ramp(t, at('felt') - .15, .6), 14, 240);
    const r = ramp(t, at('felt') - .1, .25); if (r > 0) plate(c, 780, 740, 'REAL', r, { size: 100, r: .04 });
  }, { arrive: 'left' });

  // S15: the next time you push saving to next month, picture that face
  shot(L(14), L(15), [[L(14), 600, 740, 1.08], [at('picture'), 540, 780, 1], [L(15), 520, 740, 1.08]], (c, t) => {
    const stop = at('picture') - .1, push = ease(ramp(t, at('push') - .2, .5)) * (1 - ramp(t, stop, .4));
    room(c, t, { month: 'MAR', next: ['START', 'APR'], f: .22 * push, coins: 0 });
    const hp = mix([440, F - 260], [600, F - 590], push);
    fig(c, 330, F, 460, { lit: 1, lean: .1 * push, armR: reach(330, F, 460, 1, hp) }); coin(c, hp[0] + 16, hp[1] - 18, 34);
    const k = ramp(t, stop, .4); if (k > 0) put(c, 565, 740, c => { rect(c, -140, -300, 280, 330, 1, { fill: '#101010', lw: 8 }); old(c, -25, 20, 270, 1); }, { s: back(k), r: -.03 });
    sparks(c, 565, 600, ramp(t, at('face') - .1, .6), 12, 260);
  }, { arrive: 'down' });

  // S16: the first picture, with one change: older, a little tired, and the coin goes in today
  shot(L(15), G.dur + 1, [[L(15), 530, 800, 1], [at('living'), 540, 780, 1], [at('decide'), 580, 780, 1.06], [G.dur + .5, 575, 770, 1.09, 'lin']], (c, t) => {
    const drop = ease(ramp(t, at('decide') - .2, .7)), in_ = ramp(t, at('today') - .1, .25);
    room(c, t, { month: 'MAR', next: ['START', 'APR'], f: 0, coins: in_ > .9 ? 1 : 0, p: .75 });
    const hp = mix([440, F - 260], [660, F - 480], drop);
    fig(c, 330, F, 460, { lit: 1, lean: .06 * drop, armR: reach(330, F, 460, 1, hp) });
    const cy = lerp(hp[1] - 20, F - 230, ease(in_)); if (in_ < .9) coin(c, lerp(hp[0] + 20, 750, in_), cy, 34);
    const a = ramp(t, at('older') - .05, .4); put(c, 895, F, c => old(c, 0, 0, 300, lerp(.55, .95, drop)), { a });
    sparks(c, 750, F - 390, ramp(t, at('today'), .6), 12, 190);
    const d = ramp(t, at('today') - .1, .25); if (d > 0) plate(c, 520, 560, 'TODAY', d, { size: 100 });
  }, { arrive: 'fade', d: .4 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
