// WireFocus "Fifty a Month", rich version. Running object: the $50 note. Example maths: $1,000 repair, 24% a year (2% a month),
// $50 a month: $20 interest in month one, 26 payments, about $1,290. The saver puts by 20 x $50 = $1,000.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, desk, cal, smoke, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  function note(c, x, y, { s = 1, r = 0, a = 1, lit = 1, txt = '$50' } = {}) {
    put(c, x, y, c => { c.save(); if (lit > .8) { c.shadowColor = '#fff'; c.shadowBlur = 18; } c.fillStyle = grey(lit * .95); c.beginPath(); c.roundRect(-75, -42, 150, 84, 10); c.fill(); c.restore(); rect(c, -63, -31, 126, 62, .1, { r: 6, fill: null, lw: 3 }); text(c, 0, 0, txt, 48, 0, { dark: true }); }, { s, r, a });
  }
  // a side-view car; x = middle, y = wheels bottom
  function car(c, x, y, s, { lit = .7, broken = 0 } = {}) {
    put(c, x, y, c => { c.save(); line(c, lit, 7); c.fillStyle = '#0e0e0e'; path(c, [[-200, -40], [-200, -108], [-120, -122], [-78, -200], [68, -200], [120, -122], [198, -104], [198, -40]], true); c.fill(); c.stroke(); c.restore(); seg(c, [[-118, -122], [118, -122]], lit, 5); seg(c, [[-4, -196], [-4, -122]], lit, 5); for (const q of [-115, 115]) { disc(c, q, -42, 42, '#0a0a0a', lit, 10); disc(c, q, -42, 13, grey(lit)); } if (broken) seg(c, [[150, -110], [168, -132], [158, -140], [180, -165]], 1, 6); }, { s });
  }
  function jar(c, x, y, n, { lit = .9 } = {}) {               // y = bottom; n = notes inside, 0..20
    rect(c, x - 130, y - 430, 260, 430, lit, { r: 46, lw: 8, fill: '#0b0b0b' }); rect(c, x - 90, y - 470, 180, 44, lit, { r: 10 });
    for (let i = 0; i < Math.ceil(n); i++) { const k = clamp(n - i); c.save(); c.globalAlpha *= k; c.fillStyle = grey(i % 2 ? .95 : .7); c.fillRect(x - 100 + (i % 3) * 5, y - 24 - i * 19 - (1 - k) * 60, 190, 14); c.restore(); }
  }
  function cardProp(c, x, y, s, r = -.1, lit = 1) { put(c, x, y, c => { rect(c, -110, -70, 220, 140, lit, { r: 18, lw: 7, fill: '#141414' }); rect(c, -82, -30, 48, 36, lit, { r: 6, fill: grey(lit * .7) }); for (let i = 0; i < 4; i++) seg(c, [[-82 + i * 46, 36], [-52 + i * 46, 36]], lit, 7); text(c, 40, -38, 'CREDIT', 30, lit); }, { s, r }); }
  function garage(c, lp = 540, on = .8) {
    for (let i = 0; i < 10; i++) seg(c, [[-260 + i * 180, -100], [-260 + i * 180, F]], .07, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3);
    rect(c, 120, 360, 280, 200, .18, { r: 8, fill: '#080808', lw: 3 }); for (let i = 0; i < 5; i++) { seg(c, [[160 + i * 52, 390], [160 + i * 52, 520]], .22, 8); disc(c, 160 + i * 52, 390, 14, null, .22, 5); }
    lamp(c, lp, 190, { on, top: -400, w: 380, toY: F, a: .07 });
  }
  const example = c => { rect(c, 360, 170, 360, 60, .4, { r: 30, lw: 3, fill: '#050505' }); text(c, 540, 200, 'EXAMPLE', 32, .75, { sp: 6 }); };

  // S1: "Two people pay fifty dollars a month for the same car repair."
  shot(0, L(1), [[0, 540, 760, 1], [at('fifty'), 540, 780, 1.04], [at('car') - .1, 540, 700, 1.06], [L(1), 540, 710, 1.05]], (c, t) => {
    garage(c); const lift = ramp(t, at('same') - .2, .6); seg(c, [[420, F - 380 + 40 * (1 - lift)], [420, F]], .45, 12); seg(c, [[660, F - 380 + 40 * (1 - lift)], [660, F]], .45, 12); car(c, 540, F - 360 + 40 * (1 - lift), 1.25, { lit: lerp(.6, 1, lift), broken: 1 });
    for (const [x, s] of [[190, 1], [890, -1]]) { const give = .5 + .5 * wave(t + (s < 0 ? .4 : 0), .9);
      fig(c, x, F, 360, { lit: 1, side: true, armR: s > 0 ? [.25, -.12 - .1 * give] : null, armL: s < 0 ? [-.25, -.12 - .1 * give] : null });
      const k = (t * .9 + (s < 0 ? .45 : 0)) % 1; note(c, lerp(x + s * 90, 540 - s * 60, k), F - 230 - Math.sin(k * Math.PI) * 100, { s: .9, a: Math.min(1, Math.sin(k * Math.PI) * 2) }); }
    if (t > at('month') - .1) text(c, 540, 1230, 'A MONTH', 50, 1); if (t > at('fifty') - .2) { text(c, 190, 880, '$50', 80, 1); text(c, 890, 880, '$50', 80, 1); }
  });
  // S2: "One of them ends up paying almost three hundred dollars more."
  shot(L(1), L(2), [[L(1), 540, 760, 1], [at('almost'), 440, 760, 1.04], [L(2), 440, 750, 1.05]], (c, t) => {
    garage(c, 280, 1); const k = ramp(t, at('almost') - .2, .4);
    fig(c, 300, F, 420, { lit: 1, armL: k > 0 ? mix([-.1, .1], [-.28, -.3], k) : null, armR: k > 0 ? mix([.1, .1], [.28, -.3], k) : null, squash: 1 - .05 * k });
    fig(c, 850, F, 400, { lit: lerp(1, .4, k) });
    const n = Math.round(12 * ramp(t, at('paying') - .2, at('more') + .2 - at('paying'))); for (let i = 0; i < n; i++) note(c, 540 + (i % 2) * 30, F - 60 - i * 38, { s: .9, r: (i % 3 - 1) * .08, lit: .8 });
    text(c, 300, 560, 'A', 90, 1); text(c, 850, 560, 'B', 90, lerp(1, .4, k)); if (k > 0) put(c, 540, 430, c => text(c, 0, 0, '~$300 MORE', 104, 1), { s: back(k) });
  }, { arrive: 'zoom', d: .35, fx: 300, fy: 900 });
  // S3: "It's a thousand-dollar repair, and it shows up without warning."
  const T3 = L(2);
  shot(T3, L(3), [[T3, 540, 800, 1.06], [at('shows') - .1, 540, 740, 1.0], [at('warning'), 540, 730, 1.08], [L(3), 540, 730, 1.12]], (c, t) => {
    const bang = at('shows') - .05, sh = t > bang && t < bang + .5 ? 14 * wave(t, 13) * (1 - (t - bang) / .5) : 0; garage(c, 540, t > bang ? .6 + .4 * Math.abs(wave(t, 3)) : .8);
    car(c, 540 + sh, F - 6, 1.5, { lit: 1, broken: t > bang }); if (t > bang) { smoke(c, 780, F - 200, ((t - bang) * .7) % 1, 1.3); sparks(c, 790, F - 200, ramp(t, bang, .5), 12, 220); plate(c, 270, 900, '!', ramp(t, bang, .2), { size: 110, r: -.1 }); }
    const drop = ease(ramp(t, at('thousand-dollar') - .1, .45)); put(c, 540, lerp(-300, 560, drop), c => { rect(c, -250, -150, 500, 300, 1, { r: 18, fill: '#fff' }); text(c, 0, -90, 'REPAIR', 56, 0, { dark: true }); seg(c, [[-200, -50], [200, -50]], .1, 5); text(c, 0, 40, '$1,000', 130, 0, { dark: true }); }, { r: -.05 * drop + .3 * (1 - drop) });
  }, { arrive: 'down' });
  // S4: "One puts it on a credit card and pays it down, fifty a month."
  const T4 = L(3);
  shot(T4, L(4), [[T4, 540, 800, 1.04], [at('card'), 560, 780, 1.12], [at('pays') - .1, 540, 760, 1], [L(4), 540, 760, 1.04]], (c, t) => {
    garage(c, 760); rect(c, 620, F - 240, 340, 240, .6, { r: 12, lw: 6, fill: '#0d0d0d' }); rect(c, 700, F - 300, 180, 70, .8, { r: 10 }); text(c, 790, F - 150, 'BANK', 60, .8);
    const sw = ease(ramp(t, at('puts') - .1, at('card') - at('puts') + .2)), p = mix([330, F - 270], [790, F - 320], sw * (1 - ramp(t, at('card') + .3, .3)));
    cardProp(c, p[0], p[1], 1); fig(c, 230, F, 420, { lit: 1, side: true, armR: [lerp(.28, .5, pulse(t, at('card') - .2, .7)), -.14] }); text(c, 230, 640, 'A', 90, 1);
    const debt = ramp(t, at('card') - .1, .3); if (debt > 0) { text(c, 790, 420, 'CARD DEBT', 48, .75); put(c, 790, 520, c => text(c, 0, 0, '$1,000', 110, 1), { s: back(debt) }); }
    if (t > at('pays') - .1) for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i / 3) % 1; note(c, lerp(360, 790, k), F - 330 - Math.sin(k * Math.PI) * 170, { r: k - .5, a: Math.min(1, Math.sin(k * Math.PI) * 2) }); }
    const f = ramp(t, at('fifty', 2) - .1, .25); if (f > 0) plate(c, 540, 300, '$50 A MONTH', f, { size: 66, r: 0, dark: true });
  }, { arrive: 'right' });
  // S5: "The other had been setting aside fifty a month, long before anything broke."
  const T5 = L(4);
  shot(T5, L(5), [[T5, 540, 780, 1.06], [at('fifty', 3), 560, 760, 1.14], [at('long'), 540, 740, 1], [L(5), 540, 750, 1.04]], (c, t) => {
    garage(c, 640); const n = 20 * ramp(t, T5 + .2, at('broke') - T5 - .1);
    const m = Math.min(20, Math.floor(n) + 1), mo = (n % 1); cal(c, 250, 520, 220, 'MONTH', String(m), { f: n < 19.9 && n > 0 ? mo : 1, next: ['MONTH', String(Math.min(20, m + 1))], lit: .8 });
    rect(c, 500, F - 80, 400, 80, .6, { r: 10 }); jar(c, 700, F - 80, n);
    const k = n < 19.9 ? (n % 1) : 0; if (k > 0) note(c, lerp(380, 700, k), F - 340 - Math.sin(k * Math.PI) * 300 - k * 210, { s: .9, r: k * 2 });
    fig(c, 260, F, 420, { lit: 1, side: true, armR: [.35, -.18 - .18 * Math.sin(k * Math.PI)] }); text(c, 700, 640, money(50 * Math.floor(n)), 90, 1);
    if (t > at('before') - .2) plate(c, 640, 360, 'B SAVED FIRST', ramp(t, at('before') - .2, .25), { size: 52, r: 0, dark: true });
  }, { arrive: 'left' });
  // S6: "So when the bill lands, the money is already there."
  const T6 = L(5);
  shot(T6, L(6), [[T6, 540, 760, 1], [at('money'), 540, 800, 1.06], [L(6), 540, 790, 1.1]], (c, t) => {
    garage(c, 540, 1); const land = ease(ramp(t, T6, at('lands') - T6 + .1)), pay = ease(ramp(t, at('money') - .1, .8)), done = ramp(t, at('already') - .05, .3);
    car(c, 760, F - 6, 1.0, { lit: lerp(.5, 1, done), broken: done < 1 });
    put(c, 780, lerp(-200, 520, land), c => { rect(c, -170, -120, 340, 240, 1, { r: 16, fill: '#0d0d0d', lw: 7 }); text(c, 0, -60, 'BILL', 50, 1); text(c, 0, 30, '$1,000', 84, 1); }, { r: .04 });
    jar(c, 200, F, 20 * (1 - pay), { lit: .9 });
    if (pay > 0 && pay < 1) for (let i = 0; i < 6; i++) { const k = clamp(pay * 1.6 - i * .1); if (k > 0 && k < 1) note(c, lerp(240, 780, k), lerp(F - 450, 520, k) - Math.sin(k * Math.PI) * 180, { r: k * 3 }); }
    fig(c, 440, F, 380, { lit: 1, armL: mix([-.1, .1], [-.3, -.35], pay), armR: mix([.1, .1], [.35, -.35], pay) });
    if (done > 0) { put(c, 780, 760, c => { rect(c, -140, -60, 280, 120, 1, { r: 16, fill: '#fff' }); text(c, 0, 0, 'PAID', 80, 0, { dark: true }); }, { s: back(done), r: -.08 }); sparks(c, 780, 760, ramp(t, at('there'), .6), 12, 220); }
  }, { arrive: 'right' });
  // S7: "Say the card charges twenty-four percent a year. In the first month, twenty dollars of that payment goes to interest."
  const T7 = L(6), split = at('twenty') - .15;
  shot(T7, L(8), [[T7, 540, 760, 1.06], [L(7), 540, 760, 1], [split + .3, 540, 780, 1.08], [L(8), 540, 780, 1.12]], (c, t) => {
    garage(c, 300, .6); cardProp(c, 360, 470, 1.4, -.08); const pc = back(ramp(t, at('twenty-four') - .15, .3)); if (pc > 0) put(c, 760, 440, c => { text(c, 0, -20, '24%', 170, 1); text(c, 0, 100, 'A YEAR', 52, .8); }, { s: pc });
    const m = ramp(t, at('first') - .2, .3), s = ease(ramp(t, split, .6));
    if (m > 0) { plate(c, 540, 680, 'MONTH 1', m, { size: 54, r: 0, dark: true });
      if (s <= 0) note(c, 540, 850, { s: 2.2 });
      else { note(c, lerp(540, 260, s), 850, { s: lerp(2.2, 1.6, s), txt: '$30', r: -.05 * s }); note(c, lerp(540, 800, s), lerp(850, 880, s), { s: lerp(2.2, 1.3, s), txt: '$20', r: .08 * s, lit: lerp(1, .7, s) }); seg(c, [[540 + 40 * s, 750], [540 - 10 * s, 960]], 1 - s, 10);
        text(c, 260, 955, 'REPAIR', 44, s); text(c, 800, 970, 'INTEREST', 44, s); } }
    fig(c, 130, F, 300, { lit: 1, armR: s > 0 ? [.22, -.25] : [.12, .05] }); fig(c, 940, F, 330, { lit: .45, tie: true, armL: s > .4 ? [-.3, -.26] : [-.1, .1] });
  }, { arrive: 'up' });
  // S8: "The balance shrinks slowly, so the interest keeps taking a cut every month."
  const T8 = L(8);
  const bal = m => { let b = 1000; for (let i = 0; i < m; i++) b = Math.max(0, b * 1.02 - 50); return b; };
  shot(T8, L(9), [[T8, 540, 760, 1.04], [at('slowly'), 540, 740, 1], [L(9), 540, 760, 1.06]], (c, t) => {
    garage(c, 880, .5); const m = 12 * ramp(t, T8, L(9) - T8), b = lerp(bal(Math.floor(m)), bal(Math.ceil(m)), m % 1);
    text(c, 540, 300, 'BALANCE', 48, .75); text(c, 540, 400, money(b), 130, 1);
    rect(c, 140, 500, 330, 640, .7, { r: 20, lw: 7 }); const h = 620 * b / 1000; rect(c, 150, 1130 - h, 310, h, null, { r: 10, fill: grey(.8) });
    const k = (m * 1.0) % 1, chomp = Math.sin(k * Math.PI);
    coin(c, lerp(470, 800, k), 1130 - h - Math.sin(k * Math.PI) * 120 + k * (F - 300 - (1130 - h)), 60, { a: 1 - k * .3 });
    fig(c, 850, F, 400, { lit: .6, tie: true, armL: [-.34, -.1 - .15 * chomp] }); text(c, 850, 780, 'INTEREST', 46, ramp(t, at('interest', 2) - .2, .3)); text(c, 850, 840, 'EVERY MONTH', 38, ramp(t, at('every') - .1, .3));
    fig(c, 600, F, 320, { lit: 1, side: true, armR: [.2, -.1], lean: .05 });
  }, { arrive: 'left' });
  // S9: "By the time the card is clear, they've paid about twelve hundred ninety dollars. That's more than two years of payments."
  const T9 = L(9), Y = L(10);
  shot(T9, L(11), [[T9, 540, 760, 1], [at('about'), 540, 720, 1.08], [Y + .2, 540, 760, 1], [L(11), 540, 760, 1.04]], (c, t) => {
    garage(c, 540, .5); const n = Math.round(26 * ramp(t, T9 + .1, at('ninety') - T9));
    for (let i = 0; i < 26; i++) { const x = 180 + (i % 5) * 180, y = 560 + Math.floor(i / 5) * 106; if (i < n) note(c, x, y, { s: .95, lit: .75 }); else rect(c, x - 70, y - 38, 140, 76, .2, { r: 10, lw: 3 }); }
    text(c, 540, 300, 'TOTAL PAID', 48, .75); const done = ramp(t, at('about') - .1, .3); put(c, 540, 410, c => text(c, 0, 0, done > 0 ? '~$1,290' : money(Math.min(1250, n * 50)), 140, 1), { s: 1 + .15 * pulse(t, at('ninety'), .4) });
    const y2 = ramp(t, at('two', 2) - .15, .3); if (y2 > 0) plate(c, 500, 1190, '26 PAYMENTS: 2+ YEARS', y2, { size: 44, r: -.03 });
    fig(c, 900, F + 10, 260, { lit: 1, armL: [-.1, -.2 - .1 * wave(t, 1.5)] });
  }, { arrive: 'zoom', d: .35, fx: 540, fy: 800 });
  // S10: "The only difference is which side of the emergency the fifty dollars falls on."  The note jumps across the bolt.
  const T10 = L(11);
  function bolt(c, x, y, s) { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillStyle = '#fff'; path(c, [[x + s * .18, y - s / 2], [x - s * .25, y + s * .06], [x + s * .03, y + s * .06], [x - s * .18, y + s / 2], [x + s * .27, y - s * .09], [x, y - s * .09]], true); c.fill(); c.restore(); }
  shot(T10, L(12), [[T10, 540, 780, 1], [at('side'), 540, 730, 1.08], [L(12), 540, 740, 1.12]], (c, t) => {
    garage(c, 540, .6); seg(c, [[540, 560], [540, F]], .5, 5); bolt(c, 540, 420, 260 + 30 * pulse(t, at('emergency'), .6));
    text(c, 280, 600, 'BEFORE', 58, 1); text(c, 800, 600, 'AFTER', 58, .7);
    text(c, 280, 700, '$1,000', 84, 1); text(c, 800, 700, '~$1,290', 84, .7);
    const hop = ease(ramp(t, at('side') - .15, .6)), back2 = ease(ramp(t, at('falls') - .15, .5)), x = lerp(lerp(280, 800, hop), 280, back2);
    note(c, x, 850 - Math.sin(hop * Math.PI) * 140 - Math.sin(back2 * Math.PI) * 140, { s: 1.4, r: (x - 540) / 2000 });
    fig(c, 270, F, 360, { lit: 1, armL: [-.18, -.3], armR: [.18, -.3] }); fig(c, 810, F, 360, { lit: .45, armL: [-.1, .1] }); sparks(c, 280, 850, ramp(t, at('on', 2) - .1, .6), 10, 190);
  }, { arrive: 'down' });
  // S11: the first picture with one change: you already hold the jar when the next car rolls in.
  const T11 = L(12);
  shot(T11, G.dur + 1, [[T11, 540, 760, 1], [at('way'), 560, 750, 1.03], [at('cheap') - .1, 520, 730, 1.06], [G.dur + .4, 520, 720, 1.1, 'lin']], (c, t) => {
    garage(c, 280, 1); const come = ease(ramp(t, T11, at('way') - T11 + .5)), cheap = ramp(t, at('cheap') - .15, .4);
    car(c, lerp(1400, 790, come), F - 6, 1.0, { lit: .55, broken: 1 }); smoke(c, lerp(1400, 790, come) + 160, F - 150, (t * .6) % 1, .9);
    text(c, 780, 880, 'NEXT REPAIR', 52, ramp(t, at('repair', 3) - .2, .3));
    jar(c, 460, F, 20, { lit: 1 }); fig(c, 210, F, 420, { lit: 1, side: true, armR: [.4, -.12], squash: 1 + .05 * pulse(t, at('cheap'), .4) });
    if (cheap > 0) { plate(c, 540, 420, 'THE CHEAP SIDE', cheap, { size: 78, r: -.04 }); sparks(c, 460, F - 430, ramp(t, at('cheap'), .8), 12, 230); }
  }, { arrive: 'fade', d: .3 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay(c => example(c));
  G.overlay((c, t) => G.captions(c, t));
})();
