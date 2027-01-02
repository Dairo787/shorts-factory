// WireFocus "One Line Short", rich version. Running object: the job listing card with one empty box, and a course stuck at minute four.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, coin, lamp, win, desk, cal, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const reach = (x, y, s, sgn, p) => [(p[0] - x - sgn * s * .16) / s, (p[1] - y + s * .45) / s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  function wall(c, k = .09) { for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, -200], [-240 + i * 195, F]], k, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3); }
  const tick = (c, x, y, k) => { if (k <= 0) return; const a = clamp(k * 2), b = clamp(k * 2 - 1), pts = [[x - 20, y], [lerp(x - 20, x - 5, a), lerp(y, y + 16, a)]]; if (b > 0) pts.push([lerp(x - 5, x + 24, b), lerp(y + 16, y - 24, b)]); seg(c, pts, 1, 10); };
  // job listing, 400 x 420 at scale 1, centre x,y. n = ticked rows (0..3), last = tick on the fourth, hot = glow on the fourth row
  function listing(c, x, y, s, { n = 3, last = 0, hot = 0, lit = .85, r = 0, a = 1, money = 0 } = {}) {
    put(c, x, y, c => {
      rect(c, -200, -210, 400, 420, lit, { fill: '#0b0b0b', r: 18, lw: 5 }); text(c, 0, -160, 'JOB', 58, lit); seg(c, [[-160, -115], [160, -115]], lit * .6, 3);
      for (let i = 0; i < 4; i++) {
        const ry = -65 + i * 76, four = i === 3;
        if (four && hot > 0) { c.fillStyle = grey(1, .18 * hot); c.beginPath(); c.roundRect(-178, ry - 36, 356, 72, 12); c.fill(); }
        rect(c, -160, ry - 26, 52, 52, four ? Math.max(lit, hot) : lit * .8, { r: 8 });
        seg(c, [[-80, ry], [four ? 110 : 150 - i * 30, ry]], four ? lerp(.4, 1, hot) : .45, 12);
        tick(c, -134, ry, four ? last : clamp(n - i));
      }
      if (money > 0) put(c, 150, 163, c => coin(c, 0, 0, 34), { s: back(money) });
    }, { s, r, a });
  }
  // the course: a laptop screen with a play mark, a progress bar and the minute mark. y = foot of the stand
  function player(c, x, y, { p = .1, label = 'MIN 4', lit = .9, web = 0 } = {}) {
    rect(c, x - 60, y - 40, 120, 40, lit * .6, { r: 4 }); rect(c, x - 220, y - 310, 440, 270, lit, { fill: '#0c0c0c', r: 16, lw: 6 });
    c.fillStyle = grey(lit); path(c, [[x - 32, y - 240], [x + 40, y - 197], [x - 32, y - 154]], true); c.fill();
    seg(c, [[x - 180, y - 105], [x + 180, y - 105]], .3, 10); seg(c, [[x - 180, y - 105], [x - 180 + 360 * p, y - 105]], 1, 10); disc(c, x - 180 + 360 * p, y - 105, 15, '#fff');
    text(c, x, y - 70, label, 34, lit); R.web(c, x - 220, y - 310, 190, web);
  }
  function envelope(c, x, y, a = 1) { put(c, x, y, c => { rect(c, -75, -48, 150, 96, 1, { r: 8 }); seg(c, [[-72, -44], [0, 10], [72, -44]], 1, 4); }, { a }); }
  // cork board with the five saved jobs
  function board(c) { rect(c, 90, 230, 900, 700, .45, { fill: '#080808', r: 14, lw: 8 }); }
  const SLOTS = [[245, 420, -.07], [835, 420, .06], [245, 730, .05], [835, 730, -.05], [540, 570, 0]];

  // S1: the last five jobs you saved all ask for one thing you can't do
  shot(0, L(1), [[0, 540, 780, 1.02], [at('jobs'), 540, 730, 1], [at('thing'), 540, 720, 1.06], [L(1), 540, 690, 1.16]], (c, t) => {
    wall(c); lamp(c, 540, 150, { top: -300, w: 430, a: .08 }); board(c);
    const ask = ramp(t, at('ask') - .2, .3);
    SLOTS.forEach(([x, y, r], i) => { const k = ramp(t, i * .22, .3); if (k > 0) listing(c, x, y, i === 4 ? .72 : .52, { r, a: k * 3, lit: i === 4 ? 1 : .55, hot: ask * (.6 + .4 * Math.sin(t * 8)) }); });
    const drop = ramp(t, at("can't") - .15, .3), hp = mix([400, F - 210], [470, F - 330], out(ramp(t, 0, .5)));
    fig(c, 250, F + 30, 380, { lit: 1, armR: drop > 0 ? mix([.22, -.15], [.12, .1], drop) : reach(250, F + 30, 380, 1, hp), lean: -.04 * drop });
    const five = ramp(t, at('five') - .15, .25); if (five > 0) plate(c, 770, 985, '5 SAVED', five, { size: 60 });
    if (drop > 0) plate(c, 760, 1100, "CAN'T", drop, { size: 70, r: .06, dark: true });
  });

  // S2: you check off each line except that one
  shot(L(1), L(2), [[L(1), 600, 700, 1.04], [at('check'), 620, 690, 1.1], [at('except') - .1, 620, 760, 1.12], [L(2), 620, 790, 1.2]], (c, t) => {
    wall(c); lamp(c, 640, 190, { top: -300, w: 360, a: .11 }); desk(c, 540, F, 950, 130, .55);
    const n = 3 * ramp(t, at('check') - .1, at('except') - at('check')), ex = ramp(t, at('except') - .1, .3);
    listing(c, 640, 690, 1.3, { n, hot: ex * (.7 + .3 * Math.sin(t * 9)), lit: 1 });
    const row = clamp(Math.floor(n), 0, 2), hp = mix([360, 690 - 65 * 1.3 + row * 99 + pulse(t % .45, 0, .45) * 10], [370, 940], ex);
    fig(c, 280, F - 40, 400, { lit: 1, armR: reach(280, F - 40, 400, 1, [405, lerp(hp[1] + 120, F - 190, ex)]) });
    seg(c, [[405, lerp(hp[1] + 120, F - 190, ex)], [455, lerp(hp[1] + 70, F - 215, ex)]], .9, 10);
    sparks(c, 640 - 134 * 1.3, 690 + 163 * 1.3, ramp(t, at('that') - .05, .6), 10, 90);
    const o = ramp(t, at('one', 2) - .1, .25); if (o > 0) plate(c, 640, 330, 'EXCEPT ONE', o, { size: 70 });
  }, { arrive: 'zoom', d: .36, fx: 540, fy: 620 });

  // S3: a free course for it, saved since last summer
  shot(L(2), L(3), [[L(2), 560, 800, 1], [at('saved'), 600, 760, 1.08], [L(3), 620, 750, 1.14]], (c, t) => {
    wall(c); win(c, 90, 330, 290, 320, { p: .25 + (t - L(2)) * .22, kind: 'sun', day: .6, lit: .35 });
    desk(c, 620, F, 800, 220, .65); const webk = ramp(t, at('last') - .3, 1);
    player(c, 650, F - 220, { web: webk, lit: lerp(1, .65, webk) });
    fig(c, 265, F + 20, 430, { lit: 1, armR: t < at('saved') ? mix([.14, .2], [.4, -.1], out(ramp(t, at('free') - .2, .4))) : [.16, .14] });
    const a = ramp(t, at('free') - .15, .25); if (a > 0) plate(c, 650, 640, 'FREE COURSE', a, { size: 62 });
    const m = ramp(t, at('since') - .2, .25); if (m > 0) cal(c, 820, 370, 210, 'SAVED', t < at('last') ? 'AUG' : 'JUL', { lit: 1 });
  }, { arrive: 'left' });

  // S4: you open it, watch four minutes, save the rest for the weekend
  shot(L(3), L(4), [[L(3), 600, 760, 1.04], [at('four'), 620, 740, 1.12], [at('save'), 560, 770, 1.02], [L(4), 520, 770, 1.05]], (c, t) => {
    wall(c); lamp(c, 760, 250, { top: -300, w: 330, a: .09 }); desk(c, 620, F, 800, 220, .65);
    const op = ramp(t, at('open') - .1, .3), w = ramp(t, at('watch') - .1, at('and') - at('watch')), m = Math.min(4, Math.floor(w * 4.2));
    player(c, 690, F - 220, { p: .1 * w, label: 'MIN ' + m, lit: lerp(.4, 1, op) });
    const sv = at('save') - .1, later = ramp(t, sv, .3), wk = ease(ramp(t, at('rest') - .1, .8));
    if (later > 0) { const p = mix([480, 760], [290, 450], wk); put(c, p[0], p[1], c => { rect(c, -90, -55, 180, 110, 1, { fill: '#111' }); text(c, 0, 0, 'REST', 48, 1); }, { r: -.1 * wk, a: 1 - ramp(t, at('weekend') - .1, .2) }); }
    cal(c, 290, 450, 240, 'LATER', t > at('weekend') - .2 ? 'SAT' : 'WED', { lit: lerp(.45, 1, later) });
    fig(c, 280, F + 20, 430, { lit: 1, lean: .04, armR: later > 0 ? mix([.34, -.06], [.1, -.5], out(later)) : [.36, -.08] });
    const e = ramp(t, at('weekend') - .15, .25); if (e > 0) plate(c, 560, 640, 'THE WEEKEND', e, { size: 64 });
  }, { arrive: 'right' });

  // S5: you apply anyway, and someone else gets the call
  shot(L(4), L(5), [[L(4), 500, 780, 1.02], [at('someone') - .2, 540, 780, 1], [at('call'), 565, 760, 1.05], [L(5), 570, 750, 1.08]], (c, t) => {
    wall(c); seg(c, [[540, 260], [540, F]], .35, 8); lamp(c, 280, 280, { top: -300, w: 240, a: .06 }); lamp(c, 820, 280, { top: -300, w: 260, on: ramp(t, at('else') - .2, .3), a: .16 });
    const send = ease(ramp(t, at('apply') - .05, .8)), got = ramp(t, at('else') - .1, .3), call = ramp(t, at('call') - .1, .25);
    const p = mix([370, F - 320], [800, 620], send);
    fig(c, 260, F, 420, { lit: 1, lean: got ? -.04 * got : .06, armR: send < .15 ? reach(260, F, 420, 1, [p[0] - 60, p[1] + 20]) : mix([.4, -.25], [.14, .15], got) });
    envelope(c, p[0], p[1] - Math.sin(send * Math.PI) * 180, 1 - ramp(t, at('apply') + .8, .2));
    const ph = [880, F - 400]; fig(c, 820, F, 400, { lit: lerp(.35, .8, got), squash: 1 + .06 * pulse(t, at('call'), .5), armR: call > 0 ? reach(820, F, 400, 1, ph) : null, armL: call > 0 ? mix([-.1, .1], [-.2, -.45], call) : null });
    if (call > 0) { const j = Math.sin(t * 40) * 6 * (1 - ramp(t, at('call') + .5, .3)); put(c, ph[0] + 10 + j, ph[1] - 20, c => rect(c, -30, -55, 60, 110, 1, { r: 14, fill: '#111' }), { r: .25 }); sparks(c, ph[0] + 10, ph[1] - 30, ramp(t, at('call') - .05, .6), 9, 150); }
    const a = ramp(t, at('apply') - .1, .25); if (a > 0) plate(c, 290, 480, 'APPLY', a, { size: 70 });
    if (call > 0) plate(c, 760, 480, 'THE CALL', call, { size: 64, r: .05 });
  }, { arrive: 'left' });

  // S6: a year from now, still stuck at minute four
  shot(L(5), L(6), [[L(5), 540, 750, 1], [at('course'), 580, 780, 1.04], [at('stuck'), 620, 800, 1.1], [L(6), 630, 810, 1.18]], (c, t) => {
    wall(c); const yr = t - L(5);
    win(c, 90, 330, 280, 320, { p: (yr * 1.4) % 1, kind: Math.floor(yr * 1.4) % 2 ? 'moon' : 'sun', day: Math.floor(yr * 1.4) % 2 ? 0 : .6, lit: .35 });
    const M = ['SEP', 'NOV', 'JAN', 'MAR', 'MAY', 'JUL'], mi = Math.min(5, Math.floor(ramp(t, L(5), at('stuck') - L(5)) * 5.99)), f = (ramp(t, L(5), at('stuck') - L(5)) * 5.99) % 1;
    cal(c, 780, 420, 220, 'MONTH', M[mi], { lit: .9, f: mi < 5 ? f : 1, next: ['MONTH', M[Math.min(5, mi + 1)]] });
    desk(c, 620, F, 800, 220, .6); player(c, 650, F - 220, { web: ramp(t, L(5), 2), lit: .75 });
    const st = ramp(t, at('stuck') - .1, .25);
    fig(c, 285, F + 20, 430, { lit: 1, lean: .08 * st, armR: [.12, .16] });
    const a = ramp(t, at('year') - .15, .25); if (a > 0) plate(c, 430, 260, '1 YEAR LATER', a, { size: 54 });
    const m = ramp(t, at('four', 2) - .2, .25); if (m > 0) plate(c, 650, 650, 'MINUTE 4', m, { size: 90, r: -.05 });
  }, { arrive: 'up' });

  // S7-S8: the listing already told you what gets paid; stop saving it for the weekend
  shot(L(6), L(7), [[L(6), 540, 760, 1], [at('what'), 540, 800, 1.1], [L(7), 540, 820, 1.16]], (c, t) => {
    wall(c); glow(c, 540, 700, 600, .12); const pd = ramp(t, at('paid') - .2, .3), told = ramp(t, at('already') - .1, .4);
    listing(c, 610, 690, 1.5, { hot: told, lit: 1, money: pd });
    fig(c, 170, F, 390, { lit: 1, armR: mix([.14, .2], [.38, .0], out(told)) });
    sparks(c, 835, 935, ramp(t, at('paid') - .1, .7), 14, 230);
    if (pd > 0) plate(c, 560, 270, 'PAID', pd, { size: 130 });
  }, { arrive: 'zoom', d: .38 });
  shot(L(7), L(8), [[L(7), 520, 770, 1.04], [at('weekend', 2), 540, 760, 1.1], [L(8), 540, 760, 1.12]], (c, t) => {
    wall(c); lamp(c, 540, 220, { top: -300, w: 380, a: .1 }); desk(c, 820, F, 260, 170, .55);
    const rip = ramp(t, at('saving') - .1, .35), toss = ease(ramp(t, at('weekend', 2) - .2, .6));
    const hand_ = mix([450, F - 520], [330, F - 300], toss), p = toss > 0 ? mix([460, F - 520], [820, F - 250], toss) : [lerp(600, 460, out(rip)), lerp(560, F - 520, out(rip))];
    fig(c, 330, F, 460, { lit: 1, lean: .08 * pulse(t, at('weekend', 2) - .2, .5), armR: rip > 0 ? reach(330, F, 460, 1, toss < .25 ? p : mix(p, [480, F - 330], 1)) : null });
    rect(c, 755, F - 300, 130, 130, .7, { r: 20 });
    put(c, p[0] + 40 * (1 - toss), p[1] - Math.sin(toss * Math.PI) * 200 + toss * 30, c => { rect(c, -110, -75, 220, 150, 1, { fill: '#fff', r: 10 }); text(c, 0, 0, 'SAT', 78, 0, { dark: true }); }, { r: toss * 4, s: 1 - .65 * toss });
    const s = ramp(t, at('stop') - .1, .25); if (s > 0) plate(c, 540, 380, 'STOP WAITING', s, { size: 72, dark: true });
  }, { arrive: 'right' });

  // S9: tonight, start the course again at minute four
  shot(L(8), L(9), [[L(8), 500, 790, 1], [at('start'), 580, 780, 1.04], [at('again'), 640, 770, 1.12], [L(9), 650, 760, 1.16]], (c, t) => {
    const on = ramp(t, at('start') - .1, .3);
    wall(c); win(c, 90, 330, 290, 320, { p: .55, lit: .4 }); lamp(c, 640, 250, { top: -300, w: 380, on, a: .14 }); desk(c, 620, F, 800, 220, .7);
    const go = ramp(t, at('again') - .1, 1.6);
    player(c, 650, F - 220, { p: .1 + .06 * go, label: go > .6 ? 'MIN 5' : 'MIN 4', lit: lerp(.55, 1, on) });
    const sit = out(ramp(t, L(8), .6));
    fig(c, lerp(110, 300, sit), F + 20, 430, { lit: 1, armR: mix([.14, .2], [.44, -.12], ramp(t, at('start') - .35, .3)) });
    sparks(c, 650, F - 415, ramp(t, at('again') - .1, .5), 12, 240);
    const a = ramp(t, at('tonight') - .05, .25); if (a > 0) plate(c, 640, 640, 'TONIGHT', a, { size: 90 });
  }, { arrive: 'left' });

  // S10-S11: sit through the boring part; that is the part they pay for
  shot(L(9), L(11), [[L(9), 580, 760, 1.05], [at('boring'), 600, 740, 1.1], [at('thats') - .1, 560, 780, 1.02], [at('pay'), 540, 760, 1.06], [L(11), 540, 750, 1.1]], (c, t) => {
    wall(c); lamp(c, 680, 250, { top: -300, w: 360, a: .13 }); win(c, 90, 300, 260, 290, { p: .2 + (t - L(9)) * .18, lit: .35 }); desk(c, 620, F, 800, 220, .7);
    const p = .16 + .84 * ease(ramp(t, at('sit') - .1, at('for') - at('sit') + .2)), done = p > .97;
    player(c, 690, F - 220, { p, label: done ? 'DONE' : 'MIN ' + Math.round(4 + p * 56) });
    const nod = pulse(t, at('boring') - .1, .9);
    fig(c, 300, F + 20, 430, { lit: 1, lean: .16 * nod + .02 * Math.sin(t * 4), armR: [.4, -.05 + .02 * Math.sin(t * 11)], armL: nod > .2 ? [.05, -.28] : null });
    rect(c, 420, F - 290, 80, 70, .8, { r: 12 }); for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; disc(c, 460 + Math.sin(k * 7) * 12, F - 300 - k * 110, 10, grey(.6, .5 * (1 - k))); }
    const b = ramp(t, at('boring') - .15, .25) * (1 - ramp(t, at('thats') - .2, .25)); if (b > 0) plate(c, 660, 640, 'BORING', b, { size: 76, dark: true });
    const pd = at('pay') - .1; for (let i = 0; i < 7; i++) { const k = ramp(t, pd + i * .1, .5); if (k > 0) coin(c, 520 + i * 70, lerp(150, 700 + (i % 2) * 60, k * k), 34, { a: 1 - ramp(t, pd + 1, .3) }); }
    const q = ramp(t, pd, .25); if (q > 0) plate(c, 660, 500, 'PAY', q, { size: 130 });
  }, { arrive: 'up' });

  // S12: the first picture with one change: the fourth box, and you are the one
  shot(L(11), G.dur + 1, [[L(11), 540, 780, 1.02], [at('asks'), 560, 720, 1.06], [at('one', 3) - .2, 540, 760, 1], [G.dur + .5, 540, 730, 1.08, 'lin']], (c, t) => {
    wall(c); lamp(c, 540, 150, { top: -300, w: 430, a: .12 }); board(c);
    SLOTS.slice(0, 4).forEach(([x, y, r]) => listing(c, x, y, .52, { r, lit: .35 }));
    const nx = out(ramp(t, at('next') - .15, .4)), tk = ramp(t, at('asks') - .1, .5);
    listing(c, lerp(1300, 540, nx), 570, .85, { last: tk, hot: tk, lit: 1 });
    sparks(c, 540 - 134 * .85, 570 + 163 * .85, ramp(t, at('it') - .1, .6), 12, 150);
    const you = ramp(t, at("you're") - .2, .35), can = ramp(t, at('can') - .1, .3);
    fig(c, 280, F + 30, 400, { lit: 1, squash: 1 + .05 * pulse(t, at('can'), .5), armR: you > 0 ? mix([.1, .1], [.16, -.62], out(you)) : null });
    fig(c, 850, F + 30, 370, { lit: .5, tie: true, armL: can > 0 ? mix([-.1, .1], [-.4, -.12], can) : null });
    if (can > 0) plate(c, 540, 300, 'YOU CAN', can, { size: 90, r: -.04 });
  }, { arrive: 'fade', d: .4 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
