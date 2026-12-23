// WireFocus "One Tab Left" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(2), L(6), L(8), L(9), L(14), G.dur + .5];

  const line = (c, lit) => { c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22 * lit; } };
  const PLAN = 6;                                   // index of the plan tab among the first eleven

  // desk with a laptop (seen from the side, screen facing the pawn on the left); glow 0..1 lights the screen
  function desk(c, { lit = .6, glow = .5, keys = 0 } = {}) {
    c.save(); line(c, lit); const top = F - 170;
    c.beginPath(); c.moveTo(440, top); c.lineTo(900, top); c.moveTo(470, top); c.lineTo(470, F); c.moveTo(870, top); c.lineTo(870, F); c.stroke();
    // laptop base and screen
    c.beginPath(); c.moveTo(500, top - 6); c.lineTo(700, top - 6); c.stroke();
    c.beginPath(); c.moveTo(700, top - 6); c.lineTo(760, top - 190); c.stroke();
    c.shadowBlur = 0;
    if (glow > 0) { const g = c.createRadialGradient(650, top - 90, 0, 650, top - 90, 230); g.addColorStop(0, `rgba(255,255,255,${.22 * glow})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(420, top - 320, 460, 330); }
    if (keys > 0) { c.fillStyle = `rgba(255,255,255,${.85 * keys})`; c.shadowColor = '#fff'; c.shadowBlur = 30 * keys; for (let i = 0; i < 6; i++) c.fillRect(515 + i * 30, top - 16, 20, 6); c.shadowBlur = 0; }
    c.restore();
  }
  function stool(c, x) { c.save(); line(c, .35); c.beginPath(); c.moveTo(x - 70, F - 60); c.lineTo(x + 70, F - 60); c.moveTo(x - 50, F - 60); c.lineTo(x - 60, F); c.moveTo(x + 50, F - 60); c.lineTo(x + 60, F); c.stroke(); c.restore(); }
  const you = (c, t, o = {}) => { stool(c, 300); const { label, labelA = 1, sit = 1, ...rest } = o; G.pawn(c, lerp(200, 300, sit), lerp(F, F - 60, sit) - Math.sin(sit * Math.PI) * 40, 290, rest); if (label) G.tag(c, 300, F + 56, label, labelA); };

  // envelope, shoe, play button: tab contents
  function envelope(c, x, y, s, lit = 1) { c.save(); line(c, lit); c.beginPath(); c.rect(x - s / 2, y - s * .33, s, s * .66); c.moveTo(x - s / 2, y - s * .33); c.lineTo(x, y + s * .05); c.lineTo(x + s / 2, y - s * .33); c.stroke(); c.restore(); }
  function shoe(c, x, y, s, lit = 1) { c.save(); line(c, lit); c.translate(x, y); c.scale(s / 200, s / 200);
    c.beginPath(); c.moveTo(-100, 30); c.lineTo(-100, -50); c.quadraticCurveTo(-60, -40, -40, -60); c.quadraticCurveTo(10, -10, 70, -5); c.quadraticCurveTo(105, 0, 100, 30); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(-100, 15); c.lineTo(100, 15); c.stroke(); c.restore(); }
  function play(c, x, y, s, lit = 1) { c.save(); line(c, lit); c.beginPath(); c.roundRect(x - s * .7, y - s * .45, s * 1.4, s * .9, 18); c.stroke();
    c.fillStyle = `rgba(255,255,255,${lerp(.4, 1, lit)})`; c.beginPath(); c.moveTo(x - s * .15, y - s * .22); c.lineTo(x + s * .25, y); c.lineTo(x - s * .15, y + s * .22); c.fill(); c.restore(); }
  // the plan: a page with n written lines (fractional = the last one being written)
  function page(c, x, y, n, { lit = 1, a = 1, title = true, s = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); line(c, lit);
    c.fillStyle = '#060606'; c.beginPath(); c.roundRect(-130, -150, 260, 300, 10); c.fill(); c.stroke(); c.shadowBlur = 0;
    if (title) G.tag(c, 0, -112, 'Business plan', lit, 18, '255,255,255');
    c.fillStyle = `rgba(255,255,255,${lerp(.45, .95, lit)})`;
    for (let i = 0; i < Math.min(9, Math.ceil(n)); i++) { const k = clamp(n - i), w = (i % 3 === 2 ? 150 : 200) * k; c.fillRect(-100, -80 + i * 24, w, 7); }
    c.restore();
  }

  // browser window: n tabs (fractional = the newest popping in), active tab index, plan tab index, content draw fn
  const BX = 110, BW = 860, BY = 340, BH = 470;
  function browser(c, n, active, plan, content, { lit = .8, planLit = 1, exitK = 0, label = true, cx = W / 2, sc = 1 } = {}) {
    c.save(); c.translate(cx, BY + BH / 2); c.scale(sc, sc); c.translate(-W / 2, -(BY + BH / 2));
    line(c, lit); c.fillStyle = '#050505';
    c.beginPath(); c.roundRect(BX, BY, BW, BH, 18); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.beginPath(); c.moveTo(BX, BY + 64); c.lineTo(BX + BW, BY + 64); c.stroke();
    const N = Math.max(1, Math.ceil(n)), tw = Math.min(260, (BW - 30) / N);
    for (let i = 0; i < N; i++) {
      const k = i === N - 1 ? out(clamp(n - i)) : 1; if (k <= 0) continue;
      const x = BX + 15 + i * tw, isP = i === plan, isA = i === active;
      c.save(); c.globalAlpha *= k;
      const b = isA ? 1 : isP ? lerp(.35, 1, planLit) * .8 : .32;
      c.fillStyle = `rgba(255,255,255,${isA ? .9 : isP ? .2 * planLit + .06 : .08})`;
      if (isA || (isP && planLit > .6)) { c.shadowColor = '#fff'; c.shadowBlur = 20; }
      c.beginPath(); c.roundRect(x + 3, BY + 14, tw - 6, 44, 10); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = `rgba(255,255,255,${b})`; c.lineWidth = 2; c.stroke();
      if (isP && label && tw > 70) G.tag(c, x + tw / 2, BY + 44, 'Plan', 1, tw > 110 ? 20 : 15, isA ? '10,10,10' : '255,255,255');
      else if (isP && label) { c.fillStyle = isA ? '#0a0a0a' : '#fff'; c.beginPath(); c.arc(x + tw / 2, BY + 36, 5, 0, Math.PI * 2); c.fill(); }
      if (exitK > 0 && !isP) G.arrow(c, x + tw / 2, BY + 8, x + tw / 2 + (i - N / 2) * 6, BY - 40 - 50 * exitK, clamp(exitK * 1.4), .85);
      c.restore();
    }
    c.save(); c.beginPath(); c.rect(BX + 4, BY + 68, BW - 8, BH - 72); c.clip(); content(c, W / 2, BY + 68 + (BH - 72) / 2); c.restore();
    c.restore();
  }

  // S1 (L01-L02): you sit down; tabs pop in to eleven; one of them is the business plan
  G.scene(S[0], S[1], (c, lt, t) => {
    const n = 11 * ramp(t, at('one') - .4, at('open') - at('one') + .4);
    const bp = ramp(t, at('business') - .2, .35);
    G.floor(c); desk(c, { glow: .6 }); you(c, t, { lit: .55, label: 'You', labelA: ramp(t, 1.0, .4), sit: ease(ramp(t, 0, .5)) });
    browser(c, Math.max(.2, n), bp > .5 ? PLAN : 0, PLAN, (c, x, y) => {
      if (bp > 0) page(c, x, y, 0, { a: bp, lit: 1 });
      else G.counter(c, x, y, Math.ceil(n), 150, { prefix: '', label: 'tabs open', a: ramp(t, at('eleven') - .2, .3) });
    });
    G.pill(c, W / 2, 1300, 'Finish tonight', ramp(t, at('tonight') - .15, .3), 30, true);
  });

  // S2 (L03-L06): one sentence; email; the shoes in your cart; a video "for research"; forty minutes later, still one sentence
  G.scene(S[1], S[2], (c, lt, t) => {
    const tE = at('email') - .1, tC = at('click') - .1, tV = at('video') - .1, tF = at('forty') - .1;
    const act = t < tE ? PLAN : t < tC ? 1 : t < tV ? 3 : t < tF ? 9 : PLAN;
    const s1 = ramp(t, at('type') - .1, at('sentence') - at('type') + .5);
    G.floor(c); desk(c, { glow: .6 }); you(c, t, { lit: .5 });
    browser(c, 11, act, PLAN, (c, x, y) => {
      if (act === PLAN) page(c, x, y, s1, { lit: 1 });
      else if (act === 1) { envelope(c, x, y - 10, 190); G.tag(c, x, y + 120, 'Nothing new', ramp(t, at('nothing') - .1, .3), 24, '255,255,255'); }
      else if (act === 3) { shoe(c, x, y + 10, 260); G.tag(c, x, y + 120, 'In your cart', ramp(t, at('cart') - .2, .3), 24, '255,255,255'); }
      else play(c, x, y, 190);
    });
    G.pill(c, W / 2, 1300, '"Research"', ramp(t, at('research') - .15, .3) * (1 - ramp(t, tF, .25)), 30, true);
    G.pill(c, W / 2, 1300, '40 min later', ramp(t, tF, .3), 30, true);
    G.ring(c, W / 2, BY + 68 + 200, ramp(t, at('sentence', 2) - .1, .9), 240);
  });

  // S3 (L07-L08): by Friday twenty tabs, the sentence hasn't moved; the plan tab is buried behind a shoe sale
  G.scene(S[2], S[3], (c, lt, t) => {
    const n = lerp(11, 20, ease(ramp(t, at('twenty') - .5, 1.2)));
    const bur = ease(ramp(t, at('buried') - .3, .6));
    G.floor(c); desk(c, { glow: .5, lit: .5 }); you(c, t, { lit: .42 });
    browser(c, n, bur > .5 ? 14 : PLAN, PLAN, (c, x, y) => {
      if (bur < .5) page(c, x, y, 1, { lit: lerp(1, .5, ramp(t, at('moved') - .2, .4)) });
      else { shoe(c, x - 40, y + 20, 240); G.box ? G.box(c, x + 210, y - 70, 170, 64, 'Sale', { fill: true, size: 28 }) : 0; }
    }, { planLit: 1 - bur * .8 });
    G.calendar(c, 900, 915, 140, 'FRI', { a: ramp(t, at('friday') - .3, .3), lit: .8 });
    const tw = (BW - 30) / 20;
    G.tag(c, BX + 15 + PLAN * tw + tw / 2, BY - 28, 'Your plan', bur, 22, '255,255,255');
    G.arrow(c, BX + 15 + PLAN * tw + tw / 2, BY - 18, BX + 15 + PLAN * tw + tw / 2, BY + 8, bur, .9);
    G.pill(c, W / 2, 1300, 'Still 1 sentence', ramp(t, at('moved') - .2, .3) * (1 - ramp(t, at('buried') - .3, .3)), 30, true);
    G.pill(c, W / 2, 1300, 'Buried', ramp(t, at('buried') - .1, .3), 30, true);
  });

  // S4 (L09): when the plan gets hard, every open tab is an exit
  G.scene(S[3], S[4], (c, lt, t) => {
    const hk = ramp(t, at('hard') - .1, .3), ek = ease(ramp(t, at('every') - .1, at('exit') - at('every') + .3));
    G.floor(c); desk(c, { glow: .5, lit: .5 }); you(c, t, { lit: .45 });
    browser(c, 20, PLAN, PLAN, (c, x, y) => {
      page(c, x, y, 1, { lit: 1 });
    }, { exitK: ek });
    G.pill(c, W / 2, 1300, 'Hard part', hk * (1 - ramp(t, at('exit') - .2, .25)), 30, true);
    G.pill(c, W / 2, 1300, '19 exits', ramp(t, at('exit') - .15, .3), 32);
  }, { push: .05 });

  // S5 (L10-L15): the build: close them all but the plan; the cart can wait; next sentence, the one after; hands on the keys
  G.scene(S[4], S[5], (c, lt, t) => {
    const k = ramp(t, at('close') - .2, at('keys') - at('close') + .6);   // build 0..1
    const cl = ease(ramp(t, at('cart', 2, true), 1.3));   // the cart tab is crossed out first, then the rest collapse
    const n = lerp(20, 1, cl), plan = n > PLAN + 1 ? PLAN : 0;
    const w1 = ramp(t, at('write') - .1, at('sentence', 4) - at('write') + .4), w2 = ramp(t, at('after') - .4, .8);
    const w3 = ramp(t, at('keys') - .3, Math.max(.6, G.dur - at('keys'))) * .25;
    G.spotlight(c, 330, F, lerp(.15, .9, k), 70, 260);
    G.floor(c); desk(c, { glow: lerp(.5, 1, k), lit: lerp(.5, 1, k), keys: ramp(t, at('hands') - .1, .3) });
    you(c, t, { lit: lerp(.45, 1, k) });
    // closing: the first tabs that go are the ones before the plan, so the plan keeps its place until the end
    browser(c, Math.max(1, n), plan, plan, (c, x, y) => page(c, x, y, 1 + w1 + w2 + w3 * 4, { lit: 1 }), { lit: lerp(.7, 1, k) });
    G.pill(c, W / 2, 1300, 'Cart first', ramp(t, at('start') - .15, .3) * (1 - ramp(t, at('write') - .2, .3)), 30, true);
    G.pill(c, W / 2, 1300, 'Next sentence', ramp(t, at('write') - .1, .3) * (1 - ramp(t, at('hands') - .2, .3)), 30, true);
    { const tw = (BW - 30) / 20; G.cross(c, BX + 15 + 3 * tw + tw / 2, BY + 36, 18, ramp(t, at('cart', 2) - .2, .3), 1 - cl); }
    G.ring(c, 600, F - 180, ramp(t, at('keys') - .1, .9), 260);
  }, { push: .08 });

  // S6 (L16): payoff: the last tab still open is the plan
  G.scene(S[5], S[6], (c, lt, t) => {
    const hk = ramp(t, at('last') - .15, .4), pk = ramp(t, at('plan', 4) - .1, .4);
    G.spotlight(c, 330, F, 1); G.floor(c); desk(c, { glow: 1, lit: 1 }); you(c, t, { lit: 1 });
    browser(c, 1, 0, 0, (c, x, y) => page(c, x, y, 3.5, { lit: 1 }), { lit: 1, cx: W / 2, sc: .72 });
    G.headline(c, [['The last tab open', true], ['is the plan', false]], 255, 72, hk, 1);
    G.ring(c, W / 2, BY + BH / 2, pk, 340);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
