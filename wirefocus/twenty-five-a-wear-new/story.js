// WireFocus "Twenty-Five Dollars a Wear", rich version. Running object: the trend jacket with its $150 tag.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, desk, plate, shot, path, sparks, web, cal } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  // x,y = chest, s = width. trend = two bold chevrons
  function jacket(c, x, y, s, { lit = 1, trend = true, a = 1 } = {}) {
    put(c, x, y, c => {
      path(c, [[-.15, -.55], [-.42, -.45], [-.62, .28], [-.46, .31], [-.34, -.12], [-.34, .52], [.34, .52], [.34, -.12], [.46, .31], [.62, .28], [.42, -.45], [.15, -.55], [0, -.36]].map(p => [p[0] * s, p[1] * s]), true);
      c.fillStyle = '#0c0c0c'; c.fill(); c.strokeStyle = grey(lerp(.35, 1, lit)); c.lineWidth = Math.max(4, s * .025); c.lineJoin = 'round'; if (lit > .8) { c.shadowColor = '#fff'; c.shadowBlur = 18; } c.stroke(); c.shadowBlur = 0;
      seg(c, [[0, -.36 * s], [0, .52 * s]], lit, 4); if (trend) for (const d of [-.05, .14]) seg(c, [[-.32 * s, (d - .08) * s], [0, (d + .06) * s], [.32 * s, (d - .08) * s]], lit * .9, s * .055);
    }, { a });
  }
  function hanger(c, x, y, s, lit = .8) { const t = y - .55 * s; seg(c, [[x - .42 * s, t + .1 * s], [x, t - .08 * s], [x + .42 * s, t + .1 * s]], lit, 5); seg(c, [[x, t - .08 * s], [x, t - .2 * s]], lit, 4); }
  const ptag = (c, x, y, s, k = 1, size = 46) => put(c, x, y, c => { seg(c, [[0, -44], [0, 0]], .7, 3); c.font = `800 ${size}px "Inter Tight"`; const w = c.measureText(s).width + size; rect(c, -w / 2, 0, w, size * 1.7, 1, { fill: grey(.94), r: 10 }); text(c, 0, size * .85, s, size, 0, { dark: true }); }, { s: back(k), a: k * 2 });
  const rail = (c, x0, x1, y) => { seg(c, [[x0, y], [x1, y]], .55, 8); seg(c, [[x0, y], [x0, F]], .35, 8); seg(c, [[x1, y], [x1, F]], .35, 8); };
  const ex = (c, x = 170, y = 190) => text(c, x, y, 'EXAMPLE', 30, .55);
  const wear = (c, x, s, { trend = true, lit = 1 } = {}) => jacket(c, x, F - s * .3, s * .42, { trend, lit });    // jacket on a figure of size s

  // S1: "Everyone was wearing that jacket in October, so you bought it too."
  shot(0, L(1), [[0, 540, 760, 1.08], [at('jacket'), 540, 750, 1.02], [at('bought'), 600, 760, 1.08], [L(1), 620, 760, 1.12]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 5; i++) { rect(c, -160 + i * 320, 340, 260, 660, .14, { fill: '#080808', lw: 3 }); rect(c, -130 + i * 320, 640, 200, 250, .2, { fill: grey(.05), lw: 3 }); } });
    const buy = ease(ramp(t, at('bought') - .15, .6));
    for (let i = 0; i < 16; i++) { const y = (i * 131 + t * 130) % 1000 + 150, x = (i * 229) % 1000 + 40 + Math.sin(t * 2 + i) * 30; put(c, x, y, c => { path(c, [[-14, 0], [0, -8], [14, 0], [0, 8]], true); c.fillStyle = grey(.45); c.fill(); }, { r: t * 2 + i }); }
    for (let i = 0; i < 3; i++) { const x = ((i * 390 + t * 170) % 1300) - 110; fig(c, x, F - 150, 260, { lit: .4 }); jacket(c, x, F - 150 - 78, 110, { lit: .6 }); }
    rail(c, 80, 420, 620); if (buy < 1) { hanger(c, 250, 760, 190); jacket(c, 250, 760, 190, { lit: 1 - buy, a: 1 - buy }); }
    ptag(c, lerp(330, 880, buy), lerp(800, 800, buy), '$150', 1, 40);
    const h = [.3, -.2]; fig(c, 720, F, 460, { lit: 1, armL: buy < 1 ? [lerp(-.5, -.1, buy), lerp(-.35, .1, buy)] : null });
    if (buy > 0) jacket(c, lerp(250, 720, buy), lerp(760, F - 140, buy) - Math.sin(buy * Math.PI) * 220, lerp(190, 195, buy), { lit: 1 });
    sparks(c, 720, F - 150, ramp(t, at('too') - .05, .6), 12, 240); const o = ramp(t, at('october') - .1, .25); if (o > 0) text(c, 620, 330, 'OCTOBER', 100, o);
  });

  // S2: "By March, it's at the back of your closet for good, worn six times."
  shot(L(1), L(2), [[L(1), 540, 760, 1], [at('back'), 500, 750, 1.06], [at('worn'), 540, 760, 1.02], [L(2), 540, 760, 1.08]], (c, t, far) => {
    far(.3, c => { win(c, 820, 900, 190, 220, { p: .4, lit: .25 }); }); lamp(c, 540, 220, { on: 1 - .6 * ramp(t, at('good') - .1, .4), top: -400, w: 420, toY: F, a: .07 });
    rect(c, 90, 400, 900, 560, .5, { fill: '#080808', r: 12, lw: 7 }); seg(c, [[110, 500], [970, 500]], .6, 8);
    const push = ease(ramp(t, at('back') - .25, .9));
    for (let i = 0; i < 4; i++) { const x = 400 + i * 150; hanger(c, x, 640, 170, .45); jacket(c, x, 640, 170, { lit: .3, trend: false }); }
    const x = lerp(760, 210, push); hanger(c, x, 640, 170, lerp(1, .4, push)); jacket(c, x, 640, 170, { lit: lerp(1, .4, push) }); web(c, 110, 420, 240, ramp(t, at('good') - .1, .8));
    text(c, 540, 270, 'MARCH', 100, ramp(t, at('march') - .1, .25));
    fig(c, lerp(900, 340, push), F, 400, { lit: 1, side: push < 1, armR: push < 1 ? [-.32, -.38] : null });
    for (let i = 0; i < 6; i++) { const k = ramp(t, at('worn') - .1 + i * .14, .2); rect(c, 320 + i * 76, 780, 60, 60, .5, { fill: grey(.9 * k + .04), r: 12 }); }
    const s = ramp(t, at('six') - .05, .25); if (s > 0) text(c, 540, 900, 'WORN 6 TIMES', 54, s);
  }, { arrive: 'right' });

  // S3: "The tag said a hundred and fifty dollars. Split across six wears, each one cost you twenty-five dollars."
  shot(L(2), L(4), [[L(2), 540, 730, 1.16], [at('split') - .1, 540, 750, 1.08], [at('split') + .5, 540, 760, 1], [at('twenty-five'), 540, 780, 1.03], [L(4), 540, 790, 1.08]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); lamp(c, 540, 190, { on: 1, top: -400, w: 400, toY: F, a: .09 }); ex(c);
    const split = ease(ramp(t, at('split') - .1, .6));
    seg(c, [[540, 280], [540, 320]], .6, 4); hanger(c, 540, 500, 270); jacket(c, 540, 500, 270, { lit: lerp(1, .6, split) });
    ptag(c, lerp(760, 540, split), lerp(520, 680, split), '$150', ramp(t, at('tag') - .15, .3) * 1, 60 + 10 * pulse(t, at('hundred'), .7));
    for (let i = 0; i < 6; i++) { const k = ramp(t, at('split') + .15 + i * .14, .35); if (k <= 0) continue; const x = lerp(540, 165 + i * 150, out(k)), y = lerp(750, 920, out(k)), on = ramp(t, at('twenty-five') - .1 + i * .07, .2);
      seg(c, [[540, 770], [x, y - 20]], .4, 3); rect(c, x - 64, y - 20, 128, 140, 1, { fill: grey(lerp(.08, .92, on)), r: 16 }); text(c, x, y + 30, on > .5 ? '$25' : '?', 48, 1, { dark: on > .5 }); text(c, x, y + 90, 'WEAR ' + (i + 1), 22, .8, { dark: on > .5 }); }
    fig(c, 230, F, 230, { lit: 1, armR: t > at('split') ? [.2, -.35] : null }); const w = ramp(t, at('cost', 1) - .1, .3); if (w > 0) text(c, 680, 1200, '$150 ÷ 6 = $25', 60, w);
  }, { arrive: 'up' });

  // S4: "In the store, a plain black jacket hung right beside it, with the exact same tag."
  shot(L(4), L(5), [[L(4), 540, 760, 1], [at('plain'), 620, 740, 1.08], [at('exact') - .1, 540, 740, 1.04], [L(5), 540, 750, 1.14]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 6; i++) { seg(c, [[-200, 300 + i * 0], [1300, 300]], .14, 5); hanger(c, -100 + i * 260, 420, 150, .18); jacket(c, -100 + i * 260, 420, 150, { lit: .05, trend: i % 2 > 0 }); } });
    lamp(c, 320, 200, { on: 1, top: -400, w: 260, toY: F, a: .06 }); lamp(c, 760, 200, { on: ramp(t, at('plain') - .1, .25), top: -400, w: 260, toY: F, a: .1 });
    rail(c, 100, 980, 480); const p = back(ramp(t, at('plain') - .25, .4));
    hanger(c, 320, 660, 300); jacket(c, 320, 660, 300, { lit: 1 }); ptag(c, 320, 860, '$150', 1, 50);
    if (p > 0) put(c, 760, 660, c => { hanger(c, 0, 0, 300); jacket(c, 0, 0, 300, { trend: false }); }, { s: p });
    ptag(c, 760, 860, '$150', ramp(t, at('tag', 2) - .45, .3), 50); const s = ramp(t, at('same') - .1, .25); if (s > 0) { plate(c, 540, 270, 'SAME TAG', s, { size: 70 }); seg(c, [[450, 890], [630, 890]], s, 9); seg(c, [[450, 925], [630, 925]], s, 9); }
    fig(c, 540, F + 10, 330, { lit: 1, armL: t < at('beside') ? [-.3, -.3] : null, armR: t > at('beside') ? [.3, -.3] : null });
  }, { arrive: 'left' });

  // S5: "That one goes with everything, so you'd grab it on almost every cold day. Over two winters, that's about sixty wears."
  shot(L(5), L(7), [[L(5), 540, 770, 1.08], [at('cold'), 540, 750, 1], [at('over') - .1, 540, 760, 1.02], [at('sixty'), 540, 760, 1.06], [L(7), 540, 760, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 10; i++) rect(c, -260 + i * 170, 660 - (i % 3) * 110, 140, 900, .13, { fill: '#080808', lw: 2 }); });
    for (let i = 0; i < 50; i++) disc(c, (i * 223) % 1200 - 60 + Math.sin(t + i) * 24, (i * 97 + t * 150) % 1200 + 120, 4 + (i % 3), grey(.55)); ex(c);
    const walk = Math.sin(t * 7), two = at('over') - .15;
    if (t < two) { const n = [at('everything') - .3, at('grab'), at('every') - .1]; ['WORK', 'DINNER', 'ERRANDS'].forEach((s, i) => { const k = ramp(t, n[i], .25); if (k > 0) plate(c, 230 + i * 310, 470 + (i % 2) * 110, s, k, { size: 50, r: (i - 1) * .06 }); }); }
    else { const n = Math.round(60 * ease(ramp(t, two + .15, at('sixty') - two + .2))); text(c, 540, 300, 'TWO WINTERS', 56, .9); text(c, 540, 430, n + ' WEARS', 120, 1);
      for (let i = 0; i < 60; i++) rect(c, 160 + (i % 15) * 52, 540 + Math.floor(i / 15) * 52, 40, 40, null, { fill: grey(i < n ? .92 : .1), r: 8 }); }
    fig(c, 540, F - Math.abs(walk) * 12, 440, { lit: 1, side: true, armR: [.14 + .08 * walk, .06], lean: .03 }); jacket(c, 545, F - Math.abs(walk) * 12 - 132, 195, { trend: false });
  }, { arrive: 'down' });

  // S6: "Sixty wears bring each one down to two dollars and fifty cents."
  shot(L(7), L(8), [[L(7), 540, 760, 1.02], [at('two', 2) - .2, 540, 730, 1.12], [L(8), 540, 730, 1.16]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); lamp(c, 540, 190, { on: 1, top: -400, w: 420, toY: F, a: .09 }); ex(c);
    const d = ease(ramp(t, at('bring') - .1, at('fifty', 2) - at('bring'))), v = lerp(150, 2.5, d);
    text(c, 540, 300, 'EACH WEAR', 54, .8); put(c, 540, 450, c => text(c, 0, 0, '$' + v.toFixed(2), 170, 1), { s: 1 + .12 * pulse(t, at('fifty', 2), .6) });
    for (let i = 0; i < 60; i++) { const k = clamp(ramp(t, L(7), at('down') - L(7) + .3) * 66 - i); if (k > 0) coin(c, 205 + (i % 12) * 61, 610 + Math.floor(i / 12) * 62 - (1 - k) * 60, 22, { a: k }); }
    text(c, 540, 930, '$150 ÷ 60 WEARS', 46, ramp(t, at('each') - .1, .3) * .9);
    fig(c, 300, F, 340, { lit: 1, armL: d > .9 ? [-.14, -.45] : null, armR: d > .9 ? [.14, -.45] : null }); wear(c, 300, 340, { trend: false }); sparks(c, 540, 450, ramp(t, at('cents') - .1, .7), 14, 400);
  }, { arrive: 'zoom', fx: 540, fy: 600 });

  // S7: "Same tag, but the trendy one cost ten times as much each time you wore it."
  shot(L(8), L(9), [[L(8), 540, 760, 1.04], [at('ten') - .1, 540, 750, 1], [L(9), 500, 730, 1.1]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); ex(c);
    const tile = (x, n, lit) => { for (let i = 0; i < n; i++) rect(c, x - 110, F - 40 - i * 58, 220, 50, lit, { fill: grey(lit * .8), r: 12, lw: 3 }); };
    const n = Math.round(10 * ease(ramp(t, at('trendy') - .1, at('much') - at('trendy') + .1))); tile(320, n, 1); tile(770, ramp(t, at('same', 2), .2) > .5 ? 1 : 0, .6);
    const h = F - n * 58; text(c, 320, h - 60, '$25', 90, ramp(t, at('trendy'), .25)); text(c, 770, F - 130, '$2.50', 80, ramp(t, at('same', 2), .25) * .9);
    jacket(c, 320, h - 240, 180, { lit: 1 }); jacket(c, 770, F - 320, 180, { trend: false, lit: .7 });
    plate(c, 770, 330, 'SAME TAG', ramp(t, L(8), .25), { size: 50, dark: true }); const x = ramp(t, at('ten') - .05, .25); if (x > 0) plate(c, 770, 520, '10×', x, { size: 130 });
    fig(c, 550, F + 10, 250, { lit: 1, armL: x > 0 ? [-.2, -.4] : null });
  }, { arrive: 'right' });

  // S8: "A price tag only counts the day you pay, never the months on the hanger."
  shot(L(9), L(10), [[L(9), 540, 730, 1.14], [at('pay') + .1, 540, 740, 1.06], [at('months') - .2, 540, 760, 1], [L(10), 540, 760, 1.04]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .09, 2); }); ex(c);
    const day = ramp(t, at('day', 2) - .1, .25), mo = ramp(t, at('months') - .15, at('hanger') - at('months') + .4);
    hanger(c, 300, 480, 250, .6); jacket(c, 300, 480, 250, { lit: lerp(1, .35, mo) }); ptag(c, 300, 650, '$150', 1, 44); web(c, 175, 300, 220, mo); put(c, 445, 620, c => web(c, 0, 0, 140, mo), { r: Math.PI });
    rect(c, 590, 300, 380, 420, .9, { fill: '#0a0a0a', r: 20 }); text(c, 780, 360, 'THE DAY YOU PAY', 32, .9); rect(c, 700, 420, 160, 160, 1, { fill: grey(lerp(.06, .95, day)), r: 16 }); if (day > .5) text(c, 780, 500, '$', 100, 0, { dark: true });
    text(c, 780, 660, 'COUNTED', 44, day);
    ['NOV', 'DEC', 'JAN', 'FEB', 'MAR'].forEach((m, i) => { const k = clamp(mo * 5.5 - i); rect(c, 150 + i * 160, 820, 140, 130, lerp(.3, .6, k), { fill: grey(.04), r: 12 }); if (k > 0) { text(c, 220 + i * 160, 862, m, 36, .7 * k); text(c, 220 + i * 160, 918, '?', 44, .45 * k); } });
    text(c, 540, 1010, 'MONTHS ON THE HANGER', 44, ramp(t, at('hanger') - .3, .25) * .9);
    const pay = ramp(t, at('pay') - .3, .4); fig(c, 730, F, 280, { lit: 1, side: false, armL: day > 0 && mo < .1 ? [-.25, -.4] : null }); if (pay > 0 && pay < 1) coin(c, lerp(660, 780, pay), lerp(F - 200, 500, pay), 40); wear(c, 730, 280, { lit: .4 });
  }, { arrive: 'down' });

  // S9: "Before the next must-have, ask how many times you'll ever wear it. If the honest answer is six, that tag says twenty-five dollars a wear."
  shot(L(10), G.dur + 1, [[L(10), 540, 760, 1.08], [at('ask') - .1, 540, 750, 1], [at('honest'), 520, 750, 1.04], [at('tag', 5) - .2, 560, 740, 1.08], [G.dur + .4, 560, 740, 1.12]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 5; i++) { rect(c, -160 + i * 320, 340, 260, 660, .14, { fill: '#080808', lw: 3 }); rect(c, -130 + i * 320, 640, 200, 250, .2, { fill: grey(.05), lw: 3 }); } }); ex(c);
    for (let i = 0; i < 2; i++) { const x = ((i * 520 + (t - L(10)) * 150) % 1300) - 110; fig(c, x, F - 150, 260, { lit: .35 }); jacket(c, x, F - 150 - 78, 110, { lit: .5 }); }
    rail(c, 80, 500, 590); const flip = ramp(t, at('twenty-five', 2) - .1, .25), buzz = pulse(t, at('next'), .6);
    hanger(c, 290, 730, 250); jacket(c, 290, 730, 250 * (1 + .08 * buzz), { lit: 1 }); ptag(c, 400, 780, flip > .5 ? '$25 A WEAR' : '$150', 1, 40 + 8 * flip);
    const nx = ramp(t, at('next') - .1, .25) * (1 - ramp(t, at('ask'), .25)); if (nx > 0) plate(c, 540, 330, 'NEXT MUST-HAVE', nx, { size: 60 });
    const q = ramp(t, at('ask') - .05, .25) * (1 - ramp(t, at('honest') - .2, .25)); if (q > 0) { text(c, 540, 300, 'HOW MANY', 90, q); text(c, 540, 400, 'WEARS?', 90, q); }
    const n = ramp(t, at('honest'), .3) * (1 - flip); if (n > 0) { for (let i = 0; i < 6; i++) rect(c, 260 + i * 98, 300, 80, 80, .9, { fill: grey(t > at('honest') + i * .13 ? .92 : .05), r: 14 }); if (t > at('six', 3) - .05) text(c, 540, 450, 'SIX', 90, 1); }
    if (flip > 0) { text(c, 540, 300, '$25', 190, flip); text(c, 540, 430, 'A WEAR', 70, flip); }
    fig(c, 750, F, 460, { lit: 1, armL: t > at('ask') && flip < .5 ? [-.4, -.22] : null, lean: .07 * flip, squash: 1 - .04 * pulse(t, at('six', 3), .5) });
  }, { arrive: 'up' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
