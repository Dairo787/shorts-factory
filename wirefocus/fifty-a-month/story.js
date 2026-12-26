// WireFocus "Fifty a Month" (insight; glow-figure engine). Times anchored to narration lines/words. All figures are example maths.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(11), L(12), G.dur + .5];

  const line = (c, lit, w = 4) => { c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 18 * lit; } };
  const ex = (c, a = 1) => G.tag(c, W / 2, 175, 'Example figures', a, 20, '150,150,150');

  // the timeline: the repair (a lightning bolt) splits before / after; two rows of $50 notes
  const BX = 540, RC = 600, RS = 880;                   // bolt x, card row y, saver row y
  function bolt(c, x, y, s, { lit = 1, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, 5); c.fillStyle = `rgba(255,255,255,${.85 * lit})`;
    c.beginPath(); c.moveTo(x + s * .15, y - s / 2); c.lineTo(x - s * .25, y + s * .05); c.lineTo(x + s * .02, y + s * .05);
    c.lineTo(x - s * .15, y + s / 2); c.lineTo(x + s * .25, y - s * .08); c.lineTo(x - s * .02, y - s * .08); c.closePath(); c.fill(); c.restore();
  }
  function divider(c, a = 1, lit = .5) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, 3); c.setLineDash([10, 12]);
    c.beginPath(); c.moveTo(BX, 470); c.lineTo(BX, 1010); c.stroke(); c.restore();
  }
  // n notes (fractional: the last one fades in); dir +1 = to the right of the bolt (after), -1 = to the left (before)
  function notes(c, y, n, dir, { lit = .8, a = 1, hl = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    const sp = dir > 0 ? 16 : 20, w = dir > 0 ? 12 : 15;
    for (let i = 0; i < Math.ceil(n); i++) {
      const k = i < Math.floor(n) ? 1 : n - Math.floor(n), x = BX + dir * (24 + i * sp) - w / 2;
      c.fillStyle = `rgba(255,255,255,${lerp(.3, .95, i < hl ? 1 : lit) * k})`; if (lit > .6) { c.shadowColor = '#fff'; c.shadowBlur = 12; }
      c.beginPath(); c.roundRect(x, y - 34, w, 68, 3); c.fill();
    }
    c.restore();
  }
  function cardIcon(c, x, y, s, a = 1) { G.card(c, x, y, s, { a, lit: .9, rot: -.12 }); }

  // S1 (L01-L02): two people, $50 a month each, the same car repair; one pays almost $300 more
  G.scene(S[0], S[1], (c, lt, t) => {
    const k2 = ramp(t, at('one') - .1, .4);
    G.floor(c);
    G.pawn(c, 250, F, 250, { lit: lerp(.6, .45, k2), label: 'Person A', labelA: ramp(t, 1, .4) });
    G.pawn(c, 830, F, 250, { lit: lerp(.6, .45, k2), label: 'Person B', labelA: ramp(t, 1, .4) });
    G.box(c, 540, F - 10, 230, 120, 'Car repair', { lit: .9, size: 24 });
    G.pill(c, 250, 760, '$50 / month', ramp(t, 0, .3), 28);
    G.pill(c, 830, 760, '$50 / month', ramp(t, .15, .3), 28);
    // notes dropping into the repair from both sides
    for (let i = 0; i < 6; i++) { const ph = ((t * .9 + i / 6) % 1);
      for (const sx of [250, 830]) { const x = lerp(sx, 540 + (sx < 540 ? -40 : 40), ph), y = lerp(820, F - 140, ph);
        c.save(); c.globalAlpha = .7 * Math.sin(ph * Math.PI) * (1 - k2 * .6); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 20, y - 10, 40, 20, 3); c.fill(); c.restore(); } }
    G.tag(c, 540, 470, 'Same repair · same $50', ramp(t, at('same') - .1, .3) * (1 - k2), 24, '255,255,255');
    G.headline(c, [['One pays', true], ['~$300 more', false]], 450, 84, k2, 1);
    G.tag(c, 540, 600, 'Which one?', ramp(t, at('more') - .2, .3), 24, '255,255,255');
    ex(c, ramp(t, 1.2, .4));
  });

  // S2 (L03-L06): the $1,000 repair lands; A puts it on the card and pays $50 a month after; B had saved $50 a month before
  G.scene(S[1], S[2], (c, lt, t) => {
    const kb = ramp(t, L(2) + .3, .35), kc = ramp(t, at('credit') - .2, .4), kd = ramp(t, at('down') - .1, at('other') - at('down'));
    const ks = ramp(t, at('other') - .2, .4), sv = ramp(t, at('setting') - .1, at('broke') - at('setting') + .4), th = ramp(t, at('already') - .2, .4);
    G.floor(c);
    divider(c, kb);
    bolt(c, BX, 400, 110, { a: kb });
    G.pill(c, BX, 300, '$1,000 repair', kb, 28);
    G.tag(c, BX - 230, 470, 'Before', kb, 22); G.tag(c, BX + 230, 470, 'After', kb, 22);
    // card row (after the bolt)
    G.tag(c, 760, RC - 62, 'Card · after', kc, 22, '255,255,255');
    cardIcon(c, 250, RC, 110, kc * (1 - kd));
    notes(c, RC, 26 * ease(kd), 1, { lit: .7 });
    // saver row (before the bolt)
    G.tag(c, 320, RS - 62, 'Saver · before', ks, 22, '255,255,255');
    notes(c, RS, 20 * ease(sv), -1, { lit: .8 });
    G.pill(c, 280, RS + 90, '$1,000 ready', th, 26);
    // one pawn at a time below: A (card) then B (saver)
    G.pawn(c, BX, F, 200, { lit: .8, a: kc * (1 - ks), label: 'Person A' });
    G.pawn(c, BX, F, 200, { lit: .9, a: ks, label: 'Person B' });
    G.pill(c, 760, RC + 90, '$50 / month', kc * (1 - ks), 24, true);
    G.pill(c, 320, RS + 90, '$50 / month', ks * (1 - ramp(t, at('bill') - .2, .25)), 24, true);
    ex(c);
  });

  // S3 (L07-L11): say 24% a year; month one: $20 of $50 is interest; the balance shrinks slowly; ~$1,290 total; 26 payments
  G.scene(S[2], S[3], (c, lt, t) => {
    const kr = ramp(t, at('say') - .1, .3), sp = ease(ramp(t, at('twenty') - .2, .6)), kn = ramp(t, at('first') - .2, .3);
    const kch = ramp(t, at('balance') - .3, .4), cp = ease(ramp(t, at('balance'), at('clear') - at('balance') + .5));
    const tot = ramp(t, at('paid') - .2, .3), yr = ramp(t, at('two', 2) - .2, .3);
    G.floor(c);
    G.pill(c, W / 2, 260, 'Example: 24% a year', kr * (1 - tot), 28, true);
    G.tag(c, W / 2, 205, 'Example: 24% a year', tot, 20, '150,150,150');
    cardIcon(c, 870, 1000, 130, 1);
    G.pawn(c, 200, F, 200, { lit: .7, label: 'Person A' });
    // month one: a $50 note splits into $20 interest and $30 repair
    const na = kn * (1 - kch);
    if (na > 0) {
      c.save(); c.globalAlpha *= na;
      G.cash(c, W / 2 - lerp(0, 170, sp), 760, lerp(300, 190, sp), 1, { lit: .9 });
      if (sp > 0) G.cash(c, W / 2 + 170 * sp, 760, 150, 1, { lit: .5, a: sp });
      c.restore();
      G.tag(c, W / 2, 460, 'Month 1', kn * (1 - kch), 26, '255,255,255');
      G.tag(c, W / 2 - 170, 830, '$30 to the repair', sp * (1 - kch), 20, '255,255,255');
      G.tag(c, W / 2 + 170, 830, '$20 interest', sp * (1 - kch), 20);
    }
    // balance chart: 26 monthly payments
    if (kch > 0) {
      const bal = m => { let b = 1000; for (let i = 0; i < m; i++) b = Math.max(0, b * 1.02 - 50); return b; };
      const f = u => { const m = u * 26, a0 = bal(Math.floor(m)), a1 = bal(Math.ceil(m)); return lerp(a0, a1, m - Math.floor(m)) / 1000; };
      const x0 = 170, y0 = 900, cw = 740, ch = 420;
      G.axis(c, x0, y0, cw, ch, kch);
      G.tag(c, x0 + 60, y0 - ch - 20, 'Balance $1,000', kch, 20);
      G.tag(c, x0 + cw - 30, y0 + 44, 'Payment 26', kch * clamp(cp * 2 - 1), 20);
      G.chart(c, x0, y0, cw, ch, f, cp, { a: kch, lit: .9 });
    }
    G.counter(c, W / 2, 360, lerp(0, 1290, ease(ramp(t, at('about') - .1, .6))), 96, { a: tot, label: 'Total paid' });
    G.pill(c, W / 2, 1290, '26 payments · over 2 years', yr, 26);
  }, { push: .05 });

  // S4 (L12): the saver paid $1,000, the card $1,290; the only difference is which side of the emergency the $50 falls on
  G.scene(S[3], S[4], (c, lt, t) => {
    const ks = 1, kd = ramp(t, at('difference') - .2, .4), sd = ramp(t, at('side') - .1, .4);
    G.floor(c);
    divider(c, 1, lerp(.5, 1, sd));
    bolt(c, BX, 400, 110, { lit: lerp(.6, 1, sd) });
    G.tag(c, BX - 230, 470, 'Before', 1, 22, sd > .5 ? '255,255,255' : '200,200,200'); G.tag(c, BX + 230, 470, 'After', 1, 22, sd > .5 ? '255,255,255' : '200,200,200');
    G.tag(c, 760, RC - 62, 'Card · after', 1, 22, '255,255,255'); notes(c, RC, 26, 1, { lit: .55 });
    G.tag(c, 320, RS - 62, 'Saver · before', 1, 22, '255,255,255'); notes(c, RS, 20, -1, { lit: lerp(.6, .95, ks) });
    G.counter(c, BX + 230, RC + 120, 1290, 54, { a: 1 }); G.counter(c, BX - 230, RS + 120, 1000, 54, { a: ks });
    G.pill(c, W / 2, 1290, 'Same $50 · other side', kd, 26);
    G.ring(c, BX, 400, ramp(t, at('side') - .05, .9), 260);
    ex(c);
  }, { push: .05 });

  // S5 (L13, payoff): the next repair is on its way; you're still on the cheap side of it
  G.scene(S[4], S[5], (c, lt, t) => {
    const nx = lerp(1000, 760, ease(ramp(t, at('next') - .2, at('way') - at('next') + .5))), ch = ramp(t, at('cheap') - .15, .4);
    G.spotlight(c, 330, F, lerp(.4, 1, ch));
    G.floor(c);
    divider(c, .5, .4);
    G.tag(c, BX - 230, 470, 'Before', 1, 22, '255,255,255'); G.tag(c, BX + 230, 470, 'After', 1, 22);
    bolt(c, nx, 640, 100, { lit: .7 });
    G.tag(c, nx, 730, 'Next repair', ramp(t, at('repair', 3) - .2, .3), 20);
    G.pawn(c, 330, F, 260, { lit: lerp(.6, 1, ch), label: 'You' });
    G.cash(c, 520, F - 10, 130, 3, { a: ch, lit: 1 });
    G.headline(c, [['The cheap side', false]], 330, 84, ch, 1);
    G.ring(c, 330, F - 160, ramp(t, at('cheap') - .05, .9), 240);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
