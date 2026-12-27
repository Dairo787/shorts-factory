// WireFocus "One Line Short" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(5), L(6), L(7), L(11), G.dur + .5];

  const line = (c, lit, w = 4) => { c.strokeStyle = `rgba(255,255,255,${lerp(.25, 1, lit)})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 20 * lit; } };

  // a job listing card: four requirement rows; ticks = rows ticked (0..3, fractional draws on); last = 0..1 tick on the fourth row
  // pulse = glow on the empty fourth box; hot = 0..1 highlight of the fourth row (with a $ beside it)
  function listing(c, x, y, s, { ticks = 3, last = 0, pulse = 0, hot = 0, lit = .8, a = 1, rot = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s);
    const w = 380, h = 330; c.fillStyle = '#070707'; line(c, lit, 4 / s);
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 16); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = `rgba(255,255,255,${lerp(.4, .9, lit)})`; c.fillRect(-w / 2 + 30, -h / 2 + 30, 150, 14);
    c.font = `700 18px Inter`; c.letterSpacing = '3px'; c.textAlign = 'right'; c.fillText('JOB', w / 2 - 30, -h / 2 + 44); c.letterSpacing = '0px';
    for (let i = 0; i < 4; i++) {
      const ry = -h / 2 + 100 + i * 56, bx = -w / 2 + 30;
      const isLast = i === 3, tk = isLast ? last : clamp(ticks - i);
      if (isLast && hot > 0) { c.fillStyle = `rgba(255,255,255,${.12 * hot})`; c.beginPath(); c.roundRect(bx - 12, ry - 8, w - 36, 52, 10); c.fill(); }
      line(c, isLast ? Math.max(lit, pulse, hot) : lit, 3 / s); c.strokeRect(bx, ry, 34, 34); c.shadowBlur = 0;
      if (isLast && pulse > 0) { c.strokeStyle = `rgba(255,255,255,${.5 * pulse})`; c.lineWidth = 2; c.strokeRect(bx - 6, ry - 6, 46, 46); }
      c.fillStyle = `rgba(255,255,255,${isLast ? lerp(.35, 1, Math.max(hot, last)) : .45})`; c.fillRect(bx + 56, ry + 13, isLast ? 200 : 230 - i * 30, 9);
      if (tk > 0) { line(c, 1, 5 / s); c.beginPath(); const p1 = clamp(tk * 2), p2 = clamp(tk * 2 - 1);
        c.moveTo(bx + 6, ry + 18); c.lineTo(lerp(bx + 6, bx + 15, p1), lerp(ry + 18, ry + 28, p1)); if (p2 > 0) c.lineTo(lerp(bx + 15, bx + 32, p2), lerp(ry + 28, ry + 2, p2)); c.stroke(); c.shadowBlur = 0; }
      if (isLast && hot > 0) { c.globalAlpha *= 1; c.font = `800 40px "Inter Tight"`; c.textAlign = 'center'; c.fillStyle = `rgba(255,255,255,${hot})`; c.shadowColor = '#fff'; c.shadowBlur = 24 * hot; c.fillText('$', w / 2 - 40, ry + 32); c.shadowBlur = 0; }
    }
    c.restore();
  }
  // the course player: a screen with a play mark and a progress bar; p = 0..1 progress; label under the bar
  function player(c, x, y, { p = .08, lit = .7, a = 1, label = '4:00', glow = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const w = 380, h = 230;
    if (glow > 0) { const g = c.createRadialGradient(x, y, 0, x, y, 360); g.addColorStop(0, `rgba(255,255,255,${.25 * glow})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 360, y - 360, 720, 720); }
    c.fillStyle = '#070707'; line(c, lit, 4); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 14); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = `rgba(255,255,255,${lerp(.4, 1, lit)})`; c.beginPath(); c.moveTo(x - 22, y - 34); c.lineTo(x + 32, y); c.lineTo(x - 22, y + 34); c.closePath(); c.fill();
    const bx = x - w / 2, by = y + h / 2 + 30; c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(bx, by, w, 8);
    c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 16; c.fillRect(bx, by, w * p, 8); c.beginPath(); c.arc(bx + w * p, by + 4, 11, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    if (label) G.tag(c, bx + w * p, by + 46, label, 1, 20, '255,255,255');
    c.restore();
  }
  function envelope(c, x, y, s, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, .9, 3); c.fillStyle = '#070707';
    c.beginPath(); c.roundRect(x - s / 2, y - s * .32, s, s * .64, 6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - s / 2, y - s * .32); c.lineTo(x, y + s * .05); c.lineTo(x + s / 2, y - s * .32); c.stroke(); c.restore();
  }
  const PX = 210;

  // S1 (L01-L02): five saved listings fan out; every line ticked except one
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c, .5);
    G.pawn(c, PX, F, 260, { lit: .55, label: 'You', labelA: ramp(t, 1, .4) });
    const tk = 3 * ease(ramp(t, at('check') - .1, at('except') - at('check')));
    for (let i = 4; i >= 0; i--) {
      const k = out(ramp(t, .05 + i * .22, .45)), top = i === 0;
      listing(c, 640 + (i - 2) * 26 * k, 700 - (4 - i) * 18 * k, .95, { a: k * (top ? 1 : .55), rot: (i - 2) * .05 * k, ticks: top ? tk : 3, lit: top ? .85 : .4,
        pulse: top ? .5 + .5 * Math.sin(t * 6) : 0, hot: top ? ramp(t, at('except') - .1, .4) * .6 : 0 });
    }
    G.tag(c, 640, 430, '5 saved jobs', ramp(t, at('saved') - .2, .3), 22, '255,255,255');
    G.pill(c, 640, 1000, 'One thing you can\'t do', ramp(t, at('thing') - .2, .3) * (1 - ramp(t, at('check') - .3, .3)), 26, true);
    G.pill(c, 640, 1000, 'Except that one', ramp(t, at('except') - .15, .3), 26);
  });

  // S2 (L03-L05): the free course bookmarked since March, stuck at minute four; "the weekend"; apply anyway, someone else gets the call
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c, .5);
    G.pawn(c, PX, F, 260, { lit: .5 });
    const op = ramp(t, at('open') - .1, .3), pr = lerp(0, .08, ease(ramp(t, at('watch') - .05, at('minutes') - at('watch') + .3)));
    const ap = ramp(t, at('apply') - .1, .3), env = ease(ramp(t, at('apply'), .9)), back = ease(ramp(t, at('someone') - .1, .7));
    player(c, 600, 560, { p: pr, lit: lerp(.5, .9, op), label: pr > .01 ? '4:00' : '', a: 1 - .6 * ap });
    G.tag(c, 600, 400, 'Free course · saved last summer', ramp(t, at('free') - .2, .3) * (1 - .6 * ap), 20, '255,255,255');
    G.pill(c, 600, 820, 'Rest: "the weekend"', ramp(t, at('weekend') - .25, .3) * (1 - ap), 26, true);
    // the application goes out to the right and the reply comes back
    if (ap > 0) {
      envelope(c, lerp(330, 900, env), lerp(900, 760, env), 110, ap * (1 - ramp(env, .85, .15)));
      G.box(c, 760, 1030, 300, 80, 'Someone else', { lit: 1, a: back, size: 24 });
      G.tag(c, 760, 1080, 'got the call', back, 18);
    }
  });

  // S3 (L06, cost): a year of months turns; the course is still stuck at minute four
  G.scene(S[2], S[3], (c, lt, t) => {
    const t0 = S[2], M = ['JUL', 'SEP', 'NOV', 'JAN', 'MAR', 'MAY', 'JUL'], mi = Math.min(6, Math.floor(clamp((t - t0) / (at('still') - t0 + .2)) * 7));
    G.floor(c, .5);
    G.pawn(c, PX, F, 260, { lit: .4 });
    G.calendar(c, 640, 320, 170, M[mi], { lit: .8 });
    G.tag(c, 640, 205, 'A year later', ramp(t, at('year') - .2, .3), 22, '255,255,255');
    player(c, 600, 560, { p: .08, lit: .5, label: '4:00' });
    G.pill(c, 640, 1040, 'Still at minute four', ramp(t, at('stuck') - .2, .3), 26, true);
  });

  // S4 (L07, the turn): the listing already says what gets paid; the empty line lights with a $
  G.scene(S[3], S[4], (c, lt, t) => {
    const hk = ramp(t, at('paid') - .25, .4);
    G.floor(c, .5);
    G.pawn(c, PX, F, 260, { lit: lerp(.45, .75, hk) });
    listing(c, 620, 660, 1.2, { ticks: 3, hot: lerp(.4, 1, hk), pulse: hk });
    G.ring(c, 620 + 160 * 1.2, 660 + (-165 + 100 + 3 * 56 + 17) * 1.2, ramp(t, at('paid') - .05, .9), 200);
    G.pill(c, 620, 1030, 'What gets paid', hk * (1 - ramp(t, S[4] - .4, .3)), 28);
  }, { push: .05 });

  // S5 (L08-L11, push): pick the line; open at minute four; sit through the boring part to the end
  G.scene(S[4], S[5], (c, lt, t) => {
    const k = ramp(t, S[4], S[5] - S[4]), pk = ramp(t, at('stop') - .1, .3), op = ramp(t, at('start') - .1, .3);
    const pr = lerp(.08, 1, ease(ramp(t, at('sit') - .1, at('part', 1, true) - at('sit') + .5))), walk = ease(ramp(t, at('start') - .2, 1.2));
    G.spotlight(c, lerp(PX, 330, walk), F, lerp(.2, 1, k));
    G.floor(c, .6);
    listing(c, 820, 380, .55, { ticks: 3, hot: pk, pulse: pk, a: 1 });
    player(c, 640, 690, { p: pr, lit: lerp(.6, 1, op), glow: op * lerp(.3, 1, pr), label: pr < .1 ? '4:00' : pr > .97 ? 'Done' : 'The boring part' });
    G.pawn(c, lerp(PX, 330, walk), F, 260, { lit: lerp(.55, 1, k) });
    G.pill(c, 640, 1060, 'Not "the weekend"', pk * (1 - ramp(t, at('start') - .3, .3)), 28, true);
    G.pill(c, 640, 1060, 'Tonight', ramp(t, at('tonight') - .2, .3) * (1 - ramp(t, at('thats') - .3, .3)), 28);
    G.pill(c, 640, 1060, 'What they pay for', ramp(t, at('thats') - .05, .3), 28);
    G.ring(c, 640 + 190, 690 + 149, ramp(t, at('part', 1, true) + .3, .8), 160);
  }, { push: .07 });

  // S6 (L12, payoff): the next listing asks for it; the last box ticks; you're the one who can
  G.scene(S[5], S[6], (c, lt, t) => {
    const lk = ease(ramp(t, at('can') - .3, .5)), hk = ramp(t, at('can') - .2, .4);
    G.spotlight(c, 640, F, 1);
    G.floor(c, .6);
    G.pawn(c, 330, F, 260, { lit: 1, label: 'You' });
    listing(c, 680, 760, 1, { ticks: 3, last: lk, hot: lerp(.6, 1, lk), lit: 1 });
    G.tag(c, 680, 540, 'Next listing', ramp(t, at('next') - .2, .3), 22, '255,255,255');
    G.headline(c, [['You\'re the one', true], ['who can', false]], 330, 90, hk, 1);
    G.ring(c, 680 - 155, 760 + 2 * 56 + 17 - 65, ramp(t, at('can') - .05, .9), 200);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
