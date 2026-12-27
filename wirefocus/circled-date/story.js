// WireFocus "The Circled Date" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: a calendar page with January first circled, and the leftover December days in front of it.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(5), L(7), L(8), L(13), G.dur + .5];
  const DAYS = ['27', '28', '29', '30', '31'];

  // hand-drawn ring around a point; p 0..1 drawn, a alpha, lit 0..1
  function inkRing(c, x, y, r, p, { a = 1, lit = 1, lw = 6 } = {}) {
    if (p <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.lineWidth = lw; c.lineCap = 'round';
    c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 24; }
    c.beginPath(); const n = 60;
    for (let i = 0; i <= n * p * 1.08; i++) { const u = i / n, an = -2.2 + u * Math.PI * 2, rr = r * (1 + .06 * Math.sin(u * 9)) * (1 + .05 * u);
      const px = x + Math.cos(an) * rr * 1.12, py = y + Math.sin(an) * rr * .9; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); c.restore();
  }
  // calendar page with a month line and a big day
  function page(c, x, y, s, day, { a = 1, lit = 1, month = 'January' } = {}) {
    if (a <= 0) return; G.calendar(c, x, y, s, day, { a, lit });
    G.tag(c, x, y - s * .3, month, a * lerp(.5, 1, lit), Math.round(s * .07), '255,255,255');
  }
  // the leftover December days: tiles lit 0..1 each, tick when > .9
  function tiles(c, cx, y, litArr, { a = 1, size = 96, gap = 18 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    DAYS.forEach((d, i) => {
      const x = cx + (i - 2) * (size + gap), k = litArr[i] || 0;
      c.fillStyle = `rgba(255,255,255,${.05 + .85 * k})`; c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, k)})`; c.lineWidth = 3;
      if (k > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22 * k; }
      c.beginPath(); c.roundRect(x - size / 2, y - size, size, size, 12); c.fill(); c.stroke(); c.shadowBlur = 0;
      c.font = `800 ${size * .38}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = k > .5 ? '#0a0a0a' : 'rgba(255,255,255,.55)'; c.fillText(d, x, y - size / 2);
    });
    G.tag(c, cx, y + 44, 'December', 1, 22);
    c.restore();
  }
  // a list card "Next year" with lines; written 0..n (fractional for the line being written); hi = highlighted index; tick[i] 0..1
  function list(c, x, y, w, items, written, { hi = -1, hiK = 0, tick = [], a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const lh = 78, h = 110 + lh * items.length;
    c.fillStyle = '#060606'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.shadowColor = '#fff'; c.shadowBlur = 16;
    c.beginPath(); c.roundRect(x - w / 2, y, w, h, 16); c.fill(); c.stroke(); c.shadowBlur = 0;
    G.tag(c, x, y + 56, 'Next year', 1, 24, '255,255,255');
    items.forEach((it, i) => {
      const k = clamp(written - i); if (k <= 0) return; const yy = y + 120 + i * lh;
      if (i === hi && hiK > 0) { c.fillStyle = `rgba(255,255,255,${.9 * hiK})`; c.beginPath(); c.roundRect(x - w / 2 + 20, yy - 6, w - 40, lh - 14, 10); c.fill(); }
      c.save(); c.beginPath(); c.rect(x - w / 2 + 30, yy - 10, (w - 60) * k, lh); c.clip();
      c.font = `600 34px Inter`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = i === hi && hiK > .5 ? '#0a0a0a' : '#eee';
      c.fillText((tick[i] > .5 ? '✓ ' : '•  ') + it, x - w / 2 + 40, yy + 8); c.restore();
    });
    c.restore();
  }
  function takeout(c, x, y, s, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = '#fff'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 20; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - s * .5, y - s); c.lineTo(x + s * .5, y - s); c.lineTo(x + s * .38, y); c.lineTo(x - s * .38, y); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(x - s * .5, y - s); c.lineTo(x - s * .3, y - s * 1.25); c.lineTo(x + s * .3, y - s * 1.25); c.lineTo(x + s * .5, y - s); c.stroke();
    c.beginPath(); c.arc(x, y - s * 1.25, s * .22, Math.PI, 0); c.stroke(); c.restore();
  }

  // S1 (L1-L2): January first circled; the rest of December is a free pass
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 230, F, 250, { lit: .8, label: 'You', labelA: ramp(t, .5, .3) });
    page(c, 680, 560, 400, '1');
    inkRing(c, 680, 608, 120, out(ramp(t, at('circled') - .3, 1.1)));
    const kp = ramp(t, at('free') - .15, .4);
    tiles(c, 640, 1010, [0, 0, 0, 0, 0], { a: ramp(t, at('rest') - .2, .4) });
    G.pill(c, 640, 1120, 'Free pass', kp, 28, true);
  });

  // S2 (L3-L5): takeout because the diet starts on the first; the idea goes on next year's list; it feels like progress
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c);
    G.pawn(c, 230, F, 250, { lit: .7, label: 'You' });
    const kt = ramp(t, at('takeout') - .2, .4) * (1 - ramp(t, at('business') - .3, .4));
    takeout(c, 640, 900, 200, kt);
    G.pill(c, 640, 1010, 'Diet starts Jan 1', ramp(t, at('diet') - .1, .3) * kt, 26, true);
    const kl = ramp(t, at('business') - .3, .4);
    const wr = 1 + ease(ramp(t, at('idea') - .1, at('handwriting', 1, true) - at('idea') + .1));
    list(c, 620, 420, 560, ['Diet', 'Business idea'], wr, { a: kl });
    page(c, 860, 1000, 180, '1', { a: kl * .8, lit: .5 });
    inkRing(c, 860, 1022, 54, 1, { a: kl * .8, lit: .5, lw: 4 });
    G.pill(c, 560, 760, 'Feels like progress', ramp(t, at('progress') - .1, .3), 28);
  });

  // S3 (L6-L7): last January had a circle too; three weeks in, just ink
  G.scene(S[2], S[3], (c, lt, t) => {
    G.tag(c, W / 2, 330, 'Last year', 1, 28, '255,255,255');
    const k3 = ramp(t, at('three') - .1, .6);
    page(c, W / 2, 720, 460, k3 > .5 ? '22' : '1', { lit: lerp(1, .35, k3) });
    inkRing(c, W / 2, 775, 140, 1, { lit: lerp(1, .2, k3), a: lerp(1, .6, k3) });
    G.pill(c, W / 2, 1100, 'Three weeks in', k3, 28, true);
    G.tag(c, W / 2, 1200, 'Nothing started', ramp(t, at('ink') - .1, .4), 24);
  });

  // S4 (L8): an ordinary morning with a nicer number: the ring slides off the page
  G.scene(S[3], S[4], (c, lt, t) => {
    G.floor(c);
    const kd = ease(ramp(t, at('ordinary') - .2, 1.2));
    page(c, W / 2, 640, 460, '1', { lit: 1 });
    inkRing(c, W / 2, 695 + kd * 420, 140, 1, { a: 1 - kd * .8, lit: 1 - kd * .7 });
    G.pill(c, W / 2, 330, 'Just a nicer number', ramp(t, at('nicer') - .1, .3), 28, true);
  });

  // S5 (L9-L13): pick one line; finish it before dinner; today; tomorrow the next; every December day counts
  G.scene(S[4], S[5], (c, lt, t) => {
    G.floor(c);
    const build = ramp(t, S[4], S[5] - S[4]);
    G.spotlight(c, 230, F, .3 + build * .7);
    G.pawn(c, 230, F, 250, { lit: lerp(.75, 1, build), label: 'You' });
    const hiK = ramp(t, at('pick') - .1, .3), t1 = ramp(t, at('today') - .1, .3), t2 = ramp(t, at('next', 3) - .1, .3);
    list(c, 640, 300, 560, ['Business idea', 'Step 1', 'Step 2'], 1 + ramp(t, at('finish') - .3, .4) + t2, { hi: t2 > .5 ? 2 : (t1 > .5 || ramp(t, at('finish') - .3, .4) > .5 ? 1 : 0), hiK, tick: [0, t1, t2 > .9 ? 1 : 0] });
    G.pill(c, 640, 690, 'Before dinner', ramp(t, at('dinner') - .1, .3) * (1 - t1), 26, true);
    const kc = ramp(t, at('counts') - .6, .8);
    tiles(c, 640, 1010, [t1, t2, kc, kc, kc]);
    G.pill(c, 640, 1120, 'Today', t1 * (1 - t2), 26);
    G.pill(c, 640, 1120, 'Every day counts', kc, 26);
  }, { push: .08 });

  // S6 (L14): January first arrives, and you've already started
  G.scene(S[5], S[6], (c, lt, t) => {
    G.floor(c);
    const ks = ramp(t, at('started') - .1, .35);
    G.spotlight(c, 230, F, 1);
    G.pawn(c, 230, F, 250, { lit: 1, label: 'You' });
    tiles(c, 640, 1010, [1, 1, 1, 1, 1]);
    page(c, 680, 680, 300, '1');
    inkRing(c, 680, 716, 90, 1, { lw: 5 });
    G.headline(c, [['Already', false], ['started', false]], 300, 96, ks);
    G.ring(c, 680, 716, ramp(t, at('started'), 1), 300);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
