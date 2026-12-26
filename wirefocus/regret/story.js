// WireFocus "The Regret That Lasts" (glow-figure engine). Scenes anchored to narration lines.
'use strict';
(() => {
  const { ramp, out, ease, lerp, clamp, FLOOR: F, W, lineStart: L } = G;
  const S = [0, L(2), L(4), L(7), L(9), L(11), L(13), G.dur + .5];

  // S1: a mistake fades; a skipped chance might not
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    const f = ramp(t, L(0) + 1.4, 1.2);
    G.pawn(c, 300, F, 260, { lit: 1, label: 'Mistake' }); G.cross(c, 300, 640, 70, ramp(t, .2, .5), 1 - f * .8);
    G.pawn(c, 780, F, 260, { lit: 1, label: 'Skipped chance', a: ramp(t, L(1), .3) });
    G.box(c, 780, 700, 240, 110, '?', { a: ramp(t, L(1) + .3, .3), size: 60 });
  });

  // S2: right after a mistake it hurts most; you replay it
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 300, { lit: 1, label: 'Right after' });
    G.cross(c, W / 2, 560, 110, ramp(t, S[1], .6));
    for (let i = 0; i < 3; i++) G.ring(c, W / 2, 560, ramp(t, L(3) + i * .5, 1), 260);
    G.pill(c, W / 2, 360, 'Hurts the most', ramp(t, L(2) + .8, .3), 30, true);
  });

  // S3: years pass, you learn, the sting fades
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c); const k = ease(ramp(t, L(4), 3));
    G.pawn(c, W / 2, F, 300, { lit: lerp(.6, 1, k) });
    G.calendar(c, 260, 520, 170, String(Math.round(lerp(2026, 2031, k))), { a: ramp(t, L(4), .3), lit: .7 });
    G.cross(c, W / 2, 560, 110, 1, 1 - ramp(t, L(6), 1));
    G.pill(c, 800, 520, 'Lesson learned', ramp(t, L(5), .3), 28);
  });

  // S4: the thing never tried stays open; regrets shift toward what we never did
  G.scene(S[3], S[4], (c, lt, t) => {
    const k = ramp(t, L(8), 2.4);
    G.box(c, W / 2, 620, 320, 220, '?', { a: ramp(t, S[3], .4), size: 120 });
    G.tag(c, W / 2, 680, 'Never tried', ramp(t, S[3] + .3, .3), 24, '255,255,255');
    const y = 1080, h = 300;
    G.bar(c, 360, y, 180, h, lerp(.7, .45, k), { top: 'Things done', lit: .5, a: ramp(t, L(8), .3) });
    G.bar(c, 720, y, 180, h, lerp(.3, .55, k), { top: 'Never done', a: ramp(t, L(8), .3) });
    G.tag(c, W / 2, y + 50, 'Regrets, over the years', ramp(t, L(8), .3), 24);
  });

  // S5: the business almost started, the message almost sent
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 260, { lit: .7 });
    G.box(c, 280, 640, 320, 110, 'Business', { a: ramp(t, L(9), .3), lit: .5 }); G.tag(c, 280, 690, 'almost started', ramp(t, L(9) + .3, .3), 22);
    G.phone(c, 800, 600, 260, { a: ramp(t, L(10), .3), lit: .5, text: 'Send?' }); G.tag(c, 800, 770, 'almost sent', ramp(t, L(10) + .3, .3), 22);
  });

  // S6: a failed attempt gives an answer; not trying gives a question
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 300, F, 260, { lit: 1, label: 'Tried' }); G.pill(c, 300, 600, 'An answer', ramp(t, L(11) + .5, .3), 28);
    G.pawn(c, 780, F, 260, { lit: .45, label: 'Never tried', a: ramp(t, L(12), .3) });
    G.box(c, 780, 680, 200, 150, '?', { a: ramp(t, L(12) + .4, .3), size: 90 });
  });

  // S7: ten years from now, which bothers you more?
  G.scene(S[6], S[7], (c, lt, t) => {
    G.floor(c);
    G.calendar(c, W / 2, 380, 170, '+10', { a: ramp(t, L(13) + .6, .3) });
    G.pawn(c, 300, F, 260, { lit: 1, label: 'Tried', a: ramp(t, L(15), .3) });
    G.pawn(c, 780, F, 260, { lit: .45, label: 'Never know', a: ramp(t, L(16), .3) });
    G.box(c, 780, 680, 200, 150, '?', { a: ramp(t, L(16) + .3, .3), size: 90 });
    G.headline(c, [['Which hurts more?', false]], 620, 84, ramp(t, L(14), .35), 1 - ramp(t, L(15), .3));
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
