// WireFocus "Why Saving Feels Impossible" (glow-figure engine). Scenes anchored to narration lines.
'use strict';
(() => {
  const { ramp, out, ease, lerp, clamp, FLOOR: F, W, lineStart: L } = G;
  const S = [0, L(2), L(4), L(7), L(8), L(12), L(14), G.dur + .5];

  // S1: saving can always start next month
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1, label: 'You' });
    const flips = Math.floor(clamp((t - L(1)) / .5, 0, 3));
    const months = ['Next month', 'Next month', 'Next month', 'Next month'];
    G.calendar(c, 760, 760, 340, '', { a: ramp(t, .2, .3) });
    G.tag(c, 760, 800, months[flips], ramp(t, .2, .3), 30, '255,255,255');
    G.pill(c, 760, 560, 'Start saving', ramp(t, .4, .3) * (1 - ramp(t, L(1), .3)), 28);
    G.pill(c, 760, 560, 'New reason to wait', ramp(t, L(1) + .4, .3), 28, true);
  });

  // S2: not laziness: something stranger in your head
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 300, { lit: 1 });
    G.ring(c, W / 2, F - 290, ramp(t, L(3), 1.2), 300);
    G.pill(c, W / 2, 420, 'Not laziness', ramp(t, S[1] + .2, .3) * (1 - ramp(t, L(3), .3)), 30, true);
  });

  // S3: you now vs you in ten years: the "me" signal goes quieter; impatience
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c);
    const k = ease(ramp(t, L(4) + 1.2, 1.6));
    G.pawn(c, 300, F, 280, { lit: 1, label: 'You now' });
    G.pawn(c, 780, F, 260, { lit: lerp(1, .35, k), label: 'You in 10 years', a: ramp(t, L(4), .4) });
    G.bar(c, 300, 640, 70, 200, 1, { a: ramp(t, L(5), .3) }); G.bar(c, 780, 640, 70, 200, lerp(1, .45, k), { a: ramp(t, L(5), .3), lit: .5 });
    G.tag(c, W / 2, 700, '"me" signal', ramp(t, L(5), .3), 24);
    G.pill(c, W / 2, 320, 'Bigger drop · more impatient', ramp(t, L(6), .3), 26, true);
  });

  // S4: saving feels like paying for someone else
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1 }); G.pawn(c, 780, F, 260, { lit: .3, label: 'Someone else?' });
    const k = ramp(t, S[3] + .4, 1.4);
    G.cash(c, lerp(420, 660, ease(k)), F - 300, 140, 1, { a: ramp(t, S[3] + .2, .3) });
  });

  // S5: the aged-face experiment: about twice as much toward retirement
  G.scene(S[4], S[5], (c, lt, t) => {
    G.headline(c, [['Something simple', false]], 600, 90, ramp(t, S[4], .3), 1 - ramp(t, L(9), .3));
    const kf = ramp(t, L(9), .5), ks = ramp(t, L(10), .4), kb = ramp(t, L(11), .4);
    G.box(c, 300, 620, 260, 320, '', { a: kf * (1 - ks) }); G.pawn(c, 300, 580, 170, { lit: .6, a: kf * (1 - ks), cap: true });
    G.tag(c, 300, 660, 'Your face, older', kf * (1 - ks), 22, '255,255,255');
    G.counter(c, W / 2, 420, 1000, 110, { a: ks, label: 'Imaginary money' });
    const y = 1120, h = 400;
    G.bar(c, 380, y, 180, h, out(ramp(t, L(11), .7)) * .47, { top: 'Saw today\'s face', a: kb, lit: .5 });
    G.bar(c, 700, y, 180, h, out(ramp(t, L(11) + .4, .8)), { top: 'Saw older face', a: kb });
    G.tag(c, W / 2, y + 50, 'Toward retirement', kb, 24);
    G.pill(c, 700, y - h - 80, '≈ 2×', ramp(t, L(11) + 1.3, .3));
  });

  // S6: nothing about the money changed, only how real the future felt
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c); const k = ease(ramp(t, L(13), 1));
    G.pawn(c, 300, F, 280, { lit: 1, label: 'You now' }); G.pawn(c, 780, F, 260, { lit: lerp(.35, 1, k), label: 'Future you' });
    G.cash(c, W / 2, F - 10, 180, 3, { a: ramp(t, S[5], .3) }); G.tag(c, W / 2, F + 50, 'Same money', ramp(t, S[5] + .3, .3), 22);
    G.ring(c, 780, F - 260, ramp(t, L(13) + .3, 1), 240);
  });

  // S7: picture that face, living on what you decide today
  G.scene(S[6], S[7], (c, lt, t) => {
    G.spotlight(c, W / 2, F, ramp(t, L(14) + .6, .5));
    G.floor(c); G.pawn(c, W / 2, F, 300, { lit: 1, label: 'Future you' });
    G.headline(c, [['Decided today', false]], 600, 110, ramp(t, L(15) + 1.4, .35), 1);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
