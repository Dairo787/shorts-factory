// WireFocus "First Ring" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(5), L(9), L(11), L(15), G.dur + .5];

  // pawn shape without the floor reflection, rotated about its feet (ang -PI/2 = lying, head to the left)
  function figure(c, x, y, s, ang, lit = 1, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang);
    const g = Math.round(lerp(95, 255, lit)), hr = s * .17, by = -s * .62, bw = s * .26;
    c.fillStyle = `rgb(${g},${g},${g})`; c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = 28 * lit;
    c.beginPath(); c.moveTo(-bw, 0); c.bezierCurveTo(-bw, by + s * .1, -bw * .55, by, 0, by);
    c.bezierCurveTo(bw * .55, by, bw, by + s * .1, bw, 0); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, by - hr * .95, hr, 0, Math.PI * 2); c.fill(); c.restore();
  }
  // twin-bell alarm clock with a digital time; ring 0..1 shakes it and draws sound arcs
  function clock(c, x, y, r, text, { lit = 1, ring = 0, t = 0, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    c.translate(x + Math.sin(t * 55) * 7 * ring, y); c.rotate(Math.sin(t * 47) * .05 * ring);
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = 5; c.lineCap = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 26; }
    c.fillStyle = '#050505'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
    for (const sx of [-1, 1]) {
      c.beginPath(); c.arc(sx * r * .62, -r * .92, r * .32, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(sx * r * .55, r * .8); c.lineTo(sx * r * .78, r * 1.15); c.stroke();
    }
    c.shadowBlur = 0; c.font = `800 ${r * .5}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = `rgba(255,255,255,${lerp(.45, 1, lit)})`; c.fillText(text, 0, 4);
    if (ring > 0) for (const sx of [-1, 1]) for (let i = 1; i <= 2; i++) {
      c.globalAlpha = a * ring * (.5 + .5 * Math.sin(t * 18 - i)); c.beginPath();
      c.arc(0, 0, r + 26 * i, sx > 0 ? -.5 : Math.PI - .5, sx > 0 ? .5 : Math.PI + .5); c.stroke();
    }
    c.restore();
  }
  function bed(c, x0, x1, y, a = 1) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4;
    c.beginPath(); c.roundRect(x0, y, x1 - x0, 40, 10); c.stroke();
    c.beginPath(); c.moveTo(x0 + 20, y + 40); c.lineTo(x0 + 20, y + 90); c.moveTo(x1 - 20, y + 40); c.lineTo(x1 - 20, y + 90); c.stroke();
    c.restore();
  }
  function pillow(c, x, y, w, a = 1) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.shadowColor = '#fff'; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(x, y, w / 2, w * .2, 0, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  const SL = 360, BW = SL * .26, BY = 900;       // sleeper size, body half-width, sleeper centre line
  const breathe = t => 1 + Math.sin(t * 2.2) * .012;

  // S1: in bed, the 5:30 alarm rings; the thumb finds snooze
  G.scene(S[0], S[1], (c, lt, t) => {
    const ring = ramp(t, at('ringing') - .1, .2) * (1 - ramp(t, at('snooze') + .2, .2));
    bed(c, 320, 800, BY + BW); pillow(c, 450, BY + BW - 20, 190);
    figure(c, 740, BY, SL * breathe(t), -Math.PI / 2, .6);
    G.tag(c, 560, BY + BW + 140, 'You', ramp(t, .2, .4), 26, '255,255,255');
    clock(c, 870, 650, 95, '5:30', { lit: 1, ring, t, a: ramp(t, 0, .25) });
    G.ring(c, 870, 650, ramp(t, .15, 1.2), 200);
    G.pill(c, 870, 840, 'Snooze', ramp(t, at('snooze') - .1, .3), 30, true);
  });

  // S2: ten more minutes; the excuses; the plan slides to tomorrow
  G.scene(S[1], S[2], (c, lt, t) => {
    const late = ramp(t, at('tonight', 2) - .2, .4);
    bed(c, 320, 800, BY + BW, 1 - late * .5); pillow(c, 450, BY + BW - 20, 190, 1 - late * .5);
    figure(c, 740, BY, SL * breathe(t), -Math.PI / 2, .4, 1 - late * .5);
    clock(c, 870, 650, 95, t < at('ten') ? '5:30' : '5:40', { lit: .4, t, a: 1 - late * .5 });
    G.pill(c, 870, 840, '+10 min', ramp(t, at('ten') - .05, .3), 30);
    const ex = (w, y, txt) => G.pill(c, 540, y, txt, ramp(t, at(w) - .1, .3) * (1 - late), 30, true);
    ex('dark', 230, 'It\'s dark'); ex('badly', 330, 'Slept badly'); ex('tonight', 430, 'Tonight');
    const mv = ease(ramp(t, at('moves') - .2, at('tomorrow', 2) - at('moves') + .3));
    G.box(c, lerp(320, 760, mv), 470, 300, 100, 'The plan', { a: late, lit: 1, size: 30 });
    G.tag(c, 320, 540, 'Tonight', late * (1 - mv * .6), 24); G.tag(c, 760, 540, 'Tomorrow', late * ramp(mv, .6, .4), 24, '255,255,255');
    G.arrow(c, 380, 300, 700, 300, mv, late * .8);
  });

  // S3: example maths: 3 snoozes x 10 min = half an hour a day = 182 hours a year; a skill; a pillow
  G.scene(S[2], S[3], (c, lt, t) => {
    const yr = ramp(t, at('year') - .2, .3), sk = ramp(t, at('enough') - .1, .3), pw = ramp(t, at('arguing') - .3, .4);
    for (let i = 0; i < 3; i++) clock(c, 300 + i * 240, 520, 62, '+10', { lit: 1, a: ramp(t, at('three') + i * .3, .3) * (1 - yr) });
    G.pill(c, W / 2, 740, '= 30 min a day', ramp(t, at('half') - .05, .3) * (1 - yr), 32);
    G.counter(c, W / 2, 480, lerp(0, 182, ease(ramp(t, at('year'), at('hours') - at('year') + .3))), 170, { prefix: '', a: yr * (1 - sk), label: 'hours a year' });
    G.pill(c, W / 2, 1240, 'Example · 3 × 10 min a day', ramp(t, at('three') - .1, .3), 26, true);
    G.bulb(c, 340, 560, 200, ramp(t, at('skill'), .4), sk * (1 - pw));
    G.arrow(c, 480, 560, 640, 560, ramp(t, at('pays') - .3, .4), sk * (1 - pw));
    G.cash(c, 780, 640, 220, 3, { a: ramp(t, at('pays') - .1, .3) * (1 - pw) });
    pillow(c, 500, 760, 260, pw); figure(c, 760, 760 - 16, 330, -Math.PI / 2, .45, pw);
  });

  // S4: the turn: every morning the plan loses to the first excuse; from now on the excuse loses its vote
  G.scene(S[3], S[4], (c, lt, t) => {
    const fe = ramp(t, at('first') - .1, .3), fr = ramp(t, at('from') - .1, .4), vo = ramp(t, at('vote') - .2, .5);
    G.box(c, W / 2, 460, 320, 110, 'The plan', { a: ramp(t, at('every') - .1, .3), lit: lerp(1, .3, fe) * (1 - fr) + fr, size: 32 });
    G.tag(c, W / 2, 610, 'The first excuse', fe, 26, '255,255,255');
    G.pill(c, W / 2, 720, 'Ten more minutes', fe * (1 - vo * .55), 46);
    G.cross(c, W / 2, 720, 110, vo, 1);
  });

  // S5: the build: from lying to standing, the light grows; one dip on "bitch", full light on "anyway"
  G.scene(S[4], S[5], (c, lt, t) => {
    const k = ease(ramp(t, at('feet') - .1, at('second') - at('feet') + .4));
    const dip = ramp(t, at('bitch') - .2, .3) * (1 - ramp(t, at('anyway') - .1, .3)), full = ramp(t, at('anyway') - .1, .4);
    G.spotlight(c, W / 2, F, lerp(.25, .75, k) * (1 - dip * .7) + full * .25, 70, 300);
    G.floor(c);
    figure(c, W / 2, F - BW * .7 * (1 - k), 420, lerp(-Math.PI / 2, 0, k), lerp(.4, .8, k) * (1 - dip * .5) + full * .2);
    G.tag(c, W / 2, F + 50, 'You', ramp(t, at('feet'), .3), 26, '255,255,255');
    G.pill(c, W / 2, 330, 'Before the second ring', ramp(t, at('second') - .1, .3) * (1 - ramp(t, at('mornings') - .2, .3)), 28, true);
    G.ring(c, W / 2, F - 380, ramp(t, at('ready') - .1, .9), 320);
  }, { push: .08 });

  // S6: payoff: the alarm rings once; the figure is already up
  G.scene(S[5], S[6], (c, lt, t) => {
    const rg = ramp(t, at('rings') - .1, .2) * (1 - ramp(t, at('once', 1, true), .3));
    G.spotlight(c, 360, F, 1); G.floor(c);
    G.pawn(c, 360, F, 360, { lit: 1, label: 'You' });
    clock(c, 780, 860, 110, '5:30', { lit: 1, ring: rg, t });
    G.ring(c, 780, 860, ramp(t, at('rings'), 1), 210);
    G.headline(c, [['The alarm', true], ['rings once', false]], 420, 96, ramp(t, at('rings') - .1, .4), 1);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
