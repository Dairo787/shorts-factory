// WireFocus "The Ten-Year Head Start", rich version. Running object: two savings jars, Sam's and Alex's.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, coin, lamp, win, desk, cal, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const reach = (x, y, s, sgn, p) => [(p[0] - x - sgn * s * .16) / s, (p[1] - y + s * .45) / s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  function wall(c, k = .09) { for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, -200], [-240 + i * 195, F]], k, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3); }
  // a tall jar, y = bottom, w x h; fill 0..1 = coins inside
  function jar(c, x, y, w, h, fill, lit = .9, name) {
    rect(c, x - w / 2, y - h, w, h, lit, { fill: '#0b0b0b', r: 30, lw: 5 }); rect(c, x - w * .35, y - h - 30, w * .7, 30, lit, { r: 8 });
    const cols = Math.floor((w - 20) / 44), n = Math.round(clamp(fill) * cols * Math.floor((h - 20) / 40));
    for (let i = 0; i < n; i++) coin(c, x - (cols - 1) * 22 + (i % cols) * 44, y - 28 - Math.floor(i / cols) * 40, 21);
    if (name) text(c, x, y - h - 62, name, 48, lit);
  }
  // one $200 bill dropping into a mouth at (x,y), k 0..1
  const bill = (c, x0, y0, x, y, k) => { if (k <= 0 || k >= 1) return; const p = mix([x0, y0], [x, y], k); put(c, p[0], p[1] - Math.sin(k * Math.PI) * 90, c => { rect(c, -60, -30, 120, 60, 1, { r: 6 }); text(c, 0, 0, '$200', 34, 1); }, { r: k * .6 }); };

  // S1-S3: the two of them, side by side
  shot(0, L(3), [[0, 525, 800, 1.01], [at('stops') - .3, 505, 790, 1.04], [L(1), 565, 780, 1.03], [at('thirty'), 575, 780, 1.04], [L(2) - .1, 540, 790, 1], [L(3), 540, 760, 1.04]], (c, t) => {
    wall(c); win(c, 400, 260, 280, 260, { p: .6, lit: .3 }); lamp(c, 270, 320, { top: -300, w: 220, a: .07 }); lamp(c, 810, 320, { top: -300, w: 220, a: .07 });
    const shut = ramp(t, at('stops') - .05, .25), a = at('another') - .15, years = ramp(t, at('thirty') - .2, L(2) - at('thirty'));
    const s1 = .34 * ramp(t, at('invests') - .2, at('years') - at('invests') + .3);
    jar(c, 390, F - 130, 200, 260, s1, .9); rect(c, 300, F - 130, 180, 130, .6, { r: 8 }); text(c, 390, F - 65, 'SAM', 52, .95);
    jar(c, 690, F - 130, 200, 260, years, t > a ? .8 : .45); rect(c, 600, F - 130, 180, 130, .6, { r: 8 }); text(c, 690, F - 65, 'ALEX', 52, .8);
    const g1 = (t * 2.4) % 1, feed = t > at('invests') - .2 && !shut, feed2 = t > a && t < L(2);
    fig(c, 170, F, 390, { lit: 1, armR: feed ? [.3, -.28] : shut > 0 ? mix([.3, -.28], [.46, -.44], shut) : null, lean: shut > 0 ? -.03 : .03 });
    fig(c, 910, F, 390, { lit: t > a ? .75 : .4, armL: feed2 ? [-.3, -.28] : t > L(2) ? [-.1, .1] : null });
    if (feed) coin(c, lerp(280, 390, g1), lerp(F - 370, F - 415, g1) + g1 * g1 * 40, 26);
    if (feed2) coin(c, lerp(800, 690, g1), lerp(F - 370, F - 415, g1) + g1 * g1 * 40, 26);
    if (shut > 0) { rect(c, 300, F - 440 + (1 - out(shut)) * -200, 180, 34, 1, { fill: '#fff', r: 10 }); sparks(c, 390, F - 420, ramp(t, at('stops') + .15, .5), 10, 160); G.cross(c, 390, F - 275, 60, ramp(t, at('forever') - .1, .35)); }
    const q = ramp(t, at('guess') - .1, .25);
    const p1 = ramp(t, at('ten') - .15, .25); if (p1 > 0 && !q) plate(c, 300, 640, '10 YEARS', p1, { size: 56 });
    const p2 = ramp(t, at('thirty') - .15, .25); if (p2 > 0 && !q) plate(c, 770, 640, '30 YEARS', p2, { size: 56, r: .06 });
    if (q > 0) { plate(c, 540, 470, 'WHO ENDS', q, { size: 84, r: -.04 }); plate(c, 540, 590, 'WITH MORE?', ramp(t, at('with') - .1, .25), { size: 84, r: -.04 }); }
  });

  // S4: Sam, 25, $200 a month into the market
  function market(c, t, k) {
    rect(c, 560, 300, 420, 400, .8, { r: 16 }); text(c, 770, 360, 'MARKET', 54, .95);
    const pts = []; for (let i = 0; i <= 40 * k; i++) pts.push([590 + i * 9, 640 - i * 4.4 - Math.sin(i * .9) * 24]); if (pts.length > 1) seg(c, pts, 1, 6);
    rect(c, 690, 700, 160, 30, .7, { r: 6 });
  }
  shot(L(3), L(4), [[L(3), 480, 800, 1.05], [at('two') - .1, 520, 770, 1.02], [at('market') - .2, 560, 720, 1.06], [L(4), 560, 730, 1.07]], (c, t) => {
    wall(c); lamp(c, 320, 300, { top: -300, w: 260, a: .09 }); market(c, t, ramp(t, at('putting'), 2));
    desk(c, 770, F, 330, 220, .6); jar(c, 770, F - 220, 180, 230, .05 + .25 * ramp(t, at('two'), 1.8));
    cal(c, 260, 440, 200, 'SAM, AGE', '25', { lit: 1 });
    const give = ramp(t, at('putting') - .2, .3), g = clamp((t - at('two') + .1) / .6 % 1), go = t > at('two') - .1;
    const hp = mix([400, F - 220], [520, F - 390], out(give)); fig(c, 300, F, 450, { lit: 1, armR: reach(300, F, 450, 1, hp) });
    if (go) bill(c, hp[0] + 30, hp[1] - 20, 770, F - 480, g); else bill(c, 0, 0, 0, 0, 0);
    const a = ramp(t, at('two') - .05, .25); if (a > 0) plate(c, 330, 690, '$200 / MONTH', a, { size: 46 });
  }, { arrive: 'right' });

  // S5-S6: at 35 life gets busy, Sam stops
  shot(L(4), L(6), [[L(4), 520, 780, 1], [at('busy'), 500, 760, 1.05], [at('sam', 2), 540, 780, 1.04], [L(5), 560, 800, 1.08], [L(6), 570, 820, 1.1]], (c, t) => {
    wall(c); lamp(c, 320, 300, { top: -300, w: 260, a: .08 }); win(c, 80, 320, 240, 260, { p: .5, kind: 'sun', day: .5, lit: .3 });
    const stop = at('stops', 2) - .05, st = ramp(t, stop, .3), busy = ramp(t, at('life') - .2, .4);
    desk(c, 770, F, 330, 220, .6); jar(c, 770, F - 220, 180, 230, .3, .9);
    if (st > 0) rect(c, 670, F - 490 - (1 - out(st)) * 400, 200, 34, 1, { fill: '#fff', r: 10 });
    cal(c, 500, 370, 200, 'SAM, AGE', '35', { lit: 1, next: ['SAM, AGE', '35'], f: ramp(t, L(4), .6) });
    const sh = Math.sin(t * 13) * 7 * busy * (1 - st);
    const hl = [190, F - 520 + sh], hr = [460, F - 520 - sh];
    fig(c, 320, F, 450, { lit: 1, lean: .03 * Math.sin(t * 7) * busy * (1 - st), armL: busy > 0 ? mix([-.1, .1], reach(320, F, 450, -1, hl), busy) : null, armR: busy > 0 ? mix([.1, .1], reach(320, F, 450, 1, hr), busy) : null });
    if (busy > .6) { rect(c, hl[0] - 55, hl[1] - 90, 110, 80, .8); text(c, hl[0], hl[1] - 50, 'JOB', 36, .9); rect(c, hr[0] - 45, hr[1] - 120, 90, 120, .8, { r: 16 }); disc(c, hr[0], hr[1] - 20, 8, '#fff'); }
    const p = ramp(t, stop, .25); if (p > 0) plate(c, 770, 660, 'STOPS', p, { size: 90 });
    const n = ramp(t, at('not') - .1, .25); if (n > 0) { G.cross(c, 770, F - 340, 90, ramp(t, at('dollar') - .1, .4)); }
    const e = ramp(t, at('ever') - .1, .25); if (e > 0) plate(c, 770, 530, 'EVER', e, { size: 70, r: .05, dark: true });
  }, { arrive: 'left' });

  // S7-S8: Alex waits until 35, then $200 a month to 65
  shot(L(6), L(8), [[L(6), 660, 800, 1.1], [L(7), 540, 780, 1], [at('all'), 500, 740, 1.05], [L(8), 480, 760, 1.1]], (c, t) => {
    wall(c); lamp(c, 760, 300, { top: -300, w: 260, a: .09 });
    const age = Math.round(lerp(35, 65, ease(ramp(t, at('all') - .2, at('sixty-five') - at('all') + .6)))), start = at('start') - .35, saving = t > start;
    desk(c, 310, F, 340, 160, .6); jar(c, 310, F - 160, 240, 380, .9 * ramp(t, start, L(8) - start - .2));
    cal(c, 560, 360, 220, 'ALEX, AGE', String(t < at('all') - .2 ? 35 : age), { lit: 1 });
    const wait = 1 - ramp(t, start, .3), g = ((t - start) * (t > at('all') ? 3.2 : 1.7)) % 1, hp = mix([690, F - 420], [660, F - 240], wait);
    fig(c, 820, F, 440, { lit: 1, armL: reach(820, F, 440, -1, hp) });
    if (saving) bill(c, hp[0] - 30, hp[1] - 20, 310, F - 570, g); else { rect(c, hp[0] - 50, hp[1] - 70, 90, 60, .8); text(c, hp[0] - 5, hp[1] - 40, 'LATER', 24, .9); }
    const w = ramp(t, at('waits') - .1, .25) * (1 - ramp(t, L(7), .2)); if (w > 0) plate(c, 700, 640, 'WAITS', w, { size: 80 });
    const m = ramp(t, at('two', 2) - .05, .25); if (m > 0) plate(c, 760, 590, '$200 / MONTH', m, { size: 44 });
  }, { arrive: 'right' });

  // S9-S11: what each put in; so Alex wins?
  shot(L(8), L(11), [[L(8), 580, 800, 1.04], [L(9) - .1, 565, 800, 1.03], [L(9) + .3, 505, 800, 1.04], [L(10), 540, 780, 1], [at('wins') + .2, 565, 760, 1.04], [L(11), 570, 750, 1.05]], (c, t) => {
    wall(c); lamp(c, 320, 260, { top: -300, w: 230, a: .06 }); lamp(c, 760, 260, { top: -300, w: 230, a: .1 });
    const ka = ease(ramp(t, at('alex', 2) - .1, at('thousand') - at('alex', 2) + .3)), ks = ease(ramp(t, L(9), .8));
    for (const [x, n, k, val, lit] of [[360, 'SAM', ks, 24000, 1], [720, 'ALEX', ka, 72000, .75]]) {
      const m = Math.round(k * val / 4000); for (let i = 0; i < m; i++) G.cash(c, x, F - 170 - i * 22, 180, 1, { lit });
      rect(c, x - 130, F - 160, 260, 160, .6); text(c, x, F - 80, n, 54, lit);
      if (k > 0) { text(c, x, 450, '$' + (Math.round(k * val / 1000) * 1000).toLocaleString('en-US'), 78, lit); text(c, x, 530, 'PUT IN', 40, .7); }
    }
    const win_ = ramp(t, at('wins') - .25, .35);
    fig(c, 110, F, 320, { lit: 1 }); fig(c, 975, F, 340, { lit: .75, armL: win_ > 0 ? mix([-.1, .1], [-.18, -.5], out(win_)) : null });
    const q = ramp(t, at('so') - .05, .25); if (q > 0) plate(c, 540, 320, 'ALEX WINS?', q, { size: 90 });
  }, { arrive: 'up' });

  // S12-S15: the chart: 7% a year, ages 25 to 65
  const r = .07 / 12, fv = (m, y) => m * ((1 + r) ** (12 * y) - 1) / r;
  const sam = a => a <= 25 ? 0 : a <= 35 ? fv(200, a - 25) : fv(200, 10) * (1 + r) ** (12 * (a - 35));
  const alex = a => a <= 35 ? 0 : fv(200, a - 35);
  const X = u => 150 + u * 700, Y = v => 960 - v / 300000 * 560;
  function curve(c, f, p, lit, dash) { const pts = []; for (let i = 0; i <= 80 * p; i++) pts.push([X(i / 80), Y(f(25 + i / 2))]); if (pts.length < 2) return; c.save(); if (dash) c.setLineDash([18, 12]); seg(c, pts, lit, 9); c.restore(); disc(c, ...pts.at(-1), 13, grey(lit)); }
  shot(L(11), L(15), [[L(11), 540, 780, .98], [at('sixty-five', 2), 560, 770, 1.02], [at('alex', 4) + .2, 570, 740, 1.06], [at('sam', 4) + .2, 570, 700, 1.08], [L(14), 540, 780, 1], [L(15), 540, 760, 1.06]], (c, t) => {
    wall(c, .06); rect(c, 100, 260, 880, 770, .45, { r: 14 });
    seg(c, [[150, 380], [150, 960], [860, 960]], .7, 4); text(c, 175, 995, 'AGE 25', 34, .8); text(c, 845, 995, 'AGE 65', 34, .8);
    const p = ease(ramp(t, at('lets') - .1, at('sixty-five', 2) - at('lets') + .7));
    curve(c, alex, p, .55, true); curve(c, sam, p, 1);
    const a = ramp(t, at('alex', 4) - .1, .3), s = ramp(t, at('sam', 4) - .1, .3);
    text(c, 300, 330, '7% A YEAR', 44, ramp(t, at('seven') - .1, .3)); text(c, 300, 385, 'EXAMPLE', 30, .6);
    if (a > 0) { text(c, 750, 850, '$' + Math.round(243994 * ease(ramp(t, at('alex', 4), 1.4))).toLocaleString('en-US'), 62, .8); text(c, 750, 905, 'ALEX', 40, .65); }
    if (s > 0) { text(c, 640, 330, '$' + Math.round(280968 * ease(ramp(t, at('sam', 4), 1.4))).toLocaleString('en-US'), 70, 1); text(c, 640, 392, 'SAM', 44, 1); }
    const ah = ramp(t, at('third') - .1, .3), fin = ramp(t, at('ahead') - .2, .3);
    fig(c, 300, F, 240, { lit: 1, armL: fin > 0 ? mix([-.1, .1], [-.28, -.42], fin) : null, armR: fin > 0 ? mix([.1, .1], [.28, -.42], fin) : null, squash: 1 - .08 * pulse(t, at('ahead'), .5) });
    fig(c, 790, F, 240, { lit: .55 });
    if (ah > 0) plate(c, 360, 640, '⅓ THE MONEY', ah, { size: 60 });
    if (fin > 0) { sparks(c, 300, F - 250, ramp(t, at('ahead'), .6), 12, 200); plate(c, 370, 500, 'AHEAD', fin, { size: 76 }); }
  }, { arrive: 'zoom', d: .4 });

  // S16: Sam's early dollars got ten extra years: a seed coin becomes a tree that grows coins
  function tree(c, x, k, k2) {
    const h = 520 * k; seg(c, [[x, F - 60], [x, F - 60 - h]], .9, 16);
    [[-1, .35, 170], [1, .5, 180], [-1, .68, 150], [1, .82, 120], [-1, .96, 80], [1, .98, 70]].forEach(([s, u, len], i) => {
      const q = clamp(k * 1.5 - u); if (q <= 0) return; const y = F - 60 - 520 * u * k, ex = x + s * len * q, ey = y - len * .6 * q; seg(c, [[x, y], [ex, ey]], .8, 9); coin(c, ex, ey - 24, 30 * q);
      const g = clamp(k2 * 2 - i * .2); if (g > 0) for (const [dx, dy] of [[-48, -50], [46, -56], [0, -96]]) { seg(c, [[ex, ey - 24], [ex + dx * g, ey - 24 + dy * g]], .5, 4); coin(c, ex + dx * g, ey - 24 + dy * g, 19 * g); }
    });
  }
  shot(L(15), L(16), [[L(15), 540, 930, 1.18], [at('ten', 2), 540, 820, 1.04], [at('every') - .2, 540, 740, .98], [L(16), 540, 700, 1.06]], (c, t) => {
    wall(c, .06); win(c, 80, 260, 260, 280, { p: (t * .5) % 1, kind: 'sun', day: .6, lit: .3 });
    rect(c, 330, F - 60, 240, 60, .6, { r: 8 });
    const k = .06 + .94 * ease(ramp(t, at('dollars', 3) - .3, at('grow') - at('dollars', 3) + .5)), k2 = ease(ramp(t, at('growth') - .1, at('growing') - at('growth') + .5));
    tree(c, 450, k, k2); if (k < .2) coin(c, 450, F - 110, 42);
    fig(c, 140, F, 340, { lit: 1, armR: t < at('dollars', 3) ? [.38, -.05] : [.25, -.4] });
    const n = Math.round(10 * ramp(t, at('ten', 2) - .2, .8)); if (n > 0) plate(c, 830, 600, '+' + n + ' YEARS', ramp(t, at('ten', 2) - .2, .2), { size: 60 });
    const gg = ramp(t, at('itself') - .1, .25); if (gg > 0) { plate(c, 830, 940, 'GROWTH ON', gg, { size: 48, r: 0 }); plate(c, 830, 1030, 'GROWTH', ramp(t, at('started') - .1, .25), { size: 66, r: 0 }); }
  }, { arrive: 'down' });

  // S17: in your twenties, too broke to start
  shot(L(16), L(17), [[L(16), 540, 820, 1.06], [at('broke'), 540, 800, 1.18], [L(17), 540, 800, 1.22]], (c, t) => {
    wall(c); win(c, 620, 380, 300, 320, { p: .6, lit: .3 }); lamp(c, 380, 320, { top: -300, w: 260, a: .08 });
    rect(c, 600, F - 110, 380, 110, .45, { r: 20 }); rect(c, 880, F - 200, 100, 90, .45);
    const pull = ramp(t, at('think') - .2, .4);
    fig(c, 390, F, 460, { lit: 1, armL: mix([-.1, .1], [-.3, .02], pull), armR: mix([.1, .1], [.3, .02], pull) });
    if (pull > .6) for (const s of [-1, 1]) { const x = 390 + s * 215, y = F - 190; put(c, x, y, c => { c.save(); line(c, .9, 4); c.fillStyle = '#111'; path(c, [[-34, 0], [34, 0], [22, 62], [-22, 62]], true); c.fill(); c.stroke(); c.restore(); }); const k = (t * .9 + s * .3 + 1) % 1; disc(c, x + s * 20 * k, y + 70 + 120 * k, 5, grey(.6, 1 - k)); }
    const a = ramp(t, at('twenties') - .15, .25); if (a > 0) plate(c, 330, 640, 'YOUR 20s', a, { size: 60 });
    const b = ramp(t, at('broke') - .1, .25); if (b > 0) plate(c, 470, 760, 'TOO BROKE?', b, { size: 70, r: .05, dark: true });
  }, { arrive: 'left' });

  // S18-S19: the first picture again, with one change: it is your jar, and the big thing is time
  shot(L(17), G.dur + 1, [[L(17), 540, 790, 1], [at('never'), 520, 790, 1.06], [L(18) - .2, 540, 740, 1], [G.dur + .5, 540, 710, 1.07, 'lin']], (c, t) => {
    const tm = at('time'), sw = ramp(t, tm - .2, .4);
    wall(c); win(c, 400, 260, 280, 260, { p: .6, lit: .3 * (1 - sw) }); lamp(c, 270, 320, { top: -300, w: 260, a: .1 });
    rect(c, 300, F - 130, 180, 130, .6, { r: 8 }); text(c, 390, F - 65, 'YOU', 52, 1);
    const in_ = ramp(t, at('is') - .1, .35); jar(c, 390, F - 130, 200, 260, in_ > .9 ? .05 : 0, .9);
    rect(c, 600, F - 130, 180, 130, .35, { r: 8 }); text(c, 690, F - 65, 'MONEY', 44, .45); G.cash(c, 690, F - 140, 160, 3, { lit: lerp(.8, .3, ramp(t, at('never'), .5)) });
    const hp = mix([290, F - 260], [380, F - 440], ease(ramp(t, tm, .6))); fig(c, 170, F, 390, { lit: 1, armR: reach(170, F, 390, 1, hp) }); if (in_ < .95) coin(c, lerp(hp[0] + 14, 390, in_), lerp(hp[1] - 10, F - 160, in_ * in_), 30);
    if (sw > 0) { put(c, 700, 670, c => R.hour(c, 0, 0, 290, { lit: 1, turn: (t - tm) * 4 }), { s: back(sw) }); sparks(c, 700, 670, ramp(t, tm, .7), 14, 320); plate(c, 700, 380, 'TIME', sw, { size: 130, r: -.04 }); }
    else { put(c, 700, 670, c => R.hour(c, 0, 0, 200, { lit: .35, turn: t })); const q = ramp(t, at('biggest') - .15, .25); if (q > 0) plate(c, 540, 420, 'NOT MONEY', q, { size: 74, dark: true }); }
  }, { arrive: 'fade', d: .4 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
