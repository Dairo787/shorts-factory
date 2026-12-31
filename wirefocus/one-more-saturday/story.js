// WireFocus "One More Saturday" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: a week of glowing hour blocks being sold, and one price tag ("$ / hour") that never moves until the push.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(5), L(7), L(8), L(14), G.dur + .5];
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // pawn with one arm raised (k 0..1 = down..up)
  function armUp(c, x, y, s, k, lit = 1) {
    if (k <= 0) return; c.save(); const by = y - s * .62, bw = s * .26;
    const sx = x + bw * .7, sy = by + s * .12, hx = lerp(sx + 40, sx + 70, k), hy = lerp(sy + 90, by - s * .42, out(k));
    c.strokeStyle = `rgba(255,255,255,${lerp(.4, 1, lit)})`; c.lineWidth = s * .075; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 24 * lit;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(hx, hy, s * .055, 0, Math.PI * 2); c.fill(); c.restore();
  }
  // price tag shape with text; rise 0..1 shows an up arrow beside it
  function priceTag(c, x, y, s, { a = 1, lit = 1, text = '$ / hour', rise = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const w = s, h = s * .42;
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round'; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 24 * lit; }
    c.fillStyle = '#060606';
    c.beginPath(); c.moveTo(x - w / 2 + h * .45, y - h / 2); c.lineTo(x + w / 2, y - h / 2); c.lineTo(x + w / 2, y + h / 2); c.lineTo(x - w / 2 + h * .45, y + h / 2); c.lineTo(x - w / 2, y); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(x - w / 2 + h * .42, y, h * .1, 0, Math.PI * 2); c.stroke(); c.shadowBlur = 0;
    c.font = `800 ${Math.round(h * .34)}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(255,255,255,${lerp(.5, 1, lit)})`;
    c.fillText(text.toUpperCase(), x + h * .35, y + 2); c.restore();
    if (rise > 0) G.arrow(c, x + w / 2 + 50, y + h * .9, x + w / 2 + 50, y - h * 1.6, rise, a);
  }
  // the week: 7 columns x rows of hour blocks; fill(col,row) 0..1 lit
  function week(c, cx, by, cell, rows, fill, { a = 1, labels = true } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const gap = cell * .22, step = cell + gap;
    for (let i = 0; i < 7; i++) {
      const x = cx + (i - 3) * step;
      for (let r = 0; r < rows; r++) {
        const k = clamp(fill(i, r)), y = by - r * step;
        c.strokeStyle = `rgba(255,255,255,${lerp(.18, .9, k)})`; c.lineWidth = 2; c.fillStyle = `rgba(255,255,255,${.04 + .8 * k})`;
        if (k > .5) { c.shadowColor = '#fff'; c.shadowBlur = 16 * k; }
        c.beginPath(); c.roundRect(x - cell / 2, y - cell, cell, cell, 6); c.fill(); c.stroke(); c.shadowBlur = 0;
      }
      if (labels) G.tag(c, x, by + 40, DAYS[i], 1, 22, i >= 5 ? '255,255,255' : '170,170,170');
    }
    c.restore();
  }
  const WORK = 5, ROWS = 9;                               // weekday work rows; total rows incl. spare hours
  const weekdays = (i, r) => (i < 5 && r < WORK ? 1 : 0);
  function box2(c, x, y, txt, k) { if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k * 2); c.translate(x, y); c.scale(G.back(k), G.back(k)); G.box(c, 0, 0, 200, 70, txt, { size: 24 }); c.restore(); }

  // S1 (L1-L2): who can cover Saturday? your hand goes up first; more hours is the only raise you know
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    const ku = out(ramp(t, at('hand') - .5, .45));
    G.pawn(c, 300, F, 300, { lit: .9, label: 'You', labelA: ramp(t, .4, .3) });
    armUp(c, 300, F, 300, Math.max(.15 + ramp(t, 0, .4) * .3, ku), .9);
    G.pill(c, W / 2 + 40, 380, 'Who can cover Saturday?', ramp(t, .05, .3), 30, true);
    const kb = ramp(t, at('hours') - .2, .4);
    for (let i = 0; i < 4; i++) { const k = ramp(t, at('hours') - .2 + i * .35, .3); if (k <= 0) continue;
      c.save(); c.globalAlpha *= k; G.box(c, 720, F - 10 - i * 96 - (1 - out(k)) * 60, 170, 80, '+1 hour', { size: 22 }); c.restore(); }
    G.tag(c, 720, 640, 'The only raise you know', ramp(t, at('raise') - .1, .4), 24, '255,255,255');
    void kb;
  });

  // S2 (L3-L5): same desk, same rate; rent up -> a Saturday; tires -> a Sunday
  G.scene(S[1], S[2], (c, lt, t) => {
    const ks = out(ramp(t, at('saturday', 2) - .1, .7)), kn = out(ramp(t, at('sunday') - .1, .7));
    week(c, W / 2, 1060, 92, WORK, (i, r) => weekdays(i, r) + (i === 5 ? ks * 1.2 - r * .04 : 0) + (i === 6 ? kn * 1.2 - r * .04 : 0));
    priceTag(c, W / 2, 330, 300, { lit: .7 });
    G.pill(c, W / 2, 450, '2 years · same rate', ramp(t, at('moved') - .15, .3) * (1 - ramp(t, at('rent') - .3, .3)), 26, true);
    box2(c, 300, 492, 'Rent ↑', ramp(t, at('rent') - .1, .35) * (1 - ramp(t, at('tires') - .3, .3)));
    box2(c, 780, 492, 'Tires', ramp(t, at('tires') - .1, .35));
  });

  // S3 (L6-L7): 168 hours a week, the spare ones sold; a year on, still selling the same hour
  G.scene(S[2], S[3], (c, lt, t) => {
    const kp = ramp(t, at('spare') - .3, 1.4), ky = ramp(t, at('year') - .2, .5);
    week(c, W / 2, 1100, 60, ROWS, (i, r) => (r < WORK ? 1 : clamp(kp * 6 - (r - WORK) * 1.2 - i * .25)) * lerp(1, .55, ky));
    G.counter(c, W / 2, 250, 168, 110, { prefix: '', label: 'Hours in a week', a: ramp(t, at('week') - .2, .4) });
    G.pill(c, 830, 1215, 'Sold', ramp(t, at('sold') - .1, .3), 28);
    G.pill(c, 250, 1215, 'A year later', ky, 26, true);
    priceTag(c, W / 2, 1320, 220, { lit: .55, a: ramp(t, at('same', 2) - .3, .3) });
  });

  // S4 (L8): the turn - stop raising the number of hours; raise the price
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c);
    const kn = ramp(t, at('number') - .2, .4), kp = ramp(t, at('price') - .15, .35);
    for (let i = 0; i < 6; i++) { c.save(); c.globalAlpha *= clamp(kn * 3 - i * .4) * lerp(1, .35, kp); G.box(c, 280, F - 10 - i * 92, 170, 80, '1 hour', { size: 22, lit: .6 }); c.restore(); }
    G.tag(c, 280, 580, 'More hours', kn * lerp(1, .4, kp), 24);
    G.cross(c, 280, F - 290, 70, ramp(t, at('price') - .1, .4), .8);
    priceTag(c, 720, 760, 320, { a: kp, lit: 1, rise: ramp(t, at('price'), .6) });
    G.pill(c, 720, 1000, 'Raise the price', kp, 30);
    G.ring(c, 720, 760, ramp(t, at('price'), 1), 280);
  }, { push: .06 });

  // S5 (L9-L14): take one hour back; one skill; tonight; badly; again; until your hour is worth more
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c);
    const build = ramp(t, S[4], S[5] - S[4]);
    G.spotlight(c, 260, F, .25 + .75 * build);
    G.pawn(c, 260, F, 280, { lit: lerp(.7, 1, build), label: 'You' });
    const kw = ramp(t, at('good') - .1, .4);
    week(c, 680, 660, 40, ROWS, (i, r) => (i === 5 && r === ROWS - 1 ? 1 - ramp(t, at('take') - .1, .3) : 1) * .55, { a: 1 - kw, labels: false });
    // the hour taken back flies from the grid to a spot in front of you
    const kf = ease(ramp(t, at('take'), .9)), bx = lerp(680 + 2 * 48.8, 600, kf), byy = lerp(660 - (ROWS - 1) * 48.8, F - 10, kf);
    G.box(c, bx, byy, 220, 90, ramp(t, at('skill') - .2, .3) > .5 ? 'Skill · 1 hour' : '1 hour', { size: 22, lit: 1 });
    // practice reps: dots that wobble when bad and steady as you improve
    const reps = [at('practice'), at('badly'), at('tomorrow'), at('good')];
    reps.forEach((rt, i) => { const k = ramp(t, rt - .1, .3); if (k <= 0) return; const q = [.35, .45, .7, 1][i];
      const x = 480 + i * 110, y = 820 + Math.sin(t * 9 + i) * 10 * (1 - q);
      c.save(); c.globalAlpha *= k; c.fillStyle = `rgba(255,255,255,${q})`; c.shadowColor = '#fff'; c.shadowBlur = 20 * q; c.beginPath(); c.arc(x, y, 18 + 10 * q, 0, Math.PI * 2); c.fill(); c.restore(); });
    G.tag(c, 645, 900, 'Practice', ramp(t, at('practice') - .1, .3), 22);
    G.pill(c, 645, 740, 'Tonight', ramp(t, at('tonight') - .1, .3) * (1 - ramp(t, at('badly') - .2, .3)), 26, true);
    G.pill(c, 645, 740, 'Badly at first', ramp(t, at('badly') - .1, .3) * (1 - ramp(t, at('tomorrow') - .2, .3)), 26, true);
    G.pill(c, 645, 740, 'Less badly', ramp(t, at('tomorrow') - .1, .3) * (1 - ramp(t, at('good') - .2, .3)), 26, true);
    priceTag(c, 640, 480, 280, { a: kw, lit: 1, rise: ramp(t, at('worth') - .2, .6) });
    G.ring(c, 640, 480, ramp(t, at('worth'), 1), 240);
  }, { push: .08 });

  // S6 (L15): one Friday, the same question, and your hand stays down
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    const kd = ramp(t, at('down') - .1, .35);
    G.spotlight(c, 300, F, 1);
    G.pawn(c, 300, F, 300, { lit: 1, label: 'You' });
    G.pill(c, W / 2 + 40, 380, 'Who can cover Saturday?', ramp(t, at('friday') - .1, .3) * (1 - kd * .6), 30, true);
    priceTag(c, 740, 1000, 260, { lit: 1, rise: 1 });
    G.headline(c, [['Hand', false], ['stays down', false]], 640, 104, kd);
    G.ring(c, 300, F - 200, ramp(t, at('down'), 1), 300);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
