// WireFocus "The Ten-Year Head Start" (glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(3), L(6), L(8), L(11), L(15), L(16), G.dur + .5];
  const r = .07 / 12, fv = (m, y) => m * ((1 + r) ** (12 * y) - 1) / r;
  const sam = age => age <= 25 ? 0 : age <= 35 ? fv(200, age - 25) : fv(200, 10) * (1 + r) ** (12 * (age - 35));
  const alex = age => age <= 35 ? 0 : fv(200, age - 35);

  // S1: two timelines - 10 years then stop vs 30 years; who ends with more?
  G.scene(S[0], S[1], (c, lt, t) => {
    const x0 = 300, x1 = 940, y1 = 600, y2 = 900, k1 = out(ramp(t, at('ten') - .2, 1)), k2 = out(ramp(t, at('thirty') - .2, 1.4));
    G.pawn(c, 170, y1 + 60, 150, { lit: 1, a: ramp(t, 0, .3) }); G.pawn(c, 170, y2 + 60, 150, { lit: 1, a: ramp(t, at('another') - .1, .3) });
    const seg = (y, len, k, lit) => { c.save(); c.fillStyle = `rgba(255,255,255,${lit})`; c.shadowColor = '#fff'; c.shadowBlur = 20 * lit; c.beginPath(); c.roundRect(x0, y - 22, (x1 - x0) * len * k, 44, 22); c.fill(); c.restore(); };
    seg(y1, 1 / 3, k1, .95); seg(y2, 1, k2, .95);
    G.tag(c, x0 + (x1 - x0) / 6, y1 + 80, '10 years', k1, 32, '255,255,255'); G.tag(c, (x0 + x1) / 2, y2 + 80, '30 years', k2, 32, '255,255,255');
    G.cross(c, x0 + (x1 - x0) / 3 + 50, y1, 30, ramp(t, at('stops') - .05, .4));
    G.pill(c, W / 2, 1180, 'Who ends with more?', ramp(t, at('guess') - .05, .3));
  });

  // S2: Sam, 25 -> 35, $200 a month, then stops
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c);
    const age = lerp(25, 35, ease(ramp(t, at('putting'), at('thirtyfive') - at('putting'))));
    G.pawn(c, 330, F, 300, { lit: 1, label: 'Sam' });
    G.tag(c, 330, 460, 'Age', 1, 24); G.counter(c, 330, 560, age, 120, { prefix: '' });
    const n = Math.floor(clamp((age - 25) / 10) * 10);
    for (let i = 0; i < n; i++) G.cash(c, 720, F - 10 - i * 34, 190, 1, { lit: t > at('stops', 2) ? .5 : 1 });
    G.pill(c, 720, 600, '$200 / month', ramp(t, at('two') - .05, .3));
    G.pill(c, 330, 860, 'Stops at 35', ramp(t, at('stops', 2) - .05, .3), 30, true);
    G.cross(c, 720, F - 200, 60, ramp(t, at('stops', 2), .5), .8);
  });

  // S3: Alex starts at 35, $200 a month to 65
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c);
    const age = lerp(35, 65, ease(ramp(t, at('same'), at('sixtyfive') - at('same') + .4)));
    G.pawn(c, 750, F, 300, { lit: 1, label: 'Alex' });
    G.tag(c, 750, 460, 'Age', 1, 24); G.counter(c, 750, 560, t < at('same') ? 35 : age, 120, { prefix: '' });
    const n = Math.floor(clamp((age - 35) / 30) * 22);
    for (let i = 0; i < n; i++) G.cash(c, 330, F - 10 - i * 26, 190, 1);
    G.pill(c, 330, 420, '$200 / month', ramp(t, at('same') - .05, .3));
    G.pill(c, 750, 860, 'Starts at 35', ramp(t, at('waits') - .05, .3), 30, true);
  });

  // S4: money put in: Alex $72K vs Sam $24K. So Alex wins?
  G.scene(S[3], S[4], (c, lt, t) => {
    const y = 1100, h = 520;
    G.axis(c, 150, y, 780, h, .6);
    G.bar(c, 380, y, 170, h, out(ramp(t, at('alex', 2) - .1, .8)), { top: '$72,000', under: 'Alex put in' });
    G.bar(c, 700, y, 170, h, out(ramp(t, at('sam', 3) - .1, .8)) / 3, { top: '$24,000', under: 'Sam put in', lit: .7 });
    G.pill(c, W / 2, 400, 'So Alex wins?', ramp(t, at('so') - .05, .3));
  });

  // S5: growth at 7% a year: chart by age, then the totals
  G.scene(S[4], S[5], (c, lt, t) => {
    const x0 = 150, y0 = 1120, cw = 780, ch = 560, max = 300000, p = out(ramp(t, at('lets') - .1, at('sixtyfive', 2) - at('lets') + .6));
    G.axis(c, x0, y0, cw, ch);
    G.tag(c, x0 + 10, y0 + 50, 'Age 25', 1, 22); G.tag(c, x0 + cw - 20, y0 + 50, 'Age 65', 1, 22);
    G.chart(c, x0, y0, cw, ch, u => sam(25 + 40 * u) / max, p, { lit: 1, label: 'Sam' });
    G.chart(c, x0, y0, cw, ch, u => alex(25 + 40 * u) / max, p, { lit: .5, dash: true, label: 'Alex' });
    G.pill(c, W / 2, 480, 'Example · 7% a year', ramp(t, at('seven') - .05, .3), 26, true);
    const ka = ramp(t, at('alex', 4) - .1, .3), ks = ramp(t, at('sam', 4) - .1, .3);
    if (ka > 0) { G.counter(c, 300, 300, lerp(0, 243994, ease(ramp(t, at('alex', 4), 1.4))), 70, { a: ka, label: 'Alex at 65' }); }
    if (ks > 0) { G.counter(c, 780, 300, lerp(0, 280968, ease(ramp(t, at('sam', 4), 1.4))), 70, { a: ks, label: 'Sam at 65' }); G.ring(c, 780, 300, ramp(t, at('ahead') - .2, .9), 260); }
    G.pill(c, W / 2, 1300, 'A third of the money', ramp(t, at('third') - .05, .3) * (1 - ramp(t, S[5] - .5, .3)));
  });

  // S6: growth on growth - a snowball of rings
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 300, F, 280, { lit: 1, label: 'Sam' });
    const k = ease(ramp(t, at('every') - .2, 1.8));
    for (let i = 0; i < 5; i++) { const rr = lerp(40, 90 + i * 50, k); c.save(); c.strokeStyle = `rgba(255,255,255,${.9 - i * .15})`; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 20; c.beginPath(); c.arc(720, F - 230, rr * (1 + i * .25), 0, Math.PI * 2); c.stroke(); c.restore(); }
    G.pill(c, 720, 560, '+10 extra years', ramp(t, at('ten', 2) - .05, .3));
    G.pill(c, 720, 1300, 'Growth on growth', ramp(t, at('growth') - .05, .3), 30, true);
  });

  // S7: your biggest asset isn't money. Time is.
  G.scene(S[6], S[7], (c, lt, t) => {
    const tt = at('time'), sw = ramp(t, tt - .1, .3);
    G.spotlight(c, W / 2, F, sw);
    G.floor(c);
    G.pawn(c, W / 2, F, 280, { lit: lerp(.45, 1, sw), label: 'Your 20s' });
    G.cash(c, W / 2 + 230, F - 10, 150, 2, { a: 1 - sw, lit: .4 });
    G.pill(c, W / 2, 1300, '"Too broke to start"', ramp(t, at('broke') - .1, .3) * (1 - sw), 28, true);
    G.headline(c, [['Your biggest advantage', true], ['isn\'t money', false]], 560, 68, ramp(t, at('biggest') - .1, .35), 1 - sw);
    G.headline(c, [['Time', false]], 560, 190, ramp(t, tt - .05, .35), 1);
    G.ring(c, W / 2, 560, ramp(t, tt, 1), 320);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
