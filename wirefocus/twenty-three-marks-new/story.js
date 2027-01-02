// WireFocus "Twenty-Three Marks", rich version. Running object: the marks on your wall (with the dumbbell and the mirror).
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, lamp, win, desk, plate, shot, path, sparks, cal } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  // n chalk marks in bundles of five; the last one draws on. per = bundles per row
  function marks(c, x0, y0, n, { lit = .95, h = 130, sp = 24, gw = 130, rh = 165, per = 4, lw = 9, each } = {}) {
    for (let i = 0; i < Math.ceil(n); i++) { const k = clamp(n - i), g = Math.floor(i / 5), j = i % 5, x = x0 + (g % per) * gw, y = y0 + Math.floor(g / per) * rh, l = each ? each(i) : lit;
      if (j < 4) seg(c, [[x + j * sp, y], [x + j * sp - 4, y + h * k]], l, lw); else seg(c, [[x - sp * .6, y + h * .8], [lerp(x - sp * .6, x + sp * 3.6, k), lerp(y + h * .8, y + h * .2, k)]], l, lw); }
  }
  function bell(c, x, y, s, lit = .95, r = 0) { put(c, x, y, c => { seg(c, [[-s / 2, 0], [s / 2, 0]], lit, 10); for (const d of [-1, 1]) { rect(c, d * s * .38 - 15, -s * .25, 30, s * .5, lit, { fill: grey(lit * .6), r: 8 }); rect(c, d * s * .55 - 9, -s * .16, 18, s * .32, lit, { fill: grey(lit * .4), r: 5 }); } }, { r }); }
  function mirror(c, { x = 840, glowK = 0, size = 230 } = {}) { rect(c, x - 120, F - 580, 240, 560, lerp(.55, 1, glowK), { fill: grey(.05 + .1 * glowK), r: 120, lw: 8 }); if (glowK > 0) glow(c, x, F - 320, 360, .3 * glowK); fig(c, x, F - 40, size, { lit: lerp(.25, 1, glowK) }); seg(c, [[x - 70, F - 440], [x - 20, F - 510]], .45, 6); }
  const room = (c, o = {}) => { for (let i = 0; i < 9; i++) seg(c, [[-200 + i * 190, -100], [-200 + i * 190, F]], .08, 2); lamp(c, 430, 150, { on: o.on ?? .9, top: -400, w: 380, toY: F, a: .07 }); };
  const WX = 180, WY = 300;                                   // the wall of marks
  const curl = (x, s, k) => { const h = [lerp(.18, .1, k), lerp(.22, -.22, k)]; return [h, hand(x, F, s, 1, h)]; };

  // S1: "There are twenty-three marks on your wall, and your mirror hasn't noticed."
  shot(0, L(1), [[0, 500, 720, 1.1], [at('wall'), 520, 730, 1.04], [at('mirror'), 580, 780, 1.06], [L(1), 580, 790, 1.1]], (c, t, far) => {
    far(.4, room); marks(c, WX, WY, 22 + ramp(t, 0, .6), { each: i => (t > at('marks') + i * .03 ? 1 : .8) });
    text(c, 500, 650, '23', 130, ramp(t, at('twenty-three') - .1, .25)); mirror(c, {});
    fig(c, 300, F, 420, { lit: 1, side: true, armR: t > at('wall') - .2 && t < at('mirror') ? [.2, -.55] : null, lean: .06 * ramp(t, at('mirror'), .4) }); bell(c, 530, F - 38, 150);
    const q = ramp(t, at('noticed') - .15, .25); if (q > 0) plate(c, 800, 640, 'NO CHANGE', q, { size: 50, dark: true });
  });

  // S2: "Every evening, twenty reps with the same dumbbell, then one more mark."
  shot(L(1), L(2), [[L(1), 520, 780, 1.04], [at('dumbbell'), 500, 800, 1.14], [at('then') + .1, 520, 740, 1]], (c, t, far) => {
    far(.4, c => { room(c); win(c, 820, 400, 190, 220, { p: ramp(t, L(1), 3) * .7 + .15, lit: .3 }); });
    const r0 = at('twenty'), r1 = at('then'), reps = clamp((t - r0) / (r1 - r0)) * 20, going = t < r1, k = going ? Math.sin((reps % 1) * Math.PI) : 0, draw = ramp(t, at('one') - .1, at('mark') - at('one') + .3);
    marks(c, WX, WY, 22 + draw, {});
    if (going) { const [h, [hx, hy]] = curl(430, 450, k); fig(c, 430, F, 450, { lit: 1, side: true, armR: h }); bell(c, hx, hy, 150); const n = Math.floor(reps); text(c, 800, 830, String(n), 170, ramp(t, r0 - .2, .2)); text(c, 800, 950, 'REPS', 46, .7); }
    else { const w = ramp(t, r1, .5), x = lerp(430, 560, w), h = mix([.15, .1], [.32, -.5 + .08 * Math.sin(t * 20) * (draw < 1)], w); fig(c, x, F, 450, { lit: 1, side: true, armR: h }); bell(c, 360, F - 38, 150); text(c, 860, 870, '+1', 130, ramp(t, at('more'), .25)); }
    text(c, 540, 220, 'EVERY EVENING', 60, ramp(t, at('evening') - .15, .25) * .9);
  }, { arrive: 'right' });

  // S3: "But tonight the dumbbell stays on the floor. You're scrolling a new program with a dramatic before-and-after photo."
  shot(L(2), L(4), [[L(2), 500, 780, 1.06], [at('floor'), 480, 830, 1.18], [L(3), 500, 800, 1.04], [at('dramatic'), 590, 720, 1.06], [L(4), 590, 700, 1.12]], (c, t, far) => {
    far(.35, c => { room(c, { on: .3 }); win(c, 80, 330, 250, 280, { p: .55, lit: .25 }); });
    bell(c, 660, F - 38, 170, 1); const st = ramp(t, at('stays') - .1, .25) * (1 - ramp(t, L(3), .25)); if (st > 0) { plate(c, 660, F - 190, 'NOT TODAY', st, { size: 50 }); }
    const ph = ramp(t, at('scrolling') - .4, .35); rect(c, 60, F - 190, 400, 60, .6, { r: 14 }); seg(c, [[90, F - 130], [90, F]], .5, 8); seg(c, [[430, F - 130], [430, F]], .5, 8);
    const h = [lerp(.15, .42, ph), lerp(.1, -.15, ph)]; fig(c, 220, F - 180, 390, { lit: 1, side: true, armR: h }); const [hx, hy] = hand(220, F - 180, 390, 1, h);
    if (ph > 0) { rect(c, hx - 30, hy - 100, 80, 140, 1, { fill: grey(.2), r: 14, lw: 5 }); glow(c, hx + 10, hy - 30, 200, .2 * ph); }
    const card = back(ramp(t, at('new') - .15, .4));
    if (card > 0) put(c, 640, 590, c => { rect(c, -300, -240, 600, 460, .9, { fill: '#0b0b0b', r: 30, lw: 6 }); const sc = (t - L(3)) * 60 % 40; seg(c, [[285, -200 + sc], [285, -120 + sc]], .7, 8); text(c, 0, -185, 'NEW PROGRAM', 48, 1);
      const a = ramp(t, at('before-and-after') - .2, .3), b = ramp(t, at('before-and-after') + .25, .3); rect(c, -270, -130, 260, 310, .4, { r: 14 }); rect(c, 10, -130, 260, 310, 1, { fill: grey(.07), r: 14 });
      fig(c, -140, 120, 170, { lit: .35 * a + .05 }); text(c, -140, 152, 'BEFORE', 32, .6 * a); if (b > 0) { glow(c, 140, 0, 170, .3 * b); fig(c, 140, 125, 265, { lit: 1, armL: [-.22, -.35], armR: [.22, -.35] }); text(c, 140, 155, 'AFTER', 32, b); } sparks(c, 140, -60, ramp(t, at('dramatic'), .8), 10, 170); }, { s: card });
    if (card > 0) seg(c, [[hx + 20, hy - 110], [500, 815]], .3 * clamp(card), 4);
  }, { arrive: 'left' });

  // S4: "Twenty-three nights and nothing, so you decide yours is the wrong one."
  shot(L(4), L(5), [[L(4), 540, 730, 1.04], [at('nothing'), 590, 770, 1.08], [at('decide'), 520, 740, 1], [L(5), 500, 750, 1.08]], (c, t, far) => {
    far(.35, c => room(c, { on: .5 })); marks(c, WX, WY, 23, { lit: .6, each: i => (t > L(4) + i * .05 ? .95 : .25) });
    mirror(c, {}); text(c, 840, 680, '...', 110, ramp(t, at('nothing') - .1, .25));
    const no = ramp(t, at('wrong') - .1, .35); rect(c, 420, 760, 270, 330, .8, { fill: '#0b0b0b', r: 16 }); text(c, 555, 820, 'YOURS', 46, 1); for (let i = 0; i < 4; i++) seg(c, [[450, 890 + i * 48], [660 - (i % 2) * 60, 890 + i * 48]], .45, 8); G.cross(c, 555, 950, 110, no, 1);
    const h = [.42, -.08]; fig(c, 210, F, 420, { lit: 1, side: true, armR: t > at('decide') ? h : null, lean: -.05 * pulse(t, at('wrong'), .8) }); bell(c, 560, F - 38, 150, .55);
  }, { arrive: 'up' });

  // S5: "Week four of anything feels like failing."
  shot(L(5), L(6), [[L(5), 540, 760, 1], [at('failing'), 540, 770, 1.12]], (c, t, far) => {
    far(.35, c => room(c, { on: .35 })); const k = ramp(t, at('week'), .5);
    rect(c, 150, 280, 780, 560, .7, { fill: '#090909', r: 20 }); for (let w = 0; w < 4; w++) { const on = w === 3 ? ramp(t, at('four') - .1, .25) : 0; text(c, 240, 370 + w * 130, 'WK ' + (w + 1), 40, w === 3 ? 1 : .55); for (let d = 0; d < 7; d++) { const x = 350 + d * 82, y = 370 + w * 130, done = clamp(k * 30 - w * 7 - d) * (w * 7 + d < 23); rect(c, x - 32, y - 40, 64, 80, lerp(.35, 1, on), { fill: grey(.04 + .6 * done), r: 10 }); } }
    const s = ramp(t, at('failing') - .15, .25); if (s > 0) plate(c, 540, 905, 'FEELS LIKE FAILING', s, { size: 60 });
    fig(c, 300, F, 340, { lit: 1, lean: .16 * s, squash: 1 - .12 * s }); bell(c, 700, F - 38, 150, .5);
  }, { arrive: 'down' });

  // S6: "Switch now, and the wall goes back to one mark."
  shot(L(6), L(7), [[L(6), 540, 720, 1.04], [at('back'), 520, 690, 1.12], [L(7), 520, 690, 1.14]], (c, t, far) => {
    far(.35, room); const w = ease(ramp(t, at('wall', 2) - .1, at('mark', 2) - at('wall', 2))), x = WX + 560 * (1 - w);
    marks(c, WX, WY, lerp(23, 1, w), { each: () => .95 });
    if (w > 0 && w < 1) rect(c, x - 30, 360 + Math.sin(t * 16) * 120, 120, 70, 1, { fill: grey(.8), r: 14 });
    const s = ramp(t, at('switch') - .1, .25); if (s > 0) plate(c, 540, 690, 'SWITCH', s, { size: 80 });
    const h = [.25, -.45 + .1 * Math.sin(t * 16)]; fig(c, 220, F, 440, { lit: 1, side: true, armR: t > at('switch') ? h : null }); mirror(c, {}); bell(c, 520, F - 38, 150, .55);
    const o = ramp(t, at('one', 3) - .05, .25); if (o > 0) text(c, 560, 560, 'MARK ONE', 66, o);
  }, { arrive: 'right' });

  // S7: "By next December you have twelve walls, and none gets past twenty-three."
  shot(L(7), L(8), [[L(7), 540, 760, 1.18], [at('twelve') + .2, 540, 760, 1], [at('none'), 540, 750, 1.02], [L(8), 540, 740, 1.1]], (c, t, far) => {
    far(.3, room); text(c, 540, 220, 'NEXT DECEMBER', 62, ramp(t, at('december') - .3, .3));
    const g0 = at('you', 2), g1 = at('none'), best = ramp(t, at('past') - .1, .3);
    for (let i = 0; i < 12; i++) { const k = ramp(t, lerp(g0, g1, i / 12), .4); if (k <= 0) continue; const x = 110 + (i % 3) * 300, y = 300 + Math.floor(i / 3) * 190; rect(c, x, y, 260, 160, lerp(.35, .7, best), { fill: '#090909', r: 10 }); marks(c, x + 26, y + 24, 23 * ease(k), { h: 44, sp: 9, gw: 50, rh: 68, lw: 4, lit: .9 }); }
    const s = ramp(t, at('none') - .05, .25); if (s > 0) plate(c, 540, 1110, 'NONE PAST 23', s, { size: 60 });
    fig(c, 150, F, 190, { lit: 1 }); const w = ramp(t, at('twelve'), .3); text(c, 820, 1240, '12 WALLS', 50, w);
  }, { arrive: 'zoom', fx: 400, fy: 560 });

  // S8: "The change you're waiting for is made of evenings exactly this boring."
  shot(L(8), L(9), [[L(8), 540, 750, 1.12], [at('made'), 540, 760, 1], [at('boring'), 540, 760, 1.04], [L(9), 520, 760, 1.1]], (c, t, far) => {
    far(.4, c => { room(c); win(c, 780, 330, 240, 280, { p: (t * .9) % 1, kind: Math.floor(t * .9) % 2 ? 'sun' : 'moon', lit: .35 }); });
    const wv = ramp(t, at('made') - .2, at('boring') - at('made') + .4) * 23; marks(c, WX - 60, WY, 23, { each: i => (i < wv ? 1 : .35), gw: 120, sp: 22 });
    for (let i = 0; i < 7; i++) { const k = ramp(t, at('evenings') - .2 + i * .13, .3); if (k > 0) put(c, 150 + i * 130, 760, c => { rect(c, -55, -60, 110, 120, .8, { fill: '#0b0b0b', r: 12 }); bell(c, 0, 16, 60, .8); }, { s: back(k) }); }
    const k = Math.max(0, Math.sin((t - L(8)) * 3.4)), [h, [hx, hy]] = curl(370, 420, k); fig(c, 370, F, 420, { lit: 1, side: true, armR: h }); bell(c, hx, hy, 140);
    text(c, 760, 960, 'SAME. AGAIN.', 56, ramp(t, at('boring') - .15, .25));
  }, { arrive: 'left' });

  // S9: "Put the phone down. Pick up the same dumbbell. Do the same twenty reps. Let it be boring."
  shot(L(9), L(13), [[L(9), 480, 800, 1.18], [at('pick'), 530, 820, 1.14], [at('same', 2), 540, 780, 1.02], [L(12), 540, 760, 1.04], [L(13), 520, 740, 1.12]], (c, t, far) => {
    far(.35, room); marks(c, WX, WY, 23, { lit: .75 });
    const dn = ease(ramp(t, at('down') - .35, .4)), up = ease(ramp(t, at('pick') - .05, .5)), r0 = at('do'), r1 = L(12), reps = clamp((t - r0) / (r1 - r0)) * 20, k = t > r0 ? Math.abs(Math.sin(t > r1 ? (t - r1) * 2.4 : reps * Math.PI)) : 0;
    desk(c, 760, F, 300, 190, .7); let h = t < at('pick') ? mix([.4, -.2], [.48, .02], dn) : mix([.4, .3], [lerp(.18, .1, k), lerp(.22, -.22, k)], up);
    fig(c, 450, F, 450, { lit: 1, side: true, armR: h, lean: t > at('pick') - .1 ? .1 * (1 - up) : 0 }); const [hx, hy] = hand(450, F, 450, 1, h);
    const px = lerp(hx + 20, 740, dn), py = lerp(hy - 30, F - 205, dn); rect(c, px - lerp(35, 65, dn), py - lerp(60, 16, dn), lerp(70, 130, dn), lerp(120, 26, dn), lerp(1, .45, dn), { fill: grey(.25 * (1 - dn)), r: 10 });
    const bx = t < at('pick') ? 620 : lerp(620, hx, up), by = t < at('pick') ? F - 38 : lerp(F - 38, hy, up); bell(c, bx, by, 160);
    if (t < r0) { const a = ramp(t, at('down') - .1, .25) * (1 - ramp(t, at('pick'), .2)); if (a > 0) plate(c, 740, F - 360, 'PHONE DOWN', a, { size: 48 }); const b = ramp(t, at('same', 2) - .1, .25); if (b > 0) plate(c, 700, 720, 'SAME ONE', b, { size: 56 }); }
    else if (t < r1) { text(c, 800, 820, String(Math.round(reps)), 180, 1); text(c, 800, 950, 'REPS', 48, .7); }
    else { const b = ramp(t, at('boring', 2) - .2, .25); disc(c, 800, 760, 110, '#0a0a0a', .8, 7); const an = (t - r1) * 2; seg(c, [[800, 760], [800 + Math.sin(an) * 85, 760 - Math.cos(an) * 85]], 1, 7); seg(c, [[800, 760], [850, 780]], .8, 9); text(c, 800, 940, 'BORING', 66, b); }
  }, { arrive: 'up' });

  // S10: "Then draw mark twenty-four."
  shot(L(13), L(14), [[L(13), 540, 760, 1.04], [at('twenty-four'), 450, 750, 1.16], [L(14), 440, 745, 1.2]], (c, t, far) => {
    far(.35, room); const y0 = WY + 260, d = ramp(t, at('draw'), at('twenty-four') - at('draw') + .25), mx = WX + 3 * 24, my = y0 + 165;
    marks(c, WX, y0, 23 + d, { each: i => (i === 23 ? 1 : .6) });
    const s = 480, x = 520, tip = [mx, my + 130 * d], go = ramp(t, L(13), .35), h = mix([-.15, .1], [-.36, -.5 + .12 * d], go);
    fig(c, x, F, s, { lit: 1, armL: h }); const [hx, hy] = hand(x, F, s, -1, h); seg(c, [[hx, hy], [lerp(hx, tip[0], go), lerp(hy, tip[1], go)]], 1, 10);
    sparks(c, mx, my + 130, ramp(t, at('twenty-four') + .2, .6), 10, 90); const p = ramp(t, at('twenty-four') - .05, .25); if (p > 0) text(c, 500, 775, '24', 130, p);
  }, { arrive: 'zoom', fx: 620, fy: 700 });

  // S11: "One day the mirror notices, and everyone calls it overnight."  The first picture again, with one change.
  shot(L(14), G.dur + 1, [[L(14), 520, 740, 1.08], [at('notices'), 590, 770, 1.08], [at('everyone') + .2, 540, 760, 1], [G.dur + .4, 540, 750, 1.06]], (c, t, far) => {
    far(.4, c => { room(c); win(c, 780, 200, 230, 240, { p: (t * 1.3) % 1, kind: Math.floor(t * 1.3) % 2 && t < at('notices') ? 'sun' : 'moon', lit: .3 }); });
    const n = 24 + 36 * ease(ramp(t, L(14), at('notices') - L(14))); marks(c, WX, WY - 60, n, { h: 100, rh: 125, lw: 7 });
    const gk = ramp(t, at('notices') - .1, .5); mirror(c, { glowK: gk, size: lerp(230, 300, gk) }); if (gk > 0) sparks(c, 840, F - 330, ramp(t, at('notices'), .9), 14, 260);
    const ev = ramp(t, at('everyone') - .15, .5); if (ev > 0) for (let i = 0; i < 3; i++) { const x = lerp(-250, 130 + i * 135, out(ev)), h = [.25, -.4]; fig(c, x, F + 20, 260 + (i % 2) * 30, { lit: .45, side: true, armR: h }); const [hx, hy] = hand(x, F + 20, 260 + (i % 2) * 30, 1, h); rect(c, hx - 16, hy - 50, 36, 66, .8, { fill: grey(.6), r: 7, lw: 3 }); }
    fig(c, 560, F, 440, { lit: 1, side: false, armR: gk > .5 ? [.12, -.5] : null, armL: gk > .5 ? [-.12, -.5] : null }); bell(c, 560, F - 30, 150);
    const q = ramp(t, at('calls') - .05, .25); if (q > 0) { text(c, 420, 720, '"OVERNIGHT!"', 76, q); }
  }, { arrive: 'down' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
