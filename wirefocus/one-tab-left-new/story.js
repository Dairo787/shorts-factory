// WireFocus "One Tab Left", rich version. Running object: the big screen with its row of tabs; one of them is the plan.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, coin, lamp, win, desk, cal, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330, PLAN = 5;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const reach = (x, y, s, sgn, p) => [(p[0] - x - sgn * s * .16) / s, (p[1] - y + s * .45) / s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  function wall(c, k = .09) { for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, -200], [-240 + i * 195, F]], k, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3); }
  function room(c, t, { night = 1, lampA = .08, p = .6 } = {}) { wall(c); win(c, 100, 200, 200, 190, { p, lit: .28, kind: night ? 'moon' : 'sun', day: night ? 0 : .6 }); lamp(c, 880, 190, { top: -300, w: 200, a: lampA }); }
  // the screen: x 130..950, y 420..900. n tabs (fraction pops the newest), active, closed-from-the-end count is just n
  function screen(c, n, active, draw, { lit = .85, plan = PLAN, planLit = 1 } = {}) {
    seg(c, [[540, 900], [540, F - 190]], lit * .6, 18); rect(c, 130, 420, 820, 480, lit, { fill: '#0b0b0b', r: 18, lw: 6 }); seg(c, [[130, 500], [950, 500]], lit * .7, 3);
    const N = Math.ceil(n), w = Math.min(180, 796 / Math.max(1, N));
    for (let i = 0; i < N; i++) {
      const k = i === N - 1 ? clamp(n - i) : 1, x = 142 + i * w, isP = i === plan, on = i === active;
      c.fillStyle = grey(on ? 1 : isP ? lerp(.12, .6, planLit) : .17); c.beginPath(); c.roundRect(x + 2, 490 - 56 * out(k), w - 4, 56 * out(k), [10, 10, 0, 0]); c.fill();
      if (isP && k > .6) { if (w > 100) text(c, x + w / 2, 463, 'PLAN', 30, on || planLit > .6 ? 0 : 1, { dark: on || planLit > .6 }); else disc(c, x + w / 2, 462, 9, on || planLit > .6 ? '#000' : '#fff'); }
    }
    c.save(); c.beginPath(); c.rect(134, 504, 812, 390); c.clip(); draw(c); c.restore();
  }
  // the plan: written lines; n fraction = the line being typed, with a cursor
  function doc(c, n, t, lit = 1) {
    text(c, 540, 565, 'BUSINESS PLAN', 50, lit);
    for (let i = 0; i < Math.ceil(n); i++) { const w = (i % 3 === 2 ? 420 : 580) * clamp(n - i); seg(c, [[250, 640 + i * 44], [250 + w, 640 + i * 44]], lit * .9, 13); }
    const i = Math.max(0, Math.ceil(n) - 1), w = (i % 3 === 2 ? 420 : 580) * clamp(n - i); if (Math.floor(t * 2.5) % 2) seg(c, [[270 + w, 620 + i * 44], [270 + w, 660 + i * 44]], 1, 6);
  }
  const mail = (c, x, y, s) => { rect(c, x - s / 2, y - s * .32, s, s * .64, .95, { r: 10 }); seg(c, [[x - s / 2, y - s * .3], [x, y + s * .06], [x + s / 2, y - s * .3]], .95, 7); };
  function shoe(c, x, y, s, lit = 1) { put(c, x, y, c => { c.save(); line(c, lit, 7); c.fillStyle = '#151515'; c.beginPath(); c.moveTo(-100, 34); c.lineTo(-100, -46); c.quadraticCurveTo(-60, -34, -40, -58); c.quadraticCurveTo(10, -6, 70, -2); c.quadraticCurveTo(108, 4, 100, 34); c.closePath(); c.fill(); c.stroke(); c.restore(); seg(c, [[-100, 14], [102, 14]], lit, 6); }, { s: s / 200 }); }
  const video = (c, t) => { rect(c, 330, 560, 420, 250, .95, { fill: '#181818' }); c.fillStyle = '#fff'; path(c, [[505, 640], [590, 685], [505, 730]], true); c.fill(); seg(c, [[300, 850], [780, 850]], .35, 10); seg(c, [[300, 850], [300 + (t * 140) % 480, 850]], 1, 10); };
  // desk, laptop keys and you, typing or pointing; hands on the keys when type > 0
  function you(c, t, { x = 250, lit = 1, type = 0, point, lean = 0 } = {}) {
    desk(c, 540, F, 900, 190, .65); rect(c, 370, F - 214, 270, 24, .8, { r: 6 });
    const j = type ? Math.sin(t * 27) * 7 : 0, h = point || [430, F - 225 + j], h2 = point ? null : [390, F - 222 - j];
    fig(c, x, F - 20, 430, { lit, lean, armR: reach(x, F - 20, 430, 1, h), armL: h2 ? reach(x, F - 20, 430, -1, h2) : null });
  }

  // S1-S2: you sit down for one job; eleven tabs; one is the business plan
  shot(0, L(2), [[0, 540, 800, 1], [at('tabs'), 540, 700, 1.08], [L(1), 540, 680, 1.06], [at('plan'), 550, 650, 1.1], [L(2), 545, 700, 1.07]], (c, t) => {
    const n = lerp(2, 11, ramp(t, at('one') - .3, at('open') - at('one') + .2)), bp = ramp(t, at('business') - .2, .3);
    room(c, t); const sit = out(ramp(t, 0, .6));
    screen(c, n, bp > .5 ? PLAN : Math.ceil(n) - 1, c => { if (bp > .5) doc(c, 0, t); else { text(c, 540, 660, String(Math.floor(n)), 190, 1); text(c, 540, 800, 'TABS', 60, .8); } });
    you(c, t, { x: lerp(40, 240, sit), lit: 1 });
    const a = ramp(t, at('tonight') - .6, .25); if (a > 0) plate(c, 760, 1010, 'TONIGHT', a, { size: 70, r: -.07 });
  });

  // S3: one sentence, then email
  shot(L(2), L(3), [[L(2), 500, 760, 1.04], [at('sentence'), 520, 690, 1.14], [L(3), 560, 700, 1.1]], (c, t) => {
    const em = t > at('open', 2) - .1, s = ramp(t, at('type') - .1, at('sentence') - at('type') + .4);
    room(c, t); screen(c, 11, em ? 1 : PLAN, c => { if (!em) doc(c, s, t); else { const k = out(ramp(t, at('open', 2) - .1, .35)); put(c, 540, 700, c => mail(c, 0, 0, 260), { s: back(k) }); } });
    you(c, t, { type: !em, point: em ? [455, F - 250] : null });
    const a = ramp(t, at('one') - .1, .25) * (em ? 0 : 1); if (a > 0) plate(c, 540, 330, '1 SENTENCE', a, { size: 60 });
    if (em) plate(c, 540, 330, 'EMAIL', ramp(t, at('email') - .15, .25), { size: 84 });
  }, { arrive: 'zoom', d: .36, fx: 540, fy: 660 });

  // S4: nothing new, so the shoes in your cart
  shot(L(3), L(4), [[L(3), 520, 700, 1.08], [at('click'), 540, 720, 1], [at('shoes'), 540, 690, 1.08], [L(4), 540, 690, 1.1]], (c, t) => {
    const sh = t > at('click') - .05;
    room(c, t); screen(c, 11, sh ? 3 : 1, c => { if (!sh) { mail(c, 540, 690, 220); text(c, 540, 850, 'NOTHING NEW', 52, ramp(t, at('nothing') - .1, .3)); } else { const k = out(ramp(t, at('click') - .05, .3)); shoe(c, 540, 690 + 12 * Math.sin(t * 5), 380 * (.4 + .6 * k)); text(c, 540, 850, 'CART: 1', 52, ramp(t, at('cart') - .2, .3)); } });
    you(c, t, { point: [450, F - 250 - pulse(t, at('click') - .1, .3) * -20] });
    sparks(c, 540, 690, ramp(t, at('shoes') - .1, .6), 12, 300);
  }, { arrive: 'left' });

  // S5: a video starts playing; you call it research
  shot(L(4), L(5), [[L(4), 540, 730, 1], [at('playing'), 540, 690, 1.12], [at('research'), 520, 760, 1.04], [L(5), 510, 770, 1.08]], (c, t) => {
    room(c, t, { lampA: .04 }); screen(c, 11, 8, c => video(c, t));
    const pop = ramp(t, at('tell') - .2, .3), hp = [360, F - 300 + pulse(t, at('tell'), .6) * -40];
    you(c, t, { x: 240, lean: -.08 * pop, point: hp });
    rect(c, hp[0] - 35, hp[1] - 60, 80, 90, .85, { r: 10 }); for (let i = 0; i < 5; i++) { const k = (t * 1.3 + i / 5) % 1; disc(c, hp[0] - 20 + i * 13, hp[1] - 68 - Math.sin(k * 3.14) * 45, 9, '#fff'); }
    const r = ramp(t, at('research') - .15, .25); if (r > 0) { plate(c, 600, 330, '"RESEARCH"', r, { size: 74, r: -.05 }); }
  }, { arrive: 'right' });

  // S6: forty minutes later, still one sentence
  shot(L(5), L(6), [[L(5), 540, 650, 1.1], [at('plan', 2), 540, 730, 1], [at('one', 3), 540, 700, 1.1], [L(6), 540, 700, 1.13]], (c, t) => {
    const k = ease(ramp(t, L(5) - .1, 1.1)), min = Math.round(40 * k);
    room(c, t, { p: .2 + .6 * k }); screen(c, 11, PLAN, c => doc(c, 1, t, t > at('sentence', 2) - .1 ? 1 : .8));
    disc(c, 540, 270, 110, '#0b0b0b', .9, 8); seg(c, [[540, 270], [540 + Math.sin(min / 60 * 6.283) * 85, 270 - Math.cos(min / 60 * 6.283) * 85]], 1, 10); seg(c, [[540, 270], [590, 280]], .8, 10);
    you(c, t, { lean: -.06, point: [420, F - 260] });
    const a = ramp(t, at('forty') - .1, .25); if (a > 0) plate(c, 800, 320, '+' + min + ' MIN', a, { size: 52, r: .06 });
    const b = ramp(t, at('still') - .1, .25); if (b > 0) plate(c, 700, 830, 'STILL 1', b, { size: 70 });
  }, { arrive: 'up' });

  // S7-S8: by Friday twenty tabs; the plan is buried behind a shoe sale
  shot(L(6), L(8), [[L(6), 540, 720, 1], [at('tabs', 2), 540, 660, 1.08], [at('moved'), 540, 700, 1.04], [at('income'), 520, 720, 1.08], [at('shoe'), 550, 700, 1.1], [L(8), 545, 710, 1.08]], (c, t) => {
    const n = lerp(11, 20, ease(ramp(t, at('friday') - .1, 1.2))), bur = ease(ramp(t, at('buried') - .25, .5));
    room(c, t, { night: 0, p: .5 }); screen(c, n, bur > .5 ? 14 : PLAN, c => {
      doc(c, 1, t, lerp(1, .45, bur)); const inc = ramp(t, at('raise') - .15, .35) * (1 - bur * .8);
      if (inc > 0) { seg(c, [[640, 860], [lerp(640, 800, inc), lerp(860, 720, inc)]], 1, 14); text(c, 830, 690, '$', 90, inc); }
      if (bur > 0) put(c, 540, 700 - (1 - bur) * 600, c => { rect(c, -380, -180, 760, 370, 1, { fill: '#161616', r: 16 }); shoe(c, -130, 20, 330); plate(c, 200, -30, 'SALE', 1, { size: 100, r: -.1 }); }, { r: .03 });
    }, { planLit: 1 - bur * .6 });
    you(c, t, { lit: 1, point: [440, F - 245] });
    cal(c, 540, 230, 180, 'TODAY', 'FRI', { lit: 1 });
    const t20 = ramp(t, at('twenty') - .1, .25) * (1 - ramp(t, at('one', 4), .2)); if (t20 > 0) plate(c, 780, 340, '20 TABS', t20, { size: 58 });
    const w = ramp(t, at('moved') - .15, .25) * (1 - ramp(t, at('one', 4), .2)); if (w > 0) plate(c, 770, 990, 'STUCK', w, { size: 64, dark: true });
    if (bur > 0) { const x = 142 + PLAN * 39.8 + 20; G.arrow(c, x, 340, x, 420, bur, 1); plate(c, 330, 340, 'YOUR PLAN', ramp(t, at('buried'), .25), { size: 46, r: 0 }); }
  }, { arrive: 'down' });

  // S9: when the plan gets hard, every open tab is an exit
  shot(L(8), L(9), [[L(8), 540, 760, 1.06], [at('hard'), 540, 740, 1.12], [at('every'), 540, 780, .98], [L(9), 540, 760, 1.04]], (c, t) => {
    wall(c, .07); const hk = ramp(t, at('hard') - .1, .3), ev = at('every') - .1;
    for (let i = 0; i < 4; i++) { const x = 190 + i * 235, k = ramp(t, ev + i * .14, .3); rect(c, x - 90, 560, 180, F - 560, .25 + .65 * k, { fill: '#060606', r: 4 });
      if (k > 0) { glow(c, x, 900, 220, .2 * k); c.fillStyle = grey(.9, .85); path(c, [[x - 84, 566], [x - 84 + 70 * out(k), 600], [x - 84 + 70 * out(k), F - 40], [x - 84, F - 6]], true); c.fill(); rect(c, x - 82, 450, 164, 76, 1, { fill: '#fff', r: 8 }); text(c, x, 488, 'EXIT', 46, 0, { dark: true }); } }
    rect(c, 300, 260, 480, 120, .9, { r: 14 }); text(c, 540, 320, 'HARD PART', 62, lerp(.4, 1, hk));
    const look = t > ev ? Math.sin((t - ev) * 7) : 0;
    fig(c, 540 + 40 * look, F + 30, 400, { lit: 1, lean: .1 * look + .04 * hk, armL: hk > 0 ? [-.04, -.36] : null, armR: hk > 0 && t < ev ? [.04, -.36] : t > ev ? [.36, -.05] : null });
    sparks(c, 540, 320, ramp(t, at('exit') - .1, .6), 12, 330);
  }, { arrive: 'zoom', d: .36 });

  // S10-S11: close them; start with the cart
  shot(L(9), L(11), [[L(9), 540, 730, 1.04], [L(10), 540, 700, 1.1], [at('cart', 2), 545, 690, 1.09], [L(11), 540, 720, 1]], (c, t) => {
    const first = ease(ramp(t, at('close') - .1, at('them', 2) - at('close') + .5)), cart = ramp(t, at('cart', 2) - .1, .3), rest = ease(ramp(t, at('cart', 2) + .25, .6));
    const n = lerp(lerp(20, 11, first), 6, rest);
    room(c, t); screen(c, n, cart > 0 && rest < .5 ? 3 : PLAN, c => {
      if (cart > 0 && rest < .6) { shoe(c, lerp(540, 830, rest), lerp(700, 1000, rest * rest), 340); G.cross(c, 540, 700, 130, cart * (1 - rest)); } else doc(c, 1, t);
    });
    const x = 142 + (cart > 0 ? 3.5 : Math.ceil(n) - .5) * Math.min(180, 796 / Math.ceil(n)), tap = pulse(t % .36, 0, .36);
    you(c, t, { point: [lerp(420, 470, tap), F - 270 - 60 * tap] });
    if (first < 1 && t > at('close') - .1) sparks(c, x, 465, (t * 3) % 1, 8, 80);
    const a = ramp(t, at('close') - .05, .25) * (1 - cart); if (a > 0 && !cart) plate(c, 540, 300, 'CLOSE THEM', a, { size: 78 });
    if (cart > 0) plate(c, 540, 300, 'CART FIRST', cart, { size: 78, r: .04 });
  }, { arrive: 'left' });

  // S12-S14: write the next sentence, even if ugly; then the one after; hands on the keys
  shot(L(11), L(14), [[L(11), 525, 700, 1.08], [at('ugly'), 545, 700, 1.1], [L(12), 540, 720, 1.04], [L(13), 525, 860, 1.08], [L(14), 535, 840, 1.1]], (c, t) => {
    const w1 = ramp(t, at('write') - .1, at('sentence', 4) - at('write') + .4), w2 = ramp(t, at('then', 2) - .1, .9), w3 = ramp(t, L(13), L(14) - L(13));
    room(c, t, { lampA: .12 }); const u = t > at('ugly') - .1 && t < L(12);
    screen(c, 6 - 5 * ease(ramp(t, at('after') - .2, .8)), t > at('after') + .2 ? 0 : PLAN, c => {
      doc(c, 1 + w1 + w2 + w3 * 2.6, t);
      if (u) { const pts = []; for (let i = 0; i <= 40 * ramp(t, at('ugly') - .1, .4); i++) pts.push([250 + i * 14.5, 712 + Math.sin(i * 2.4) * 12]); if (pts.length > 1) seg(c, pts, 1, 5); }
    }, { plan: t > at('after') + .2 ? 0 : PLAN });
    you(c, t, { type: 1, lean: .04 });
    sparks(c, 500, F - 230, (t * 2.5) % 1, 10, 150);
    const a = ramp(t, at('ugly') - .1, .25) * (u ? 1 : 0); if (a > 0) plate(c, 540, 330, 'UGLY IS OK', a, { size: 74, r: -.04 });
    const b = ramp(t, at('after') - .15, .25) * (t < L(13) ? 1 : 0); if (b > 0) plate(c, 540, 330, '+1 MORE', b, { size: 74 });
    const k = ramp(t, at('keys') - .2, .25); if (k > 0) plate(c, 700, 1060, 'KEEP TYPING', k, { size: 58 });
  }, { arrive: 'right' });

  // S15: the first picture with one change: one tab, and it is the plan
  shot(L(14), G.dur + 1, [[L(14), 540, 800, 1], [at('last'), 540, 680, 1.08], [G.dur + .5, 540, 690, 1.14, 'lin']], (c, t) => {
    room(c, t, { lampA: .14 }); glow(c, 540, 660, 650, .14 * ramp(t, at('plan', 4) - .2, .4));
    screen(c, 1, 0, c => doc(c, 5.5 + ramp(t, L(14), 3) * 1.4, t), { plan: 0, lit: 1 });
    you(c, t, { type: 1 });
    const a = ramp(t, at('last') - .15, .3); if (a > 0) plate(c, 540, 300, '1 TAB LEFT', a, { size: 86 });
    sparks(c, 232, 465, ramp(t, at('plan', 4) - .1, .6), 12, 170);
  }, { arrive: 'fade', d: .4 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
