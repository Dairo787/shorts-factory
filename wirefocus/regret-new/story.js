// WireFocus "The Regret That Lasts", rich version. Running object: a door you never opened, next to a pot you broke.
// The broken pot gets mended and fades; the door stays shut with its question.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, mix, web, lamp, win, desk, cal, sparks, plate, shot, path, line } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));

  // the door: x = middle, stands on the floor. open 0..1, q = question mark on it, webA = cobweb
  function door(c, x, { open = 0, q = 1, webA = 0, lit = 1, h = 620, w = 300, qs = 1 } = {}) {
    const y = F - h; glow(c, x, y + h / 2, h * .7, .12 + .2 * open);
    rect(c, x - w / 2 - 18, y - 18, w + 36, h + 18, .55, { r: 6, lw: 5 });
    if (open > 0) { rect(c, x - w / 2, y, w, h, null, { fill: grey(.85, open), r: 2 }); }
    const dw = w * (1 - .72 * open); rect(c, x - w / 2, y, dw, h, lit, { fill: '#0d0d0d', r: 4, lw: 6 });
    if (open < .3) { rect(c, x - w / 2 + 40, y + 50, dw - 80, h * .33, lit * .5, { fill: null, lw: 3 }); rect(c, x - w / 2 + 40, y + h * .55, dw - 80, h * .33, lit * .5, { fill: null, lw: 3 }); }
    disc(c, x - w / 2 + dw - 34, y + h * .52, 15, '#fff');
    if (q > 0) put(c, x, y + h * .24, c => text(c, 0, 0, '?', 150, 1), { a: q, s: qs });
    web(c, x - w / 2, y, w * .8, webA);
  }
  // a pot: broken 0..1 = falls apart; mend = gold-white seams after gluing
  function pot(c, x, y, { broken = 0, mend = 0, lit = 1, s = 1, a = 1 } = {}) {
    const piece = (pts, dx, dy, r) => put(c, x + dx * broken * s, y + dy * broken * s, c => { c.save(); line(c, lit, 5); c.fillStyle = '#121212'; path(c, pts, true); c.fill(); c.stroke(); c.restore(); }, { s, r: r * broken, a });
    piece([[-42, -185], [0, -185], [-5, -118], [-18, -62], [2, 0], [-45, 0], [-90, -78], [-26, -148]], -70, 0, -.9);
    piece([[0, -185], [42, -185], [26, -148], [90, -78], [20, -78], [-5, -118]], 80, -6, .7);
    piece([[-5, -118], [20, -78], [90, -78], [45, 0], [2, 0], [-18, -62]], 55, 6, 1.1);
    if (mend > 0) put(c, x, y, c => seg(c, [[0, -185], [-5, -118], [-18, -62], [2, 0]], 1, 7), { s, a: mend * a });
    if (mend > 0) put(c, x, y, c => seg(c, [[-5, -118], [20, -78], [90, -78]], 1, 7), { s, a: mend * a });
  }
  function home(c, far, { p = .6 } = {}) { far(.35, c => { for (let i = 0; i < 11; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .08, 2); win(c, 100, 330, 280, 320, { p, kind: 'moon', lit: .28 }); }); lamp(c, 330, 120, { on: 1, top: -400, w: 380, toY: F, a: .07 }); }
  const DX = 790;

  // S1: "The mistake you make this year will probably fade."  the first picture: you, the dropped pot, the door behind
  shot(0, L(1), [[0, 500, 790, 1.08], [at('mistake') + .4, 500, 780, 1.12], [L(1), 520, 760, 1.04]], (c, t, far) => {
    home(c, far); door(c, DX, { q: .5 });
    const fall = ramp(t, 0, .25), br = .25 + .75 * out(ramp(t, .15, .4)), fade = ramp(t, at('fade') - .35, .8);
    pot(c, 450, F - 4 - (1 - fall) * 260, { broken: br, a: 1 - .8 * fade, s: 1.25 });
    G.ring(c, 450, F - 60, ramp(t, .2, .6), 220); const m = ramp(t, at('mistake') - .05, .25) * (1 - fade); if (m > 0) plate(c, 440, 780, 'MISTAKE', m, { size: 70, dark: true });
    cal(c, 560, 360, 160, 'YEAR', '1', { lit: .5 });
    const jolt = pulse(t, .15, .6); fig(c, 230, F, 380, { lit: 1, lean: .06 * jolt, armR: mix([.35, .05], [.4, -.3], jolt), armL: mix([.05, .1], [-.2, -.45], jolt) });
  });
  // S2: "The chance you skip might not."  you walk past the door
  shot(L(1), L(2), [[L(1), 600, 780, 1.04], [L(2), 660, 760, 1.14]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .09, 2); });
    const op = ramp(t, at('chance') - .05, .35) * (1 - ramp(t, at('not') - .05, .3));
    door(c, DX, { open: .7 * op, q: 1 - op });
    const w = ramp(t, L(1) - .1, 1.9), x = lerp(360, 1030, w), hop = Math.abs(Math.sin(w * Math.PI * 5)) * 22;
    fig(c, x - 40, F - hop, 360, { lit: 1, side: true, armR: [.1, .12] });
    const n = ramp(t, at('skip') - .05, .25); if (n > 0) plate(c, 540, 460, 'SKIPPED', n, { size: 76 });
  }, { arrive: 'right' });
  // S3: "Right after a mistake, the thing you did hurts the most."
  shot(L(2), L(3), [[L(2), 540, 790, 1.0], [at('mistake', 2), 500, 800, 1.1], [at('hurts'), 490, 780, 1.16], [L(3), 500, 770, 1.18]], (c, t, far) => {
    home(c, far); door(c, 860, { q: .35, lit: .4, h: 520, w: 240 });
    const h = ramp(t, at('hurts') - .1, .3), beat = h * (.5 + .5 * Math.sin((t - at('hurts')) * 12));
    pot(c, 500, F - 4, { broken: 1, s: 1.5 }); glow(c, 500, F - 120, 300, .3 * beat);
    for (let i = 0; i < 3; i++) G.ring(c, 500, F - 130, ramp(t, at('thing') + i * .35, .8), 320);
    const m = ramp(t, at('did') - .05, .25); if (m > 0) plate(c, 500, 560, 'HURTS', m, { size: 110 + 14 * beat });
    fig(c, 220, F, 400, { lit: 1, lean: .12 * h, side: true, armR: mix([.3, .05], [.08, -.38], h), armL: mix([.1, .1], [.02, -.34], h) });
  }, { arrive: 'zoom', d: .34, fx: 450, fy: 1200 });
  // S4: "You replay it, and you feel stupid."  night: the fall plays again and again on a screen above your bed
  shot(L(3), L(4), [[L(3), 540, 750, 1.04], [at('stupid'), 540, 700, 1.1], [L(4), 540, 700, 1.12]], (c, t, far) => {
    far(.35, c => { win(c, 760, 300, 260, 300, { p: .35, kind: 'moon', lit: .25 }); });
    rect(c, 190, 300, 520, 450, .8, { r: 30, lw: 6 }); const u = ((t - L(3) + .3) / .75) % 1;
    c.save(); c.beginPath(); c.rect(195, 305, 510, 440); c.clip(); seg(c, [[230, 680], [670, 680]], .5, 4); pot(c, 450, lerp(580, 680, clamp(u * 2.2)), { broken: clamp(u * 2.4 - 1), s: 1.05 }); c.restore();
    text(c, 450, 345, '↺ REPLAY', 44, .9);
    for (let i = 0; i < 3; i++) disc(c, 330 - i * 30, 800 + i * 55, 22 - i * 6, null, .6, 4);
    rect(c, 90, F - 150, 620, 60, .7, { r: 14 }); seg(c, [[90, F - 220], [90, F]], .7, 10); seg(c, [[700, F - 90], [700, F]], .7, 10); rect(c, 100, F - 190, 140, 44, .6, { r: 18 });
    const s = ramp(t, at('stupid') - .05, .25); fig(c, 330, F - 120, 360, { lit: 1, lean: .04 * Math.sin(t * 5), armL: mix([-.12, -.05], [-.02, -.36], s), armR: mix([.12, -.05], [.02, -.36], s) });
    if (s > 0) plate(c, 800, 850, 'STUPID', s, { size: 56, dark: true });
  }, { arrive: 'up' });
  // S5: "But give it a few years, and something changes. You learned from it. The sting fades."
  shot(L(4), L(7), [[L(4), 540, 760, 1.0], [at('something'), 520, 780, 1.05], [L(5), 460, 820, 1.14], [L(6), 500, 780, 1.06], [L(7), 500, 760, 1.04]], (c, t, far) => {
    const yr = clamp((t - at('few') + .2) / 1.6) * 4, n = Math.min(4, 1 + Math.floor(yr));
    home(c, far, { p: (t * .7) % 1 }); door(c, 840, { q: .4, lit: .45, h: 520, w: 240, webA: clamp(yr / 5) });
    cal(c, 560, 380, 220, 'YEAR', String(n), { lit: .9, f: yr % 1 < .5 && n < 4 ? (yr % 1) * 2 : 1, next: ['YEAR', String(n)] });
    const g = ease(ramp(t, at('changes') - .2, .6)), m = ramp(t, at('learned') - .1, .35);
    desk(c, 520, F, 420, 220, .65); pot(c, 520, F - 220, { broken: 1 - g, mend: g, s: 1.2 });
    const gr = ramp(t, L(5), 1.4); for (const [dx, h] of [[-50, 90], [0, 130], [55, 80]]) if (gr > 0) { const y0 = F - 440; seg(c, [[520, y0], [520 + dx * .3 * gr, y0 - h * .7 * gr], [520 + dx * gr, y0 - h * gr]], .85, 5); disc(c, 520 + dx * gr, y0 - h * gr, 14 * gr, '#fff'); }
    if (m > 0) { plate(c, 520, 700, 'LEARNED', m, { size: 78 }); }
    const fd = ramp(t, at('sting') - .1, .7); if (fd < 1) for (let i = 0; i < 4; i++) { const x = 300 + i * 60; const y = F - 490 - fd * 200; if (i % 3 === 0) seg(c, [[x + 20 + i * 30, y], [x + i * 30, y - 34], [x + 22 + i * 30, y - 30], [x + 4 + i * 30, y - 70]], .9 * (1 - fd), 7); }
    sparks(c, 520, F - 330, ramp(t, at('fades') - .1, .7), 12, 240);
    const glue = (1 - ramp(t, at('something') + .4, .4)) * g; fig(c, 180, F, 400, { lit: 1, armR: mix([.15, .08], [.52, -.02], Math.max(glue, pulse(t, L(5), 1))), armL: [.05, .1] });
  }, { arrive: 'left' });
  // S6: "The thing you never tried doesn't get that ending."
  shot(L(7), L(8), [[L(7), 540, 760, 1.04], [at('never'), 680, 720, 1.18], [at('ending'), 660, 700, 1.22], [L(8), 650, 700, 1.24]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    lamp(c, DX, 140, { on: 1, top: -400, w: 300, toY: F, a: .1 });
    door(c, DX, { q: 1, webA: ramp(t, at('tried') - .2, 1.2), qs: 1 + .15 * pulse(t, at('never'), .5) + .2 * pulse(t, at('ending') - .1, .5) });
    pot(c, 380, F - 4, { mend: 1, lit: .45, s: .8 });
    const r = ease(ramp(t, at('tried') - .2, .5)), b = ramp(t, at('ending') - .1, .4);
    fig(c, 500, F, 360, { lit: 1, armR: r > 0 ? mix([.15, .1], mix([.4, -.1], [.1, .08], b), r) : null });
  }, { arrive: 'right' });
  // S7: "So over the years, more and more of people's regrets shift toward the things they never did."
  shot(L(8), L(9), [[L(8), 540, 760, 1.0], [at('regrets'), 540, 730, 1.04], [at('never', 2), 600, 720, 1.1], [L(9), 610, 720, 1.12]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 9; i++) rect(c, -200 + i * 190, 180, 150, 900, .09, { fill: '#080808', lw: 2 }); });
    const k = ease(ramp(t, at('more') - .2, at('never', 2) - at('more') + .3)), tilt = lerp(-.14, .14, k), px = 540, py = 520, A = 270;
    seg(c, [[px, py], [px, F - 8]], .6, 14); rect(c, px - 130, F - 24, 260, 24, .6, { r: 6 });
    const LX = px - A * Math.cos(tilt), LY = py - A * Math.sin(tilt), RX = px + A * Math.cos(tilt), RY = py + A * Math.sin(tilt), D = 380;
    seg(c, [[LX, LY], [RX, RY]], .95, 14); disc(c, px, py, 22, '#111', .95, 6);
    for (const [x, y] of [[LX, LY], [RX, RY]]) { seg(c, [[x - 150, y + D], [x, y], [x + 150, y + D]], .45, 3); rect(c, x - 170, y + D, 340, 18, .9, { r: 9 }); }
    const nl = Math.round(lerp(6, 2, k)), nr = Math.round(lerp(2, 6, k));
    for (let i = 0; i < nl; i++) pot(c, LX + (i % 3 - 1) * 100, LY + D - Math.floor(i / 3) * 92, { mend: 1, s: .48, lit: .6 });
    for (let i = 0; i < nr; i++) { const x = RX + (i % 3 - 1) * 100, y = RY + D - Math.floor(i / 3) * 140; rect(c, x - 40, y - 130, 80, 130, 1, { r: 4 }); text(c, x, y - 70, '?', 62, 1); }
    text(c, LX, LY + D + 70, 'DID', 52, .65); text(c, RX, RY + D + 70, 'NEVER DID', 52, lerp(.65, 1, k));
    const y = ramp(t, at('years', 2) - .1, .3); if (y > 0) plate(c, 540, 280, 'REGRETS, OVER YEARS', y, { size: 52, dark: true });
  }, { arrive: 'down' });
  // S8: "The business they almost started."
  shot(L(9), L(10), [[L(9), 540, 760, 1.02], [L(10), 540, 730, 1.14]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 7; i++) rect(c, -200 + i * 240, 160 + (i % 2) * 90, 200, 1000, .1, { fill: '#080808', lw: 2 }); });
    rect(c, 160, 460, 760, 870, .6, { r: 10, lw: 6 }); rect(c, 140, 360, 800, 110, .8, { r: 10 }); text(c, 540, 416, 'YOUR SHOP', 66, .95);
    rect(c, 220, 560, 360, 400, .5, { r: 6 }); for (let i = 0; i < 3; i++) seg(c, [[240, 660 + i * 110], [560, 660 + i * 110]], .35, 5); rect(c, 650, 600, 210, 730, .6, { r: 4 });
    web(c, 220, 560, 230, ramp(t, L(9) + .2, 1));
    const s = ramp(t, at('almost') - .1, .3); if (s > 0) put(c, 400, 760, c => { rect(c, -150, -65, 300, 130, 1, { fill: grey(.95), r: 10 }); text(c, 0, 0, 'SOON', 74, 0, { dark: true }); seg(c, [[-90, -65], [0, -140], [90, -65]], .7, 4); }, { s: back(s), r: -.05 + .02 * Math.sin(t * 4) });
    const n = ramp(t, at('started') - .05, .25); if (n > 0) plate(c, 420, 1030, 'ALMOST', n, { size: 70, dark: true });
    const k = ease(ramp(t, at('business') - .1, .8)); fig(c, 755, F, 390, { lit: 1, armL: [-.2 - .1 * pulse(t, at('started'), .6), .05] });
  }, { arrive: 'left' });
  // S9: "The message they almost sent."
  shot(L(10), L(11), [[L(10), 560, 730, 1.06], [L(11), 570, 730, 1.14]], (c, t, far) => {
    far(.3, c => { win(c, 40, 300, 250, 300, { p: .6, kind: 'moon', lit: .22 }); });
    c.save(); c.shadowColor = '#fff'; c.shadowBlur = 26; rect(c, 380, 260, 500, 820, 1, { r: 52, lw: 7 }); c.restore(); rect(c, 570, 280, 120, 18, null, { fill: grey(.4), r: 9 });
    rect(c, 420, 340, 330, 90, null, { fill: grey(.2), r: 40 }); for (let i = 0; i < 2; i++) rect(c, 455, 365 + i * 32, [240, 180][i], 16, null, { fill: grey(.5), r: 8 });
    const typed = 'I MISS YOU.'.slice(0, Math.ceil(11 * ramp(t, L(10) - .1, at('they', 3) - L(10) + .5)));
    rect(c, 430, 800, 400, 110, .8, { r: 30 }); text(c, 630, 856, typed + (Math.sin(t * 9) > 0 ? '|' : ' '), 50, 1);
    const back_ = ease(ramp(t, at('sent') - .15, .5)), reach = ease(ramp(t, at('almost', 2) - .15, .45));
    rect(c, 640, 935, 190, 90, null, { fill: '#fff', r: 45 }); text(c, 735, 980, 'SEND', 46, 0, { dark: true });
    const tx = lerp(lerp(950, 770, reach), 950, back_), ty = lerp(lerp(1250, 1040, reach), 1240, back_);
    seg(c, [[tx + 190, ty + 240], [tx, ty]], .3, 92); seg(c, [[tx + 190, ty + 240], [tx, ty]], .9, 70);
    fig(c, 180, F, 390, { lit: 1, armR: [.28, -.15 - .1 * reach + .1 * back_] });
  }, { arrive: 'right' });
  // S10: "A failed attempt gives you an answer. Not trying gives you a question you carry for years."
  shot(L(11), L(13), [[L(11), 500, 790, 1.03], [at('answer') + .3, 500, 770, 1.06], [L(12) + .3, 590, 760, 1.06], [at('carry'), 570, 780, 1.03], [L(13), 545, 760, 1.0]], (c, t, far) => {
    far(.3, c => { for (let i = 0; i < 12; i++) seg(c, [[-300 + i * 190, -100], [-300 + i * 190, F]], .07, 2); });
    const a = ramp(t, at('attempt') - .2, .5), ans = ramp(t, at('answer') - .1, .3), carry = ease(ramp(t, at('carry') - .25, .6));
    door(c, 260, { open: a, q: 0, h: 560, w: 250 }); door(c, 830, { q: 1 - carry, h: 560, w: 250, lit: .8 });
    text(c, 260, 690, 'TRIED', 54, .9); text(c, 830, 690, 'NOT TRIED', 54, .75);
    if (ans > 0) plate(c, 260, 560, 'AN ANSWER', ans, { size: 56 });
    fig(c, 440, F, 250, { lit: lerp(1, .5, ramp(t, L(12), .3)), armR: ans > 0 ? [.25, -.35] : [.3, -.1] });
    const walk = ease(ramp(t, at('carry') - .1, 1.9)), x = lerp(930, 560, walk), hop = Math.abs(Math.sin(walk * Math.PI * 4)) * 24 * (walk < 1 ? 1 : 0), show = ramp(t, L(12) - .15, .3);
    if (show > 0) { fig(c, x, F - hop, 360, { lit: 1, lean: .08 * carry, armL: carry > .1 ? [-.25, -.4] : null, armR: carry > .1 ? [.2, -.42] : null }); if (carry > 0) put(c, x, F - hop - 420, c => { disc(c, 0, 0, 80 + 30 * walk, '#0d0d0d', 1, 7); text(c, 0, 0, '?', 120 + 30 * walk, 1); }, { s: back(carry) }); }
    const y = Math.round(lerp(1, 10, ramp(t, at('for') - .1, .9))); if (t > at('for') - .1) plate(c, 540, 300, y + (y > 1 ? ' YEARS' : ' YEAR'), ramp(t, at('for') - .1, .25), { size: 70, dark: true });
  }, { arrive: 'up' });
  // S11: "If there's something you keep putting off, picture ten years from now."
  shot(L(13), L(14), [[L(13), 540, 780, 1.04], [at('picture'), 540, 730, 1.0], [at('ten'), 540, 690, 1.1], [L(14), 540, 680, 1.12]], (c, t, far) => {
    far(.35, c => { win(c, 700, 300, 300, 340, { p: (t * .5) % 1, kind: 'sun', day: .4, lit: .25 }); }); lamp(c, 300, 120, { on: 1, top: -400, w: 360, toY: F, a: .07 });
    const push = ramp(t, at('putting') - .2, .5), go = ramp(t, at('ten') - .1, at('now') - at('ten') + .3);
    rect(c, 640, F - 230, 300, 230, .8, { r: 10 }); rect(c, 670, F - 300, 240, 70, .6, { r: 8 }); web(c, 640, F - 300, 170, clamp(push * .5 + go)); text(c, 790, F - 110, 'LATER', 64, .85);
    for (let i = 0; i < 3; i++) { const q = ease(ramp(t, at('something') - .1 + i * .3, .45)); if (q > 0) rect(c, lerp(480, 715 + i * 20, q), lerp(900, F - 370 - i * 62, q) - Math.sin(q * Math.PI) * 120, 150, 56, .9, { r: 8 }); }
    const yr = Math.round(10 * go); cal(c, 380, 420, 260, 'YEARS', '+' + yr, { lit: t > at('picture') ? 1 : .4, f: 1 });
    fig(c, 380, F, 400, { lit: 1, armR: mix([.4, -.15], [.2, -.5], ramp(t, at('picture') - .1, .35)) });
  }, { arrive: 'zoom', d: .36, fx: 830, fy: 700 });
  // S12-13: "Which will bother you more? That you tried and it didn't work? Or that you'll never know?"
  // the first picture again, with one change: your hand is on the door
  shot(L(14), G.dur + 1, [[L(14), 540, 740, 1.0], [L(15), 450, 790, 1.14], [L(16), 590, 760, 1.08], [at('know') + .2, 600, 760, 1.04], [G.dur + .4, 540, 760, 1.04, 'lin']], (c, t, far) => {
    const tried = ramp(t, at('tried', 2) - .1, .3), never = ramp(t, at('never', 3) - .1, .3), reach = ease(ramp(t, at('know') - .1, .6));
    home(c, far); door(c, DX, { q: 1, qs: 1 + .2 * never, open: .25 * ease(ramp(t, at('know') + .3, .6)) });
    pot(c, 450, F - 4, { broken: 1 - .0, s: 1.25, lit: .5 + .5 * tried }); cal(c, 560, 360, 160, 'YEARS', '+10', { lit: .6 });
    const w = ramp(t, at('which') - .05, .25) * (1 - ramp(t, L(15) - .15, .2)); if (w > 0) plate(c, 400, 760, 'WHICH?', w, { size: 100 });
    if (tried > 0 && never < 1) plate(c, 400, 780, 'TRIED', tried * (1 - never), { size: 80, dark: true });
    if (never > 0) plate(c, 420, 780, 'NEVER KNOW', never, { size: 64 });
    const step = lerp(0, 270, reach); fig(c, 230 + step, F, 380, { lit: 1, armR: mix([.15, .08], [.5, -.06], reach), armL: [-.05, .1] });
  }, { arrive: 'left' });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
