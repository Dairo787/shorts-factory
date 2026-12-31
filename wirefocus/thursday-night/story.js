// WireFocus "Thursday Night" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: a week strip of seven day tiles under one budget meter ($100, example), drained by the weekend.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(5), L(9), L(11), L(12), G.dur + .5];
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // week strip: tiles with optional amount under each; lit[i] 0..1, amt[i] text, hi[i] 0..1 outline pulse
  function week(c, cx, y, lit, amt = [], { size = 104, gap = 16, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    DAYS.forEach((d, i) => {
      const x = cx + (i - 3) * (size + gap), k = clamp(lit[i] || 0);
      c.fillStyle = `rgba(255,255,255,${.05 + .85 * k})`; c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, k)})`; c.lineWidth = 3;
      if (k > .5) { c.shadowColor = '#fff'; c.shadowBlur = 20 * k; }
      c.beginPath(); c.roundRect(x - size / 2, y - size, size, size, 12); c.fill(); c.stroke(); c.shadowBlur = 0;
      c.font = `800 ${size * .38}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = k > .5 ? '#0a0a0a' : 'rgba(255,255,255,.6)'; c.fillText(d, x, y - size / 2);
      if (amt[i]) G.tag(c, x, y + 42, amt[i], 1, 22, '255,255,255');
    });
    c.restore();
  }
  // budget meter: horizontal bar, total width w = $100; spent 0..1+ (over 1 shown as a dashed overflow)
  function meter(c, x, y, w, spent, { a = 1, label = 'Week budget $100' } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const h = 54, left = clamp(1 - spent);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.stroke();
    if (left > 0) { c.fillStyle = 'rgba(255,255,255,.92)'; c.shadowColor = '#fff'; c.shadowBlur = 22; c.beginPath(); c.roundRect(x - w / 2 + 6, y - h / 2 + 6, (w - 12) * left, h - 12, (h - 12) / 2); c.fill(); c.shadowBlur = 0; }
    if (spent > 1) { const ow = Math.min(w * .9, (w - 12) * (spent - 1)); c.setLineDash([12, 10]); c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.roundRect(x - w / 2, y + h * .9, ow, h * .8, 10); c.stroke(); c.setLineDash([]); }
    G.tag(c, x, y - h / 2 - 22, label, 1, 22);
    c.restore();
  }
  const ex = (c, k = 1) => G.tag(c, 925, 205, 'Example', k, 20, '170,170,170');
  function bubble(c, x, y, text, k) {
    if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k * 2); c.translate(x, y); const s = G.back(k); c.scale(s, s);
    c.fillStyle = 'rgba(255,255,255,.94)'; c.shadowColor = '#fff'; c.shadowBlur = 24; c.beginPath(); c.roundRect(-110, -44, 220, 88, 30); c.fill();
    c.beginPath(); c.moveTo(-70, 40); c.lineTo(-96, 70); c.lineTo(-40, 40); c.fill(); c.shadowBlur = 0;
    c.font = '700 36px Inter'; c.fillStyle = '#0a0a0a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 2); c.restore();
  }
  const ITEMS = [['Dinner $35', 'dinner', 2, .35], ['Drinks $30', 'drinks', 1, .30], ['Ride $15', 'ride', 1, .15], ['Brunch $35', 'brunch', 1, .35], ['Delivery $25', 'delivery', 1, .25]];

  // S1 (L1-L2): Thursday night, the budget is winning: $40 in four days
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); ex(c, ramp(t, 1, .3));
    G.pawn(c, 250, F, 260, { lit: .9, label: 'You', labelA: ramp(t, .4, .3) });
    const kd = i => ramp(t, .1 + i * .25, .3);
    week(c, W / 2, 520, [kd(0), kd(1), kd(2), kd(3), 0, 0, 0], ['$10', '$10', '$10', '$10'].map((v, i) => ramp(t, at('forty') - .2, .3) > .5 ? v : ''));
    meter(c, W / 2, 760, 760, .4 * ramp(t, at('forty') - .2, .8));
    G.pill(c, 680, 1000, 'Winning', ramp(t, at('winning') - .1, .3) * (1 - ramp(t, at('careful') - .3, .3)), 28);
    G.pill(c, 680, 1000, 'Careful', ramp(t, at('careful') - .1, .3), 28, true);
  });

  // S2 (L3-L5): Friday text; dinner -> drinks -> ride; brunch, delivery; the meter drains and overflows
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); ex(c);
    let spent = .4;
    const kf = ramp(t, at('friday') - .1, .3), ks = ramp(t, at('saturday') - .1, .3), kn = ramp(t, at('sunday') - .1, .3);
    week(c, W / 2, 400, [1, 1, 1, 1, kf, ks, kn], [], { size: 92 });
    bubble(c, 300, 620, 'Dinner?', ramp(t, at('texts') - .1, .35) * (1 - ramp(t, at('drinks') - .3, .3)));
    ITEMS.forEach(([txt, w, n, v], i) => {
      const k = ramp(t, at(w, n) - .1, .35); spent += v * out(k); if (k <= 0) return;
      const col = i % 2, row = Math.floor(i / 2), x = col ? 760 : 440, y = 1080 - row * 110 - (i === 4 ? 0 : 0);
      c.save(); c.globalAlpha *= clamp(k * 2); G.box(c, i === 4 ? 600 : x, i === 4 ? 1080 - 2 * 110 : y, 260, 84, txt, { size: 24 }); c.restore();
    });
    meter(c, W / 2, 560, 760, spent, { a: 1 - ramp(t, at('texts') - .2, .3) * (1 - ramp(t, at('drinks') - .3, .3)) });
  });

  // S3 (L6-L9): weekend $140 vs four days $40 (more than 3x); $80 over; all after Thursday
  G.scene(S[2], S[3], (c, lt, t) => {
    ex(c);
    const y = 1080, h = 560, kw = out(ramp(t, at('weekend') - .1, 1.6)), k4 = out(ramp(t, at('weekend') + .5, 1.2));
    G.axis(c, 160, y, 760, h + 40, .6);
    G.bar(c, 360, y, 180, h * 40 / 140, k4, { top: '$40', under: 'Mon-Thu', lit: .6 });
    G.bar(c, 720, y, 180, h, kw, { top: '$140', under: 'Weekend' });
    G.pill(c, 540, 330, 'More than 3x', ramp(t, at('three') - .1, .3) * (1 - ramp(t, at('eighty') - .3, .3)), 28, true);
    G.pill(c, 540, 330, '$80 over budget', ramp(t, at('eighty') - .1, .3) * (1 - ramp(t, at('every') - .3, .3)), 28);
    G.pill(c, 540, 330, 'All after Thursday', ramp(t, at('every') - .1, .3), 28);
    G.ring(c, 720, y - h / 2, ramp(t, at('thursday', 2), 1), 260);
  });

  // S4 (L10-L11): a skipped coffee saves a few dollars; one unplanned weekend undoes it
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c); ex(c);
    const kc = ramp(t, at('coffee') - .2, .4), ku = ramp(t, at('unplanned') - .2, .4);
    // coffee cup
    c.save(); c.globalAlpha *= kc; c.strokeStyle = '#fff'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 20;
    c.beginPath(); c.moveTo(250, 900); c.lineTo(270, 1060); c.lineTo(350, 1060); c.lineTo(370, 900); c.closePath(); c.stroke();
    c.beginPath(); c.roundRect(236, 878, 148, 22, 8); c.stroke();
    c.beginPath(); c.arc(372, 975, 34, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.lineWidth = 3; for (const sx of [285, 335]) { c.beginPath(); c.moveTo(sx, 860); c.bezierCurveTo(sx - 14, 835, sx + 14, 815, sx, 790); c.stroke(); }
    c.restore();
    G.tag(c, 310, 1110, 'A few dollars', ramp(t, at('few') - .1, .3), 22, '255,255,255');
    G.cross(c, 310, 980, 90, ramp(t, at('saves') - .1, .5) * kc, .55);
    G.box(c, 720, 1080, 300, 420, 'Weekend', { a: ku, size: 30 });
    G.tag(c, 720, 1130, 'Unplanned', ku, 22);
    G.pill(c, 540, 420, 'A month of coffees', ramp(t, at('undo') - .1, .3), 28, true);
  });

  // S5 (L12): Friday morning: the weekend gets its own number before the first text
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c); ex(c);
    const kg = ramp(t, at('give') - .1, .4), kn = ramp(t, at('number') - .2, .4);
    G.spotlight(c, 250, F, .6);
    G.pawn(c, 250, F, 260, { lit: 1, label: 'You' });
    week(c, W / 2, 420, [1, 1, 1, 1, 1, kn, kn], [], { size: 92 });
    G.calendar(c, 700, 860, 300, 'FRI', { a: kg });
    G.tag(c, 700, 760, 'Morning', kg, 22, '255,255,255');
    G.pill(c, 700, 1080, 'Weekend: own number', kn, 26);
    bubble(c, 820, 560, 'Dinner?', ramp(t, at('text') - .1, .35) * .6);
  }, { push: .06 });

  // S6 (L13): still winning on Sunday
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c); ex(c);
    const kw = ramp(t, at('winning', 3) - .1, .35);
    G.spotlight(c, 250, F, 1);
    G.pawn(c, 250, F, 260, { lit: 1, label: 'You' });
    week(c, W / 2, 420, [1, 1, 1, 1, 1, 1, ramp(t, at('sunday', 3) - .2, .3)], [], { size: 92 });
    meter(c, W / 2, 560, 760, .8);
    G.tag(c, W / 2, 650, 'Still under budget', ramp(t, at('still') - .1, .4), 22, '255,255,255');
    G.headline(c, [['Still', false], ['winning', false]], 790, 104, kw);
    G.ring(c, 640, 790, ramp(t, at('sunday', 3), 1), 200);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
