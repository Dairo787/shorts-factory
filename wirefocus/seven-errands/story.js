// WireFocus "Seven Errands" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(7), L(8), L(11) + .4, G.dur + .5];

  const ERR = ['Groceries', 'Pharmacy', 'Return', 'Car wash', 'Bank', 'Laundry', 'Dry cleaning'];
  const line = (c, lit, w = 4) => { c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 20 * lit; } };

  // the fridge with the Saturday list on it. n = errand lines shown (fractional draws on), top = 0..1 goal line written above
  function fridge(c, x, y, { n = 7, top = 0, lit = .7, a = 1, hl = -1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    const w = 330, h = 720; line(c, .45, 4);
    c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 22); c.stroke();
    c.beginPath(); c.moveTo(x - w / 2, y - h * .62); c.lineTo(x + w / 2, y - h * .62); c.stroke();
    c.beginPath(); c.moveTo(x + w / 2 - 30, y - h + 60); c.lineTo(x + w / 2 - 30, y - h + 160); c.stroke(); c.shadowBlur = 0;
    // the list card
    const cw = 250, cx = x, cy0 = y - h + 40, ch = 470;
    c.fillStyle = '#070707'; line(c, lit, 3); c.beginPath(); c.roundRect(cx - cw / 2, cy0, cw, ch, 10); c.fill(); c.stroke(); c.shadowBlur = 0;
    G.tag(c, cx, cy0 + 40, 'Saturday', 1, 20, '255,255,255');
    const off = 46 * ease(top), rowY = i => cy0 + 92 + off + i * 46;
    for (let i = 0; i < Math.ceil(n); i++) {
      const k = i < Math.floor(n) ? 1 : n - Math.floor(n);
      G.tag(c, cx, rowY(i) + 8, ERR[i], clamp(k * 2), 17, i === hl ? '255,255,255' : '170,170,170');
    }
    if (top > 0) { G.tag(c, cx, cy0 + 92 + 8, 'Goal · 1 hour', ramp(top, .4, .6), 19, '255,255,255');
      c.save(); line(c, 1, 3); c.beginPath(); c.moveTo(cx - 100, cy0 + 116); c.lineTo(lerp(cx - 100, cx + 100, ramp(top, .5, .5)), cy0 + 116); c.stroke(); c.restore(); }
    c.restore();
  }
  // a laptop on the floor: open 0 (shut slab) .. 1 (lid up, screen glowing)
  function laptop(c, x, y, s, { open = 0, lit = .5, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, 4);
    const bw = s, bh = s * .07; c.fillStyle = '#060606';
    c.beginPath(); c.roundRect(x - bw / 2, y - bh, bw, bh, 5); c.fill(); c.stroke();
    if (open < .05) { c.beginPath(); c.roundRect(x - bw / 2 + 6, y - bh * 2, bw - 12, bh, 5); c.fill(); c.stroke(); }
    else {
      const lh = s * .62 * ease(open), lw = bw * .9;
      c.beginPath(); c.roundRect(x - lw / 2, y - bh - lh, lw, lh, 8); c.fill(); c.stroke(); c.shadowBlur = 0;
      const g = c.createRadialGradient(x, y - bh - lh / 2, 0, x, y - bh - lh / 2, s * .9);
      g.addColorStop(0, `rgba(255,255,255,${.28 * open})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g;
      c.fillRect(x - s, y - bh - lh - s * .4, s * 2, lh + s * .8);
      c.fillStyle = `rgba(255,255,255,${.12 * open})`; c.beginPath(); c.roundRect(x - lw / 2 + 10, y - bh - lh + 10, lw - 20, lh - 20, 5); c.fill();
    }
    c.restore();
  }
  // keys hanging on a hook; drop 0..1 not used (they stay)
  function keys(c, x, y, { lit = .6, a = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, 3);
    c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.moveTo(x, y); c.lineTo(x, y + 18); c.arc(x + 8, y + 18, 8, Math.PI, 0, true); c.stroke();
    c.beginPath(); c.arc(x + 16, y + 40, 14, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x + 12, y + 54); c.lineTo(x + 6, y + 96); c.moveTo(x + 6, y + 80); c.lineTo(x - 4, y + 80); c.moveTo(x + 7, y + 90); c.lineTo(x - 3, y + 90); c.stroke();
    c.restore();
  }
  // the errand loop: ellipse path with stop boxes, the goal (shut laptop) in the middle
  const LX = 540, LY = 820, RX = 300, RY = 240;
  const pt = u => [LX + RX * Math.cos(u * Math.PI * 2 - Math.PI / 2), LY + RY * Math.sin(u * Math.PI * 2 - Math.PI / 2)];
  const po = (u, f = 1.3) => [LX + RX * f * Math.cos(u * Math.PI * 2 - Math.PI / 2), LY + RY * f * Math.sin(u * Math.PI * 2 - Math.PI / 2)];
  const STOPS = [.12, .37, .62, .87];
  function loop(c, { a = 1, lit = .55, dash = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, 4); c.setLineDash([18, 16]); c.lineDashOffset = -dash;
    c.beginPath(); c.ellipse(LX, LY, RX, RY, 0, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  function stop(c, i, k, { lit = .7, text } = {}) {
    if (k <= 0) return; const [x, y] = po(STOPS[i]); c.save(); const sc = G.back(k); c.translate(x, y); c.scale(sc, sc); c.translate(-x, -y);
    G.box(c, x, y + 34, 170, 68, text || ERR[i], { lit, size: 19 }); c.restore();
  }
  const walker = (c, u, o = {}) => { const [x, y] = pt(u); G.pawn(c, x, y + 4, 120, { lit: .6, ...o }); };
  function clock(c, x, y, r, hour, { a = 1, lit = .8 } = {}) {      // analogue clock showing an hour (fractional)
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit, 4); c.fillStyle = '#060606';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.sin(an) * r * .82, y - Math.cos(an) * r * .82); c.lineTo(x + Math.sin(an) * r * .92, y - Math.cos(an) * r * .92); c.stroke(); }
    const ha = (hour % 12) / 12 * Math.PI * 2, ma = (hour % 1) * Math.PI * 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ha) * r * .5, y - Math.cos(ha) * r * .5); c.moveTo(x, y); c.lineTo(x + Math.sin(ma) * r * .75, y - Math.cos(ma) * r * .75); c.stroke();
    c.restore();
  }

  // S1 (L01-L02): Saturday morning, the fridge list draws on, seven errands; your goal isn't one of them
  G.scene(S[0], S[1], (c, lt, t) => {
    const n = 1 + 6 * ease(ramp(t, .2, at('errands') - .2 + .3)), g = ramp(t, at('goal') - .2, .4);
    G.floor(c);
    fridge(c, 330, F, { n, lit: .75 });
    G.pawn(c, 760, F, 280, { lit: .5, label: 'You', labelA: ramp(t, 1, .4) });
    keys(c, 930, 640, { lit: .55 });
    laptop(c, 760, 500, 280, { lit: .35 + .4 * g, a: g });
    G.tag(c, 760, 400, 'Your goal', g, 22, '255,255,255');
    G.pill(c, 330, 1290, 'Seven errands', ramp(t, at('seven') - .1, .3) * (1 - g), 28, true);
    G.pill(c, 540, 1290, 'Not on the list', ramp(t, at('them') - .2, .3), 28);
    G.cross(c, 760, 470, 56, ramp(t, at('isnt') - .05, .5), .7);
  });

  // S2 (L03-L06): the errand loop; small stuff first; noon, a parking lot, the list barely moved; laptop shut all day, "productive"
  G.scene(S[1], S[2], (c, lt, t) => {
    const t0 = S[1], prog = (t - t0) / (S[2] - t0);
    const u = ((t - t0) * .07) % 1, dash = (t - t0) * 40;
    G.floor(c); loop(c, { dash });
    stop(c, 0, ramp(t, at('groceries') - .1, .3), { lit: lerp(.9, .5, ramp(t, at('pharmacy'), .4)) });
    stop(c, 1, ramp(t, at('pharmacy') - .1, .3), { lit: lerp(.9, .5, ramp(t, at('return'), .4)) });
    stop(c, 2, ramp(t, at('return') - .1, .3), { lit: lerp(.9, .5, ramp(t, at('car'), .4)) });
    stop(c, 3, ramp(t, at('car') - .1, .3), { lit: .7 });
    walker(c, u, { label: lt < 2.5 ? 'You' : undefined });
    laptop(c, LX, LY + 40, 190, { lit: .3 });
    G.tag(c, LX, LY + 85, 'Goal', 1, 20);
    // clock: morning -> noon -> evening
    const hr = lerp(9, 12, ease(ramp(t, at('first'), at('noon') - at('first') + .3))) + 6.5 * ease(ramp(t, at('stays') - .3, 2.5));
    clock(c, 540, 290, 90, hr, { lit: .8 });
    G.tag(c, 540, 420, hr < 11.9 ? 'Morning' : hr < 13 ? 'Noon' : 'Evening', 1, 22, '255,255,255');
    G.pill(c, 540, 1290, 'Small stuff first', ramp(t, at('small') - .1, .3) * (1 - ramp(t, at('noon') - .2, .3)), 28, true);
    G.pill(c, 540, 1290, 'Parking lot', ramp(t, at('parking') - .1, .3) * (1 - ramp(t, at('five') - .2, .3)), 28, true);
    G.pill(c, 540, 1290, '5 errands to go', ramp(t, at('five') - .1, .3) * (1 - ramp(t, at('laptop') - .2, .3)), 28, true);
    G.pill(c, 540, 1290, 'Felt productive', ramp(t, at('productive') - .2, .3), 28);
    void prog;
  });

  // S3 (L07): the errands never run out (more stops keep appearing on the loop), so the free afternoon never comes
  G.scene(S[2], S[3], (c, lt, t) => {
    const t0 = S[2], u = ((t - t0) * .11) % 1;
    const more = ramp(t, at('errands', 2) - .2, at('out') - at('errands', 2) + .6);
    G.floor(c); loop(c, { dash: (t - t0) * 70, lit: .7 });
    for (let i = 0; i < 4; i++) stop(c, i, 1, { lit: .6 });
    [.245, .495, .745, .995].forEach((p, i) => { const k = ramp(more, i / 4, .25); if (k > 0) { const [x, y] = po(p, 1.25); G.box(c, x, y + 26, 120, 52, '+1', { lit: .9, size: 18, a: k }); } });
    walker(c, u);
    laptop(c, LX, LY + 40, 190, { lit: .3 });
    G.tag(c, LX, LY + 85, 'Untouched', ramp(t, at('never') - .2, .3), 22, '255,255,255');
    G.calendar(c, 540, 310, 160, 'SAT', { lit: .8 });
    G.tag(c, 540, 205, 'Every Saturday', ramp(t, t0, .3), 24, '255,255,255');
    G.pill(c, 540, 1290, 'Free afternoon', ramp(t, at('free', 2) - .2, .3), 28, true);
    G.cross(c, 540, 1290, 40, ramp(t, at('comes') - .1, .45), .9);
  });

  // S4 (L09, the turn): your best hours keep going to the jobs that need you least
  G.scene(S[3], S[4], (c, lt, t) => {
    const b = ramp(t, at('best') - .2, .4), sw = ease(ramp(t, at('going') - .1, .8)), le = ramp(t, at('jobs') - .1, .3);
    G.floor(c);
    // a day as a bar of hour blocks; the bright morning blocks fly to the errands box
    const x0 = 150, y0 = 380, bw = 52, gap = 6;
    for (let i = 0; i < 14; i++) {
      const best = i < 4, x = x0 + i * (bw + gap);
      const tx = 330 - 1.5 * 62 + (i % 4) * 62 - bw / 2, ty = 820;
      const px = best ? lerp(x, tx, sw) : x, py = best ? lerp(y0, ty, sw) : y0;
      c.save(); c.fillStyle = best ? `rgba(255,255,255,${lerp(.6, .95, b)})` : 'rgba(255,255,255,.22)'; if (best) { c.shadowColor = '#fff'; c.shadowBlur = 24 * b; }
      c.beginPath(); c.roundRect(px, py, bw, 70, 8); c.fill(); c.restore();
    }
    G.tag(c, x0 + 2 * (bw + gap), y0 - 30, 'Best hours', b, 22, '255,255,255');
    G.tag(c, 540, y0 + 120, 'Saturday', 1, 20);
    G.box(c, 330, 1000, 260, 90, 'Errands', { lit: .9, size: 24 });
    laptop(c, 760, 960, 210, { lit: .3 });
    G.tag(c, 760, 1010, 'Your goal', 1, 20);
    G.pill(c, 330, 1130, 'Need you least', le, 26, true);
    G.ring(c, 330, 960, ramp(t, at('least') - .05, .8), 200);
  }, { push: .05 });

  // S5 (L09-L11, push): nothing spoils in an hour; phone to the other room; keys stay on the hook, the laptop opens
  G.scene(S[4], S[5], (c, lt, t) => {
    const k = ramp(t, S[4], S[5] - S[4]), op = ease(ramp(t, at('hook'), at('laptop', 2) - at('hook')));
    const ph = ease(ramp(t, at('phone') - .1, .8)), nt = ramp(t, at('nothing') - .2, .3);
    G.spotlight(c, 560, F, lerp(.3, 1, k));
    G.floor(c);
    keys(c, 900, 560, { lit: lerp(.5, 1, ramp(t, at('keys') - .2, .4)) });
    G.tag(c, 900, 700, 'Stay put', ramp(t, at('hook') - .2, .3), 20, '255,255,255');
    G.pawn(c, 420, F, 280, { lit: lerp(.6, 1, k), label: 'You' });
    laptop(c, 650, F - 4, 230, { open: op, lit: lerp(.4, 1, op) });
    G.pill(c, 540, 400, '1 hour', ramp(t, at('hour') - .1, .3), 34);
    G.pill(c, 540, 1290, 'Nothing spoils in an hour', nt * (1 - ramp(t, at('phone') - .2, .3)), 26, true);
    c.save(); line(c, .4 * ramp(t, at('phone') - .3, .3), 3); c.beginPath(); c.roundRect(840, 800, 110, 280, 6); c.stroke(); c.restore();
    G.phone(c, lerp(560, 895, ph), 980, 90, { a: ramp(t, at('phone') - .3, .3) * (1 - .7 * ph), lit: .8, glowScreen: .6 * (1 - ph) });
    G.tag(c, 895, 1120, 'Other room', ramp(t, at('room') - .2, .3), 18);
    G.ring(c, 650, F - 150, ramp(t, at('laptop', 2) - .05, .8), 220);
  }, { push: .07 });

  // S6 (L12, payoff): seven errands on the fridge, and above them, your goal (the goal line is written in on "above")
  G.scene(S[5], S[6], (c, lt, t) => {
    const pay = ramp(t, S[5], .5), top = ramp(t, at('above') - .1, at('goal', 2) - at('above') + .3), hk = ramp(t, at('goal', 2) - .15, .4);
    G.spotlight(c, 330, F, lerp(.6, 1, hk), 70, 240);
    G.floor(c);
    fridge(c, 330, F, { n: 7, top, lit: 1 });
    G.pawn(c, 760, F, 280, { lit: 1, label: 'You' });
    laptop(c, 760, 700, 170, { open: 1, lit: 1 });
    G.tag(c, 330, F - 760, '7 errands', pay * (1 - ramp(t, at('goal', 2) - .6, .3)), 24, '255,255,255');
    G.ring(c, 330, F - 720 + 132, ramp(t, at('goal', 2) - .05, .9), 220);
    G.headline(c, [['Above them', true], ['your goal', false]], 315, 80, hk, 1);
  }, { push: .08 });

  G.overlay((c, t) => G.captions(c, t));
})();
