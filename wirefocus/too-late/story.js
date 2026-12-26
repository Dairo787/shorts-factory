// WireFocus "It's Not Too Late" (glow-figure engine). Scenes anchored to narration lines.
'use strict';
(() => {
  const { ramp, out, ease, lerp, clamp, FLOOR: F, W, lineStart: L } = G;
  const S = [0, L(3), L(5), L(9), L(10), L(14), L(15), G.dur + .5];

  // S1: the young-founder myth: hoodie dropout, billionaire before thirty
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); G.spotlight(c, W / 2, F, ramp(t, L(1), .4));
    G.pawn(c, W / 2, F, 300, { lit: 1, cap: true, label: 'Young founder' });
    G.pill(c, W / 2, 520, 'College dropout', ramp(t, L(1), .3), 28);
    G.pill(c, W / 2, 420, 'Billionaire before 30', ramp(t, L(2), .3), 28, true);
  });

  // S2: you, feeling you missed it; the numbers say otherwise
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 300, { lit: lerp(.45, 1, ramp(t, L(4), .5)), label: 'You' });
    G.box(c, W / 2, 610, 460, 150, 'Too late?', { size: 56, a: ramp(t, S[1] + .3, .3) * (1 - ramp(t, L(4), .3)), lit: .5 });
    G.ring(c, W / 2, F - 290, ramp(t, L(4), 1), 300);
  });

  // S3: millions of founders; average age of the fastest growers: not 25, not 30, 45
  G.scene(S[2], S[3], (c, lt, t) => {
    G.crowd(c, W / 2, F, 9, 120, 110, { a: ramp(t, S[2], .4), lit: .2, highlight: 4, hl: ramp(t, L(5) + 2.4, .4) });
    G.tag(c, W / 2, F + 60, 'Nearly 3 million US founders', ramp(t, S[2] + .4, .3), 24);
    const v = t < L(7) ? 25 : t < L(8) ? 30 : 45;
    G.tag(c, W / 2, 330, 'Average age · fastest-growing', ramp(t, L(6), .3), 24);
    G.counter(c, W / 2, 470, v, 170, { prefix: '', a: ramp(t, L(6), .3) });
    if (t < L(8)) G.cross(c, W / 2, 470, 90, ramp(t, (t < L(7) ? L(6) : L(7)) + .9, .4));
    G.ring(c, W / 2, 470, ramp(t, L(8) + .3, 1), 280);
  });

  // S4: a 50-year-old founder: almost twice as likely as a 30-year-old
  G.scene(S[3], S[4], (c, lt, t) => {
    const y = 1100, h = 520;
    G.axis(c, 150, y, 780, h, .6);
    G.bar(c, 380, y, 190, h, out(ramp(t, L(9) + 2.2, .8)) * .55, { top: 'Age 30', lit: .5 });
    G.bar(c, 700, y, 190, h, out(ramp(t, L(9) + .4, .9)), { top: 'Age 50' });
    G.tag(c, W / 2, y + 50, 'Chance of a top-growth company', 1, 24);
    G.pill(c, 700, y - h - 120, '≈ 2×', ramp(t, L(9) + 2.8, .3));
  });

  // S5: why age helps: the industry, the problems, contacts, mistakes, savings
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 300, { lit: 1, tie: true, label: 'Age 45' });
    G.headline(c, [['Why?', false]], 330, 130, ramp(t, S[4], .3), 1 - ramp(t, L(11), .3));
    [['Industry', 250, 560, L(11)], ['Problems', 830, 560, L(12)], ['Contacts', 250, 760, L(13)], ['Savings', 830, 760, L(13) + 1.8]].forEach(([s, x, y, t0]) => G.box(c, x, y, 280, 100, s, { a: ramp(t, t0, .3), size: 24 }));
  });

  // S6: the hoodie stories are rare: one figure lit in a big crowd
  G.scene(S[5], S[6], (c, lt, t) => {
    G.crowd(c, W / 2, F, 9, 120, 110, { lit: .15, highlight: 1, hl: 1 });
    G.pill(c, W / 2, 460, 'Memorable because rare', ramp(t, S[5] + .6, .3), 28, true);
  });

  // S7: look again: the years you think you wasted
  G.scene(S[6], S[7], (c, lt, t) => {
    G.spotlight(c, W / 2, F, ramp(t, L(16), .5));
    G.floor(c); G.pawn(c, W / 2, F, 300, { lit: 1, label: 'You' });
    G.headline(c, [['Your years', true], ['are an advantage', false]], 560, 88, ramp(t, L(16) + .6, .35), 1);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
