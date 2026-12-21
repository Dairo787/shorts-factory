// WireFocus "The Bag by the Door" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(8), L(10), L(15), G.dur + .5];

  const line = (c, lit) => { c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22 * lit; } };
  // front door standing on the floor; open 0..1 lights the doorway
  function door(c, x, y, { lit = .7, open = 0, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const w = 190, h = 400;
    if (open > 0) { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, `rgba(255,255,255,${.15 * open})`); g.addColorStop(1, `rgba(255,255,255,${.55 * open})`);
      c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); }
    line(c, lit); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h); c.lineTo(x + w / 2, y - h); c.lineTo(x + w / 2, y); c.stroke();
    // the door leaf swings open (gets narrower toward the hinge on the right)
    const lw = w * (1 - .8 * open); c.fillStyle = '#060606'; c.beginPath(); c.rect(x + w / 2 - lw, y - h + 4, lw, h - 4); c.fill(); c.stroke();
    c.beginPath(); c.arc(x + w / 2 - lw + 26 * (1 - open * .7), y - h / 2, 8, 0, Math.PI * 2); c.stroke();
    c.restore();
  }
  // packed gym bag (duffel) with a handle; bottom centre at (x, y); lit 0 grey .. 1 glowing
  function bag(c, x, y, s = 1, { lit = 1, a = 1, rot = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); line(c, lit);
    c.fillStyle = '#070707'; c.beginPath(); c.roundRect(-95, -95, 190, 95, 40); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-60, -95); c.bezierCurveTo(-55, -160, 55, -160, 60, -95); c.stroke();
    c.beginPath(); c.moveTo(-70, -60); c.lineTo(70, -60); c.stroke();
    c.beginPath(); c.arc(0, -60, 7, 0, Math.PI * 2); c.stroke();
    c.restore();
  }
  // couch on the floor; centre x, width w
  function couch(c, x, y, w = 360, { lit = .6, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit); const h = 170;
    c.fillStyle = '#060606'; c.beginPath(); c.roundRect(x - w / 2 + 30, y - h, w - 60, 110, 22); c.fill(); c.stroke();      // back
    c.beginPath(); c.roundRect(x - w / 2 + 30, y - 80, w - 60, 55, 14); c.fill(); c.stroke();                               // seat
    for (const sx of [-1, 1]) { c.beginPath(); c.roundRect(x + sx * (w / 2 - 20) - 22, y - 120, 44, 100, 16); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(x - w / 2 + 20, y - 20); c.lineTo(x - w / 2 + 20, y); c.moveTo(x + w / 2 - 20, y - 20); c.lineTo(x + w / 2 - 20, y); c.stroke();
    c.restore();
  }
  // tally marks: n of 4 drawn
  function tally(c, x, y, n, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, 1); c.lineWidth = 7;
    for (let i = 0; i < 4; i++) { const k = clamp(n - i); if (k <= 0) continue; c.beginPath(); c.moveTo(x + i * 40, y); c.lineTo(x + i * 40, y - 110 * k); c.stroke(); }
    c.restore();
  }
  const walk = t => Math.abs(Math.sin(t * 9)) * 10;   // little bob while walking

  // S1 (L01-L02): bag by the door since Sunday; it's Thursday; it hasn't moved
  G.scene(S[0], S[1], (c, lt, t) => {
    G.floor(c); door(c, 800, F, { lit: .7 });
    bag(c, 600, F, 1, { lit: lerp(.5, 1, ramp(t, 0, .4)) });
    G.ring(c, 600, F - 70, ramp(t, .1, 1.2), 200);
    G.pawn(c, 250, F, 330, { lit: .55, label: 'You', labelA: ramp(t, 1.0, .4) });
    const thu = ramp(t, at('thursday') - .1, .3);
    G.calendar(c, 600, 640, 210, 'SUN', { a: ramp(t, at('sunday') - .3, .3) * (1 - thu) });
    G.calendar(c, 600, 640, 210, 'THU', { a: thu });
    G.pill(c, 600, 820, 'Still zipped', ramp(t, at('shut') - .2, .3), 28, true);
  });

  // S2 (L03-L06): walks past the bag to the couch; the gym excuse; sits with the phone; an hour later the gym is closed
  G.scene(S[1], S[2], (c, lt, t) => {
    G.floor(c); door(c, 900, F, { lit: .5 }); bag(c, 730, F, .85, { lit: .8 });
    couch(c, 260, F, 340, { lit: .6 });
    const w1 = ease(ramp(t, at('evening') - .1, at('couch') - at('evening') + .3));
    const sit = ease(ramp(t, at('sit') - .2, .7));
    const px = lerp(900, 480, w1), bob = w1 > 0 && w1 < 1 ? walk(t) : 0;
    const sx = lerp(px, 260, sit), sy = lerp(F - bob, F - 40, sit);
    G.pawn(c, sx, sy, 300, { lit: .5 });
    G.pill(c, 540, 330, 'Gym\'s packed anyway', ramp(t, at('packed') - .1, .3) * (1 - ramp(t, at('sit') - .2, .3)), 32, true);
    const ph = ramp(t, at('phone') - .2, .3);
    G.phone(c, sx + 70, sy - 150, 90, { a: ph, lit: 1, glowScreen: 1 });
    G.pill(c, 540, 330, '1 minute', ramp(t, at('one') - .1, .3) * (1 - ramp(t, at('hours') - .2, .3)), 32, true);
    G.pill(c, 540, 330, '+3 hours', ramp(t, at('hours') - .1, .3), 34);
    G.pill(c, 540, 440, 'Gym closed', ramp(t, at('closes') - .1, .3), 32, true);
  });

  // S3 (L07-L08): four nights the couch has won; a month later the bag is furniture
  G.scene(S[2], S[3], (c, lt, t) => {
    const mo = ramp(t, at('month') - .2, .5), fu = ramp(t, at('furniture') - .2, .6);
    G.floor(c); door(c, 780, F, { lit: lerp(.5, .3, fu) });
    bag(c, 560, F, 1.1, { lit: lerp(.8, 0, fu) });
    const n = 4 * ramp(t, at('four') - .4, at('won') - at('four') + .4);
    tally(c, 470, 640, n, 1 - mo); G.tag(c, 530, 700, 'Couch 4 · Bag 0', ramp(t, at('won') - .1, .3) * (1 - mo), 26, '255,255,255');
    G.calendar(c, 540, 560, 220, '+30', { a: mo, lit: 1 }); G.tag(c, 540, 710, 'days later', mo, 24);
    G.pill(c, 560, 900, 'Furniture', fu, 34, true);
  });

  // S4 (L09-L10): by the time you see the couch, the bag is behind you; put it where you're headed
  G.scene(S[3], S[4], (c, lt, t) => {
    const wk = ease(ramp(t, L(8) - .1, at('couch', 3) - L(8) + .4));
    const hd = ease(ramp(t, at('headed') - .5, .9));
    G.floor(c); door(c, 880, F, { lit: .5 }); couch(c, 230, F, 300, { lit: .7 });
    const px = lerp(780, 520, wk), bob = wk > 0 && wk < 1 ? walk(t) : 0;
    G.pawn(c, px, F - bob, 280, { lit: .5 });
    bag(c, 700, F, .8, { lit: lerp(.5, 1, hd) });
    G.arrow(c, 640, 900, 300, 900, hd, 1);   // where the bag should go (it moves at L11)
    const bh = ramp(t, at('behind') - .1, .3) * (1 - hd * .7);
    G.tag(c, 670, F - 340, 'Behind you', bh, 26, '255,255,255');
    G.arrow(c, 430, 900, 280, 900, ramp(t, at('couch', 3) - .1, .4), 1 - hd);
    G.pill(c, W / 2, 400, 'Where you\'re headed', ramp(t, at('headed') - .2, .3), 32, true);
  });

  // S5 (L11-L15): the build: tonight the bag goes on the couch; tomorrow lift it; keep it; turn around. Light and push rise.
  G.scene(S[4], S[5], (c, lt, t) => {
    const k = ramp(t, at('tonight') - .2, at('around') - at('tonight') + .8);   // build 0..1 over the push
    const toC = ease(ramp(t, at('set') - .1, .6));                     // bag moves door -> couch
    const come = ease(ramp(t, at('tomorrow') - .1, at('lift') - at('tomorrow') + .2));   // you come home to the couch
    const lift = ease(ramp(t, at('lift', 2) - .2, .4));               // "So lift it."
    const go = ease(ramp(t, at('turn') - .1, .9));
    G.spotlight(c, lerp(300, 700, go), F, lerp(.2, .9, k), 70, 260);
    G.floor(c); door(c, 860, F, { lit: lerp(.5, 1, k), open: go * .6 });
    couch(c, 280, F, 320, { lit: .45 });
    const px = lerp(lerp(760, 490, come), 680, go), bob = (come > 0 && come < 1) || (go > 0 && go < 1) ? walk(t) : 0;
    G.pawn(c, px, F - bob, 300, { lit: lerp(.45, 1, k), label: 'You', labelA: ramp(t, at('tomorrow'), .3) * (1 - go), a: ramp(t, at('tomorrow') - .2, .3) });
    if (lift <= 0) bag(c, lerp(860 - 150, 280, toC), lerp(F, F - 80, toC), .8, { lit: lerp(.6, 1, toC), rot: Math.sin(toC * Math.PI) * -.3 });
    else bag(c, lerp(280, px + 115, lift), lerp(F - 80, F - 60 - bob, lift), .7, { lit: 1 });
    G.pill(c, W / 2, 330, 'Tonight', ramp(t, at('tonight') - .1, .3) * (1 - ramp(t, at('tomorrow') - .2, .3)), 34, true);
    G.pill(c, W / 2, 330, 'Lift it to sit', ramp(t, at('tomorrow') - .1, .3) * (1 - ramp(t, at('turn') - .2, .3)), 34, true);
    G.ring(c, px + 115, F - 120, ramp(t, at('lift', 2) - .1, .9), 220);
    G.ring(c, px, F - 200, ramp(t, at('down', 2) - .1, .9), 320);
  }, { push: .08 });

  // S6 (L16): payoff: this time the bag goes through the door
  G.scene(S[5], S[6], (c, lt, t) => {
    const thr = ease(ramp(t, at('time', 2) - .1, at('door', 2, true) - at('time', 2) + .3));
    G.spotlight(c, 860, F, 1); G.floor(c); door(c, 860, F, { lit: 1, open: .75 });
    const px = lerp(680, 860, thr);
    G.pawn(c, px, F, 300, { lit: 1, a: 1 - ramp(thr, .75, .25) });
    bag(c, px + 115, F - 60, .7, { lit: 1, a: 1 - ramp(thr, .7, .3) });
    G.ring(c, 860, F - 200, ramp(t, at('door', 2) - .1, 1), 260);
    G.headline(c, [['This time', true], ['the bag goes', false], ['through the door', false]], 450, 88, ramp(t, at('time', 2) - .1, .4), 1);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
