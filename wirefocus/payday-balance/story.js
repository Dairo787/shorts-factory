// WireFocus "The Payday Balance" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: the $1,800 balance bar on payday, with the bills already waiting inside it; what is left becomes day tiles.
// All figures are example maths.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(10), L(11), G.dur + .5];
  const BILLS = [['Rent', 950, 'rent', 1], ['Car', 250, 'car', 1], ['Insurance', 120, 'insurance', 1], ['Phone', 60, 'phone', 1]];
  const ex = (c, k = 1) => G.tag(c, 930, 205, 'Example', k, 20, '170,170,170');

  // balance bar: x0..x0+w = $1,800; chunks = [{v, k (0..1 shown), gone (0..1)}], left part = free money
  function balance(c, x0, y, w, chunks, { a = 1, label = true } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const h = 92, px = v => w * v / 1800;
    let used = 0; for (const ch of chunks) used += ch.v * (1 - ch.gone);
    const free = 1800 - 1380, total = free + used, wf = px(total);
    c.fillStyle = 'rgba(255,255,255,.92)'; c.shadowColor = '#fff'; c.shadowBlur = 24; c.beginPath(); c.roundRect(x0, y - h / 2, wf, h, 14); c.fill(); c.shadowBlur = 0;
    // bill chunks sit at the right end of the bar, drawn dark with dashed outline as they are revealed
    let xr = x0 + wf;
    for (let i = chunks.length - 1; i >= 0; i--) { const ch = chunks[i], cw = px(ch.v * (1 - ch.gone)); xr -= cw; if (ch.k <= 0 || cw < 1) continue;
      c.save(); c.globalAlpha *= clamp(ch.k * 1.5); c.fillStyle = '#0b0b0b'; c.fillRect(xr + 3, y - h / 2 + 3, cw - 6, h - 6);
      c.setLineDash([10, 8]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.strokeRect(xr + 3, y - h / 2 + 3, cw - 6, h - 6); c.restore(); }
    if (label) G.tag(c, x0 + wf / 2, y - h / 2 - 24, 'Balance', 1, 22);
    c.restore();
  }
  // day tiles: n tiles in rows of 7, each labelled; gone[i] 0..1 crossed
  function days(c, cx, y, n, k, gone = [], { size = 104, gap = 16, text = '$30' } = {}) {
    for (let i = 0; i < n; i++) { const col = i % 7, row = Math.floor(i / 7), x = cx + (col - 3) * (size + gap), yy = y + row * (size + gap), ki = ramp(k, i * .05, .2);
      if (ki <= 0) continue; const g = clamp(gone[i] || 0); c.save(); c.globalAlpha *= clamp(ki * 2);
      c.fillStyle = `rgba(255,255,255,${.9 * (1 - g)})`; c.shadowColor = '#fff'; c.shadowBlur = 16 * (1 - g); c.beginPath(); c.roundRect(x - size / 2, yy - size / 2, size, size, 12); c.fill(); c.shadowBlur = 0;
      if (g > 0) { c.strokeStyle = `rgba(255,255,255,${.5 * g})`; c.lineWidth = 2; c.stroke(); }
      c.font = '700 30px Inter'; c.fillStyle = g > .5 ? 'rgba(255,255,255,.35)' : '#0a0a0a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, yy + 2); c.restore();
      if (g > 0) G.cross(c, x, yy, size * .3, g); }
  }

  // S1 (L1-L2): payday, the app shows $1,800; dinner out feels fine
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c);
    const kc = ease(ramp(t, 0, at('dollars') - .1)), kd = ramp(t, at('dinner') - .1, .35);
    const kp = ramp(t, 1.0, .4);
    G.spotlight(c, 300, F, .8 * kp);
    G.pawn(c, 300, F, 280, { lit: lerp(.2, 1, kp), a: lerp(.5, 1, kp), label: 'You', labelA: ramp(t, 1.0, .3) });
    G.phone(c, 720, 720, 540, { glowScreen: .6 + .4 * Math.sin(lt * 3) ** 2 });
    G.counter(c, 720, 700, lerp(0, 1800, kc), 62);
    G.tag(c, 720, 790, 'Payday', ramp(t, 1.0, .3), 22, '255,255,255');
    G.pill(c, 300, 760, 'Dinner out', kd, 30, true);
  });

  // S2 (L3-L6): the bills already waiting inside the balance; none has left yet, so it looks full
  G.scene(S[1], S[2], (c, lt, t) => {
    G.counter(c, W / 2, 380, 1800, 110, { label: 'What the app shows' });
    const chunks = BILLS.map(([, v, w, n]) => ({ v, k: ramp(t, at(w, n) - .1, .4), gone: 0 }));
    const kw = ramp(t, at('waiting') - .1, .4);
    balance(c, 110, 700, 860, chunks, { a: 1 });
    // labels under the chunks
    const px = v => 860 * v / 1800; let xr = 110 + 860;
    const lab = [[950, 'Rent $950', 0], [250, 'Car $250', 1], [120, 'Insurance $120', 2], [60, 'Phone $60', 3]];
    const xs = []; for (let i = 3; i >= 0; i--) { xr -= px(lab[i][0]); xs[i] = xr + px(lab[i][0]) / 2; }
    const ly = [820, 820, 900, 980];
    lab.forEach(([v, txt], i) => { const k = chunks[i].k; if (k <= 0) return;
      c.save(); c.globalAlpha *= k; c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xs[i], 760); c.lineTo(xs[i], ly[i] - 30); c.stroke(); c.restore();
      G.tag(c, i === 0 ? xs[i] : Math.min(xs[i], 900), ly[i], txt, k, 24, '255,255,255'); });
    G.pill(c, W / 2, 560, 'Already waiting', kw * (1 - ramp(t, at('none') - .2, .3)), 28, true);
    G.pill(c, W / 2, 1120, 'Not paid yet', ramp(t, at('none') - .1, .35), 30);
    G.tag(c, W / 2, 1230, 'So the balance still looks full', ramp(t, at('full') - .3, .3), 22);
  });

  // S3 (L7-L10): take them out: $1,800 shrinks to $420, fourteen days, $30 a day
  G.scene(S[2], S[3], (c, lt, t) => {
    const kt = ease(ramp(t, at('take', 2), at('twenty') - at('take', 2) + .3));
    const chunks = BILLS.map(([, v]) => ({ v, k: 1, gone: kt }));
    const kb = 1 - ramp(t, at('fourteen') - .3, .4);
    G.counter(c, W / 2, 380, lerp(1800, 420, kt), 110, { label: kt > .98 ? 'Free to spend' : 'Take out the bills' });
    balance(c, 110, 620, 860, chunks, { a: kb });
    const kd = ramp(t, at('fourteen') - .1, 1.2);
    days(c, W / 2, 650, 14, kd, [], { size: 104, gap: 18, text: ramp(t, at('thirty', 2) - .1, .3) > .5 ? '$30' : '' });
    G.tag(c, W / 2, 940, '14 days to the next paycheck', ramp(t, at('fourteen'), .3), 24, '255,255,255');
    G.pill(c, W / 2, 1100, '$420 ÷ 14 = $30 a day', ramp(t, at('thirty', 2) - .05, .3), 32);
    const kx = ramp(t, at('never') - .1, .35);
    if (kx > 0) { G.counter(c, 880, 385, 1800, 48, { a: .45 * kx }); G.cross(c, 880, 385, 60, ramp(t, at('never') + .15, .4), .8); }
  });

  // S4 (L11): a $60 dinner on payday eats two of those days
  G.scene(S[3], S[4], (c, lt, t) => {
    const ka = ramp(t, at('ate') - .1, .6);
    days(c, W / 2, 650, 14, 1, [ka, clamp(ka * 1.2 - .1)], { text: '$30' });
    G.box(c, W / 2, 470, 340, 110, 'Dinner $60', { lit: 1, size: 36, fill: true, a: ramp(t, at('dinner', 2) - .1, .35) });
    G.arrow(c, W / 2 - 120, 480, W / 2 - 300, 590, ramp(t, at('ate') - .2, .35), .8);
    G.pill(c, W / 2, 1100, '2 days gone', ramp(t, at('two') - .05, .3), 30, true);
  });

  // S5 (L12-L14): subtract the bills due before the next payday, divide by the days: the number the app never shows
  G.scene(S[4], S[5], (c, lt, t) => {
    const ks = ramp(t, at('subtract') - .1, .35), kv = ramp(t, at('divide') - .1, .35), kn = ramp(t, at('number', 2) - .1, .4);
    G.spotlight(c, 280, F, .5 + .5 * kn);
    G.floor(c);
    G.pawn(c, 280, F, 260, { lit: lerp(.75, 1, kn), label: 'You' });
    G.phone(c, 760, 860, 380, { glowScreen: .4 + .5 * kn });
    G.counter(c, 760, 840, 1800, 60, { a: 1 - kn });
    G.tag(c, 760, 910, 'Balance', 1 - kn, 20);
    G.pill(c, W / 2, 380, 'Balance − bills due', ks * (1 - kn), 32);
    G.pill(c, W / 2, 480, '÷ days to payday', kv * (1 - kn), 32, true);
    G.headline(c, [['$30', false], ['a day', true]], 440, 150, kn);
    G.counter(c, 760, 840, 30, 80, { a: kn }); G.tag(c, 760, 910, 'Per day', kn, 20);
    G.ring(c, 760, 860, ramp(t, at('show', 2) - .2, 1), 260);
  }, { push: .07 });

  G.overlay((c, t) => ex(c, ramp(t, 1.2, .3)));
  G.overlay((c, t) => G.captions(c, t));
})();
