// WireFocus "Twenty-Three Marks" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(8), L(9), L(14), G.dur + .5];   // S[5] = payoff line start (inside the last scene)

  // the central image: a wall of tally marks (top), the You pawn (left), a mirror (right), a dumbbell on the floor
  const PX = 330, PS = 280;                                    // pawn x, size
  const MX = 790, MW = 220, MH = 470;                          // mirror centre x, size (stands on the floor)
  const TX = 241, TY = 330, TH = 150, SP = 26, GW = 130;       // tally wall: left x, top y, mark height, spacing, group width
  const line = (c, lit, w = 6) => { c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 20 * lit; } };

  // n marks (fractional: the last one draws on); lit 0..1; hl = index lit brighter (or -1); wave = 0..1 marks light up left to right
  function tally(c, n, { lit = .7, a = 1, wave = -1, x0 = TX, y0 = TY, h = TH, sp = SP, gw = GW } = {}) {
    if (a <= 0 || n <= 0) return; c.save(); c.globalAlpha *= a;
    const full = Math.floor(n), part = n - full;
    for (let i = 0; i < Math.ceil(n); i++) {
      const k = i < full ? 1 : part, g = Math.floor(i / 5), j = i % 5, gx = x0 + g * gw;
      const l = wave >= 0 ? (i / 24 < wave ? 1 : lit) : lit;
      c.save(); line(c, l, h > 100 ? 7 : 4); c.beginPath();
      if (j < 4) { const x = gx + j * sp; c.moveTo(x, y0); c.lineTo(x, y0 + h * k); }
      else { const xa = gx - 14, ya = y0 + h * .82, xb = gx + 3 * sp + 14, yb = y0 + h * .18; c.moveTo(xa, ya); c.lineTo(lerp(xa, xb, k), lerp(ya, yb, k)); }
      c.stroke(); c.restore();
    }
    c.restore();
  }
  const you = (c, o = {}) => G.pawn(c, PX, F, PS, o);
  // the mirror: a tall frame on the floor with the pawn's reflection inside (lit = how much the reflection glows; s = its size)
  function mirror(c, { a = 1, lit = .25, s = 230, frame = .6 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, frame, 4); c.fillStyle = 'rgba(255,255,255,.03)';
    c.beginPath(); c.roundRect(MX - MW / 2, F - MH, MW, MH, MW / 2); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.beginPath(); c.roundRect(MX - MW / 2 + 6, F - MH + 6, MW - 12, MH - 12, MW / 2 - 6); c.clip();
    G.pawn(c, MX, F - 30, s, { lit }); c.restore();
  }
  // dumbbell: centre x,y, length s; lit
  function dumbbell(c, x, y, s, { lit = .7, a = 1, rot = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); line(c, lit, 7);
    c.beginPath(); c.moveTo(-s / 2, 0); c.lineTo(s / 2, 0); c.stroke(); c.fillStyle = '#050505';
    for (const sx of [-1, 1]) { c.beginPath(); c.roundRect(sx * s * .36 - 13, -s * .22, 26, s * .44, 6); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(sx * s * .5 - 9, -s * .15, 18, s * .3, 5); c.fill(); c.stroke(); }
    c.restore();
  }
  const DB = { x: PX + 190, y: F - 26 };                       // the dumbbell's spot on the floor

  // S1 (L01-L02): twenty-three marks on the wall, the mirror hasn't noticed; every evening: twenty reps with the same dumbbell, one more mark
  G.scene(S[0], S[1], (c, lt, t) => {
    const n = 22 + ramp(t, 0, .7);                             // mark 23 draws on at frame 0
    const mk = ramp(t, at('mark') - .3, .5);                   // L02 "one more mark": a ghost of mark 24 flickers in and away
    G.floor(c); you(c, { lit: .55, label: 'You', labelA: ramp(t, 1.0, .4) });
    tally(c, n, { lit: .75 });
    G.tag(c, W / 2, 255, 'Day 23', ramp(t, at('marks') - .2, .3), 26, '255,255,255');
    mirror(c, { lit: .22 });
    G.tag(c, MX, F - MH - 30, 'No change', ramp(t, at('noticed') - .2, .3), 22);
    const rep = Math.sin(clamp((t - at('twenty')) / (at('dumbbell', 1, true) - at('twenty') + .3)) * Math.PI * 4) ** 2;
    dumbbell(c, DB.x, DB.y - 70 * rep * ramp(t, at('twenty') - .2, .2) * (1 - ramp(t, at('mark') - .3, .3)), 110, { lit: .75 });
    G.pill(c, DB.x, 1290, '20 reps', ramp(t, at('twenty') - .1, .3) * (1 - ramp(t, at('mark') - .2, .25)), 28, true);
    if (mk > 0) { c.save(); c.globalAlpha *= .6 * Math.sin(mk * Math.PI); tally(c, 24, { lit: 1 }); c.restore(); }
  });

  // S2 (L03-L06): tonight the dumbbell stays on the floor; you scroll a new program with a before-and-after photo; "the wrong one"; week four feels like failing
  G.scene(S[1], S[2], (c, lt, t) => {
    const ph = ramp(t, at('floor') + .1, .4), card = ease(ramp(t, at('program') - .2, .5));
    const ba = ramp(t, at('dramatic') - .2, .4), wr = ramp(t, at('wrong') - .2, .3);
    const wk = ramp(t, at('week') - .2, .3), mirA = 1 - card;
    G.floor(c); you(c, { lit: .45 });
    tally(c, 23, { lit: lerp(.75, .4, ramp(t, at('nothing') - .3, .5)) });
    mirror(c, { lit: .2, a: Math.max(mirA, wk) });
    dumbbell(c, DB.x, DB.y, 110, { lit: .4 });
    G.tag(c, DB.x, 1290, 'Stays on the floor', ramp(t, at('floor') - .2, .3) * (1 - ramp(t, at('program') - .1, .3)), 22);
    G.phone(c, PX + 135, F - 165, 120, { a: ph, lit: .9, glowScreen: .4 + .6 * ph * (1 - wk) });
    // the program on the phone, blown up as a floating card
    if (card > 0 && wk < 1) {
      const a = card * (1 - wk), cx = 640, cy = 780, cw = 560, ch = 330; c.save(); c.globalAlpha *= a; line(c, .9, 4); c.fillStyle = '#060606';
      c.beginPath(); c.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 28); c.fill(); c.stroke(); c.shadowBlur = 0;
      G.tag(c, cx, cy - ch / 2 + 50, 'New program', 1, 24, '255,255,255');
      G.pawn(c, cx - 110, cy + ch / 2 - 30, 120, { lit: .3, a: ba }); G.pawn(c, cx + 110, cy + ch / 2 - 30, 160, { lit: 1, a: ba });
      G.tag(c, cx - 110, cy + ch / 2 - 156, 'Before', ba, 20); G.tag(c, cx + 110, cy + ch / 2 - 190, 'After', ba, 20, '255,255,255');
      G.arrow(c, cx - 40, cy + 20, cx + 30, cy + 20, ba, .8);
      c.restore();
      G.arrow(c, PX + 140, F - 240, cx - cw / 2 + 10, cy + 60, card * (1 - wk), .4);
    }
    G.pill(c, 540, 1290, 'Wrong program?', wr * (1 - wk), 28, true);
    G.calendar(c, 540, 700, 200, 'WK 4', { a: wk, lit: .8 });
    G.tag(c, 540, 860, 'Feels like failing', ramp(t, at('failing') - .2, .3), 26, '255,255,255');
  });

  // S3 (L07-L08): switch and the wall goes back to one mark; by next December twelve walls, none past twenty-three
  G.scene(S[2], S[3], (c, lt, t) => {
    const wipe = ease(ramp(t, at('goes') - .1, .5)), dec = ramp(t, at('december') - .3, .3);
    const g0 = at('twelve') - .2, g1 = at('none') + .1;          // the twelve walls appear one by one, each runs to 23 marks
    G.floor(c); you(c, { lit: .4 });
    tally(c, lerp(23, 1, wipe), { lit: .7, a: 1 - dec });
    G.pill(c, W / 2, 255, 'Switch', ramp(t, at('switch') - .1, .3) * (1 - dec), 28, true);
    mirror(c, { lit: .2, a: 1 - dec });
    G.phone(c, PX + 135, F - 165, 120, { lit: .9, glowScreen: .8 });
    G.tag(c, W / 2, 205, 'Next December', dec, 26, '255,255,255');
    for (let i = 0; i < 12; i++) {
      const k = ramp(t, lerp(g0, g1, i / 12), .5), col = i % 3, row = Math.floor(i / 3);
      const x0 = 120 + col * 300, y0 = 270 + row * 125;
      tally(c, 23 * ease(k), { lit: .6, a: clamp(k * 3), x0, y0, h: 60, sp: 10, gw: 50 });
      G.tag(c, x0 + 100, y0 + 92, 'Wall ' + (i + 1), clamp(k * 3) * .8, 16);
    }
    G.pill(c, W / 2, 1290, 'None past 23', ramp(t, at('past') - .2, .3), 28, true);
  });

  // S4 (L09, the turn): the change is made of evenings exactly this boring (each of the 23 marks lights up, left to right)
  G.scene(S[3], S[4], (c, lt, t) => {
    const wv = ramp(t, at('evenings') - .3, at('boring') - at('evenings') + .4);
    G.floor(c); you(c, { lit: .55 });
    tally(c, 23, { lit: .35, wave: wv * 23 / 24 + .001 });
    mirror(c, { lit: .2 + .15 * wv });
    dumbbell(c, DB.x, DB.y, 110, { lit: .6 });
    G.tag(c, W / 2, 255, 'Every boring evening counts', ramp(t, at('change') - .2, .3), 24, '255,255,255');
    G.ring(c, TX + 300, TY + TH / 2, ramp(t, at('boring') - .05, .8), 360);
  }, { push: .05 });

  // S5 (L10-L15, one continuous scene so the payoff does not crossfade): phone down; same dumbbell; same twenty reps;
  // let it be boring; draw mark twenty-four; then the payoff: one day the mirror notices, everyone calls it overnight
  G.scene(S[4], S[6], (c, lt, t) => {
    const k = ramp(t, at('phone') - .2, at('twentyfour') - at('phone') + .4);
    const dn = ease(ramp(t, at('down') - .2, .4)), up = ease(ramp(t, at('pick') - .1, .5));
    const r0 = at('do'), r1 = at('draw') - .15, reps = clamp((t - r0) / (r1 - r0)) * 20;
    const bob = t > r0 && t < r1 ? Math.sin((reps % 1) * Math.PI) : 0, drw = ramp(t, at('draw'), at('twentyfour', 1, true) - at('draw') + .1);
    const p0 = at('one', 4) - .1, pay = ramp(t, p0, .5);       // payoff starts on "One day"
    const more = ease(ramp(t, p0, at('notices') - p0 + .2)), nt = ramp(t, at('notices') - .2, .6), hk = ramp(t, at('overnight') - .15, .4);
    G.spotlight(c, PX, F, lerp(.2, 1, k));
    G.floor(c); you(c, { lit: lerp(.55, 1, k) });
    const wy = lerp(TY, TY + 150, hk);
    tally(c, 23 + drw, { lit: lerp(.6, .9, k), y0: wy });
    // the payoff: two more rows of smaller marks run in under the first (time passing), then the mirror lights up
    tally(c, 24 * more, { lit: .7, x0: TX + 40, y0: wy + 175, h: 70, sp: 13, gw: 80, a: pay });
    tally(c, 24 * clamp(more * 2 - 1), { lit: .6, x0: TX + 40, y0: wy + 265, h: 70, sp: 13, gw: 80, a: pay });
    mirror(c, { lit: lerp(.25, 1, nt), s: lerp(230, 260, nt), frame: lerp(.6, 1, nt) });
    G.phone(c, lerp(PX + 135, PX - 150, dn), lerp(F - 165, F - 30, dn), 120, { a: (1 - .6 * dn) * (1 - pay), lit: lerp(.9, .4, dn), glowScreen: .8 * (1 - dn) });
    const hx = lerp(DB.x, PX + 110, up), hy = lerp(DB.y, F - 140, up) - 90 * bob;
    dumbbell(c, hx, hy, 110, { lit: lerp(.6, 1, k), a: 1 - pay });
    G.counter(c, 540, 700, Math.floor(reps), 120, { prefix: '', a: ramp(t, r0 - .2, .3) * (1 - ramp(t, r1, .3)), label: 'Reps' });
    G.ring(c, TX + 4 * GW, TY + TH / 2, ramp(t, at('twentyfour') - .05, .8), 200);
    G.tag(c, W / 2, 255, 'Day 24', ramp(t, at('twentyfour') - .1, .3) * (1 - pay), 26, '255,255,255');
    G.ring(c, MX, F - MH / 2, ramp(t, at('notices') - .05, .9), 260);
    G.headline(c, [['Everyone calls it', true], ['overnight', false]], 330, 72, hk, 1);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
