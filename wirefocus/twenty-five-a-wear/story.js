// WireFocus "Twenty-Five Dollars a Wear" (glow-figure engine). Times anchored to narration lines (0-based) and words.
// Central image: two jackets on hangers with the same $150 tag; the price is split into wears. All figures are example maths.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(1), L(2), L(4), L(8), L(9), L(10), G.dur + .5];

  // jacket outline centred at x, y (y = chest), width s. style 'trend' has two bold chevrons; fill dark so it reads on a lit pawn
  function jacket(c, x, y, s, { a = 1, lit = 1, style = 'plain', fill = '#070707' } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y);
    const P = [[-.15, -.55], [-.42, -.45], [-.62, .28], [-.46, .31], [-.34, -.12], [-.34, .52], [.34, .52], [.34, -.12], [.46, .31], [.62, .28], [.42, -.45], [.15, -.55], [0, -.36]];
    c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s))); c.closePath();
    c.fillStyle = fill; c.fill();
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = Math.max(3, s * .018); c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22 * lit; } c.stroke();
    c.beginPath(); c.moveTo(0, -.36 * s); c.lineTo(0, .52 * s); c.stroke();
    if (style === 'trend') {
      c.lineWidth = s * .05; c.strokeStyle = `rgba(255,255,255,${lerp(.3, .9, lit)})`;
      for (const dy of [-.05, .14]) { c.beginPath(); c.moveTo(-.34 * s, (dy - .08) * s); c.lineTo(0, dy * s + .06 * s); c.lineTo(.34 * s, (dy - .08) * s); c.stroke(); }
    }
    c.restore();
  }
  // hanger hook above a jacket whose chest is at y, width s
  function hanger(c, x, y, s, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineJoin = 'round';
    const top = y - .55 * s; c.beginPath(); c.moveTo(-.42 * s + x, top + .1 * s); c.lineTo(x, top - .08 * s); c.lineTo(.42 * s + x, top + .1 * s); c.stroke();
    c.beginPath(); c.arc(x + .05 * s, top - .16 * s, .07 * s, Math.PI * .9, Math.PI * 2.4); c.stroke(); c.restore();
  }
  // price tag hanging from a string at (x, y)
  function tag(c, x, y, text, k = 1, size = 40) {
    if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k * 2); c.translate(x, y); const sc = G.back(k); c.scale(sc, sc);
    c.font = `800 ${size}px "Inter Tight"`; const w = c.measureText(text).width + size * 1.1, h = size * 1.9;
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -40); c.lineTo(0, 0); c.stroke();
    c.fillStyle = '#f4f4f4'; c.shadowColor = '#fff'; c.shadowBlur = 24; c.beginPath(); c.roundRect(-w / 2, 0, w, h, 10); c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(0, 9, 4, 0, Math.PI * 2); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, h / 2 + 9); c.restore();
  }
  const ex = (c, k = 1) => G.tag(c, 930, 205, 'Example', k, 20, '170,170,170');
  // tally of wears: n small tiles in rows, first m lit
  function tally(c, cx, y, n, lit, { cols = 10, size = 44, gap = 10, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    for (let i = 0; i < n; i++) { const col = i % cols, row = Math.floor(i / cols), x = cx + (col - (cols - 1) / 2) * (size + gap), yy = y + row * (size + gap);
      const k = clamp(lit - i); c.fillStyle = `rgba(255,255,255,${.06 + .84 * k})`; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
      if (k > .5) { c.shadowColor = '#fff'; c.shadowBlur = 14; } c.beginPath(); c.roundRect(x - size / 2, yy - size / 2, size, size, 8); c.fill(); c.stroke(); c.shadowBlur = 0; }
    c.restore();
  }

  // S1 (L1): October: everyone wears the jacket; You buys it too
  G.scene(S[0], S[1], (c, lt, t) => {
    const kb = ramp(t, at('bought') - .15, .4), y = 700, sway = Math.sin(lt * 2.2) * 6;
    c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, y - 136); c.lineTo(620, y - 136); c.stroke(); c.restore();
    [200, 365, 530].forEach((x, i) => { const k = ramp(t, i * .12, .3), gone = i === 2 ? out(kb) : 0;
      if (gone < 1) { hanger(c, x + sway * (i % 2 ? -1 : 1), y, 170, k * (1 - gone)); jacket(c, x + sway * (i % 2 ? -1 : 1), y, 170, { lit: .85, style: 'trend', a: k * (1 - gone) }); } });
    G.pill(c, 365, 360, 'Trending', ramp(t, 1.0, .3), 30);
    G.tag(c, 365, 960, 'October', ramp(t, at('october') - .1, .3), 26, '255,255,255');
    G.spotlight(c, 820, F, .6 + .4 * kb, 60, 170);
    G.floor(c);
    G.pawn(c, 820, F, 280, { lit: 1, label: 'You', labelA: ramp(t, 1.1, .3) });
    if (kb > 0) jacket(c, lerp(530, 820, out(kb)), lerp(y, F - 128, out(kb)), lerp(170, 144, out(kb)), { lit: 1, style: 'trend' });
  });

  // S2 (L2): March: the jacket at the back of the closet, worn six times
  G.scene(S[1], S[2], (c, lt, t) => {
    const slide = ease(ramp(t, at('back') - .3, .9)), y = 760, js = 165;
    c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(110, y - .8 * js); c.lineTo(970, y - .8 * js); c.stroke(); c.restore();
    [440, 650, 860].forEach((x, i) => { hanger(c, x, y, js, .5); jacket(c, x, y, js, { lit: .3, a: ramp(t, at('back') - .2 + i * .1, .4) }); });
    hanger(c, lerp(650, 220, slide), y, js, 1); jacket(c, lerp(650, 220, slide), y, js, { lit: lerp(1, .55, slide), style: 'trend' });
    G.tag(c, W / 2, 300, 'March', ramp(t, at('march') - .1, .3), 26, '255,255,255');
    tally(c, W / 2, 1110, 6, 6 * ramp(t, at('worn') - .1, .9), { cols: 6, size: 62, gap: 16 });
    G.pill(c, W / 2, 1230, 'Worn 6 times', ramp(t, at('six') - .05, .3), 30, true);
  });

  // S3 (L3-L4): $150 tag, split across six wears: $25 each
  G.scene(S[2], S[3], (c, lt, t) => {
    const ks = ease(ramp(t, at('split') - .1, .8));
    hanger(c, W / 2, 620, 280, 1 - ks * .7); jacket(c, W / 2, 620, 280, { style: 'trend', lit: lerp(1, .4, ks) });
    tag(c, lerp(W / 2 + 190, W / 2, ks), lerp(560, 860, ks), '$150', ramp(t, at('tag') - .1, .35) * (1 - ramp(t, at('split') + .25, .25)), 54);
    for (let i = 0; i < 6; i++) {
      const x = 160 + i * 152, k = ramp(t, at('split') + .1 + i * .12, .35);
      if (k <= 0) continue; c.save(); c.globalAlpha *= clamp(k * 2);
      G.box(c, x, lerp(900, 1040, out(k)), 130, 100, '$25', { lit: 1, fill: ramp(t, at('twentyfive') - .1, .3) > .5, size: 34 });
      G.tag(c, x, 1090, `Wear ${i + 1}`, 1, 18); c.restore();
    }
    G.pill(c, W / 2, 1230, '$150 ÷ 6 = $25 a wear', ramp(t, at('twentyfive') - .05, .3), 30);
  });

  // S4 (L5-L8): the plain black jacket, same tag; about sixty wears; $2.50 a wear
  G.scene(S[3], S[4], (c, lt, t) => {
    const kp = ramp(t, at('plain') - .2, .4), dim = ramp(t, at('goes') - .1, .5);
    hanger(c, 300, 560, 220, .6); jacket(c, 300, 560, 220, { style: 'trend', lit: lerp(.8, .35, dim) });
    hanger(c, 780, 560, 220, kp); jacket(c, 780, 560, 220, { lit: lerp(.6, 1, dim), a: kp });
    tag(c, 300, 720, '$150', 1, 36); tag(c, 780, 720, '$150', ramp(t, at('same') - .1, .35), 36);
    G.tag(c, 300, 340, 'Trend', 1, 22); G.tag(c, 780, 340, 'Plain', kp, 22);
    const wears = 60 * ease(ramp(t, at('winters') - .2, at('sixty') - at('winters') + .6));
    tally(c, W / 2, 900, 60, wears, { cols: 15, size: 40, gap: 12, a: ramp(t, at('winters') - .3, .3) });
    G.tag(c, W / 2, 1150, `${Math.round(wears)} wears · 2 winters`, ramp(t, at('winters') - .2, .3), 24, '255,255,255');
    G.pill(c, W / 2, 1260, '$150 ÷ 60 = $2.50 a wear', ramp(t, at('cents') - .6, .3), 30);
  });

  // S5 (L9): same tag, ten times as much per wear
  G.scene(S[4], S[5], (c, lt, t) => {
    const y = 1100, h = 600, kb = out(ramp(t, at('same', 2) + .1, .8));
    G.axis(c, 170, y, 740, h, .6);
    G.bar(c, 360, y, 190, h, kb, { top: '$25 a wear', under: 'Trend jacket' });
    G.bar(c, 720, y, 190, h / 10, kb, { top: '$2.50 a wear', under: 'Plain jacket', lit: .7 });
    G.pill(c, W / 2, 330, 'Same $150 tag', ramp(t, S[4] + .05, .3), 30, true);
    G.pill(c, 720, 700, '10x per wear', ramp(t, at('ten') - .05, .3), 32);
    G.ring(c, 360, y - h, ramp(t, at('ten'), .9), 200);
  });

  // S6 (L10): a tag only counts the day you pay, never the days on the hanger
  G.scene(S[5], S[6], (c, lt, t) => {
    const ky = ramp(t, at('day', 2) - .1, .35), kh = ramp(t, at('never') - .1, 1.2);
    hanger(c, W / 2, 500, 200, .7); jacket(c, W / 2, 500, 200, { style: 'trend', lit: lerp(.9, .35, kh) });
    tag(c, W / 2 + 150, 470, '$150', 1, 34);
    const cols = 10, size = 62, gap = 12;
    for (let i = 0; i < 30; i++) {
      const col = i % cols, row = Math.floor(i / cols), x = W / 2 + (col - 4.5) * (size + gap), y = 800 + row * (size + gap);
      const first = i === 0, k = first ? ky : clamp(kh * 30 - i + 1);
      c.save(); c.fillStyle = first ? `rgba(255,255,255,${.06 + .88 * ky})` : `rgba(255,255,255,${.04 + .22 * k})`; c.strokeStyle = `rgba(255,255,255,${first ? .4 + .6 * ky : .15 + .6 * k})`; c.lineWidth = 2;
      if (first && ky > .5) { c.shadowColor = '#fff'; c.shadowBlur = 20; } c.beginPath(); c.roundRect(x - size / 2, y - size / 2, size, size, 8); c.fill(); c.stroke(); c.restore();
    }
    G.tag(c, 210, 740, 'Day you pay', ky, 22, '255,255,255');
    G.tag(c, W / 2, 1060, 'Months on the hanger', ramp(t, at('hanger') - .3, .3), 22);
  }, { push: .05 });

  // S7 (L11-L12): before the next must-have, count the wears; six means the tag says $25
  G.scene(S[6], S[7], (c, lt, t) => {
    const kq = ramp(t, at('ask') - .1, .3), kp = ramp(t, at('honest') - .1, .4), k25 = ramp(t, at('twentyfive', 2) - .1, .35);
    G.spotlight(c, 300, F, .5 + .5 * kp);
    G.floor(c);
    G.pawn(c, 300, F, 280, { lit: lerp(.7, 1, kp), label: 'You' });
    hanger(c, 760, 860, 220, 1); jacket(c, 760, 860, 220, { style: 'trend', lit: .9 });
    const flip = k25 > .5;
    tag(c, 760 + 150, 820, flip ? '$25' : '$150', 1, 38);
    G.pill(c, W / 2, 470, 'How many wears?', kq * (1 - ramp(t, at('honest') - .3, .3)), 32, true);
    G.pill(c, 760, 1070, 'Six wears', kp * (1 - k25), 34, true);
    G.headline(c, [['$25', false], ['a wear', true]], 440, 150, k25);
    G.ring(c, 910, 900, ramp(t, at('twentyfive', 2), 1), 240);
  }, { push: .07 });

  G.overlay((c, t) => ex(c, ramp(t, S[1] + .2, .3)));
  G.overlay((c, t) => G.captions(c, t));
})();
