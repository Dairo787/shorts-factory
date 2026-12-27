// WireFocus "The Only Light in the Room" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(7), L(8), L(13), G.dur + .5];

  const line = (c, lit, w = 4) => { c.strokeStyle = `rgba(255,255,255,${lerp(.25, 1, lit)})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 20 * lit; } };
  const TY = 960, TX0 = 690, TX1 = 1010;                    // table top y, table left/right

  function table(c, lit = .4) {
    c.save(); line(c, lit, 4); c.beginPath(); c.moveTo(TX0, TY); c.lineTo(TX1, TY); c.moveTo(TX0 + 25, TY); c.lineTo(TX0 + 25, F); c.moveTo(TX1 - 25, TY); c.lineTo(TX1 - 25, F); c.stroke(); c.restore();
  }
  // notebook standing on the table. open 0 (closed cover) .. 1 (two pages); lines = 0..2 written lines; glow = page light
  function notebook(c, x, { open = 0, lit = .3, lines = 0, glow = 0, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const h = 170, w = lerp(130, 270, ease(open)), y = TY - 4;
    if (glow > 0) { const g = c.createRadialGradient(x, y - h / 2, 0, x, y - h / 2, 260); g.addColorStop(0, `rgba(255,255,255,${.3 * glow})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 280, y - h / 2 - 260, 560, 520); }
    c.fillStyle = open > .5 ? `rgba(255,255,255,${.06 + .14 * glow})` : '#070707'; line(c, lit, 4);
    c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 8); c.fill(); c.stroke();
    if (open > .5) { c.beginPath(); c.moveTo(x, y - h + 6); c.lineTo(x, y - 6); c.stroke(); }
    else { c.beginPath(); c.moveTo(x - w / 2 + 16, y - h); c.lineTo(x - w / 2 + 16, y); c.stroke(); }
    c.shadowBlur = 0;
    if (open > .5) {                                        // written lines on the right page
      const k1 = clamp(lines), k2 = clamp(lines - 1);
      c.fillStyle = 'rgba(255,255,255,.95)';
      if (k1 > 0) c.fillRect(x + 18, y - h + 50, 100 * k1, 6);
      if (k2 > 0) c.fillRect(x + 18, y - h + 95, 80 * k2, 6);
      c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 3; i++) c.fillRect(x - w / 2 + 22, y - h + 50 + i * 40, 90, 3);
    }
    c.restore();
  }
  // desk lamp at the right end of the table; on 0..1 throws a cone onto the notebook
  function lamp(c, on = 0) {
    c.save(); const bx = 975, sx = 885, sy = 720;
    if (on > 0) { const g = c.createLinearGradient(0, sy, 0, TY); g.addColorStop(0, `rgba(255,255,255,${.32 * on})`); g.addColorStop(1, `rgba(255,255,255,${.06 * on})`);
      c.fillStyle = g; c.beginPath(); c.moveTo(sx - 35, sy + 20); c.lineTo(sx + 35, sy + 20); c.lineTo(sx + 110, TY); c.lineTo(sx - 180, TY); c.closePath(); c.fill(); }
    line(c, lerp(.35, 1, on), 4); c.beginPath(); c.moveTo(bx - 35, TY); c.lineTo(bx + 25, TY); c.moveTo(bx, TY); c.lineTo(bx, 690); c.lineTo(sx + 20, 690); c.stroke();
    c.fillStyle = on > .2 ? `rgba(255,255,255,${.4 + .5 * on})` : '#080808'; c.beginPath(); c.moveTo(sx - 10, 690); c.lineTo(sx + 30, 690); c.lineTo(sx + 45, sy + 20); c.lineTo(sx - 45, sy + 20); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  // the phone: screen content 'shop' or 'scroll' (offset s), flip 0..1 turns it face down (dark back), glow lights the pawn
  function phone(c, x, y, { glow = 1, mode = 'shop', s = 0, flip = 0, zoom = 0, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const h = 250, w = 128;
    const sx = Math.abs(Math.cos(Math.PI * flip)), back = flip > .5;
    if (glow > 0 && !back) { const g = c.createRadialGradient(x, y, 0, x, y, 340); g.addColorStop(0, `rgba(255,255,255,${.22 * glow * sx})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 340, y - 340, 680, 680); }
    c.translate(x, y); c.scale(Math.max(.02, sx), 1);
    c.fillStyle = back ? '#090909' : `rgba(255,255,255,${.1 + .12 * glow})`; line(c, back ? .35 : .9, 4);
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 16); c.fill(); c.stroke(); c.shadowBlur = 0;
    if (!back) {
      c.save(); c.beginPath(); c.rect(-w / 2 + 8, -h / 2 + 14, w - 16, h - 28); c.clip();
      if (mode === 'shop') {                                 // a storefront with an awning and an OPEN sign
        const z = 1 + .35 * zoom; c.scale(z, z); c.strokeStyle = '#fff'; c.lineWidth = 3; c.shadowColor = '#fff'; c.shadowBlur = 10;
        c.strokeRect(-42, -30, 84, 70); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-46 + i * 23, -30); c.lineTo(-46 + i * 23 + 11, -48); c.lineTo(-46 + i * 23 + 23, -30); } c.stroke();
        c.strokeRect(-12, 6, 24, 34); c.fillStyle = '#fff'; c.font = `800 15px Inter`; c.textAlign = 'center'; c.fillText('OPEN', 0, -10);
      } else {                                               // scrolling photo cards
        for (let i = -1; i < 5; i++) { const yy = -h / 2 + 24 + ((i * 78 + s) % 390 + 390) % 390 - 60; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-44, yy, 88, 62); }
      }
      c.restore();
    }
    c.restore();
  }
  function clock(c, x, y, r, hour, lit = .8) {
    c.save(); line(c, lit, 4); c.fillStyle = '#060606'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
    const ha = (hour % 12) / 12 * Math.PI * 2, ma = (hour % 1) * Math.PI * 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ha) * r * .5, y - Math.cos(ha) * r * .5); c.moveTo(x, y); c.lineTo(x + Math.sin(ma) * r * .78, y - Math.cos(ma) * r * .78); c.stroke(); c.restore();
  }
  const PX = 330, PHX = 545, PHY = 800;                      // pawn x, phone position

  // S1 (L01-L02): eleven at night, the phone is the only light; an old classmate's new shop on the screen
  G.scene(S[0], S[1], (c, lt, t) => {
    const on = ramp(t, 0, .25), shop = ramp(t, at('shop') - .2, .4);
    G.floor(c, .5); table(c, .25); lamp(c, 0); notebook(c, 820, { lit: .2 });
    phone(c, PHX, PHY, { glow: on, zoom: ease(ramp(t, at('shop') - .1, 1.2)) });
    G.pawn(c, PX, F, 300, { lit: .55, label: 'You', labelA: ramp(t, 1, .4) });
    G.tag(c, PHX, 600, '11:00 PM', ramp(t, .1, .3), 24, '255,255,255');
    G.pill(c, PHX, 1000, 'Her new shop', shop, 26);
  });

  // S2 (L03-L06): zoom and scroll back to her first post; notebook closed since Sunday; the excuse; midnight
  G.scene(S[1], S[2], (c, lt, t) => {
    const scroll = ramp(t, at('scroll') - .1, 3) * 900, hr = lerp(23, 24, ease(ramp(t, at('zoom'), at('midnight') - at('zoom') + .3)));
    G.floor(c, .5); table(c, .25); lamp(c, 0);
    notebook(c, 820, { lit: lerp(.2, .55, ramp(t, at('notebook') - .1, .3)) * (1 - .5 * ramp(t, at('beside') + .6, .5)) });
    G.tag(c, 820, 1010, 'Closed', ramp(t, at('beside') - .2, .3) * (1 - ramp(t, at('money') - .3, .3)), 20, '255,255,255');
    phone(c, PHX, PHY, { mode: t < at('scroll') - .1 ? 'shop' : 'scroll', s: scroll, zoom: 1 });
    G.tag(c, PHX, 645, 'Her first post', ramp(t, at('first') - .2, .3) * (1 - ramp(t, at('notebook') - .2, .3)), 20, '255,255,255');
    G.pawn(c, PX, F, 300, { lit: .5 });
    clock(c, 540, 330, 80, hr);
    G.tag(c, 540, 450, hr < 23.97 ? 'Night' : 'Midnight', 1, 22, '255,255,255');
    G.pill(c, 540, 1300, '"She had help"', ramp(t, at('money') - .2, .3) * (1 - ramp(t, at('midnight') - .3, .3)), 28, true);
    G.pill(c, 540, 1300, 'Her whole year', ramp(t, at('year') - .2, .3) * (1 - ramp(t, at('next') - .2, .3)), 28, true);
    G.pill(c, 540, 1300, 'Your next step: ?', ramp(t, at('step') - .25, .3), 28);
  });

  // S3 (L07, cost): each highlight takes one evening tile; the week goes dark
  G.scene(S[2], S[3], (c, lt, t) => {
    const t0 = S[2], span = at('own', 2) - t0 + .2, D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    G.floor(c, .5); table(c, .2); lamp(c, 0); notebook(c, 820, { lit: .15 });
    phone(c, PHX, PHY, { mode: 'scroll', s: (t - t0) * 300, zoom: 1 });
    G.pawn(c, PX, F, 300, { lit: .45 });
    G.tag(c, 540, 475, 'Your nights', ramp(t, t0, .3), 22, '255,255,255');
    for (let i = 0; i < 7; i++) {
      const x = 175 + i * 122, y = 500, k = ease(ramp(t, t0 + .2 + i * span / 8, .5));
      c.save(); c.fillStyle = `rgba(255,255,255,${lerp(.85, .12, k)})`; if (k < .5) { c.shadowColor = '#fff'; c.shadowBlur = 18; } c.beginPath(); c.roundRect(x - 48, y, 96, 96, 10); c.fill(); c.restore();
      G.tag(c, x, y + 130, D[i], 1, 18);
      if (k > 0 && k < 1) { const fx = lerp(PHX, x, k), fy = lerp(PHY, y + 48, k); c.save(); c.fillStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.fillRect(fx - 30, fy - 22, 60, 44); c.restore(); }
    }
    G.pill(c, 540, 1300, 'Your page stays dark', ramp(t, at('dark') - .25, .3), 26, true);
  });

  // S4 (L08, the turn): the sting in your chest becomes a map line to what you want
  G.scene(S[3], S[4], (c, lt, t) => {
    const st = ramp(t, at('sting') - .1, .3), mp = ease(ramp(t, at('map') - .15, at('want') - at('map') + .3)), wk = ramp(t, at('want') - .15, .35);
    const cx = PX, cy = F - 170, gx = 760, gy = 430;
    G.floor(c, .5); table(c, .2); lamp(c, 0); notebook(c, 820, { lit: .2 + .3 * wk });
    phone(c, PHX, PHY, { mode: 'scroll', s: 0, glow: .5, zoom: 1, a: .5 });
    G.pawn(c, PX, F, 300, { lit: lerp(.45, .8, st) });
    G.ring(c, cx, cy, ramp(t, at('sting') - .05, .9), 160); G.ring(c, cx, cy, ramp(t, at('photos') - .05, .9), 120);
    if (mp > 0) { c.save(); line(c, 1, 5); c.setLineDash([16, 14]); c.beginPath(); const n = 60;
      for (let i = 0; i <= n * mp; i++) { const u = i / n, x = lerp(cx, gx, u), y = lerp(cy, gy, u) - Math.sin(u * Math.PI) * 160; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
    G.box(c, gx, gy + 20, 280, 90, 'What you want', { lit: 1, fill: wk > .5, a: wk, size: 26 });
    G.ring(c, gx, gy - 25, ramp(t, at('want') - .05, .9), 220);
    G.pill(c, 540, 1300, 'Sting = a map', st, 28, true);
  }, { push: .05 });

  // S5 (L09-L13, push): read it; phone flips dark, lamp on; write what you envied; one step under it; take it
  G.scene(S[4], S[5], (c, lt, t) => {
    const k = ramp(t, S[4], S[5] - S[4]), fl = ease(ramp(t, at('phone') - .05, .6)), on = ramp(t, at('lamp') - .1, .35);
    const op = ease(ramp(t, at('write') - .2, .4)), ln = ramp(t, at('envied') - .4, .6) + ramp(t, at('tonight') - .5, .6);
    const go = ease(ramp(t, at('do') - .1, 1)), px = lerp(PX, 560, go);
    G.spotlight(c, 820, TY, lerp(.0, .9, on) * lerp(.6, 1, k), 60, 200);
    G.floor(c, .5); table(c, lerp(.25, .7, on)); lamp(c, on);
    notebook(c, 820, { open: op, lit: lerp(.3, 1, on), lines: ln, glow: on * op });
    phone(c, lerp(PHX, PHX - 40 * fl, fl), lerp(PHY, PHY + 60, fl), { mode: 'scroll', s: 0, glow: .8, flip: fl, zoom: 1, a: (1 - .5 * fl) * (1 - go) });
    G.pawn(c, px, F, 300, { lit: lerp(.5, 1, Math.max(on * .7, go)) });
    G.tag(c, 850, 1010, 'What I envied', ramp(t, at('envied') - .2, .3), 20, '255,255,255');
    G.pill(c, 820, 600, '1 step · tonight', ramp(t, at('tonight') - .3, .3), 26);
    G.pill(c, 540, 1300, 'Read it', ramp(t, at('read') - .15, .3) * (1 - ramp(t, at('phone') - .3, .3)), 28, true);
    G.pill(c, 540, 1300, 'Not one more scroll', ramp(t, at('scroll', 2) - .25, .3), 28);
    G.ring(c, 820, TY - 90, ramp(t, at('lamp') - .05, .8), 200);
  }, { push: .07 });

  // S6 (L14, payoff): eleven at night, the only light in your room is on your own page
  G.scene(S[5], S[6], (c, lt, t) => {
    const hk = ramp(t, at('page', 2) - .2, .4), on = 1;
    G.spotlight(c, 820, TY, 1, 60, 200);
    G.floor(c, .6); table(c, .8); lamp(c, on);
    notebook(c, 820, { open: 1, lit: 1, lines: 2, glow: lerp(.7, 1.2, hk) });
    G.pawn(c, 560, F, 300, { lit: 1, label: 'You' });
    G.headline(c, [['The only light', true], ['your own page', false]], 430, 84, hk, 1);
    G.ring(c, 820, TY - 90, ramp(t, at('page', 2) - .05, .9), 240);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
