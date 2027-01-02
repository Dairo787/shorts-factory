// WireFocus "First Ring", rich version. Running object: the 5:30 alarm clock.
// Example maths: 3 snoozes x 10 min = 30 min a morning, about 182 hours a year.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, coin, lamp, win, cal, bulb, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330, BED = F - 190;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);

  // x,y = middle of the dial; ring 0..1 shakes it
  function clock(c, x, y, r, txt, { ring = 0, t = 0, lit = 1, btn = 0 } = {}) {
    put(c, x + ring * 9 * wave(t, 12), y, c => {
      if (ring > 0) glow(c, 0, 0, r * 3, .25 * ring);
      for (const q of [-1, 1]) { put(c, q * r * .68, -r * .88, c => { c.save(); line(c, lit, 8); c.fillStyle = '#151515'; c.beginPath(); c.arc(0, 0, r * .34, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }, { r: q * .6 }); seg(c, [[q * r * .55, r * .78], [q * r * .8, r * 1.18]], lit, 10); }
      rect(c, -r * .22, -r * 1.28 + btn * 14, r * .44, r * .26, lit, { r: 8, fill: grey(.7) });
      disc(c, 0, 0, r, '#0c0c0c', lit, 9); text(c, 0, 0, txt, r * .62, lit);
      if (ring > 0) for (const q of [-1, 1]) for (let i = 1; i <= 2; i++) { c.save(); line(c, ring * (.5 + .5 * wave(t - i * .09, 3)), 7); c.beginPath(); c.arc(0, 0, r + 34 * i, q > 0 ? -.45 : Math.PI - .45, q > 0 ? .45 : Math.PI + .45); c.stroke(); c.restore(); }
    }, { r: ring * .07 * wave(t, 9) });
  }
  function room(c, { day = 0, lp = .25 } = {}) {
    for (let i = 0; i < 10; i++) seg(c, [[-260 + i * 180, -100], [-260 + i * 180, F]], .07, 2);
    win(c, 110, 300, 360, 380, { p: .4 + day * .2, kind: day > .5 ? 'sun' : 'moon', day, lit: .35 }); lamp(c, 820, 200, { on: lp, top: -400, w: 300, toY: F, a: .07 });
  }
  function bed(c, x = 40) { rect(c, x, BED - 120, 44, 310, .6, { r: 12 }); rect(c, x + 40, BED, 700, 90, .6, { r: 24, lw: 6, fill: '#0e0e0e' }); for (const q of [90, 690]) seg(c, [[x + q, BED + 90], [x + q, F]], .6, 12); rect(c, x + 60, BED - 56, 190, 60, .75, { r: 28, lw: 5, fill: '#161616' }); }
  function stand(c) { rect(c, 790, F - 200, 220, 26, .7, { r: 8 }); seg(c, [[820, F - 174], [820, F]], .6, 10); seg(c, [[980, F - 174], [980, F]], .6, 10); }
  const CX_ = 900, CY_ = F - 300;
  // you, lying: feet to the right, head on the pillow; up 0..1 sits up
  function sleeper(c, t, { up = 0, lit = .85, arm = null, cover = 1 } = {}) {
    const br = 1 + .015 * wave(t, .35), x = 520;
    put(c, x, BED - 40, c => fig(c, 0, 0, 390 * br, { lit, side: true, armR: arm }), { r: lerp(-Math.PI / 2 + .12, 0, up) });
    if (cover > 0) { c.save(); c.globalAlpha *= cover; rect(c, 340, BED - 96, 400, 110, .7, { r: 40, lw: 6, fill: '#141414' }); seg(c, [[370, BED - 40], [710, BED - 52]], .35, 4); c.restore(); }
  }
  const zz = (c, t, x, y) => { for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI); text(c, x + k * 70, y - k * 150, 'z', 40 + k * 40, .8); c.restore(); } };

  // S1: "Last night you set an alarm for five thirty, because tomorrow was finally the day."
  shot(0, L(1), [[0, 680, 880, 1.06], [at('five'), 720, 900, 1.22], [at('tomorrow'), 550, 800, 1.04], [L(1), 550, 790, 1.06]], (c, t) => {
    room(c, { lp: .9 }); bed(c); stand(c); const set = at('five') - .1, k = ramp(t, set, .35);
    clock(c, CX_, CY_, 95, k < 1 ? '--:--' : '5:30', { lit: 1, btn: pulse(t, set, .35) });
    fig(c, 620, BED + 10, 380, { lit: 1, side: true, armR: t < at('because') ? [.53, .02 + .03 * wave(t, 3)] : mix([.53, .02], [.18, -.45], ramp(t, at('because'), .4)) });
    rect(c, 340, BED - 20, 400, 60, .7, { r: 26, lw: 5, fill: '#141414' });
    const d = back(ramp(t, at('tomorrow') - .1, .3)); if (d > 0) put(c, 740, 500, c => { rect(c, -200, -80, 400, 160, 1, { r: 18, fill: '#fff' }); text(c, 0, 0, 'THE DAY', 76, 0, { dark: true }); }, { s: d, r: -.04 });
  });
  // S2: "Now it's ringing, and your thumb is already on snooze."
  const T2 = L(1);
  shot(T2, L(2), [[T2, 540, 760, 1], [at('thumb'), 540, 740, 1.04], [L(2), 540, 730, 1.12]], (c, t) => {
    const hit = at('snooze') - .05, ring = ramp(t, at('ringing') - .2, .15) * (1 - ramp(t, hit + .15, .15)), down = ease(ramp(t, hit, .12));
    room(c, { lp: .3 }); rect(c, 160, 1150, 760, 40, .7, { r: 10 }); for (const x of [220, 860]) seg(c, [[x, 1190], [x, F]], .6, 14);
    clock(c, 560, 900, 200, '5:30', { ring: Math.max(.35 * (t < hit), ring), t, btn: down * 2.4 });
    const k = ease(ramp(t, at('thumb') - .25, hit - at('thumb') + .25)), hx = lerp(150, 520, k), hy = lerp(900, 640, k) + down * 34;
    c.save(); line(c, .9, 74); c.beginPath(); c.moveTo(-200, 900); c.quadraticCurveTo(hx - 300, hy - 180, hx - 110, hy - 70); c.stroke(); c.restore(); disc(c, hx - 110, hy - 70, 72, '#fff'); seg(c, [[hx - 100, hy - 60], [hx, hy]], 1, 52);
    if (t > hit) { sparks(c, 560, 610, ramp(t, hit, .45), 10, 200); plate(c, 760, 470, 'SNOOZE', ramp(t, hit, .2), { size: 66, r: 0 }); }
  }, { arrive: 'zoom', d: .3, fx: 780, fy: 900 });
  // S3: "Ten more minutes."
  const T3 = L(2);
  shot(T3, L(3), [[T3, 520, 850, 1], [L(3), 525, 880, 1.04]], (c, t) => {
    room(c, { lp: .15 }); bed(c); stand(c); const k = ramp(t, T3 + .05, .3); clock(c, CX_, CY_, 95, k < .5 ? '5:30' : '5:40', {});
    sleeper(c, t, {}); zz(c, t, 210, BED - 200); put(c, 640, 760, c => text(c, 0, 0, '+10 MIN', 130, 1), { s: back(ramp(t, T3 + .05, .35)) });
  }, { arrive: 'fade', d: .2 });
  // S4: "It's dark, you slept badly, and the plan will still be there tonight."
  const T4 = L(3);
  function plan(c, x, y, s = 1, lit = 1, r = 0) { put(c, x, y, c => { rect(c, -140, -100, 280, 200, lit, { r: 14, lw: 7, fill: '#101010' }); text(c, 0, -55, 'THE PLAN', 46, lit); for (let i = 0; i < 3; i++) { rect(c, -105, -12 + i * 36, 22, 22, lit * .8, { r: 4, fill: null, lw: 3 }); seg(c, [[-60, i * 36], [95 - i * 22, i * 36]], lit * .6, 8); } }, { s, r }); }
  shot(T4, L(4), [[T4, 520, 780, 1.08], [at('slept'), 500, 860, 1.14], [at('plan') - .1, 570, 760, 1.02], [L(4), 570, 750, 1.06]], (c, t) => {
    const toss = t > at('slept') - .1 && t < at('plan') ? wave(t, 2.2) : 0;
    room(c, { lp: .12 }); glow(c, 290, 480, 300, .2 * pulse(t, at('dark') - .1, .8)); bed(c); stand(c); clock(c, CX_, CY_, 95, '5:40', { lit: .7 });
    put(c, 520, BED - 40, c => put(c, -520, -(BED - 40), c => sleeper(c, t)), { r: .07 * toss });
    if (toss) for (let i = 0; i < 3; i++) seg(c, [[200 + i * 90, BED - 250], [230 + i * 90, BED - 290], [260 + i * 90, BED - 250]], .8, 7);
    const k = ramp(t, at('plan') - .2, .3), mv = ease(ramp(t, at('still'), at('tonight') - at('still') + .1));
    if (k > 0) { plan(c, lerp(560, 760, mv), 560 - (1 - out(k)) * 200, 1); const tn = ramp(t, at('tonight') - .15, .25); if (tn > 0) plate(c, 760, 730, 'TONIGHT', tn, { size: 52, r: 0, dark: true }); }
  }, { arrive: 'right' });
  // S5: "Tonight you're tired, so the plan moves to tomorrow."  You push the plan one box along.
  const T5 = L(4);
  shot(T5, L(5), [[T5, 500, 820, 1.04], [at('moves') + .2, 580, 820, 1.06], [L(5), 580, 820, 1.1]], (c, t) => {
    room(c, { lp: .6 }); const mv = ease(ramp(t, at('plan', 2) - .05, at('tomorrow', 2) - at('plan', 2) + .1));
    [[300, 'TONIGHT'], [800, 'TOMORROW']].forEach(([x, n], i) => { rect(c, x - 180, 560, 360, 290, i ? lerp(.35, .9, mv) : lerp(.9, .35, mv), { r: 20, lw: 5, fill: '#090909' }); text(c, x, 910, n, 52, i ? lerp(.45, 1, mv) : lerp(1, .45, mv)); });
    const x = lerp(300, 800, mv); plan(c, x, 705, 1, 1, Math.sin(mv * Math.PI) * .12);
    const s = 330; fig(c, lerp(160, 590, mv) + 20, F, s, { lit: 1, side: true, lean: .12, armR: [.34, -.24], armL: [.4, -.16] });
  }, { arrive: 'left' });
  // S6: "Three snoozes a morning is half an hour gone."  Three clocks, each a ten-minute slice of one dial.
  const T6 = L(5);
  shot(T6, L(6), [[T6, 540, 760, 1], [at('half'), 540, 720, 1.06], [L(6), 540, 720, 1.1]], (c, t) => {
    room(c, { lp: .3 }); const ts = [at('three') - .05, at('snoozes') + .05, at('morning') - .05];
    ts.forEach((a, i) => { const k = ramp(t, a, .3); if (k > 0) put(c, 230 + i * 310, 400, c => { clock(c, 0, 0, 100, '+10', { ring: 1 - ramp(t, a + .3, .3), t }); }, { s: back(k) }); });
    const half = ramp(t, at('half') - .15, .4), n = ts.reduce((s, a) => s + ramp(t, a, .3), 0);
    disc(c, 540, 830, 210, '#0d0d0d', .8, 8); c.save(); c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 20; c.beginPath(); c.moveTo(540, 830); c.arc(540, 830, 194, -Math.PI / 2, -Math.PI / 2 + Math.PI * n / 3); c.fill(); c.restore();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; seg(c, [[540 + Math.sin(a) * 180, 830 - Math.cos(a) * 180], [540 + Math.sin(a) * 200, 830 - Math.cos(a) * 200]], .5, 5); }
    if (half > 0) plate(c, 540, 1120, '30 MIN GONE', half, { size: 68, r: 0 });
    fig(c, 150, F + 10, 280, { lit: 1, armR: half > 0 ? [.12, -.35] : null });
  }, { arrive: 'up' });
  // S7: "Over a year, that's more than a hundred and eighty hours."  182 small blocks pile up.
  const T7 = L(6);
  shot(T7, L(7), [[T7, 540, 760, 1.03], [at('eighty'), 540, 740, 1], [L(7), 540, 740, 1.02]], (c, t) => {
    room(c, { lp: .2 }); const n = Math.round(182 * ease(ramp(t, T7 + .1, at('hours') - T7)));
    for (let i = 0; i < n; i++) { const x = 190 + (i % 14) * 54, y = 1150 - Math.floor(i / 14) * 48, fresh = i > n - 14 && n < 182; c.fillStyle = grey(fresh ? 1 : .68); c.beginPath(); c.roundRect(x - 23, y - 20, 46, 40, 7); c.fill(); }
    put(c, 540, 360, c => text(c, 0, 0, n + '', 200, 1), { s: 1 + .12 * pulse(t, at('hours') - .1, .4) }); text(c, 540, 500, 'HOURS A YEAR', 54, .8);
    fig(c, 112, F, 170, { lit: 1, armR: [.15, -.45] });
  }, { arrive: 'right' });
  // S8: "That's enough time to learn a skill that pays."
  const T8 = L(7);
  shot(T8, L(8), [[T8, 540, 780, 1], [at('skill'), 500, 720, 1.1], [at('pays'), 580, 780, 1.04], [L(8), 580, 780, 1.08]], (c, t) => {
    for (let i = 0; i < 10; i++) seg(c, [[-260 + i * 180, -100], [-260 + i * 180, F]], .08, 2); lamp(c, 540, 220, { on: 1, top: -400, w: 420, toY: F, a: .09 });
    rect(c, 230, F - 250, 720, 30, .8, { r: 8 }); for (const x of [280, 900]) seg(c, [[x, F - 220], [x, F]], .7, 12);
    const k = ramp(t, at('skill') - .1, .3); bulb(c, 520, F - 250, 320, k); sparks(c, 520, F - 450, ramp(t, at('skill'), .6), 12, 230);
    const tap = Math.abs(wave(t, 2)); const p = ramp(t, at('pays') - .15, .6); for (let i = 0; i < 8; i++) { const q = clamp(p * 2 - i * .15); if (q > 0) coin(c, 760 + (i % 2) * 110, F - 300 - Math.floor(i / 2) * 78 - (1 - out(q)) * 400, 42); }
    if (t > at('pays') - .1) text(c, 820, 620, '$', 200, 1);
    fig(c, 190, F, 420, { lit: 1, side: true, armR: [.42, -.05 - .15 * tap], armL: [.46, -.02] }); seg(c, [[300, F - 270 - 70 * tap], [370, F - 300 - 70 * tap]], .9, 18);
  }, { arrive: 'zoom', d: .35, fx: 540, fy: 800 });
  // S9: "And you spend it arguing with a pillow."
  const T9 = L(8);
  shot(T9, L(9), [[T9, 520, 850, 1.1], [at('pillow'), 560, 840, 1.2], [L(9), 560, 840, 1.24]], (c, t) => {
    room(c, { lp: .3 }); bed(c, 120); const a = wave(t, 2.2), pk = back(ramp(t, at('arguing') - .15, .3));
    fig(c, 350, BED + 10, 400, { lit: 1, side: true, armR: [.3 + .1 * a, -.25 - .18 * a], armL: [.22, -.1 + .18 * a], lean: .05 * a });
    rect(c, 180, BED - 30, 380, 70, .7, { r: 30, lw: 5, fill: '#141414' });
    put(c, 750, BED - 110 - 30 * Math.abs(a) * pk, c => { c.save(); line(c, 1, 8); c.fillStyle = '#242424'; c.beginPath(); c.moveTo(-130, -75); c.quadraticCurveTo(0, -40, 130, -75); c.quadraticCurveTo(95, 0, 130, 75); c.quadraticCurveTo(0, 40, -130, 75); c.quadraticCurveTo(-95, 0, -130, -75); c.fill(); c.stroke(); c.restore(); }, { r: -.1 * a });
    const say = (x, y, s, k) => { if (k > 0) put(c, x, y, c => { rect(c, -170, -60, 340, 120, 1, { r: 50, fill: '#fff' }); text(c, 0, 0, s, 46, 0, { dark: true }); }, { s: back(k) }); };
    say(430, 560, 'GET UP?', ramp(t, at('spend') - .1, .25)); say(720, 720, 'STAY...', ramp(t, at('with') - .1, .25));
  }, { arrive: 'right' });
  // S10: "Every morning, the plan loses to the first excuse of the day."
  const T10 = L(9);
  shot(T10, L(10), [[T10, 540, 780, 1], [at('excuse'), 560, 760, 1.08], [L(10), 560, 760, 1.12]], (c, t) => {
    room(c, { lp: .25 }); const push = ease(ramp(t, at('loses') - .1, at('excuse') + .2 - at('loses')));
    rect(c, 110, F - 90, 860, 30, .6, { r: 10 }); for (const x of [180, 900]) seg(c, [[x, F - 60], [x, F]], .6, 14);
    const px = lerp(360, 230, push), py = push > .95 ? ease(ramp(t, at('excuse') + .2, .4)) : 0;
    plan(c, px + py * 50, F - 195 + py * 130, .95, lerp(1, .35, push), -py * 1.4);
    const ex = lerp(860, 520, push); put(c, ex, F - 240, c => { rect(c, -140, -150, 280, 300, 1, { r: 24, fill: '#fff' }); text(c, 0, -40, 'FIRST', 58, 0, { dark: true }); text(c, 0, 40, 'EXCUSE', 58, 0, { dark: true }); }, { r: -.06 });
    const s = ramp(t, at('every') - .1, .3); plate(c, 540, 330, 'EVERY MORNING', s, { size: 56, r: 0, dark: true });
    if (t > at('excuse')) { text(c, 540, 500, 'PLAN 0 : 1 EXCUSE', 66, 1); sparks(c, 370, F - 240, ramp(t, at('excuse'), .5), 9, 150); }
  }, { arrive: 'left' });
  // S11: "From now on, the excuse gets no vote."  Its ballot is thrown back.
  const T11 = L(10);
  shot(T11, L(11), [[T11, 540, 800, 1.04], [at('vote'), 560, 760, 1.12], [L(11), 560, 760, 1.15]], (c, t) => {
    room(c, { lp: .7 }); rect(c, 520, 900, 380, 430, .9, { r: 18, lw: 8, fill: '#0d0d0d' }); rect(c, 620, 880, 180, 34, 1, { r: 8, fill: '#000' }); text(c, 710, 1100, 'VOTE', 90, 1);
    const go = ease(ramp(t, at('from') - .1, at('excuse', 2) - at('from') + .3)), no = ease(ramp(t, at('no') - .1, .5));
    const x = lerp(lerp(300, 700, go), 960, no), y = lerp(760 - Math.sin(go * Math.PI) * 120, 420, no);
    put(c, x, y, c => { rect(c, -110, -75, 220, 150, lerp(1, .4, no), { r: 12, fill: grey(lerp(.95, .25, no)) }); text(c, 0, 0, 'EXCUSE', 42, 0, { dark: true }); }, { r: no * 1.2 + go * .1 });
    const nk = ramp(t, at('no') - .1, .25); if (nk > 0) { G.cross(c, 710, 760, 90, nk, 1); sparks(c, 710, 760, ramp(t, at('no'), .5), 10, 190); }
    const slap = pulse(t, at('no') - .25, .5); fig(c, 270, F, 420, { lit: 1, side: true, armR: mix([.2, .0], [.5, -.3], Math.max(slap, nk * .6)) });
  }, { arrive: 'up' });
  // S12: "Feet on the floor before the second ring."
  const T12 = L(11);
  shot(T12, L(12), [[T12, 520, 960, 1.35], [at('second') - .2, 540, 950, 1.25], [L(12), 600, 880, 1.08]], (c, t) => {
    room(c, { lp: .5 }); bed(c, -60); stand(c); const down = ease(ramp(t, at('feet') - .1, at('floor') - at('feet') + .1));
    fig(c, 380, BED + 20, 380, { lit: 1, side: true, armR: [.22, .12] });
    for (const [x, d] of [[430, 0], [550, .12]]) { const k = clamp(down * 1.2 - d), y = lerp(BED - 20, F - 22, k); seg(c, [[x - 20, BED - 10], [x + 80 * k + 10, BED + 10], [x + 70 * k, y]], 1, 44); rect(c, x + 70 * k - 30, y - 16, 120, 38, 1, { r: 19, fill: '#fff' }); }
    if (t > at('floor')) { G.ring(c, 520, F - 5, ramp(t, at('floor'), .5), 170); G.ring(c, 640, F - 5, ramp(t, at('floor') + .1, .5), 170); }
    const r2 = t > at('second') - .1; clock(c, CX_, CY_, 95, '5:30', { t, ring: r2 ? 0 : .6 });
    if (r2) plate(c, 700, 660, 'BEFORE RING 2', ramp(t, at('second') - .1, .25), { size: 54, r: 0 });
  }, { arrive: 'down' });
  // S13/14: "Mornings will always be a bitch. Get up anyway."  The dark presses; you stand up into it.
  const T13 = L(12), GU = L(13);
  shot(T13, L(14), [[T13, 540, 880, 1.16], [GU - .1, 540, 880, 1.2], [at('anyway') + .2, 540, 760, 1]], (c, t) => {
    const up = ease(ramp(t, at('get') - .05, at('anyway') - at('get') + .2)), full = ramp(t, at('anyway') - .1, .4);
    room(c, { day: .05 + .75 * full, lp: .2 + .8 * full }); bed(c, -60); stand(c); clock(c, CX_, CY_, 95, '5:30', { lit: .6 });
    const press = lerp(lerp(420, 640, ramp(t, T13, 1)), 160, up);
    if (up < 1) { c.save(); c.globalAlpha *= 1 - up; rect(c, 300, press - 110, 480, 220, .75, { r: 110, lw: 6, fill: '#1b1b1b' }); text(c, 540, press, 'MORNING', 76, .95); c.restore(); }
    const s = 440, crouch = 1 - up; fig(c, 560, lerp(BED + 20, F, up), s * (1 - .2 * crouch), { lit: 1, squash: 1 - .12 * crouch, lean: .1 * crouch * (1 - up), armL: up > .2 ? mix([-.1, .1], [-.24, -.48], up) : [-.16, .14], armR: up > .2 ? mix([.1, .1], [.24, -.48], up) : [.16, .14] });
    sparks(c, 560, 780, ramp(t, at('anyway'), .7), 16, 380);
  }, { arrive: 'fade', d: .3 });
  // S15: "You'll never feel fucking ready."  The ready meter stays empty; you walk past it.
  const T15 = L(14);
  shot(T15, L(15), [[T15, 540, 780, 1.08], [at('ready'), 540, 760, 1.14], [L(15), 560, 760, 1.04]], (c, t) => {
    room(c, { day: .7, lp: .8 }); rect(c, 560, 330, 420, 180, .85, { r: 22, lw: 6, fill: '#0b0b0b' }); text(c, 770, 380, 'READY?', 52, 1); rect(c, 600, 430, 340, 46, .8, { r: 23 });
    const f = .12 + .08 * wave(t, 1.3) - .18 * ramp(t, at('ready') - .1, .3); if (f > .02) rect(c, 606, 436, 328 * f, 34, null, { r: 17, fill: '#fff' }); const z = ramp(t, at('ready') - .05, .25); if (z > 0) plate(c, 770, 620, '0%', z, { size: 90, r: -.06 });
    const go = ease(ramp(t, T15, L(15) - T15)), x = lerp(220, 640, go), sw = wave(t, 1.8); fig(c, x, F - Math.abs(sw) * 16, 440, { lit: 1, side: true, lean: .08, armL: [-.14 - .1 * sw, .16], armR: [.14 + .1 * sw, .16] });
  }, { arrive: 'right' });
  // S16: the first picture with one change: the bed is empty and you are up.
  const T16 = L(15);
  shot(T16, G.dur + 1, [[T16, 600, 820, 1.02], [at('rings') - .1, 620, 800, 1.08], [G.dur + .4, 620, 790, 1.14, 'lin']], (c, t) => {
    const rg = ramp(t, at('rings') - .1, .15) * (1 - ramp(t, at('once') + .3, .25));
    room(c, { day: .35, lp: .9 }); bed(c); stand(c); clock(c, CX_, CY_, 95, '5:30', { ring: rg, t, btn: ramp(t, at('once') + .3, .1) });
    rect(c, 330, BED - 24, 420, 40, .7, { r: 18, lw: 5, fill: '#141414' });
    const press = ease(ramp(t, at('once') - .05, .35)); const s = 520, x = 620, h = mix([.08, .12], [(CX_ - 40 - x) / s - .16, (CY_ - 90 - (F - s * .45)) / s], press);
    fig(c, x, F, s, { lit: 1, armR: h, armL: press > .5 ? null : [-.08, .12] }); if (rg > 0) plate(c, 760, 560, 'ONE RING', ramp(t, at('rings') - .1, .25), { size: 66, r: -.04 });
  }, { arrive: 'fade', d: .3 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
