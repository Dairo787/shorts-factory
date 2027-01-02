// WireFocus "The Draft Nobody Sees", rich version. Running object: the note with your business idea.
'use strict';
(() => {
  const { clamp, ease, out, back, ramp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, hand, mix, web, coin, lamp, win, desk, plant, plate, sparks, shot, line, path } = R;
  const at = (w, n) => G.at(w, n), F = 1330;
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const wave = (t, hz) => Math.sin(t * hz * Math.PI * 2);

  // three logo sketches, k 0..1
  function logos(c, x, y, k, lit = 1) {
    for (let i = 0; i < 3; i++) { const q = clamp(k * 3 - i), lx = x + (i - 1) * 110; if (q <= 0) continue; c.save(); line(c, lit, 7); c.beginPath();
      if (i === 0) c.arc(lx, y, 38, 0, Math.PI * 2 * q); else if (i === 1) { path(c, [[lx, y - 42], [lx + 42, y + 32], [lx - 42, y + 32]], true); } else c.rect(lx - 34, y - 34, 68 * q, 68); c.stroke(); c.restore(); }
  }
  // the note: x,y middle; 400 x 520 at s=1
  function note(c, x, y, s, { lit = 1, name = 'NAME v1', rows = 5, flick = 0, logo = 1, r = 0, a = 1, shine = 0 } = {}) {
    put(c, x, y, c => {
      if (shine > 0) glow(c, 0, 0, 480, .3 * shine);
      rect(c, -200, -260, 400, 520, lit, { r: 26, lw: 7, fill: '#0d0d0d' }); text(c, 0, -205, 'BUSINESS IDEA', 34, lit);
      text(c, 0, -135, name, 60, lit);
      for (let i = 0; i < rows; i++) { c.fillStyle = grey(lit * .6); c.fillRect(-150, -75 + i * 44, i % 3 === 2 ? 180 : 300, 11); }
      if (flick > 0) { c.save(); c.globalAlpha *= flick; c.shadowColor = '#fff'; c.shadowBlur = 26; c.fillStyle = '#fff'; c.fillRect(0, -41, 100, 32); c.restore(); }
      if (logo > 0) logos(c, 0, 185, logo, lit);
    }, { s, r, a });
  }
  function room(c, lp = 540, on = .8) {
    for (let i = 0; i < 10; i++) seg(c, [[-260 + i * 180, -100], [-260 + i * 180, F]], .07, 2); seg(c, [[-400, 1180], [1500, 1180]], .14, 3);
    lamp(c, lp, 170, { on, top: -400, w: 360, toY: F, a: .07 });
  }
  function cal(c, x, y, m, f = 0, next, lit = .8) { R.cal(c, x, y, 190, 'MONTH', m, { f, next: next ? ['MONTH', next] : undefined, lit }); }
  const you = (c, x, o = {}, s = 420) => fig(c, x, F, s, { lit: 1, ...o });

  // S1: "You open one note every few weeks, change one word, and close it again."
  shot(0, L(1), [[0, 550, 780, 1.02], [at('change') - .1, 560, 720, 1.07], [at('close'), 550, 780, 1.02], [L(1), 540, 790, 1]], (c, t) => {
    room(c, 300); const op = ease(ramp(t, .05, at('note') - .05)), cl = ease(ramp(t, at('close') - .1, .5)), ch = at('word') - .2;
    desk(c, 620, F, 700, 220, .6);
    const s = lerp(.3, 1.05, op * (1 - cl)); note(c, lerp(360, 670, op * (1 - cl)), lerp(F - 260, 650, op * (1 - cl)), s, { flick: ramp(t, ch, .15) * (1 - ramp(t, ch + .6, .3)), rows: 5, logo: 0 });
    const w = 1 + Math.floor(3 * ramp(t, at('every') - .1, .9)); R.cal(c, 260, 500, 180, 'WEEK', String(w), { lit: .7 });
    const h = mix([.3, -.05], [.45, -.22], op * (1 - cl)); you(c, 220, { side: true, armR: h, lean: .02 });
  });
  // S2: "It's your business idea, and you started it in March."
  const T2 = L(1);
  shot(T2, L(2), [[T2, 540, 760, 1], [at('march'), 520, 680, 1.08], [L(2), 515, 670, 1.1]], (c, t) => {
    room(c, 700); note(c, 690, 680, 1.25 + .06 * pulse(t, at('idea') - .2, .6), { logo: 0, shine: ramp(t, at('business') - .2, .4) * .6 });
    const m = ramp(t, at('march') - .45, .4); cal(c, 250, 460, 'DEC', m, 'MAR', 1); const up = ramp(t, at('business') - .3, .3);
    you(c, 220, { armR: up > 0 ? mix([.1, .1], [.34, -.28], up) : null }, 400); sparks(c, 250, 470, ramp(t, at('march'), .6), 10, 180);
  }, { arrive: 'zoom', d: .35, fx: 640, fy: 660 });
  // S3: "The name has gotten better, and you've sketched three logos."  Old names struck; logos appear under your pen.
  const T3 = L(2);
  shot(T3, L(3), [[T3, 540, 720, 1.04], [at('better'), 540, 640, 1.14], [at('three') - .1, 540, 800, 1.04], [L(3), 540, 810, 1.08]], (c, t) => {
    room(c, 540, 1); rect(c, 130, 270, 820, 760, .6, { r: 16, lw: 6, fill: '#0b0b0b' }); text(c, 540, 340, 'THE NAME', 50, .7);
    const names = [['NAME v1', at('name') - .15], ['NAME v4', at('gotten') - .1], ['NAME v7', at('better') - .05]];
    names.forEach(([n, t0], i) => { const k = ramp(t, t0, .25); if (k <= 0) return; const y = 440 + i * 130, last = i === 2; put(c, 540, y, c => text(c, 0, 0, n, last ? 104 : 74, last ? 1 : .55), { s: back(k) }); if (!last) { const q = ramp(t, names[i + 1][1] - .05, .2); if (q > 0) seg(c, [[360, y], [360 + 360 * q, y - 8]], 1, 8); } });
    const lk = ramp(t, at('sketched') + .1, at('logos') + .2 - at('sketched')); put(c, 540, 870, c => logos(c, 0, 0, lk), { s: 1.7 });
    const pen = lk > 0 && lk < 1, px = 350 + 380 * lk, h = pen ? [.34, -.12 + .04 * wave(t, 4)] : [.18, .05];
    const [hx, hy] = hand(210, F, 380, 1, h); if (pen) seg(c, [[hx, hy], [lerp(hx, px, .45), hy - 70]], 1, 10);
    fig(c, 210, F, 380, { lit: 1, side: true, armR: h });
  }, { arrive: 'left' });
  // S4: "One more pass, and then you'll show somebody."  You polish; the somebody is only a dotted outline.
  const T4 = L(3);
  shot(T4, L(4), [[T4, 540, 780, 1.08], [at('show'), 560, 760, 1], [L(4), 570, 760, 1.04]], (c, t) => {
    room(c, 330); desk(c, 420, F, 560, 200, .6); const rub = wave(t, 2.6); note(c, 480, 700, .95, { name: 'NAME v7', shine: .4 });
    const cx = 480 + 140 * rub, cy = 690 + 40 * Math.cos(t * 16); sparks(c, cx, cy, (t * 2) % 1, 7, 80); rect(c, cx - 55, cy - 40, 110, 80, 1, { r: 20, fill: grey(.75) });
    const h = [(cx - 40 - 220) / 420 - .16, (cy - (F - 189)) / 420], q = Math.min(1, .55 / Math.hypot(...h)); you(c, 190, { side: true, armR: [h[0] * q, h[1] * q] });
    const k = ramp(t, at('show') - .15, .4); if (k > 0) { c.save(); c.globalAlpha *= k; c.setLineDash([16, 14]); const y = F; line(c, .6, 5); c.beginPath(); c.moveTo(780, y); c.bezierCurveTo(780, y - 260, 830, y - 260, 880, y - 260); c.bezierCurveTo(930, y - 260, 985, y - 260, 985, y); c.stroke(); c.beginPath(); c.arc(882, y - 330, 68, 0, 7); c.stroke(); c.restore(); text(c, 882, 870, 'LATER', 54, k); }
  }, { arrive: 'right' });
  // S5: "But that note hasn't had one reader."  A room of empty chairs facing the note.
  const T5 = L(4);
  shot(T5, L(5), [[T5, 540, 700, 1.15], [at('reader'), 540, 800, 1], [L(5), 540, 800, 1.03]], (c, t) => {
    room(c, 540, 1); note(c, 540, 560, .8, { name: 'NAME v7' });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4 + r; i++) { const x = 540 + (i - (3 + r) / 2) * 200, y = 1150 + r * 150; rect(c, x - 60, y - 170, 120, 100, .35 + r * .1, { r: 20, lw: 5 }); rect(c, x - 70, y - 70, 140, 24, .35 + r * .1, { r: 8 }); seg(c, [[x - 55, y - 46], [x - 55, y]], .35, 6); seg(c, [[x + 55, y - 46], [x + 55, y]], .35, 6); }
    const k = ramp(t, at('one', 3) - .2, .3); if (k > 0) plate(c, 540, 880, '0 READERS', k, { size: 70, r: 0 });
  }, { arrive: 'up' });
  // S6: "Someone could read it and call it a bad idea."
  const T6 = L(5);
  shot(T6, L(6), [[T6, 540, 780, 1], [at('bad') - .1, 560, 720, 1.08], [L(6), 550, 730, 1.12]], (c, t) => {
    room(c, 760); const k = ramp(t, at('call') - .15, .3), flinch = ramp(t, at('bad') - .05, .25);
    const come = ease(ramp(t, T6 - .1, .7)); const ox = lerp(1250, 820, come); fig(c, ox, F, 430, { lit: .55, side: false, armL: [-.34, -.12] });
    note(c, ox - 190, F - 330, .42, { name: 'NAME v7', a: ramp(t, at('read') - .2, .25) });
    if (k > 0) put(c, 640, 480, c => { rect(c, -300, -90, 600, 180, 1, { r: 60, fill: '#fff' }); c.fillStyle = '#fff'; path(c, [[100, 80], [170, 200], [200, 70]], true); c.fill(); text(c, 0, 0, 'BAD IDEA?', 90, 0, { dark: true }); }, { s: back(k) });
    you(c, 260 - 30 * flinch, { lean: -.14 * flinch, squash: 1 - .07 * flinch, armR: flinch > 0 ? mix([.1, .1], [.18, -.3], flinch) : null, armL: flinch > 0 ? mix([-.1, .1], [.06, -.28], flinch) : null }, 400);
  }, { arrive: 'right' });
  // S7: "In your notes app, nobody gets that chance."  The note drops into a locked drawer.
  const T7 = L(6);
  shot(T7, L(7), [[T7, 540, 760, 1.04], [at('nobody'), 540, 800, 1.14], [L(7), 540, 790, 1]], (c, t) => {
    room(c, 540); const drop = ease(ramp(t, at('notes') - .2, .7)), shut = ramp(t, at('nobody') - .1, .25);
    rect(c, 270, 750, 540, 580, .8, { r: 20, lw: 7, fill: '#0b0b0b' }); rect(c, 350, 680, 380, 70, .8, { r: 14 }); text(c, 540, 715, 'NOTES', 44, 1);
    if (drop < 1) note(c, 540, lerp(470, 900, drop), lerp(.75, .5, drop), { name: 'NAME v7' }); else note(c, 540, 1000, .5, { name: 'NAME v7', lit: .45 });
    if (shut > 0) { for (let i = 0; i < 6; i++) seg(c, [[300 + i * 96, 760], [300 + i * 96, 760 + 560 * out(shut)]], .6, 12); put(c, 540, 1050, c => { c.save(); line(c, 1, 16); c.beginPath(); c.arc(0, -46, 44, Math.PI, 0); c.stroke(); c.restore(); rect(c, -80, -46, 160, 130, 1, { r: 18, fill: '#fff' }); disc(c, 0, 10, 18, '#111'); seg(c, [[0, 14], [0, 46]], 0, 12); }, { s: back(shut) }); }
    const w = ramp(t, at('nobody') - .3, L(7) - at('nobody') + .3); fig(c, lerp(1180, -80, w), F - Math.abs(wave(t, 2)) * 14, 360, { lit: .5, side: true, lean: -.06 });
  }, { arrive: 'down' });
  // S8: "By now it's perfect, and it still hasn't earned a single dollar."  Months run; the jar stays empty.
  const T8 = L(7), M = ['MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  shot(T8, L(8), [[T8, 520, 720, 1.04], [at('perfect'), 530, 760, 1.01], [at('single') - .1, 570, 830, 1.08], [L(8), 570, 840, 1.1]], (c, t) => {
    room(c, 700); const u = ramp(t, T8, at('perfect') - T8 + .5) * 9, i = Math.min(8, Math.floor(u)); cal(c, 260, 460, M[i], u >= 9 ? 1 : u % 1, M[i + 1]);
    const p = ramp(t, at('perfect') - .1, .3); note(c, 530, 640, .85, { name: 'NAME v7', shine: p }); for (let j = 0; j < 4; j++) sparks(c, [310, 750, 340, 730][j], [420, 460, 850, 820][j], ((t - at('perfect')) * 1.2 + j * .25), 8, 70);
    rect(c, 720, 960, 240, 340, .9, { r: 44, lw: 8, fill: '#0b0b0b' }); rect(c, 755, 920, 170, 44, .9, { r: 10 }); const z = ramp(t, at('dollar') - .4, .3); put(c, 840, 1140, c => text(c, 0, 0, '$0', 110, 1), { s: back(z) });
    you(c, 220, { armR: [.3, -.05 - .25 * p], lean: .03 }, 380);
  }, { arrive: 'left' });
  // S9: "A hidden idea is safe from every no, and from every yes."  Both answers bounce off the safe.
  const T9 = L(8);
  shot(T9, L(9), [[T9, 540, 760, 1.04], [at('no'), 540, 700, 1.02], [at('yes'), 540, 780, 1.08], [L(9), 540, 780, 1.1]], (c, t) => {
    room(c, 540); rect(c, 330, 590, 420, 680, 1, { r: 30, lw: 10, fill: '#0c0c0c' }); seg(c, [[380, 1270], [380, F]], .8, 22); seg(c, [[700, 1270], [700, F]], .8, 22);
    disc(c, 540, 900, 110, null, 1, 10); for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * .8; seg(c, [[540 + Math.cos(a) * 30, 900 + Math.sin(a) * 30], [540 + Math.cos(a) * 140, 900 + Math.sin(a) * 140]], .9, 12); } text(c, 540, 680, 'HIDDEN', 66, 1);
    [['NO', at('no'), 430, -1], ['YES', at('yes'), 780, 1]].forEach(([w, t0, y, side]) => { const u = (t - (t0 - .45)); if (u <= 0) return; const x = u < .45 ? lerp(540 + side * 700, 540 + side * 290, u / .45) : 540 + side * (290 + 40 * out((u - .45) * 2)); put(c, x, y, c => { rect(c, -115, -70, 230, 140, 1, { r: 24, fill: w === 'YES' ? '#fff' : '#0d0d0d', lw: 7 }); text(c, 0, 0, w, 90, 1, { dark: w === 'YES' }); }, { r: side * .14 * clamp((u - .45) * 4) }); sparks(c, 540 + side * 210, y, ramp(t, t0, .4), 8, 110); });
    if (pulse(t, at('safe'), .5) > 0) glow(c, 540, 900, 500, .25 * pulse(t, at('safe'), .5));
  }, { arrive: 'zoom', d: .35, fx: 540, fy: 850 });
  // S10: "Pick one person who might pay for it."  A spotlight runs along the people and stops.
  const T10 = L(9);
  shot(T10, L(10), [[T10, 540, 820, 1], [at('pay'), 600, 850, 1.1], [L(10), 610, 850, 1.14]], (c, t) => {
    room(c, 100, .4); const s = ramp(t, T10, at('might') - T10), sx = s < 1 ? 540 + 420 * wave(s, .75) : 760; const hit = ramp(t, at('might') - .05, .25), x = lerp(sx, 760, hit);
    const gr = c.createLinearGradient(0, 200, 0, F); gr.addColorStop(0, grey(1, .02)); gr.addColorStop(1, grey(1, .22)); c.fillStyle = gr; path(c, [[x - 40, 100], [x + 40, 100], [x + 160, F], [x - 160, F]], true); c.fill();
    [230, 420, 600, 760, 930].forEach((px, i) => { const me = i === 3; fig(c, px, F - (me ? 20 * pulse(t, at('pay'), .4) : 0), me ? 390 : 340, { lit: me ? lerp(.4, 1, hit) : .38 }); });
    note(c, 310, 530, .62, { name: 'NAME v7' }); if (hit > 0) G.arrow(c, 460, 600, 740, 850, hit, 1);
    const k = ramp(t, at('pay') - .1, .3); if (k > 0) put(c, 780, 680, c => coin(c, 0, 0, 80), { s: back(k) });
  }, { arrive: 'right' });
  // S11: "Copy the note. Paste it into a message. The name can wait. Send it."
  const T11 = L(10);
  function phone(c, k) { rect(c, 470, 300, 500, 880, 1, { r: 60, lw: 9, fill: '#0b0b0b' }); rect(c, 650, 320, 140, 18, .6, { r: 9, fill: grey(.4) }); if (k > 0) { disc(c, 560, 400, 40, '#fff'); text(c, 630, 400, '1 PERSON', 40, 1, { align: 'left' }); seg(c, [[490, 470], [950, 470]], .35, 3); } }
  shot(T11, L(14), [[T11, 540, 760, 1], [L(11), 560, 750, 1.04], [L(12), 520, 730, 1.02], [L(13), 560, 730, 1.08], [L(14), 560, 700, 1]], (c, t) => {
    room(c, 300); const cp = ease(ramp(t, at('copy') - .1, .5)), ps = ease(ramp(t, at('paste') - .1, .6)), wt = ease(ramp(t, at('name', 2) - .1, .5)), sd = ease(ramp(t, at('send') - .05, .65));
    phone(c, ramp(t, at('message') - .5, .3));
    if (ps <= 0) { note(c, 720, 700, .95, { name: 'NAME v7' }); }
    if (cp > 0 && sd < .15) { const p = mix([720 - 60 * cp, 700 + 50 * cp], [720, 760], ps); put(c, p[0], p[1], c => { c.save(); c.globalAlpha *= ps > 0 ? 1 : .8; note(c, 0, 0, 1, { name: 'NAME v7' }); c.restore(); }, { s: lerp(.95, .82, ps), r: -.06 * (1 - ps) * cp }); }
    if (sd > 0 && sd < .15) {} else if (sd >= .15) { const x = lerp(720, 1180, sd), y = lerp(760, 250, sd * sd); put(c, x, y, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 30; c.fillStyle = '#fff'; path(c, [[-110, 10], [110, -70], [30, 90], [6, 34]], true); c.fill(); c.restore(); seg(c, [[6, 34], [110, -70]], .1, 5); }, { r: -.1 }); for (let i = 1; i < 6; i++) { const q = sd - i * .07; if (q > 0) disc(c, lerp(720, 1180, q) - 60, lerp(760, 250, q * q) + 40, 9, grey(1, .8 - i * .13)); } if (sd > .7) { plate(c, 720, 760, 'SENT', ramp(sd, .7, .3), { size: 100, r: -.06 }); } }
    if (wt > 0) { const p = mix([720, 530], [240, 520], wt); put(c, p[0], p[1], c => { rect(c, -150, -55, 300, 110, .8, { r: 14, fill: '#0d0d0d' }); text(c, 0, 0, 'NAME?', 56, .8); }, { r: -.05 }); if (wt >= 1) text(c, 240, 640, 'LATER', 44, .8); }
    const tap = pulse(t, at('copy'), .5) + pulse(t, at('paste'), .5) + pulse(t, at('send'), .5);
    you(c, 240, { side: true, armR: [.4 + .06 * tap, -.06 - .14 * tap], lean: .05 * tap }, 420);
  }, { arrive: 'up' });
  // S12: the first picture with one change: a reader.
  const T14 = L(14);
  shot(T14, G.dur + 1, [[T14, 540, 790, 1], [at('reader', 2), 555, 760, 1.05], [G.dur + .4, 560, 740, 1.1, 'lin']], (c, t) => {
    room(c, 300); room; desk(c, 300, F, 340, 220, .6); R.cal(c, 190, 500, 180, 'READERS', t > at('reader', 2) - .25 ? '1' : '0', { lit: 1 });
    you(c, 220, { armL: mix([-.1, .1], [-.16, -.42], ramp(t, at('reader', 2) - .2, .3)), armR: mix([.1, .1], [.16, -.42], ramp(t, at('reader', 2) - .2, .3)) }, 400);
    const k = ease(ramp(t, T14 - .1, .6)); const ox = lerp(1250, 850, k); fig(c, ox, F, 440, { lit: 1, armL: [-.4, -.14] });
    note(c, lerp(900, 570, k), 770, .7, { name: 'NAME v7', shine: ramp(t, at('reader', 2) - .1, .4) });
    sparks(c, 570, 770, ramp(t, at('reader', 2), .8), 14, 340);
  }, { arrive: 'fade', d: .3 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
