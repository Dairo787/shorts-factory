// WireFocus "The Only Light in the Room", rich version. Running object: your notebook page, and the phone that outshines it.
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { put, seg, rect, disc, text, glow, grey, fig, coin, lamp, win, desk, cal, sparks, plate, shot, line, path, hour } = R;
  const at = (w, n) => G.at(w, n), F = 1330, T = F - 220;        // T = table top
  const pulse = (t, a, d = .5) => (t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI));
  const reach = (x, y, s, sgn, p) => [(p[0] - x - sgn * s * .16) / s, (p[1] - y + s * .45) / s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  function wall(c, k = .07) { for (let i = 0; i < 9; i++) seg(c, [[-240 + i * 195, -200], [-240 + i * 195, F]], k, 2); seg(c, [[-400, 1180], [1500, 1180]], k * 1.6, 3); }
  // the other person's shop
  function shop(c, x, y, s, lit = 1) { put(c, x, y, c => {
    rect(c, -200, -260, 400, 260, lit, { fill: '#121212' }); rect(c, -200, -350, 400, 80, lit, { r: 8 }); text(c, 0, -310, 'HER SHOP', 52, lit);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#0d0d0d' : grey(lit * .9); c.beginPath(); c.moveTo(-200 + i * 50, -265); c.lineTo(-150 + i * 50, -265); c.arc(-175 + i * 50, -265, 25, 0, Math.PI); c.fill(); }
    rect(c, -160, -190, 170, 130, lit * .8, { fill: grey(lit * .35) }); rect(c, 60, -190, 100, 190, lit, { r: 4 }); disc(c, 78, -95, 7, grey(lit));
  }, { s }); }
  // photos of her year, drawn inside the phone
  function photo(c, y, i) {
    rect(c, -140, y, 280, 210, .7, { fill: '#1a1a1a', r: 14 });
    if (i % 3 === 0) shop(c, 0, y + 190, .47, .9); else if (i % 3 === 1) { fig(c, -30, y + 200, 200, { lit: .6, armR: [.2, -.4] }); sparks(c, 40, y + 60, .45, 8, 60); } else { fig(c, -60, y + 200, 160, { lit: .6 }); fig(c, 60, y + 200, 160, { lit: .4 }); disc(c, 0, y + 60, 30, grey(.8)); }
  }
  // phone, centre x,y: zoom into the photo, scroll by pixels; down 0..1 = turned face down (dark)
  function phone(c, x, y, s, { scroll = 0, zoom = 1, down = 0 } = {}) {
    const w = 340, h = 620, sx = Math.abs(1 - 2 * down), sy = down > .5 ? lerp(1, .2, clamp(down * 2 - 1)) : 1;
    if (down < .5) glow(c, x, y, h * s, .2 * (1 - 2 * down));
    put(c, x, y, c => {
      rect(c, -w / 2, -h / 2, w, h, down > .5 ? .85 : 1, { fill: down > .5 ? '#3a3a3a' : '#101010', r: 46, lw: 7 });
      if (down > .5) { disc(c, -110, -250, 24, '#000', .4, 4); return; }
      c.save(); c.beginPath(); c.rect(-w / 2 + 12, -h / 2 + 40, w - 24, h - 80); c.clip(); c.scale(zoom, zoom);
      const o = ((scroll % 660) + 660) % 660; for (let i = -1; i < 5; i++) { const idx = i + Math.floor(scroll / 660) * 3; photo(c, -260 + i * 220 + o - (i > 2 ? 0 : 0), ((-idx % 3) + 3) % 3); }
      c.restore();
    }, { sx: s * Math.max(.03, sx), sy: s * sy });
  }
  // the notebook lying open (or shut) on the table; x = middle, y = table top
  function book(c, x, y, { open = 0, lit = .35, glowK = 0, s = 1 } = {}) {
    glow(c, x, y - 60, 300 * s, .3 * glowK);
    put(c, x, y, c => {
      if (open < .5) { rect(c, -90, -44, 180, 44, lit, { fill: '#0d0d0d', r: 6 }); seg(c, [[-60, -44], [-60, 0]], lit, 5); }
      else { c.save(); line(c, lit, 5); c.fillStyle = grey(.05 + .15 * glowK); path(c, [[-170, 0], [-140, -110], [0, -96], [140, -110], [170, 0], [0, 12]], true); c.fill(); c.stroke(); c.restore(); seg(c, [[0, -96], [0, 12]], lit, 4); }
    }, { s });
  }
  // the page seen close: rows written so far
  function page(c, x, y, { lit = 1, head, a1 = 0, sub, a2 = 0, k = 1 } = {}) {
    glow(c, x, y, 620, .2 * k); rect(c, x - 330, y - 330, 660, 660, lit, { fill: '#141414', r: 18, lw: 6 });
    seg(c, [[x - 250, y - 330], [x - 250, y + 330]], .35, 3); for (let i = 0; i < 7; i++) seg(c, [[x - 320, y - 210 + i * 84], [x + 320, y - 210 + i * 84]], .22, 2);
    if (head) text(c, x + 30, y - 260, head, 56, lit);
    if (a1 > 0) { c.save(); c.beginPath(); c.rect(x - 240, y - 200, 560 * a1, 200); c.clip(); text(c, x + 30, y - 110, 'MY OWN SHOP', 70, 1); c.restore(); }
    if (sub) text(c, x + 30, y + 40, sub, 50, .75);
    if (a2 > 0) { c.save(); c.beginPath(); c.rect(x - 240, y + 80, 560 * a2, 200); c.clip(); text(c, x + 30, y + 130, 'PRICE 1 ITEM', 70, 1); c.restore(); }
    return [x - 220 + 520 * (a2 > 0 ? a2 : a1), a2 > 0 ? y + 130 : y - 110];
  }
  const pen = (c, p) => { seg(c, [p, [p[0] + 70, p[1] - 100]], 1, 16); disc(c, p[0], p[1], 7, '#fff'); };
  function night(c, t, { moon = .6, lit = .18 } = {}) { wall(c, .05); win(c, 90, 300, 260, 300, { p: moon, lit }); }

  // S1: the only light in your room at eleven is someone else's good news
  shot(0, L(1), [[0, 540, 800, 1.02], [at('eleven'), 520, 760, 1.06], [at('news') - .2, 560, 750, 1.14], [L(1), 570, 740, 1.18]], (c, t) => {
    night(c, t); desk(c, 780, F, 400, 220, .35); book(c, 790, T, { lit: .3 });
    disc(c, 540, 290, 90, '#0b0b0b', .5, 5); seg(c, [[540, 290], [540 - 40, 290 - 70]], .8, 7); seg(c, [[540, 290], [540, 222]], .8, 7); text(c, 700, 290, '11:00', 58, .8);
    const n = ramp(t, at('good') - .15, .25); phone(c, 570, 740, .82, { scroll: 0, zoom: 1 + .03 * Math.sin(t * 2) });
    fig(c, 240, F, 430, { lit: .75, armR: reach(240, F, 430, 1, [430, 900]) });
    if (n > 0) plate(c, 800, 500, 'GOOD NEWS', n, { size: 46, r: .06 });
  });

  // S2: someone from your old class opened her own shop today
  shot(L(1), L(2), [[L(1), 480, 800, 1], [at('shop') - .2, 580, 760, 1.08], [L(2), 600, 740, 1.14]], (c, t) => {
    wall(c, .1); win(c, 90, 280, 220, 220, { p: .6, kind: 'sun', day: .7, lit: .3 });
    const op = ramp(t, at('opened') - .15, .35); shop(c, 650, F, 1.2, lerp(.45, .95, op));
    const cut = ramp(t, at('own'), .3); fig(c, 560, F + 20, 340, { lit: lerp(.6, 1, op), armL: [-.3, -.35 * op], armR: [.3, -.35 * op] });
    if (cut < 1) seg(c, [[400, F - 190], [720, F - 190]], 1, 10); else { seg(c, [[400, F - 190], [460, F - 40]], .8, 10); seg(c, [[720, F - 190], [660, F - 40]], .8, 10); }
    sparks(c, 650, 820, ramp(t, at('shop') - .1, .7), 14, 380); sparks(c, 560, F - 190, ramp(t, at('own'), .5), 8, 120);
    fig(c, 160, F + 30, 300, { lit: .45 });
    const a = ramp(t, at('today') - .15, .25); if (a > 0) plate(c, 650, 450, 'OPEN TODAY', a, { size: 70, r: -.04 });
  }, { arrive: 'right' });

  // S3: you zoom in on every photo, then scroll back to her first post
  shot(L(2), L(3), [[L(2), 540, 760, 1], [at('photo'), 560, 730, 1.1], [L(3), 570, 720, 1.14]], (c, t) => {
    night(c, t); const z = 1 + .5 * ease(ramp(t, at('zoom') - .1, .5)) * (1 - ramp(t, at('scroll') - .1, .3));
    const sc = 1400 * ease(ramp(t, at('scroll') - .1, at('first') - at('scroll') + .3));
    phone(c, 600, 720, 1, { scroll: sc, zoom: z });
    const th = t < at('scroll') ? [640 + 60 * pulse(t, at('zoom'), .6), 900] : [690, 900 - ((t * 700) % 220)];
    fig(c, 220, F, 430, { lit: .85, armR: reach(220, F, 430, 1, [410, th[1]]) }); disc(c, th[0], th[1], 30 + 8 * pulse(t, at('zoom'), .5), grey(1, .6));
    const f = ramp(t, at('first') - .15, .25); if (f > 0) plate(c, 600, 300, 'FIRST POST', f, { size: 66 });
    const a = ramp(t, at('zoom') - .1, .25) * (1 - ramp(t, at('scroll'), .2)); if (a > 0) plate(c, 600, 300, 'ZOOM', a, { size: 76 });
  }, { arrive: 'zoom', d: .36, fx: 650, fy: 900 });

  // S4: your notebook sits closed on the table beside you
  shot(L(3), L(4), [[L(3), 520, 820, 1.04], [at('closed'), 575, 880, 1.1], [L(4), 580, 890, 1.12]], (c, t) => {
    night(c, t); desk(c, 680, F, 520, 220, .55); const cl = ramp(t, at('closed') - .1, .3);
    book(c, 690, T, { lit: lerp(.4, 1, cl), s: 1.4, glowK: .2 * cl }); R.web(c, 560, T - 66, 130, ramp(t, at('beside') - .3, .8));
    phone(c, 400, 870, .34, { scroll: t * 60 });
    fig(c, 230, F, 430, { lit: 1, armR: reach(230, F, 430, 1, [370, 950]) });
    if (cl > 0) plate(c, 690, 780, 'CLOSED', cl, { size: 70, dark: true });
  }, { arrive: 'down' });

  // S5: she must have had help with the money, you figure
  shot(L(4), L(5), [[L(4), 540, 780, 1], [at('help'), 580, 740, 1.08], [L(5), 550, 770, 1.04]], (c, t) => {
    night(c, t); const k = ramp(t, at('must') - .15, .35);
    put(c, 660, 560, c => { rect(c, -320, -260, 640, 480, .55, { fill: '#0d0d0d', r: 120 }); fig(c, -140, 170, 300, { lit: .75, armR: [.35, -.08] });
      const m = ramp(t, at('help') - .1, .6); fig(c, 160, 170, 340, { lit: .45, tie: true, armL: [-.38, -.08] }); G.cash(c, lerp(90, -10, ease(m)), 40, 130, 5); text(c, 0, -180, '?', 120, 1); }, { s: back(k), a: k * 2 });
    disc(c, 330, 880, 26, grey(.4)); disc(c, 380, 830, 38, grey(.4));
    const n = Math.sin(t * 5) * .04; fig(c, 200, F, 430, { lit: 1, lean: n, armR: [.06, -.22] });
    const a = ramp(t, at('money') - .15, .25); if (a > 0) plate(c, 700, 900, 'HELP?', a, { size: 90 });
  }, { arrive: 'up' });

  // S6: midnight; you know her whole year better than your next step
  shot(L(5), L(6), [[L(5), 540, 640, 1.16], [at('know'), 540, 780, 1], [at('next'), 640, 770, 1.08], [L(6), 650, 760, 1.12]], (c, t) => {
    night(c, t, { moon: .75 }); const h = ease(ramp(t, L(5) - .1, at('comes') - L(5) + .2));
    disc(c, 540, 290, 110, '#0b0b0b', .9, 7); const ma = h * 6.283 * 2; seg(c, [[540, 290], [540 + Math.sin(ma) * 85, 290 - Math.cos(ma) * 85]], 1, 8); const ha = lerp(-.5236, 0, h); seg(c, [[540, 290], [540 + Math.sin(ha) * 55, 290 - Math.cos(ha) * 55]], 1, 11);
    const yr = ramp(t, at('her') - .15, at('year') - at('her') + .4);
    rect(c, 90, 460, 420, 460, .6, { r: 14 }); text(c, 300, 510, 'HER YEAR', 46, .9);
    for (let i = 0; i < 12; i++) { const x = 160 + (i % 3) * 140, y = 600 + Math.floor(i / 3) * 90, on = yr * 12 > i; rect(c, x - 55, y - 34, 110, 68, on ? .9 : .25, { fill: on ? grey(.75) : '#0b0b0b', r: 8 }); }
    const nx = ramp(t, at('next') - .15, .3); rect(c, 590, 460, 390, 460, lerp(.3, 1, nx), { r: 14 }); text(c, 785, 510, 'MY STEP', 46, lerp(.3, 1, nx)); text(c, 785, 710, '?', 220, lerp(.2, 1, nx));
    fig(c, 540, F + 40, 330, { lit: 1, armL: t < at('next') ? [-.3, -.35] : null, armR: t < at('next') ? null : [.34, -.4] });
    const m = ramp(t, at('midnight') - .05, .25) * (1 - ramp(t, at('know'), .25)); if (m > 0) plate(c, 800, 290, 'MIDNIGHT', m, { size: 50 });
  }, { arrive: 'zoom', d: .36 });

  // S7: every night on her highlights, your own page stays dark
  shot(L(6), L(7), [[L(6), 540, 760, 1.02], [at('highlights'), 540, 730, 1.03], [at('own', 2), 555, 800, 1.04], [L(7), 555, 800, 1.04]], (c, t) => {
    wall(c, .05); const D = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    D.forEach((d, i) => { const x = 160 + i * 127, k = ramp(t, L(6) + i * .3, .3); rect(c, x - 52, 260, 104, 104, lerp(1, .25, k), { fill: grey(lerp(.85, .05, k)), r: 12 }); text(c, x, 408, d, 40, .7); });
    desk(c, 780, F, 400, 220, .25); book(c, 780, T, { open: 1, lit: lerp(.6, .18, ramp(t, at('page') - .2, .5)) });
    phone(c, 460, 750, .72, { scroll: t * 320 });
    fig(c, 180, F, 400, { lit: .8, armR: reach(180, F, 400, 1, [350, 900 - (t * 300) % 80]) });
    const a = ramp(t, at('dark') - .2, .25); if (a > 0) plate(c, 780, 860, 'DARK', a, { size: 90, dark: true });
  }, { arrive: 'left' });

  // S8: the sting you feel at her photos is a map to what you want
  shot(L(7), L(8), [[L(7), 430, 870, 1.12], [at('photos'), 470, 830, 1.06], [at('map'), 560, 740, 1], [L(8), 620, 660, 1.1]], (c, t) => {
    night(c, t); const st = ramp(t, at('sting') - .1, .3), mp = ease(ramp(t, at('map') - .2, at('want') - at('map') + .3));
    const ph = ramp(t, at('her') - .15, .3); if (ph > 0) phone(c, 420, 560, .4 * back(ph), { scroll: 0 });
    const beat = st * (.5 + .5 * Math.sin(t * 9)); fig(c, 240, F, 430, { lit: 1, squash: 1 + .03 * beat, armR: st > 0 ? [-.1, .1] : null });
    glow(c, 250, F - 180, 130, .4 * beat); disc(c, 250, F - 180, 20 + 10 * beat, '#0a0a0a'); for (let i = 0; i < 3; i++) G.ring(c, 250, F - 180, (t * 1.1 + i / 3) % 1, 170 * st);
    if (mp > 0) { const pts = []; for (let i = 0; i <= 50 * mp; i++) { const u = i / 50; pts.push([lerp(280, 760, u) + Math.sin(u * 9) * 60, lerp(F - 180, 520, u)]); } c.save(); c.setLineDash([22, 18]); if (pts.length > 1) seg(c, pts, 1, 9); c.restore(); }
    const w = ramp(t, at('want') - .2, .35); if (w > 0) { shop(c, 780, 500, .75 * back(w), 1); sparks(c, 780, 360, ramp(t, at('want') - .1, .6), 12, 250); plate(c, 760, 590, 'I WANT THIS', w, { size: 54 }); }
    const s = ramp(t, at('sting') - .1, .25) * (1 - ramp(t, at('map'), .2)); if (s > 0) plate(c, 640, 840, 'STING', s, { size: 80 });
  }, { arrive: 'right' });

  // S9: so read it; phone face down, and the lamp on
  shot(L(8), L(10), [[L(8), 520, 810, 1.08], [at('phone'), 500, 850, 1.1], [at('lamp') - .1, 600, 800, 1.02], [L(10), 640, 820, 1.1]], (c, t) => {
    const dn = ease(ramp(t, at('face') - .1, .5)), on = ramp(t, at('lamp') + .02, .15);
    night(c, t, { lit: lerp(.15, .35, on) }); lamp(c, 760, 560, { top: -300, w: 280, toY: T, on, a: .2 }); desk(c, 620, F, 820, 220, lerp(.35, .8, on));
    book(c, 800, T, { open: on > .5 ? 1 : 0, lit: lerp(.4, 1, on), s: 1.1, glowK: on });
    const p = mix([470, 820], [510, T - 30], dn); phone(c, p[0], p[1], .4, { down: dn, scroll: 100 });
    fig(c, 270, F, 430, { lit: 1, armR: t < at('lamp') - .3 ? reach(270, F, 430, 1, [p[0] - 60, p[1]]) : [.44, -.4 + .15 * on] });
    sparks(c, 760, 560, ramp(t, at('on', 4) - .15, .6), 12, 200);
    const r = ramp(t, at('read') - .1, .25) * (1 - ramp(t, at('phone'), .2)); if (r > 0) plate(c, 660, 400, 'READ IT', r, { size: 100 });
    const q = ramp(t, at('down') - .1, .25) * (1 - ramp(t, at('lamp') - .1, .2)); if (q > 0) plate(c, 620, 400, 'FACE DOWN', q, { size: 80, dark: true });
  }, { arrive: 'zoom', d: .36 });

  // S10-S11: write down what you envied; under it, one step you can take tonight
  shot(L(10), L(12), [[L(10), 540, 760, 1], [at('envied'), 550, 700, 1.07], [L(11), 540, 780, 1.04], [at('tonight'), 550, 820, 1.08], [L(12), 550, 800, 1.09]], (c, t) => {
    wall(c); const a1 = ramp(t, at('write') - .05, at('envied') - at('write') + .45), a2 = ramp(t, at('one') - .15, at('take') - at('one') + .3);
    const tip = page(c, 580, 690, { head: 'I ENVIED:', a1, sub: t > at('under') - .1 ? 'STEP 1, TONIGHT:' : null, a2 });
    fig(c, 190, F + 30, 400, { lit: 1, armR: reach(190, F + 30, 400, 1, [290, mix([290, tip[1]], [290, 1050], .4)[1]]) });
    pen(c, [tip[0], tip[1] + 30 + Math.sin(t * 30) * 5]);
    const k = ramp(t, at('tonight') - .05, .25); if (k > 0) { plate(c, 700, 1120, 'TONIGHT', k, { size: 70, r: -.05 }); sparks(c, 700, 1120, ramp(t, at('tonight'), .6), 12, 230); }
  }, { arrive: 'up' });

  // S12: do it before one more scroll
  shot(L(12), L(13), [[L(12), 540, 830, 1.08], [at('one', 2), 500, 850, 1.12], [L(13), 580, 820, 1.04]], (c, t) => {
    night(c, t, { lit: .35 }); lamp(c, 760, 560, { top: -300, w: 280, toY: T, a: .2 }); desk(c, 620, F, 820, 220, .8);
    book(c, 770, T, { open: 1, lit: 1, s: 1.15, glowK: 1 }); phone(c, 500, T - 30, .4, { down: 1 });
    const tempt = ease(ramp(t, at('before') - .2, .4)) * (1 - ease(ramp(t, at('scroll', 2) - .15, .35))), go = ease(ramp(t, at('scroll', 2) - .1, .4));
    const p = mix(mix([330, F - 200], [450, T - 60], tempt), [640, T - 60], go);
    fig(c, lerp(200, 400, go), F, 430, { lit: 1, armR: reach(lerp(200, 400, go), F, 430, 1, p) }); pen(c, [p[0] + 30, p[1]]);
    const a = ramp(t, at('scroll', 2) - .25, .25); if (a > 0) { plate(c, 430, 560, 'SCROLL', a, { size: 80, dark: true }); G.cross(c, 430, 560, 90, ramp(t, at('scroll', 2), .35)); }
    const b = ramp(t, at('do') - .05, .25) * (1 - a); if (b > 0 && !a) plate(c, 420, 400, 'DO IT FIRST', b, { size: 74 });
  }, { arrive: 'left' });

  // S13: the first picture with one change: the only light left is on your own page
  shot(L(13), G.dur + 1, [[L(13), 540, 800, 1.02], [at('light', 2), 540, 760, 1.08], [at('own', 3), 640, 800, 1.1], [G.dur + .5, 650, 820, 1.18, 'lin']], (c, t) => {
    night(c, t, { lit: .12 }); disc(c, 540, 290, 90, '#0b0b0b', .35, 5); seg(c, [[540, 290], [500, 220]], .6, 7); seg(c, [[540, 290], [540, 222]], .6, 7); text(c, 700, 290, '11:00', 58, .5);
    const k = ramp(t, at('own', 3) - .2, .4); desk(c, 760, F, 440, 220, .5); phone(c, 590, T - 20, .26, { down: 1 });
    lamp(c, 780, 560, { top: -300, w: 250, toY: T, a: .22 }); book(c, 780, T, { open: 1, lit: 1, s: 1.25, glowK: 1 + .4 * k });
    for (let i = 0; i < 2; i++) { const q = i ? ramp(t, at('page', 2) - .3, .6) : 1; if (q > 0) seg(c, [[810, T - 78 + i * 38], [810 + 110 * q, T - 82 + i * 38]], 1, 9); }
    fig(c, 300, F, 430, { lit: 1, armR: reach(300, F, 430, 1, [560 + 10 * Math.sin(t * 8) * k, T - 70]) }); pen(c, [590 + 10 * Math.sin(t * 8) * k, T - 70]);
    const a = ramp(t, at('page', 2) - .15, .3); if (a > 0) { plate(c, 720, 520 - 70, 'MY PAGE', a, { size: 90 }); sparks(c, 780, T - 60, ramp(t, at('page', 2), .6), 14, 260); }
  }, { arrive: 'fade', d: .4 });

  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
