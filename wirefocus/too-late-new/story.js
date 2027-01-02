// WireFocus "It's Not Too Late", rich version. Running object: your shop with the shutter down; at the end it goes up.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, desk, monitor, plate, shot, path, sparks, cal, bulb } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  const hoodie = (c, x, y, s, lit = 1) => { fig(c, x, y, s, { lit }); const hy = y - s * .785; c.save(); c.strokeStyle = grey(lit * .8); c.lineWidth = s * .05; c.beginPath(); c.arc(x, hy, s * .215, Math.PI * .8, Math.PI * 2.2); c.stroke(); seg(c, [[x - s * .04, y - s * .56], [x - s * .05, y - s * .4]], .1, s * .018); seg(c, [[x + s * .04, y - s * .56], [x + s * .05, y - s * .4]], .1, s * .018); c.restore(); };
  function street(c, far, t) {
    far(.25, c => { disc(c, 170, 220, 44, grey(.5)); for (let i = 0; i < 12; i++) { const h = [520, 700, 460, 620, 800, 540, 660, 480, 720, 580, 640, 500][i], x = -320 + i * 150; rect(c, x, F - h, 130, h, .12, { fill: '#080808', lw: 2 }); for (let q = 0; q < 8; q++) if ((q + i) % 3 === 0) { c.fillStyle = grey(.22); c.fillRect(x + 25 + (q % 2) * 50, F - h + 40 + q * 55, 30, 30); } } });
  }
  // your shop: up 0..1 = shutter raised
  function shop(c, x, up, lit = .7) {
    rect(c, x - 200, F - 560, 400, 560, lit, { fill: '#0a0a0a', r: 10, lw: 6 }); rect(c, x - 220, F - 600, 440, 90, lit, { r: 10 }); text(c, x, F - 553, 'YOUR SHOP', 46, lerp(.5, 1, up));
    const y0 = F - 470, h = 450; c.fillStyle = grey(.75 * up); c.fillRect(x - 170, y0, 340, h); if (up > .5) glow(c, x, F - 220, 380, .25 * up);
    const sh = h * (1 - up * .86); c.fillStyle = '#141414'; c.fillRect(x - 170, y0, 340, sh); for (let y = y0 + 20; y < y0 + sh; y += 34) seg(c, [[x - 170, y], [x + 170, y]], .45, 4);
    rect(c, x - 170, y0, 340, h, lit, { fill: null, r: 4 });
  }

  // S1: "Business looks like a young person's game. The college dropout in a hoodie. The billionaire before thirty."
  shot(0, L(3), [[0, 540, 760, 1], [at('college'), 470, 730, 1.07], [at('billionaire') - .1, 470, 690, 1.09], [L(3), 500, 710, 1.05]], (c, t, far) => {
    street(c, far, t); shop(c, 775, 0, .45);
    seg(c, [[140, F], [140, 800]], .5, 12); seg(c, [[520, F], [520, 800]], .5, 12); rect(c, 90, 280, 480, 540, .9, { fill: grey(.06), r: 18, lw: 7 });
    for (const x of [170, 330, 490]) { seg(c, [[x, 280], [x, 250]], .6, 6); glow(c, x, 270, 90, .35); }
    const m = ramp(t, at('billionaire') - .1, .25); hoodie(c, 330, 760, 360, 1);
    text(c, 330, 345, m > .5 ? 'UNDER 30' : 'YOUNG FOUNDER', m > .5 ? 66 : 46, 1);
    const d = ramp(t, at('dropout') - .2, .25); if (d > 0) plate(c, 330, 850, 'COLLEGE DROPOUT', d, { size: 38, r: -.04 });
    if (m > 0) for (let i = 0; i < 5; i++) { const q = (t * .9 + i * .2) % 1; coin(c, 140 + i * 95, 460 + q * 220, 26, { a: m * Math.sin(q * Math.PI) }); }
    fig(c, 690, F + 10, 330, { lit: .9, lean: -.04 });
  });

  // S2: "If you haven't started by now, it feels like you missed it."  The train leaves the platform.
  shot(L(3), L(4), [[L(3), 540, 760, 1.02], [at('missed'), 500, 760, 1.1], [L(4), 480, 760, 1.14]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 10; i++) seg(c, [[-200 + i * 190, 200], [-200 + i * 190, F]], .1, 5); });
    const a = at('feels') - .1, go = Math.max(0, t - a), tx = 380 + go * go * 320;
    for (let i = 0; i < 3; i++) { const x = tx + i * 380; rect(c, x, 720, 360, 430, .8, { fill: '#0a0a0a', r: 40, lw: 6 }); for (let k = 0; k < 3; k++) rect(c, x + 30 + k * 108, 780, 82, 120, .7, { fill: grey(.3), r: 12 }); for (const w of [80, 280]) disc(c, x + w, 1165, 30, '#111', .7, 6); }
    seg(c, [[-400, 1196], [1600, 1196]], .6, 8); rect(c, -400, 1220, 2000, 110, .4, { fill: '#0c0c0c', r: 0 });
    rect(c, 80, 250, 300, 200, .8, { r: 18 }); disc(c, 230, 350, 74, null, .9, 7); const an = t * 2.4; seg(c, [[230, 350], [230 + Math.sin(an) * 58, 350 - Math.cos(an) * 58]], 1, 7); seg(c, [[230, 350], [270, 360]], 1, 9);
    const run = ease(ramp(t, at('now') - .4, .9)); fig(c, lerp(230, 340, run), F, 420, { lit: 1, lean: .1 * pulse(t, at('now') - .4, 1.2), side: true, armR: t > at('feels') ? [.34, -.2] : null });
    const m = ramp(t, at('missed') - .1, .25); if (m > 0) plate(c, 620, 500, 'MISSED IT?', m, { size: 82, dark: true });
  }, { arrive: 'right' });

  // S3: "The numbers tell a different story."
  shot(L(4), L(5), [[L(4), 540, 760, 1], [L(5), 540, 740, 1.14]], (c, t, far) => {
    far(.3, c => { for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) rect(c, -100 + i * 165, 150 + r * 150, 140, 120, .12, { fill: '#080808', lw: 2 }); });
    lamp(c, 700, 220, { on: 1, top: -400, w: 320, toY: F, a: .1 }); desk(c, 660, F, 640, 230, .8);
    const o = out(ramp(t, at('different') - .25, .5));
    rect(c, 470, F - 252 - 400 * o, 400, 400 * o + 20, 1, { fill: grey(.08), r: 14 }); if (o > .6) { for (let i = 0; i < 6; i++) { const h = [60, 90, 150, 220, 290, 240][i] * ramp(t, at('tell') + i * .1, .35); rect(c, 500 + i * 58, F - 282 - h, 40, h, null, { fill: grey(i === 4 ? 1 : .5), r: 6 }); } }
    text(c, 670, F - 740, 'THE NUMBERS', 60, ramp(t, at('numbers') - .1, .25));
    fig(c, 210, F, 430, { lit: 1, side: true, armR: [.45, lerp(-.02, -.25, o)] });
  }, { arrive: 'up' });

  // S4: "Researchers looked at nearly three million American founders, and found the ones whose companies grew fastest."
  shot(L(5), L(6), [[L(5), 540, 790, 1.14], [at('three'), 540, 760, 1], [at('found') - .1, 540, 760, 1], [at('grew'), 560, 730, 1.12], [L(6), 560, 720, 1.18]], (c, t, far) => {
    const grow = ramp(t, at('grew') - .2, .8), pick = ramp(t, at('ones') - .1, .3);
    for (let r = 0; r < 8; r++) for (let i = 0; i < 13; i++) { const on = ramp(t, at('nearly') - .8 + ((i * 7 + r * 5) % 17) * .11, .2); if (on <= 0) continue; const hot = (r === 3 && i === 8) || (r === 2 && i === 4) || (r === 5 && i === 6); fig(c, 90 + i * 75 + (r % 2) * 20, 560 + r * 90, 78, { lit: hot && pick ? 1 : .22 * on }); if (hot && grow > 0) { const h = 150 * grow; seg(c, [[90 + i * 75 + (r % 2) * 20, 470 + r * 90], [90 + i * 75 + (r % 2) * 20, 470 + r * 90 - h]], 1, 7); path(c, [[72 + i * 75 + (r % 2) * 20, 470 + r * 90 - h + 20], [90 + i * 75 + (r % 2) * 20, 470 + r * 90 - h - 6], [108 + i * 75 + (r % 2) * 20, 470 + r * 90 - h + 20]]); c.strokeStyle = grey(1); c.lineWidth = 6; c.stroke(); } }
    const m = ramp(t, at('three') - .2, .3); if (m > 0) { text(c, 540, 270, '~3 MILLION', 110, m); text(c, 540, 355, 'US FOUNDERS', 46, .8 * m); }
    const u = ease(ramp(t, L(5) + .3, at('fastest') - L(5))), lx = lerp(150, 730, u), ly = lerp(620, 780, u) + Math.sin(u * 14) * 90;
    disc(c, lx, ly, 100, null, .95, 9); seg(c, [[lx + 72, ly + 72], [lx + 150, ly + 150]], .9, 18);
    text(c, 540, 450, 'GREW FASTEST', 60, ramp(t, at('fastest') - .15, .25));
  }, { arrive: 'zoom', fx: 670, fy: 700 });

  // S5: "Their average age wasn't twenty-five. It wasn't thirty. It was about forty-five."
  shot(L(6), L(9), [[L(6), 540, 760, 1], [at('thirty', 2) - .1, 540, 720, 1.08], [at('forty-five') - .1, 580, 700, 1.04], [at('forty-five') + .3, 580, 690, 1.14], [L(9), 580, 690, 1.18]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); }); lamp(c, 640, 180, { on: 1, top: -400, w: 380, toY: F, a: .09 });
    const b = at('wasn\'t', 2) - .1, d = at('about') - .1, v = t < b ? 25 : t < d ? 30 : Math.round(lerp(30, 45, ease(ramp(t, d, at('forty-five') - d + .1))));
    rect(c, 420, 340, 460, 520, .9, { fill: grey(.05), r: 30, lw: 7 }); text(c, 650, 420, 'AVERAGE AGE', 46, .8); text(c, 650, 620, String(v), 250, 1); text(c, 650, 800, 'FASTEST GROWERS', 34, .7);
    const n1 = ramp(t, at('twenty-five') - .1, .25) * (t < b ? 1 : 0), n2 = ramp(t, at('thirty', 2) - .1, .25) * (t < d ? 1 : 0); if (n1 + n2 > 0) G.cross(c, 650, 620, 160, Math.max(n1, n2), 1);
    const yes = ramp(t, at('forty-five'), .25); if (yes > 0) { sparks(c, 650, 620, ramp(t, at('forty-five'), .8), 14, 320); }
    const h = [.4, -.28]; fig(c, 220, F, 440, { lit: 1, side: true, armR: t > at('average') ? h : null, squash: 1 + .05 * pulse(t, at('forty-five'), .5), lean: -.08 * Math.max(n1, n2) });
  }, { arrive: 'right' });

  // S6: "And a fifty-year-old founder was almost twice as likely to build one of those top companies as a thirty-year-old."
  shot(L(9), L(10), [[L(9), 540, 760, 1.05], [at('twice') - .1, 540, 740, 1], [at('build'), 560, 720, 1.06], [L(10), 540, 760, 1.02]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 10; i++) rect(c, -220 + i * 160, 700 - (i % 4) * 100, 130, 900, .11, { fill: '#080808', lw: 2 }); });
    const kb = out(ramp(t, at('fifty-year-old') - .1, 2.2)), ka = out(ramp(t, at('thirty-year-old') - 2.4, 2.2));
    const tower = (x, n, k, lit) => { const f = n * k; for (let i = 0; i < Math.ceil(f); i++) { const y = F - (i + 1) * 78; rect(c, x - 110, y, 220, 74, lit, { fill: '#0b0b0b', r: 6, lw: 4 }); for (let q = 0; q < 3; q++) { c.fillStyle = grey(lit * .8, clamp(f - i)); c.fillRect(x - 80 + q * 62, y + 20, 36, 34); } } return F - f * 78; };
    const y1 = tower(300, 4, ka, .5), y2 = tower(760, 8, kb, 1);
    fig(c, 300, y1, 220, { lit: .55 }); fig(c, 760, y2, 220, { lit: 1, armR: t > at('build') ? [.12, -.5] : null });
    text(c, 300, y1 - 250, 'AGE 30', 54, .75); text(c, 760, y2 - 250, 'AGE 50', 62, 1);
    const x2 = ramp(t, at('twice') - .1, .25); if (x2 > 0) plate(c, 360, 450, '≈ 2×', x2, { size: 120 });
    text(c, 540, 220, 'CHANCE OF A TOP COMPANY', 44, ramp(t, at('top') - .2, .3));
  }, { arrive: 'down' });

  // S7: "Why would age help?"
  shot(L(10), L(11), [[L(10), 540, 800, 1.05], [L(11), 540, 760, 1.18]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); }); lamp(c, 540, 220, { on: 1, top: -400, w: 360, toY: F, a: .1 });
    fig(c, 540, F, 430, { lit: 1, tie: true, armR: [-.08, -.28] });
    put(c, 540, 600, c => text(c, 0, 0, 'WHY AGE?', 120, 1), { s: back(ramp(t, at('why'), .35)) });
    for (const [x, y, d] of [[230, 820, 0], [850, 800, .25], [300, 470, .45], [790, 440, .6]]) { const k = ramp(t, L(10) + d, .3); if (k > 0) text(c, x, y + Math.sin(t * 3 + x) * 14, '?', 110, .45 * k); }
  }, { arrive: 'zoom', fx: 540, fy: 900 });

  // S8: "Probably because by then, you've seen how an industry really works. You know which problems people will pay to solve."
  shot(L(11), L(13), [[L(11), 540, 760, 1], [at('industry'), 500, 700, 1.1], [L(12), 540, 760, 1.02], [at('pay') , 600, 740, 1.1], [L(13), 600, 730, 1.14]], (c, t, far) => {
    far(.3, c => { win(c, 760, 900, 220, 220, { p: .5, lit: .25 }); });
    rect(c, 130, 270, 820, 560, .8, { fill: '#080808', r: 20, lw: 6 }); const two = ramp(t, L(12), .3);
    if (two < 1) { c.save(); c.globalAlpha = 1 - two; text(c, 540, 335, 'HOW THE INDUSTRY WORKS', 40, .9);
      const N = [[260, 470, 'MAKER'], [560, 470, 'SELLER'], [820, 470, 'BUYER'], [410, 680, 'COST'], [700, 680, 'PROFIT']]; [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4]].forEach(([a, b], i) => { const k = ramp(t, at('seen') + i * .22, .35); if (k > 0) seg(c, [[N[a][0], N[a][1]], [lerp(N[a][0], N[b][0], k), lerp(N[a][1], N[b][1], k)]], .7, 6); });
      N.forEach(([x, y, s], i) => { const k = ramp(t, at('how') - .3 + i * .18, .3); if (k > 0) { rect(c, x - 85, y - 45, 170, 90, 1, { fill: grey(.1), r: 16 }); text(c, x, y, s, 32, 1); } }); c.restore(); }
    if (two > 0) { c.save(); c.globalAlpha = two; text(c, 540, 335, 'PROBLEMS', 48, .9); ['LATE ORDERS', 'LOST FILES', 'SLOW BILLING'].forEach((s, i) => { const y = 440 + i * 130, k = ramp(t, at('which') - .2 + i * .25, .3), hit = i === 2 ? ramp(t, at('pay') - .1, .3) : 0; if (k > 0) { rect(c, 190, y - 48, 700, 96, lerp(.4, 1, hit), { fill: grey(lerp(.06, .9, hit)), r: 16 }); text(c, 230, y, s, 38, .8, { align: 'left', dark: hit > .5 }); if (hit > .5) text(c, 850, y, 'PAYS $', 40, 0, { align: 'right', dark: true }); } }); c.restore(); }
    const py = ramp(t, at('pay') - .05, .5); if (py > 0) for (let i = 0; i < 3; i++) { const q = clamp(py * 1.4 - i * .2); coin(c, lerp(890, 760 + i * 70, q), F - 60 - 300 * Math.sin(q * Math.PI * .9), 30); }
    const h = [.44, -.3 + .05 * Math.sin(t * 2.5)]; fig(c, 240, F, 420, { lit: 1, tie: true, side: true, armR: h }); const [hx, hy] = hand(240, F, 420, 1, h); seg(c, [[hx, hy], [lerp(420, 500, two), lerp(830, 800, two)]], .8, 7);
  }, { arrive: 'right' });

  // S9: "You've built contacts, made mistakes on someone else's payroll, and saved a little money."
  shot(L(13), L(14), [[L(13), 500, 760, 1.04], [at('contacts'), 480, 750, 1.08], [at('mistakes') - .4, 520, 760, 1.04], [at('mistakes') + .2, 1580, 760, 1.04], [at('saved') - .3, 1600, 760, 1.06], [at('saved') + .3, 2660, 760, 1.04], [L(14), 2660, 750, 1.16]], (c, t, far) => {
    far(.25, c => { for (let i = 0; i < 16; i++) rect(c, -500 + i * 300, 200 + (i % 3) * 80, 220, 1100, .11, { fill: '#080808', lw: 2 }); });
    const pos = [[180, 620], [380, 420], [700, 420], [890, 620]]; pos.forEach(([x, y], i) => { const k = ramp(t, at('built') - .1 + i * .28, .3); if (k <= 0) return; seg(c, [[520, 900], [lerp(520, x, k), lerp(900, y, k)]], .6, 5); put(c, x, y, c => { disc(c, 0, 0, 72, '#0d0d0d', .9, 5); fig(c, 0, 58, 112, { lit: .8 }); }, { s: back(k) }); });
    fig(c, 520, F, 400, { lit: 1, tie: true }); text(c, 540, 240, 'CONTACTS', 70, ramp(t, at('contacts') - .2, .25));
    fig(c, 1900, F - 40, 420, { lit: .5, tie: true, armL: [-.2, -.2 - .1 * Math.sin(t * 6)] }); desk(c, 1560, F, 520, 220, .7); monitor(c, 1620, F - 222, 230, .6, .3, 3, t);
    const err = ramp(t, at('mistakes'), .3); if (err > 0) G.cross(c, 1620, F - 370, 60, err, 1);
    for (let i = 0; i < 6; i++) { const q = ramp(t, at('mistakes') - .1 + i * .18, .6); if (q > 0) disc(c, 1420 + i * 60, F - 420 + q * q * 390 , 24, grey(.35), .6, 3); }
    fig(c, 1300, F, 400, { lit: 1, side: true, armR: err > 0 ? [.1, -.45] : [.4, -.05] }); text(c, 1600, 300, "SOMEONE ELSE'S PAYROLL", 52, ramp(t, at('someone') - .2, .25));
    rect(c, 2640, F - 420, 300, 420, .9, { fill: grey(.04), r: 50, lw: 7 }); const m = Math.floor(ramp(t, at('saved') - .1, 1.2) * 12); for (let i = 0; i < m; i++) coin(c, 2690 + (i % 4) * 68, F - 45 - Math.floor(i / 4) * 66, 32);
    const q = (t * 2.2) % 1; coin(c, lerp(2520, 2790, q), F - 540 - Math.sin(q * Math.PI) * 90, 34); fig(c, 2440, F, 420, { lit: 1, side: true, armR: [.25, -.42] }); text(c, 2660, 300, 'A LITTLE SAVED', 60, ramp(t, at('little') - .2, .25));
  }, { arrive: 'left' });

  // S10: "The hoodie stories are memorable because they're rare."
  shot(L(14), L(15), [[L(14), 380, 780, 1.22], [at('because', 2), 430, 770, 1.12], [at('rare') - .1, 540, 750, .9], [L(15), 540, 750, .92]], (c, t, far) => {
    const r = ramp(t, at('rare') - .3, .4);
    for (let k = 0; k < 5; k++) for (let i = 0; i < 10; i++) { const x = 60 + i * 110 + (k % 2) * 40, y = 700 + k * 150; if (k === 2 && i === 2) continue; fig(c, x, y, 140, { lit: .18 + .2 * r }); }
    lamp(c, 320, 420, { on: 1, top: -700, w: 150, toY: 1000, a: .16 }); hoodie(c, 320, 1000, 220, 1);
    const m = ramp(t, at('memorable') - .2, .3); if (m > 0) text(c, 540, 330, 'MEMORABLE', 90, m);
    if (r > 0) plate(c, 560, 490, 'BECAUSE RARE', r, { size: 74 });
  }, { arrive: 'down' });

  // S11: "So if you think you missed your window, look again."
  shot(L(15), L(16), [[L(15), 520, 760, 1.04], [at('window'), 480, 700, 1.1], [at('again'), 540, 760, 1.02], [L(16), 560, 760, 1.05]], (c, t, far) => {
    street(c, far, t); shop(c, 760, ramp(t, at('again') - .05, .6) * .35, .8);
    const cl = ramp(t, at('missed', 2) - .1, .3); win(c, 120, 430, 280, 320, { p: .5, lit: lerp(.4, .9, cl) }); text(c, 260, 370, 'YOUR WINDOW?', 46, ramp(t, at('window') - .15, .25));
    const turn = ramp(t, at('look') - .1, .25); fig(c, 330, F + 10, 400, { lit: 1, side: turn > .5, armR: turn > .5 ? [.4, -.25] : null, lean: -.08 * cl * (1 - turn) });
    if (turn > 0) plate(c, 300, 280, 'LOOK AGAIN', turn, { size: 60 });
  }, { arrive: 'right' });

  // S12: "The years you think you wasted might be your biggest advantage."  The first street, with one change: your shutter goes up.
  shot(L(16), G.dur + 1, [[L(16), 520, 760, 1.04], [at('might'), 540, 760, 1], [at('advantage'), 545, 740, 1.02], [G.dur + .4, 545, 730, 1.05]], (c, t, far) => {
    street(c, far, t); const up = ease(ramp(t, at('biggest') - .1, at('advantage') - at('biggest') + .3)); shop(c, 780, lerp(.3, 1, up), 1);
    for (let i = 0; i < 5; i++) { const k = ramp(t, at('years') - .1 + i * .35, .35); if (k <= 0) continue; const h = (i + 1) * 70; rect(c, 60 + i * 96, F - h - (1 - out(k)) * 500, 92, h, .9, { fill: grey(lerp(.08, .85, up)), r: 8 }); }
    const s = at('years') + 1.4, climb = clamp((t - s) / Math.max(.3, at('biggest') - s)) * 4, st = Math.floor(climb), fr = climb - st, px = 106 + Math.min(climb, 4) * 96, py = F - (Math.min(st, 4) + 1) * 70 - (st < 4 ? 70 * fr + Math.sin(fr * Math.PI) * 40 : 0);
    const w = t > s; fig(c, w ? px : 590, w ? py : F, 300, { lit: 1, armR: up > .6 ? [.14, -.5] : null, armL: up > .6 ? [-.14, -.5] : null });
    const a = ramp(t, at('wasted') - .1, .25) * (1 - ramp(t, at('biggest') - .1, .25)); if (a > 0) text(c, 300, 300, 'WASTED YEARS?', 60, a);
    const b = ramp(t, at('advantage') - .15, .25); if (b > 0) { plate(c, 420, 330, 'YOUR ADVANTAGE', b, { size: 58 }); sparks(c, 780, F - 260, ramp(t, at('advantage'), .9), 14, 380); }
  }, { arrive: 'up' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
