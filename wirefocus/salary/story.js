// WireFocus "Why Your Raise Disappears" (glow-figure engine). Scenes anchored to narration lines.
'use strict';
(() => {
  const { ramp, out, ease, lerp, clamp, FLOOR: F, W, lineStart: L } = G;
  const S = [0, L(2), L(5), L(9), L(11), L(13), L(17), G.dur + .5];

  // S1: you got a raise; the month still ends the same
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 300, { lit: 1, label: 'You' });
    G.pill(c, 300, 760, '+ Raise', ramp(t, .1, .3));
    G.calendar(c, 770, 900, 220, '31', { a: ramp(t, L(1), .4) });
    G.tag(c, 770, 1050, 'End of the month', ramp(t, L(1) + .3, .3), 26, '255,255,255');
    G.counter(c, 770, 600, 0, 100, { a: ramp(t, L(1) + .8, .3), label: 'Left over' });
  });

  // S2: the first paycheck felt like a fortune; then the raises came
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1 });
    G.box(c, 300, 620, 360, 110, 'First paycheck', { a: ramp(t, S[1], .4), lit: 1 });
    G.cash(c, 740, F - 10, 230, Math.round(lerp(1, 9, ease(ramp(t, L(3), 1.2)))), { a: ramp(t, L(3) - .1, .3) });
    for (let i = 0; i < 3; i++) G.pill(c, 740, 760 - i * 90, '+ Raise', ramp(t, L(4) + i * .35, .3), 28, i > 0);
  });

  // S3: lifestyle creep, one quiet upgrade per line
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 260, { lit: 1 });
    G.house(c, 230, F, 260, ramp(t, L(5), .4)); G.tag(c, 230, F + 50, 'Nicer apartment', ramp(t, L(5), .4), 22);
    G.phone(c, 850, F - 130, 220, { a: ramp(t, L(6), .4), glowScreen: 1 }); G.tag(c, 850, F + 50, 'Newer phone', ramp(t, L(6), .4), 22);
    G.box(c, W / 2, 640, 300, 110, 'Eating out', { a: ramp(t, L(7), .4) });
    G.pill(c, W / 2, 420, 'No big decision', ramp(t, L(8), .3), 30, true);
  });

  // S4: income and spending rise together; the survey
  G.scene(S[3], S[4], (c, lt, t) => {
    const x0 = 150, y0 = 1120, cw = 780, ch = 520, p = out(ramp(t, S[3], 2.2)), k2 = ramp(t, L(10), .4);
    G.axis(c, x0, y0, cw, ch, 1 - k2 * .7);
    G.chart(c, x0, y0, cw, ch, u => .15 + .75 * u, p, { lit: 1, label: 'Income', a: 1 - k2 * .7 });
    G.chart(c, x0, y0, cw, ch, u => .08 + .62 * u, p, { lit: .5, dash: true, label: 'Spending', a: 1 - k2 * .7 });
    G.headline(c, [['Nearly half', false]], 330, 110, k2, 1);
    G.tag(c, W / 2, 440, 'of Americans earning $100K+', k2, 30, '255,255,255');
    G.tag(c, W / 2, 490, 'say they live paycheck to paycheck', k2, 30, '255,255,255');
    G.tag(c, W / 2, 545, 'one 2024 survey', k2, 22);
  });

  // S5: the gap builds wealth, not the salary
  G.scene(S[4], S[5], (c, lt, t) => {
    const y = 1100, h = 560, k = out(ramp(t, S[4], .8)), g = ramp(t, L(12), .5);
    G.axis(c, 150, y, 780, h, .6);
    G.bar(c, 380, y, 190, h, k, { top: 'Earn', under: 'Salary', lit: .7 });
    G.bar(c, 700, y, 190, h, k * .72, { top: 'Spend', under: 'Lifestyle', lit: .45 });
    if (g > 0) { c.save(); c.globalAlpha = g; c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([10, 10]); c.shadowColor = '#fff'; c.shadowBlur = 20;
      c.strokeRect(605, y - h, 190, h * .28); c.restore(); G.pill(c, 700, y - h - 70, 'The gap', g); }
    G.pill(c, W / 2, 330, 'Builds wealth', ramp(t, L(12) + .8, .3), 32, true);
  });

  // S6: two people, same $500 raise; one spends it, one invests half
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    const kOne = ramp(t, L(14), .5), kTwo = ramp(t, L(15), .5), kC = ramp(t, L(16), .4);
    G.pawn(c, 270, F, 260, { lit: lerp(1, .45, kOne), label: 'Spends it all' });
    G.pawn(c, 810, F, 260, { lit: 1, label: 'Invests half' });
    G.pill(c, 270, 680, '+$500 / month', ramp(t, S[5] + .3, .3), 26); G.pill(c, 810, 680, '+$500 / month', ramp(t, S[5] + .5, .3), 26);
    G.cash(c, 270, F - 330, 170, 3, { a: 1 - kOne, lit: .8 }); G.cross(c, 270, F - 360, 50, kOne);
    G.cash(c, 810, F - 330, 170, 3, { a: ramp(t, S[5] + .5, .3) * (1 - kC * .5) });
    G.counter(c, 810, 400, lerp(0, 130232, ease(ramp(t, L(16) + .3, 1.6))), 78, { a: kC, label: 'After 20 years' });
    G.pill(c, 810, 530, 'Example · 7% a year', kC, 22, true);
  });

  // S7: same raise, one got richer; your next raise - decide first
  G.scene(S[6], S[7], (c, lt, t) => {
    const k = ramp(t, L(19), .4);
    G.spotlight(c, 810, F, ramp(t, L(18), .4) * (1 - k));
    G.floor(c);
    G.pawn(c, 270, F, 260, { lit: .45, a: 1 - k }); G.pawn(c, 810, F, 260, { lit: 1, a: 1 - k });
    G.pill(c, W / 2, 520, 'Same raise', ramp(t, S[6], .3) * (1 - k));
    G.pawn(c, W / 2, F, 280, { lit: 1, a: k, label: 'You' });
    G.pill(c, W / 2, 520, 'Next raise', k);
    G.house(c, 220, F, 240, ramp(t, L(20), .4) * .8); G.phone(c, 860, F - 120, 200, { a: ramp(t, L(20) + .3, .4), lit: .4 });
    G.headline(c, [['Decide first', false]], 700, 120, ramp(t, L(21), .35), 1);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
