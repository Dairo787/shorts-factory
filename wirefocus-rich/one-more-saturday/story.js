// WireFocus TEST "One More Saturday", rich version (2027-01-01). Same narration and word times as wirefocus/one-more-saturday.
// One running idea: an hour of your life is a white clock block. You sell blocks, the price on the block never moves,
// then you keep one block, spend it on a skill, and the price moves.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L, W } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, hour, price, coin, lamp, win, desk, monitor, plant, cal, bulb, smoke, sparks, plate, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330, OLD = '$20/HR', NEW = '$40/HR';
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const crescent = (c, x, y, r) => { c.save(); c.beginPath(); c.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r); c.arc(x + r * .5, y - r * .25, r * .88, 0, 7); c.clip('evenodd'); disc(c, x, y, r, '#fff'); c.restore(); };
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);

  // ---------- the office: a shift board on the wall, lamps, the manager, the team from behind ----------
  // sat: what is in the Saturday column per row: 0 empty, 1 block; ask 0..1 = the empty Saturday cells flash
  const ROWS = ['YOU', 'SAM', 'LEE'], DAYS = ['M', 'T', 'W', 'T', 'F', 'SAT'];
  const colX = i => 246 + i * 118 + (i === 5 ? 24 : 0), rowY = r => 400 + r * 118;
  function board(c, t, { sat = [0, 0, 0], ask = 0, free = 0, q = 0 }) {
    rect(c, 70, 210, 940, 520, .5, { r: 16, lw: 5 }); text(c, 104, 262, 'SHIFTS', 40, .8, { align: 'left' });
    c.fillStyle = grey(1, .07 + .1 * ask); c.beginPath(); c.roundRect(colX(5) - 74, 288, 148, 424, 14); c.fill();
    rect(c, colX(5) - 74, 288, 148, 424, lerp(.55, 1, ask), { fill: null, r: 14, lw: 5 });
    DAYS.forEach((d, i) => text(c, colX(i), 320, d, i === 5 ? 44 : 34, i === 5 ? 1 : .6));
    ROWS.forEach((n, r) => {
      text(c, 104, rowY(r), n, 34, r ? .45 : 1, { align: 'left' });
      for (let i = 0; i < 5; i++) hour(c, colX(i), rowY(r), 78, { lit: r ? .5 : .8, solid: !r });
      const s = sat[r]; if (s > 0) { put(c, colX(5), rowY(r), c => hour(c, 0, 0, 92, { lit: r ? .62 : 1, turn: 0 }), { s: back(s) }); }
      else if (!(r === 0 && free > 0)) { c.save(); c.setLineDash([12, 10]); rect(c, colX(5) - 42, rowY(r) - 42, 84, 84, lerp(.45, 1, ask), { fill: null, r: 12 }); c.restore(); }
    });
    if (q > 0) for (let i = 0; i < 3; i++) if (!sat[i]) put(c, colX(5), rowY(i), c => text(c, 0, 0, '?', 74, 1), { s: back(q) });
    if (free > 0) put(c, colX(5), rowY(0), c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-62, -36, 124, 72, 14); c.fill(); c.restore(); text(c, 0, 0, 'OFF', 50, 0, { dark: true }); }, { s: back(free) });
  }
  function officeBack(c, t, o) {
    for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, 130], [-240 + i * 195, 1140]], .09, 2);              // wall panels
    seg(c, [[-400, 1140], [1500, 1140]], .16, 3); board(c, t, o);
    lamp(c, 130, 130, { on: .7, top: -300, w: 230, toY: 1250, a: .05 }); lamp(c, 950, 130, { on: .7 + .3 * (o.ask || 0), top: -300, w: 230, toY: 1250, a: .07 });
  }
  // the manager stands under the board and points a stick at the Saturday column; the price of your hour hangs under the board
  const manager = (c, x, k) => { const h = [lerp(.1, .42, out(k)), lerp(.3, -.2, out(k))], [hx, hy] = hand(x, 1150, 390, 1, h); seg(c, [[hx - 20, hy + 22], mix([hx + 60, hy - 60], [792, 560], out(k))], .75, 8); fig(c, x, 1150, 390, { lit: .62, tie: true, armR: h }); };

  // S1: "Your manager asks who can cover Saturday, and your hand goes up first."
  shot(0, L(1), [[0, 540, 760, .98], [at('who') + .1, 560, 745, 1.04], [at('saturday') + .15, 532, 720, 1.07], [at('hand') - .05, 540, 790, .97], [at('up') + .2, 534, 720, 1.06], [L(1) + .2, 534, 700, 1.08]], (c, t, far) => {
    const up = out(ramp(t, at('hand') + .02, .38)), got = ramp(t, at('first') + .05, .28), ask = clamp(.45 + .55 * pulse(t, .1, .8) + pulse(t, at('saturday'), .9)) * (1 - got * .6);
    officeBack(c, t, { ask, q: ramp(t, .02, .25) * (1 - ramp(t, at('first') - .05, .15)), sat: [got, 0, 0] });
    price(c, 838, 832, 200, OLD, { lit: .7, y0: 730 }); text(c, 838, 906, 'YOUR HOUR', 30, .7); manager(c, 300, .8 + .2 * ramp(t, 0, .3) - .2 * pulse(t, at('asks'), .4) - .2 * pulse(t, at('saturday') - .1, .4));
    const duckL = ramp(t, at('who'), .5), duck = ramp(t, at('cover') + .1, .5);   // nobody else wants it: they sink out of sight, one after the other
    fig(c, 110, F + 20 + 84 * duckL, 430, { lit: .32, lean: -.05 * duckL }); fig(c, 960, F + 20 + 84 * duck, 430, { lit: .32, lean: .05 * duck });
    const h = mix([.16, .1], [.14, -.72], up); fig(c, 560, F + 20, 450, { lit: 1, squash: 1 + .04 * pulse(t, at('hand') + .05, .5), armR: up > 0 ? h : null });
    if (up > .5) { const [hx, hy] = hand(560, F + 20, 450, 1, h), k = ramp(t, at('up') - .05, .6); sparks(c, hx, hy, k, 9, 60); glow(c, hx, hy, 110, .35 * up); }
  });

  // S2: "Working more hours is the only raise you know how to give yourself."  Each block the manager slides in lifts you; pay climbs.
  const H2 = ['more', 'hours', 'only', 'raise', 'give'].map(w => at(w) - .22);
  shot(L(1) - .12, L(2), [[L(1) - .12, 530, 930, 1.12], [at('raise') - .2, 520, 790, 1.02], [L(2), 540, 740, .9]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 9; i++) { rect(c, -260 + i * 200, -200, 150, 1400, .1, { fill: null, lw: 2 }); } });
    for (let i = 0; i < 12; i++) { const y = F - i * 150; seg(c, [[150, y], [i % 2 ? 182 : 205, y]], .35, 4); } seg(c, [[150, -300], [150, F]], .35, 4);
    
    const ks = H2.map(x => ease(ramp(t, x, .3))), n = ks.reduce((a, b) => a + b, 0), base = F - 130 * (1 + n);
    lamp(c, 480, -60, { on: 1, top: -700, w: 330, toY: F, a: .1 });
    for (let j = 0; j <= 5; j++) { const k = j === 0 ? 1 : ks[j - 1]; if (k <= 0) continue; let y = F - 65; for (let q = j; q < 5; q++) y -= 130 * ks[q]; hour(c, lerp(900, 480, k), y, 124, { lit: 1, r: (1 - k) * .12, label: j ? null : 'M-F' }); }
    const act = Math.max(...H2.map(x => pulse(t, x - .12, .5)));
    fig(c, lerp(905, 800, act), F, 360, { lit: .55, tie: true, armL: act > .02 ? [-.42 * act, .1] : null, armR: act > .02 ? [-.45 * act, .16] : null, lean: -.1 * act });
    const cheer = ramp(t, at('raise') - .1, .3); fig(c, 480, base, 330, { lit: 1, squash: 1 - .07 * act, armL: cheer > 0 ? mix([-.1, .1], [-.3, -.4], cheer) : null, armR: cheer > 0 ? mix([.1, .1], [.3, -.4], cheer) : null });
    const pay = 3200 + 20 * n * 8; /* 4 weeks x 40 h x $20, then 8 h a shift */ put(c, 480, base - 400, c => { text(c, 0, 0, '$' + (Math.round(pay / 20) * 20).toLocaleString('en-US'), 104, 1); text(c, 0, -82, 'MONTHLY PAY', 36, .7); }, { s: 1 + .07 * act });
    seg(c, [[150, F], [150, base]], 1, 12); disc(c, 150, base, 14, '#fff');
    H2.forEach((x, i) => { const k = ramp(t, x + .1, Math.min(.6, (H2[i + 1] ?? 99) - x - .02)); if (k > 0 && k < 1) text(c, 805, base - 330 - 90 * k, '+1 SHIFT', 42, 1 - k); });
  }, { arrive: 'up', d: .36 });

  // S3: "Two years at the same desk, and your hourly rate hasn't moved."  Days race past the window; the tag above you gathers cobwebs.
  const T3 = L(2);
  shot(T3, L(3) - .02, [[T3, 500, 900, 1.12], [at('hourly') - .25, 540, 850, 1.1], [at('rate') + .1, 560, 490, 1.48], [L(3) + .2, 560, 482, 1.56]], (c, t) => {
    const u = clamp((t - T3) / 1.9) * 4, ph = u % 1, day = Math.floor(u) % 2 === 0, yr = ramp(t, at('same') - .1, .6);
    for (let i = 0; i < 8; i++) seg(c, [[-120 + i * 190, 60], [-120 + i * 190, F]], .07, 2);
    win(c, 90, 560, 330, 330, { p: u >= 4 ? .7 : ph, kind: day && u < 4 ? 'sun' : 'moon', day: u < 4 && day ? Math.sin(ph * Math.PI) : 0 });
    cal(c, 790, 720, 190, 'YEAR', '1', { f: yr, next: ['YEAR', '2'], lit: .75 });
    glow(c, 640, 1050, 330, .12); desk(c, 600, F, 760, 230, .6); monitor(c, 720, F - 230, 250, .8, .35, 3, t); plant(c, 300, F - 230, .15 + .85 * clamp((t - T3) / 2.2), .55);
    const ty = t < at('hourly') ? .03 * wave(t, 3) : 0; seg(c, [[330, F], [330, F - 130], [360, F - 300]], .45, 10);
    fig(c, 440, F - 30, 420, { lit: 1, lean: .03, side: true, armR: [.33, .0 + ty], armL: [.38, .05 - ty] });
    const wob = .05 * pulse(t, at('moved'), .8) * wave(t, 2.2);
    price(c, 560, 430, 380, OLD, { lit: 1, y0: -400, webA: clamp((t - T3 - .3) / 2.2), r: wob });
    const sp = ease(ramp(t, at('rate') - .1, .75)), sy = lerp(60, 322, sp); seg(c, [[690, -400], [690, sy]], .6, 2); disc(c, 690, sy, 13, grey(.9)); for (const s of [-1, 1]) for (const d of [-9, 0, 9]) seg(c, [[690, sy + d * .5], [690 + s * 20, sy + d - 8], [690 + s * 27, sy + d + 6]], .9, 3);
  }, { arrive: 'left', free: true });

  // S4: "When the rent goes up, you add a Saturday. The car needs tires, so there goes a Sunday."  A scale: bills left, your days right.
  const T4 = L(3), rentUp = at('up', 2) - .25, satIn = at('saturday', 2) + .18, carIn = at('car') - .05, sunIn = at('sunday') + .1;
  const land = (t, a) => ease(ramp(t, a, .45)) + .25 * pulse(t, a + .3, .45);
  shot(T4, L(5) - .05, [[T4, 540, 790, .97], [rentUp + .1, 532, 760, 1.09], [satIn - .1, 548, 780, 1.03], [carIn, 540, 760, .98], [at('tires') + .1, 530, 790, 1.1], [sunIn - .1, 548, 780, 1.03], [L(5), 540, 750, 1]], (c, t, far) => {
    far(.5, c => { for (let i = 0; i < 12; i++) { const h = 240 + 430 * [.4, .9, .55, .75, .3, .85, .6, .95, .45, .7, .5, .8][i], x = -240 + i * 130; rect(c, x, F - h - 60, 116, h + 60, .13, { fill: '#080808', lw: 2, r: 2 }); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 46 - 1; b++) if ((a * 5 + b * 3 + i) % 4 === 0) { c.fillStyle = grey(.24); c.fillRect(x + 20 + a * 30, F - h - 30 + b * 46, 15, 20); } } });
    far(.15, c => { glow(c, 800, 250, 240, .22); crescent(c, 800, 250, 56); });
    const tilt = -.17 * (land(t, rentUp) - land(t, satIn) + land(t, carIn + .2) - land(t, sunIn)), px = 540, py = 430, A = 290;
    const LX = px - Math.cos(tilt) * A, LY = py - Math.sin(tilt) * A, RX = px + Math.cos(tilt) * A, RY = py + Math.sin(tilt) * A, D = 400;
    seg(c, [[px, py], [px, F - 8]], .7, 14); rect(c, px - 120, F - 24, 240, 24, .7, { r: 6 }); seg(c, [[LX, LY], [RX, RY]], .95, 14); disc(c, px, py, 22, '#111', .95, 6);
    for (const [x, y] of [[LX, LY], [RX, RY]]) { seg(c, [[x - 172, y + D], [x, y], [x + 172, y + D]], .5, 3); rect(c, x - 192, y + D, 384, 18, .9, { r: 9 }); }
    text(c, LX, LY + D + 62, 'BILLS', 36, .7); text(c, RX, RY + D + 62, 'YOUR WEEK', 36, .7);
    // left pan: the house grows when the rent goes up; then the car lands on the pan
    const g = ease(ramp(t, rentUp, .4)), car = ease(ramp(t, carIn, .42)), hs = lerp(140, lerp(200, 176, car), g), hx = LX - lerp(0, 98, car), hb = LY + D;
    c.save(); line(c, 1, 5); c.fillStyle = '#0d0d0d'; path(c, [[hx - hs / 2, hb], [hx - hs / 2, hb - hs * .6], [hx, hb - hs], [hx + hs / 2, hb - hs * .6], [hx + hs / 2, hb]], true); c.fill(); c.stroke(); c.restore();
    rect(c, hx - hs * .1, hb - hs * .28, hs * .2, hs * .28, .9, { r: 2 }); text(c, hx, hb - hs * .46, 'RENT', hs * .2, 1);
    if (g > 0) { const k = pulse(t, rentUp, 1.1); if (k > 0) { text(c, hx + hs * .78, hb - hs * .8, '+$', 84, k); } }
    if (car > 0) { const cx = LX + 102, cy = hb - 4 - (1 - car) * 700, flat = ramp(t, carIn + .35, .2); c.save(); line(c, 1, 5); c.fillStyle = '#0d0d0d'; path(c, [[cx - 90, cy - 18], [cx - 90, cy - 46], [cx - 52, cy - 52], [cx - 34, cy - 88], [cx + 30, cy - 88], [cx + 52, cy - 52], [cx + 88, cy - 44], [cx + 88, cy - 18]], true); c.fill(); c.stroke(); c.restore(); seg(c, [[cx - 52, cy - 52], [cx + 52, cy - 52]], 1, 4); seg(c, [[cx, cy - 86], [cx, cy - 52]], 1, 4); disc(c, cx - 52, cy - 18, 18, '#0a0a0a', 1, 6);   // one tyre goes flat
      const wx = cx + 52, wy = cy - 18; put(c, wx, cy, c => { disc(c, 0, -18, 18, '#0a0a0a', 1, 6); }, { sx: 1 + .35 * flat, sy: 1 - .45 * flat });
      const k = ramp(t, at('tires') - .1, .5); if (k > 0) { G.ring(c, wx, wy, k, 90); } const bang = pulse(t, at('tires') - .05, 1.1); if (bang > 0) plate(c, cx + 14, cy - 156, 'FLAT TIRE', clamp(bang * 2), { size: 38, r: 0 }); }
    // right pan: Monday to Friday are already there, you throw in Saturday, then Sunday
    const PY = RY + D; for (let i = 0; i < 5; i++) hour(c, RX + (i < 3 ? (i - 1) * 84 : (i - 3.5) * 84), PY - 42 - (i < 3 ? 0 : 84), 80, { lit: .62 });
    const YX = 650, YS = 320;
    [[satIn, 'SAT', -44, 210], [sunIn, 'SUN', 44, 210]].forEach(([ti, nm, ox, oy], i) => {
      const grab = ramp(t, ti - .75, .3), fly = ease(ramp(t, ti - .22, .36)); if (grab <= 0) return;
      const held = [YX, F - YS * 1.2], end = [RX + ox, PY - oy], p = mix(held, end, fly); hour(c, p[0], p[1] - Math.sin(fly * Math.PI) * 60, lerp(132, 104, fly), { lit: 1, label: nm, a: grab, r: (1 - fly) * -.08 }); });
    const hold = Math.max(ramp(t, satIn - .8, .25) * (1 - ramp(t, satIn + .05, .3)), ramp(t, sunIn - .8, .25) * (1 - ramp(t, sunIn + .05, .3)));
    fig(c, YX, F, YS, { lit: 1, lean: .1 * Math.max(pulse(t, satIn - .3, .5), pulse(t, sunIn - .3, .5)), armL: hold > .02 ? mix([-.1, .1], [-.05, -.6], hold) : null, armR: hold > .02 ? mix([.1, .1], [.05, -.6], hold) : null });
  }, { arrive: 'right' });

  // ---------- the hour shop: 7 x 24 shelves = the real 168 hours of a week ----------
  const shX = i => 228 + i * 104, shY = r => 952 - r * 27.6;
  // kind of each hour: bottom 8 rows sleep, next 8 rows (Mon-Fri) the job, Saturday and Sunday extra shifts, the rest spare
  const kindOf = (i, r) => (r < 8 ? 'sleep' : r < 16 ? 'job' : 'spare');
  const keep = (i, r) => r >= 22 && (i * 3 + r) % 3 === 0;                                     // the few spare hours left
  function shelves(c, count, sold, lit = 1) {
    rect(c, 150, 268, 780, 724, .4 * lit, { r: 10 }); let n = 0;
    for (let r = 0; r < 24; r++) for (let i = 0; i < 7; i++) { const on = n++ < count, k = kindOf(i, r), gone = k === 'sleep' ? 0 : k === 'job' ? clamp(sold * 3) : keep(i, r) ? 0 : clamp(sold * 3 - 1 - (23 - r) * .1 - i * .03); if (!on) { c.fillStyle = grey(.1); c.fillRect(shX(i) - 44, shY(r) - 10, 88, 20); continue; }
      const v = k === 'sleep' ? lerp(.95, .3, clamp(sold * 3)) : lerp(.95, .07, gone); c.fillStyle = grey(v * lit); c.beginPath(); c.roundRect(shX(i) - 44, shY(r) - 10, 88, 20, 4); c.fill(); if (gone > .6) { c.strokeStyle = grey(.22 * lit); c.lineWidth = 1.5; c.stroke(); } }
    'MTWTFSS'.split('').forEach((d, i) => text(c, shX(i), 1018, d, 28, .6 * lit));
  }
  function awning(c, label) { rect(c, 110, 150, 860, 96, .8, { r: 10 }); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#0d0d0d' : grey(.82); c.beginPath(); c.moveTo(110 + i * 86, 246); c.lineTo(196 + i * 86, 246); c.arc(153 + i * 86, 246, 43, 0, Math.PI); c.fill(); } text(c, 540, 198, label, 60, 1); }
  // S5: "A week only holds 168 hours, and most of your spare ones are sold."
  const T5 = L(5);
  shot(T5, L(6), [[T5, 540, 760, .98], [at('sixty-eight') + .2, 540, 640, 1.14], [at('spare'), 540, 700, 1.05], [L(6), 540, 720, 1.1]], (c, t) => {
    const n = Math.round(168 * ease(ramp(t, at('week') - .1, at('sixty-eight') + .15 - at('week')))), sold = ramp(t, at('most') - .15, at('sold') + .15 - at('most'));
    for (const x of [20, 1060]) seg(c, [[x, -100], [x, F]], .3, 6); awning(c, `${n} HOUR${n === 1 ? '' : 'S'}`); shelves(c, n, sold);
    [[3.5, 'SLEEP'], [11.5, 'JOB']].forEach(([row, nm]) => plate(c, 540, shY(row), nm, clamp(sold * 4 - .3), { size: 44, r: 0 }));
    glow(c, 540, 1100, 420, .1); const give = .5 + .5 * wave(t, 1.5), g2 = sold > 0 && sold < 1 ? 1 : 0;
    for (const [x, s] of [[120, 1], [960, -1]]) { const walk = ramp(t, at('most') - .6, .5), xx = lerp(x - s * 260, x + s * 20, walk) - s * 320 * ease(ramp(t, at('sold') + .15, .5)); fig(c, xx, F + 10, 400, { lit: .5, tie: true, armL: [-.05, -.02], armR: [.05, -.02] }); if (sold > .2) hour(c, xx, F - 190, 92, { lit: 1 }); }
    fig(c, 540, F - 30, 340, { lit: 1, armL: [-.3 - .08 * give * g2, .0], armR: [.3 + .08 * (1 - give) * g2, .0] });
    rect(c, 250, F - 130, 580, 130, .75, { r: 8 }); text(c, 540, F - 62, 'HOURS FOR SALE', 44, .85);
    if (g2) for (let i = 0; i < 4; i++) { const k = (sold * 3 + i * .25) % 1, s = i % 2 ? 1 : -1; hour(c, 540 + s * lerp(60, 360, k), F - 170 - Math.sin(k * Math.PI) * 120, 62, { lit: 1, a: Math.sin(k * Math.PI) * 1.5 }); }
    const sk = ramp(t, at('sold') - .03, .22); if (sk > 0) plate(c, 540, 414, 'SOLD', sk, { size: 150 });
  }, { arrive: 'zoom', d: .4, fx: 810, fy: 760 });

  // S6: "A year from now, the week is full, and you're still selling the same hour."  Same block, same coin, again and again.
  const T6 = L(6), sells = [at('still') - .1, at('same', 2) - .05];
  shot(T6, L(7), [[T6, 540, 770, 1], [at('full'), 540, 700, 1.06], [at('still'), 540, 880, 1.12], [L(7), 540, 905, 1.2]], (c, t) => {
    c.save(); c.globalAlpha = .3; shelves(c, 168, 1, .5); c.restore(); const full = ramp(t, at('full') - .05, .22);
    cal(c, 540, 400, 240, 'YEAR', '2', { f: ramp(t, at('year') + .1, .85), next: ['YEAR', '3'], lit: 1 }); if (full > 0) plate(c, 540, 655, 'WEEK FULL', full, { size: 90, r: -.05 });
    const go = sells.map(a => ramp(t, a, .62)), cur = t < sells[1] ? go[0] : go[1], pass = ease(clamp(cur * 1.9)), pay = ease(clamp(cur * 1.9 - .9)), act = t > sells[0];
    const Y = [230, 440], M = [850, 440], hy = F - 300, lh = lerp(.24, .5, act ? pulse(cur, 0, .55) : 0);
    fig(c, M[0], F, M[1], { lit: .58, tie: true, armL: [-lerp(.22, .46, act ? pulse(cur, .25, .7) : 0), .02] }); fig(c, Y[0], F, Y[1], { lit: 1, lean: .03, armR: [lh, .02] });
    rect(c, 360, F - 200, 360, 200, .8, { r: 8 }); rect(c, 340, F - 222, 400, 26, .9, { r: 6 });
    const bx = act ? lerp(430, 655, pass) : 430; if (act && pay > 0 && pay < 1) coin(c, lerp(650, 430, pay), F - 284 - Math.sin(pay * Math.PI) * 14, 50, { txt: '$20' });
    hour(c, bx, F - 284, 118, { lit: 1, a: act ? 1 - clamp(pay * 3) : 1 }); if (pay > .55) hour(c, 430, F - 284, 118, { lit: 1, a: (pay - .55) / .45 }); if (t > sells[0] + .6) coin(c, 470, F - 98, 56, { txt: '$20' }); if (t > sells[1] + .6) coin(c, 610, F - 98, 56, { txt: '$20' });
    price(c, 540, F - 470, 270, OLD, { lit: .95, webA: 1, y0: 740 });
  }, { arrive: 'down', d: .32 });

  // S7: "You keep raising the number of hours, when the thing to raise is the price."  Two gauges; you only ever pump one.
  const T7 = L(7), pumps = [at('keep') - .05, at('raising'), at('number'), at('hours', 3) - .05], PX = 1390;
  function gauge(c, x, k, name, lit, n = 8) { rect(c, x - 90, 330, 180, 780, lit, { r: 20, lw: 6 }); for (let i = 0; i < n; i++) { const on = clamp(k * n - i); rect(c, x - 66, 1016 - i * 92, 132, 74, null, { fill: grey(lerp(.1, lit, on)), r: 10 }); } text(c, x, 270, name, 66, Math.min(1, lit + .1)); }
  function pump(c, x, k, lit) { rect(c, x - 70, F - 120, 140, 120, lit, { r: 10 }); const a = lerp(-.55, .3, k), lx = -190 * Math.cos(a), ly = 190 * Math.sin(a); seg(c, [[x, F - 130], [x + lx, F - 130 + ly]], lit, 14); disc(c, x + lx, F - 130 + ly, 17, grey(lit)); return [x + lx, F - 130 + ly]; }
  shot(T7, L(8), [[T7, 470, 770, 1.06], [at('hours', 3) + .1, 480, 760, 1.12], [at('thing') + .1, 1250, 770, 1.02], [at('price'), 1230, 780, 1.1], [L(8), 1230, 740, 1.2]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 14; i++) seg(c, [[-200 + i * 180, -200], [-200 + i * 180, F]], .09, 2); });
    const n = pumps.reduce((a, p) => a + ease(ramp(t, p + .08, .2)), 0), push = Math.max(...pumps.map(p => pulse(t, p, .34))), red = ramp(t, pumps[2], .2);
    lamp(c, 620, 120, { on: 1, top: -400, w: 360, toY: F, a: .09 });
    c.save(); if (red && t < at('thing')) c.translate(4 * wave(t, 14), 0); gauge(c, 620, .75 + n / 8, 'HOURS', lerp(.8, 1, red)); c.restore();
    const h1 = pump(c, 620, push, .75), on = ramp(t, at('price') - .12, .18), go = ease(ramp(t, at('hours', 3) + .35, .7)), pull = ease(ramp(t, at('price') + .08, .3));
    lamp(c, PX, 120, { on, top: -400, w: 360, toY: F, a: .16 }); gauge(c, PX, .125 + .5 * pull, 'PRICE', lerp(.22, 1, on)); R.web(c, PX - 90, 330, 230, .9 * (1 - ramp(t, at('price') + .05, .3))); put(c, PX + 90, 1110, c => R.web(c, 0, 0, 170, .9 * (1 - on)), { r: Math.PI });
    const h2 = pump(c, PX, .1 + .9 * pull, lerp(.25, .95, on)), x = lerp(270, 1040, go), hop = Math.abs(Math.sin(go * Math.PI * 3)) * 46 * (go > 0 && go < 1 ? 1 : 0), tgt = go < .05 ? h1 : go > .95 ? h2 : null;
    const s = 420, arm = tgt ? [(tgt[0] - x) / s - .16, (tgt[1] - (F - s * .45)) / s] : [.14, .22]; fig(c, x, F - hop, s, { lit: 1, lean: .05 * push + (go > 0 && go < 1 ? .09 : 0), side: true, armR: tgt ? arm : null, armL: tgt ? [arm[0] - .07, arm[1] + .02] : null });
    if (pull > 0) sparks(c, PX, 640, ramp(t, at('price') + .1, .6), 12, 300);
  }, { arrive: 'right' });

  // S8: "Take one of those hours back."  The manager wheels your hours away; you pull one out.
  const T8 = L(8), tk = at('one', 1) - .12, TK = at('take') + .2;
  shot(T8, L(9), [[T8, 600, 800, .96], [at('hours', 4) - .1, 560, 790, 1.06], [L(9), 480, 720, 1.16]], (c, t, far) => {
    far(.4, c => { for (let i = 0; i < 6; i++) { rect(c, -160 + i * 290, 420, 190, 720, .14, { fill: '#080808', lw: 3, r: 4 }); disc(c, 6 + i * 290, 800, 7, grey(.25)); } }); lamp(c, 420, 190, { on: 1, top: -400, w: 420, toY: F, a: .1 });
    const go = ease(ramp(t, at('back') - .5, 1.3)), cx = 690 + 420 * go + 12 * (t - T8), back_ = ease(ramp(t, at('of', 3) - .05, .5));
    fig(c, cx + 265, F, 420, { lit: .55, tie: true, armL: [-.22, .06], armR: [-.3, .1], lean: .06 });
    seg(c, [[cx + 150, F - 210], [cx + 205, F - 300], [cx + 215, F - 200]], .8, 8); rect(c, cx - 190, F - 230, 340, 160, .8, { r: 10, lw: 6 }); text(c, cx - 20, F - 150, 'SOLD', 66, .95); for (const w of [-130, 90]) disc(c, cx + w, F - 34, 32, '#0a0a0a', .8, 7);
    const slots = [[-140, 0], [-30, 0], [80, 0], [-85, 1], [25, 1]]; slots.forEach(([x, r]) => { hour(c, cx + x, F - 288 - r * 108, 102, { lit: .62 }); });
    const S = 440, X = 320, from = [cx - 30, F - 504], to = [X + 5, F - S * 1.2], p = mix(from, to, back_), bs = lerp(102, 176, back_);
    const reach = ramp(t, T8 - .1, .35), ht = [(p[0] - lerp(50, -98, back_) - X) / S - .16, (p[1] + lerp(20, 70, back_) - (F - S * .45)) / S]; fig(c, X, F, S, { lit: 1, lean: lerp(.1, 0, back_) * reach, armR: mix([.14, .2], ht, reach), armL: back_ > .05 ? mix([-.1, .1], [(to[0] - 98 - X) / S + .16, ht[1]], back_) : null }); sparks(c, to[0], to[1], ramp(t, at('back') - .05, .55), 12, 210); glow(c, to[0], to[1], 260, .35 * back_); hour(c, p[0], p[1] - 40 * pulse(t, TK, .4) * (1 - back_), bs, { lit: 1, label: back_ > .75 ? 'YOURS' : null, r: -.25 * Math.sin(back_ * Math.PI) });
  }, { arrive: 'left' });

  // ---------- the skill: a dead lamp nobody at work can fix ----------
  // wires between battery box and bulb; tidy 0 = a knot, 1 = one clean line
  function wires(c, x1, y1, x2, y2, tidy, lit) { c.save(); line(c, lit, 7); c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, m = Math.sin(u * Math.PI) * (1 - tidy), x = lerp(x1, x2, u) + Math.sin(u * 17) * 66 * m, y = lerp(y1, y2, u) + Math.cos(u * 23) * 62 * m - Math.sin(u * Math.PI) * 26 * tidy; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
  const cross = (c, x, y, k) => { if (k > 0) G.cross(c, x, y, 34, k, 1); };
  // S9: "Spend it on the one skill nobody else at work does well."
  const T9 = L(9), fails = [at('nobody'), at('else'), at('work', 1)];
  shot(T9, L(10), [[T9, 596, 780, .9], [at('skill') + .1, 604, 750, .91], [at('nobody'), 596, 780, .89], [L(10), 596, 760, .88]], (c, t, far) => {
    far(.35, c => { for (let i = 0; i < 10; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); win(c, 60, 380, 300, 300, { p: .4, kind: 'sun', day: .5, lit: .28 }); });
    rect(c, 560, 250, 440, 104, .9, { r: 12 }); seg(c, [[620, -200], [620, 250]], .4, 4); seg(c, [[940, -200], [940, 250]], .4, 4); text(c, 780, 302, 'BROKEN LAMP', 54, 1);
    rect(c, 600, F - 170, 360, 170, .8, { r: 10, lw: 5 }); bulb(c, 780, F - 170, 430, 0, { lit: .85 });
    rect(c, 660, F - 130, 130, 92, .6, { r: 6, lw: 3 }); wires(c, 690, F - 84, 900, F - 60, 0, .7); sparks(c, 800, F - 90, ramp(t, at('skill') - .1, .45), 9, 130);
    [[100, 370], [290, 400], [480, 370]].forEach(([x, s], i) => { const k = ramp(t, fails[i] - .1, .3); fig(c, x, F, s, { lit: .5, armL: k > 0 ? mix([-.05, .1], [-.15, -.14], out(k)) : null, armR: k > 0 ? mix([.05, .1], [.15, -.14], out(k)) : null, squash: 1 - .04 * pulse(t, fails[i] - .1, .35) }); cross(c, x, F - s - 70, k); });
    const walk = ease(ramp(t, T9 - .3, .75)), x = lerp(1330, 1085, walk) - 20 * ramp(t, at('does') - .1, .4), hop = Math.abs(Math.sin(walk * Math.PI * 2)) * 30 * (walk < 1 ? 1 : 0), s = 420; fig(c, x, F - hop, s, { lit: 1, lean: -.05, armL: [-.06, .1], armR: [.06, .1] }); hour(c, x, F - hop - 150, 138, { lit: 1, label: 'YOURS' }); c.save(); c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 69, F - hop - 219, 138, 138, 19); c.stroke(); c.restore();
  }, { arrive: 'right' });

  // S10: "Practice it tonight."  One lit window in a dark building.
  const T10 = L(10);
  shot(T10, L(11) - .02, [[T10, 540, 700, 1], [L(11), 548, 742, 1.55]], (c, t, far) => {
    far(.2, c => { glow(c, 850, 250, 260, .3); crescent(c, 850, 250, 62); for (let i = 0; i < 26; i++) disc(c, (i * 197) % 1080, 60 + (i * 83) % 620, 2.5, grey(.5)); });
    far(.4, c => { [[-60, 700], [840, 620], [1010, 840]].forEach(([x, h]) => rect(c, x, F - h, 200, h, .16, { fill: '#080808', lw: 3, r: 2 })); });
    rect(c, 240, 330, 600, 1000, .5, { fill: '#0b0b0b', r: 6, lw: 5 }); seg(c, [[215, 330], [865, 330]], .6, 12); const on = ramp(t, T10 + .05, .15);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const you = r === 1 && i === 1, x = 290 + i * 180, y = 395 + r * 222; rect(c, x, y, 140, 150, you ? 1 : .3, { fill: you ? grey(lerp(.05, .8, on)) : '#060606', r: 4, lw: you ? 6 : 3 });
      if (you && on > 0) { glow(c, x + 70, y + 75, 260, .5 * on); c.save(); c.beginPath(); c.rect(x + 4, y + 4, 132, 142); c.clip(); c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(x + 50, y + 72, 20, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 50, y + 150, 34, 58, 0, 0, 7); c.fill(); c.fillRect(x + 20, y + 122, 110, 8); c.beginPath(); c.arc(x + 104, y + 96, 13, 0, 7); c.fill(); c.fillRect(x + 99, y + 104, 10, 20); c.restore(); }
      else { seg(c, [[x + 70, y], [x + 70, y + 150]], .25, 3); } }
    rect(c, 480, F - 120, 120, 120, .4, { r: 4 });
  }, { arrive: 'down', d: .32 });

  // S11-S13: your table at home. Night one: a knot, a bang. Night two: a weak light. Then: full light, and the price moves.
  const T11 = L(11), T13 = L(13), bang = at('badly') + .28, weak = at('little') - .05, full = at('so') - .02, roll = at('worth') - .1;
  function table(c, t, k, tidy, o = {}) {
    for (let i = 0; i < 8; i++) seg(c, [[-120 + i * 190, -300], [-120 + i * 190, F]], .07 + .1 * k, 2);
    win(c, 660, 380, 330, 380, { p: o.p ?? .55, kind: o.kind || 'moon', day: o.day || 0, lit: .45, seed: 3 });
    lamp(c, 250, 300, { on: .8, top: -400, w: 300, toY: F - 200, a: .06 }); desk(c, 620, F, 900, 220, .7); const y = F - 220;
    rect(c, 420, y - 92, 150, 92, .8, { r: 8 }); text(c, 495, y - 46, '+  -', 46, .8); wires(c, 570, y - 42, 770, y - 30, tidy, lerp(.7, 1, k)); bulb(c, 840, y, 300, k, { broken: o.broken || 0, lit: .85 });
  }
  shot(T11, T13 - .02, [[T11, 530, 800, 1.02], [bang + .1, 530, 830, 1.08], [T11 + 1.3, 530, 790, 1], [at('tomorrow') + .5, 540, 780, 1], [T13, 550, 830, 1.1]], (c, t) => {
    const u = clamp((t - (L(12) - .1)) / .95), turn = u > 0 && u < 1, second = u >= .5, w = ramp(t, weak, .25), fl = t > weak && t < weak + .5 && wave(t, 9) < -.2 ? .3 : 1, flash = pulse(t, bang, .16);
    const sky = u <= 0 ? { p: .55 } : u < .3 ? { p: .55 + u * 2 } : u < .7 ? { p: (u - .3) / .4, kind: 'sun', day: Math.sin((u - .3) / .4 * Math.PI) } : { p: lerp(-.05, .5, (u - .7) / .3) };
    table(c, t, Math.max(flash, .13 * w * fl), second ? lerp(.35, .7, ramp(t, at('tomorrow') + .5, .7)) : 0, { ...sky, broken: !second ? ramp(t, bang, .08) : 0 });
    sparks(c, 840, F - 400, ramp(t, bang, .45), 13, 270); smoke(c, 840, F - 470, clamp((t - bang) / 1.5), 1.3);
    const shock = ramp(t, bang, .12) * (1 - ramp(t, L(12) - .15, .3)), work = second ? wave(t, 1.6) * .03 : wave(t, 2.6) * .05, x = 270 - 12 * shock;
    fig(c, x, F - 20, 450, { lit: 1, side: shock < .5, lean: -.1 * shock + .05 * (1 - shock), armR: mix([.5 + work, .0 + work], [.1, -.24], shock), armL: shock < .5 ? [.53 - work, .06 - work] : [-.1, -.24 * shock] });
    cal(c, 560, 560, 150, 'NIGHT', '1', { f: ramp(t, L(12) + .35, .5), next: ['NIGHT', '2'], lit: .8 });
  }, { arrive: 'zoom', d: .42, fx: 548, fy: 745 });

  // S13: "Get so good at it that your hour is worth more."  At home the lamp works; then you fix the one at work, and the manager lifts your price.
  const TB = at('good', 1) + .31, fix = TB + .36;
  shot(T13, TB, [[T13, 550, 830, 1.1], [full + .15, 540, 760, 1], [TB, 540, 740, 1.02]], (c, t) => {
    const k = lerp(.13, 1, out(ramp(t, full, .2))), up = out(ramp(t, full + .1, .3)); glow(c, 840, F - 410, 1200, .28 * (k - .13));
    table(c, t, k, 1, { p: .62 }); sparks(c, 840, F - 405, ramp(t, full, .5), 14, 330);
    fig(c, 270, F - 20, 450, { lit: 1, side: up < .4, armR: mix([.5, 0], [.26, -.5], up), armL: up < .4 ? [.53, .06] : mix([-.1, .1], [-.26, -.5], up), squash: 1 + .05 * pulse(t, full + .1, .4) });
    cal(c, 560, 560, 150, 'NIGHT', String(Math.round(lerp(2, 100, ramp(t, T13 - .25, .45)))), { lit: .8, f: 1 });
  });
  shot(TB, L(14), [[TB, 598, 780, .87], [roll + .5, 598, 740, .885], [L(14), 598, 735, .895]], (c, t, far) => {
    const k = out(ramp(t, fix, .18)), up = out(ramp(t, fix + .1, .3)), m = ease(ramp(t, roll, .5)), free = ramp(t, at('hour', 2) - .05, .3);
    far(.35, c => { for (let i = 0; i < 10; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); }); glow(c, 780, F - 390, 1100, .24 * k);
    put(c, 780, 302, c => { rect(c, -220, -52, 440, 104, .9, { r: 12 }); text(c, 0, 0, k > .5 ? 'FIXED' : 'BROKEN LAMP', k > .5 ? 64 : 54, 1); }, { s: 1 + .12 * pulse(t, fix + .05, .35) }); seg(c, [[620, -200], [620, 250]], .4, 4); seg(c, [[940, -200], [940, 250]], .4, 4);
    rect(c, 600, F - 170, 360, 170, .8, { r: 10, lw: 5 }); bulb(c, 780, F - 170, 430, k, { lit: .85 }); rect(c, 660, F - 130, 130, 92, .6, { r: 6, lw: 3 }); wires(c, 690, F - 84, 900, F - 84, k, .8); sparks(c, 780, F - 400, ramp(t, fix, .5), 14, 330);
    for (const [x, s] of [[100, 370], [290, 400]]) fig(c, x, F, s, { lit: .5, armL: up > 0 ? mix([-.05, .1], [-.09, -.5], up) : null });
    fig(c, 1070, F, 420, { lit: 1, armL: up > 0 ? mix([-.3, .1], [-.13, -.45], up) : [-.3, .1], armR: up > 0 ? mix([.05, .1], [.09, -.47], up) : null, squash: 1 + .05 * pulse(t, fix + .1, .4) });
    // the manager pushes your price up with the same stick
    const y = lerp(690, 500, m), h = [-.02, lerp(-.3, -.56, m)], [hx, hy] = hand(470, F, 390, 1, h); seg(c, [[hx, hy], [420, y + 92]], .75, 8); fig(c, 470, F, 390, { lit: .62, tie: true, armR: h });
    sparks(c, 300, y, ramp(t, roll + .45, .6), 14, 300); price(c, 300, y, 420, '$' + Math.round(lerp(20, 40, m)) + '/HR', { lit: 1, y0: -300, webA: 1 - free, solid: m >= 1 });
    for (let i = 0; i < 6; i++) { const q = clamp(free * 1.1); if (q > 0 && q < 1) seg(c, [[130 + i * 60, y + 60 + q * q * 260 + i * 7], [154 + i * 60, y + 80 + q * q * 280]], 1 - q, 3); }
  }, { arrive: 'right', d: .3 });

  // S14: "One Friday they ask who can cover Saturday, and your hand stays down."  The first picture again, with one change: you.
  const T14 = L(14), sam = at('hand', 2) - .25, stay = at('stays') - .05;
  shot(T14, G.dur + 1, [[T14, 540, 740, 1], [at('saturday', 3), 534, 730, 1.06], [sam + .2, 540, 790, .97], [stay + .5, 538, 770, 1.04], [G.dur + .4, 536, 760, 1.07, 'lin']], (c, t) => {
    const s2 = ramp(t, sam + .4, .28), fr = ramp(t, stay + .25, .3), ask = clamp(.35 + pulse(t, T14 + .2, .7) + pulse(t, at('saturday', 3), .9)) * (1 - fr);
    officeBack(c, t, { ask, q: ramp(t, T14 + .1, .25) * (1 - ramp(t, sam + .3, .15)), sat: [0, s2, 0], free: fr }); price(c, 838, 832, 200 + 20 * pulse(t, at('friday'), .5), NEW, { lit: 1, solid: true, y0: 730 }); text(c, 838, 906, 'YOUR HOUR', 30, .9); manager(c, 300, 1 - .12 * pulse(t, at('saturday', 3) - .1, .4));
    const up = out(ramp(t, sam, .35)); fig(c, 110, F + 20, 430, { lit: .32 }); fig(c, 925, F + 20, 430, { lit: .5, armR: up > 0 ? mix([.05, .1], [.0, -.7], up) : null });
    G.spotlight && R.put(c, 0, 0, c => { const g = c.createLinearGradient(0, 100, 0, F); g.addColorStop(0, grey(1, 0)); g.addColorStop(1, grey(1, .16)); c.fillStyle = g; path(c, [[500, -200], [620, -200], [800, F], [320, F]], true); c.fill(); }, { a: ramp(t, stay - .2, .5) });
    // the mug stays in your hands: both hands are down on purpose
    fig(c, 560, F + 20, 450, { lit: 1, armL: [.06, .12], armR: [-.06, .12] }); const mx = 560, my = F - 120; c.save(); c.strokeStyle = '#111'; c.fillStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(mx + 42, my + 2, 19, -1.4, 1.4); c.stroke(); c.beginPath(); c.roundRect(mx - 40, my - 42, 80, 88, 12); c.fill(); c.stroke(); c.fillStyle = '#111'; c.fillRect(mx - 30, my - 30, 60, 7); c.restore(); smoke(c, mx, my - 30, ((t - T14) * .45) % 1, .55);
  }, { arrive: 'left' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
