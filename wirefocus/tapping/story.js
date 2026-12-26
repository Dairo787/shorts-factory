// WireFocus "Why Tapping Feels Free" (glow-figure engine). Scenes anchored to narration lines.
'use strict';
(() => {
  const { ramp, out, ease, lerp, clamp, FLOOR: F, W, lineStart: L } = G;
  const S = [0, L(1), L(2), L(4), L(8), L(11), L(17), G.dur + .5];

  // S1: counting out $1,000 in twenties
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1 });
    const n = Math.round(lerp(0, 12, ease(ramp(t, .2, 2.4))));
    G.cash(c, 740, F - 10, 260, n);
    G.counter(c, 740, 520, n / 12 * 1000, 100, { a: ramp(t, .2, .3) });
  });

  // S2: tapping a phone for the same $1,000
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1 });
    const tap = ramp(t, L(1) + .6, .25);
    G.phone(c, 740, F - 220, 340, { glowScreen: tap, text: tap > .5 ? '$1,000' : '' });
    G.ring(c, 740, F - 220, ramp(t, L(1) + .6, .9), 260);
    G.pill(c, 740, 560, 'Barely registers', ramp(t, L(1) + 1.4, .3), 28, true);
  });

  // S3: paying cash, the stack gets thinner
  G.scene(S[2], S[3], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1, label: 'Cash' });
    const n = Math.round(lerp(10, 2, ease(ramp(t, L(3) - .2, 2.2))));
    G.cash(c, 300, F - 330, 200, n);
    for (let i = 0; i < 10 - n; i++) G.cash(c, 760 + (i % 2) * 30, F - 10 - i * 24, 200, 1, { lit: .5 });
    G.pill(c, W / 2, 420, 'You feel it', ramp(t, L(3) + .9, .3));
  });

  // S4: tapping: nothing in your hand changes, but the money still leaves
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c); G.pawn(c, 300, F, 280, { lit: 1, label: 'Tap' });
    G.phone(c, 470, F - 170, 150, { glowScreen: .6 });
    const k = ease(ramp(t, L(5), 1.6));
    G.counter(c, 760, 560, lerp(1000, 0, k), 90, { label: 'Your balance' });
    G.tag(c, 300, 620, 'Hand: unchanged', ramp(t, L(4) + .6, .3), 24, '255,255,255');
    G.pill(c, W / 2, 380, 'Pay less pain · pay more', ramp(t, L(7), .3), 28, true);
  });

  // S5: the experiment: same tickets, card bids about twice as much; real life smaller
  G.scene(S[4], S[5], (c, lt, t) => {
    const y = 1100, h = 560, kc = out(ramp(t, L(9), .8)), kd = out(ramp(t, L(9) + .8, .9)), r = ramp(t, L(10), .4);
    G.box(c, W / 2, 360, 380, 110, 'Same tickets', { a: ramp(t, S[4], .4) });
    G.axis(c, 150, y, 780, h, .6);
    G.bar(c, 380, y, 190, h, kc * .47, { top: 'Cash', under: 'Bid', lit: .5 });
    G.bar(c, 700, y, 190, h, kd, { top: 'Card', under: 'Bid' });
    G.pill(c, 700, y - h - 110, '≈ 2×', ramp(t, L(9) + 1.4, .3) * (1 - r));
    G.pill(c, W / 2, 500, 'Real life: usually smaller', r, 26, true);
  });

  // S6: your own week of taps
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c); G.pawn(c, W / 2, F, 260, { lit: 1, label: 'Your week' });
    [['Coffee', 250, L(12)], ['Delivery', W / 2, L(13)], ['Subscription', 830, L(14)]].forEach(([s, x, t0], i) => {
      G.box(c, x, 640 + (i === 1 ? -90 : 0), 260, 100, s, { a: ramp(t, t0, .3), size: 22 });
      G.ring(c, x, 590 + (i === 1 ? -90 : 0), ramp(t, t0, .8), 160);
    });
    G.pill(c, W / 2, 380, 'Never felt like spending', ramp(t, L(15), .3), 28, true);
  });

  // S7: picture the bills leaving your hand before you tap
  G.scene(S[6], S[7], (c, lt, t) => {
    G.spotlight(c, W / 2, F, ramp(t, L(18), .4));
    G.floor(c); G.pawn(c, W / 2, F, 280, { lit: 1 });
    G.phone(c, W / 2 - 220, F - 330, 180, { glowScreen: .5, a: ramp(t, S[6], .3) });
    const k = ramp(t, L(18) + .2, 1.6);
    for (let i = 0; i < 4; i++) { const kk = clamp(k * 1.6 - i * .2); G.cash(c, W / 2 + 160 + kk * 120, F - 360 - kk * 260 - i * 20, 150, 1, { a: kk * (1 - kk * .5) }); }
    G.headline(c, [['Worth it?', false]], 600, 130, ramp(t, L(19), .35), 1);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
