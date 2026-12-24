// WireFocus "The Draft Nobody Sees" (motivation; glow-figure engine). Times anchored to narration lines/words.
'use strict';
(() => {
  const { at, ramp, out, ease, lerp, clamp, FLOOR, W, lineStart: L } = G, F = FLOOR;
  const S = [0, L(1), L(3), L(7), L(8), L(9) + .5, L(14), G.dur + .5];

  // the central image: one tall phone (right of centre) with the note on its screen; the You pawn stands left of it
  const PX = 650, PY = 690, PW = 400, PH = 760;                 // phone centre and size
  const SX = PX - PW / 2 + 22, SY = PY - PH / 2 + 50, SW = PW - 44, SH = PH - 100;   // screen box
  const line = (c, lit) => { c.strokeStyle = `rgba(255,255,255,${lerp(.3, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round';
    if (lit > .5) { c.shadowColor = '#fff'; c.shadowBlur = 22 * lit; } };
  function phone(c, { lit = .8, glow = .5, a = 1 } = {}, content) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; line(c, lit); c.fillStyle = '#050505';
    c.beginPath(); c.roundRect(PX - PW / 2, PY - PH / 2, PW, PH, 46); c.fill(); c.stroke(); c.shadowBlur = 0;
    c.fillStyle = `rgba(255,255,255,${.04 + .14 * glow})`; c.beginPath(); c.roundRect(SX, SY, SW, SH, 20); c.fill();
    c.fillStyle = `rgba(255,255,255,${lerp(.3, .8, lit)})`; c.beginPath(); c.roundRect(PX - 50, PY - PH / 2 + 20, 100, 10, 5); c.fill();
    if (content) { c.save(); c.beginPath(); c.rect(SX, SY, SW, SH); c.clip(); content(c); c.restore(); }
    c.restore();
  }
  // the note: heading, written lines; flick = index of a word that flickers (0..1 strength); dim fades the text
  function note(c, { heading = true, dim = 0, flick = 0, name = 0, logos = 0, rows = 7, y0 = SY + 150 } = {}) {
    const a = 1 - dim * .75;
    if (heading) G.tag(c, PX, SY + 60, 'Business idea', a, 22, '255,255,255');
    c.fillStyle = `rgba(255,255,255,${.75 * a})`;
    for (let i = 0; i < rows; i++) { const w = i % 3 === 2 ? 170 : 250; c.fillRect(SX + 50, y0 + i * 40, w, 8); }
    if (flick > 0) {                                     // one word being swapped: a bright block on row 2
      c.save(); c.fillStyle = `rgba(255,255,255,${.95 * flick})`; c.shadowColor = '#fff'; c.shadowBlur = 24 * flick;
      c.fillRect(SX + 190, y0 + 80 - 8, 80, 24); c.restore();
    }
    if (name > 0) {                                      // the name, rewritten: old one struck, new one glows
      const ny = SY + 105; c.save(); c.font = `800 34px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = `rgba(255,255,255,${a})`; c.shadowColor = '#fff'; c.shadowBlur = 18 * name; c.globalAlpha *= clamp(name * 2);
      c.fillText(name < .5 ? 'NAME v1' : 'NAME v7', PX, ny); c.restore();
    }
    if (logos > 0) {                                     // three logo sketches along the bottom of the note
      const ly = SY + SH - 110; c.save(); line(c, a);
      for (let i = 0; i < 3; i++) { const k = clamp(logos * 3 - i); if (k <= 0) continue; const x = PX - 110 + i * 110;
        c.globalAlpha = k; c.beginPath();
        if (i === 0) c.arc(x, ly, 36, 0, Math.PI * 2 * k);
        else if (i === 1) { c.moveTo(x, ly - 38); c.lineTo(x + 38, ly + 30); c.lineTo(x - 38, ly + 30); c.closePath(); }
        else c.rect(x - 32, ly - 32, 64, 64);
        c.stroke(); }
      c.restore();
    }
  }
  const you = (c, o = {}) => G.pawn(c, 230, F, 280, o);
  function bubble(c, x, y, text, k, dark = true) {            // speech bubble with a tail pointing down-right
    if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k); line(c, .7); c.fillStyle = '#060606';
    const w = 300, h = 120; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 30); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + 40, y + h / 2); c.lineTo(x + 90, y + h / 2 + 50); c.lineTo(x + 90, y + h / 2); c.stroke(); c.shadowBlur = 0;
    G.tag(c, x, y + 10, text, 1, 28, dark ? '220,220,220' : '255,255,255'); c.restore();
  }

  // S1 (L01): every few weeks you open one note, change one word, close it again
  G.scene(S[0], S[1], (c, lt, t) => {
    const op = ease(ramp(t, at('open') - .3, .4)), cl = ease(ramp(t, at('close') - .1, .5));
    const fl = ramp(t, at('word') - .3, .25) * (1 - ramp(t, at('word', 1, true) + .3, .3));
    G.floor(c); you(c, { lit: .55, label: 'You', labelA: ramp(t, 1.0, .4) });
    phone(c, { glow: .15 + .55 * op * (1 - cl) + .08 * Math.sin(t * 4) ** 2 }, c => note(c, { heading: false, dim: 1 - op + cl, flick: fl }));
    G.calendar(c, 230, 560, 170, 'WK ' + (1 + Math.floor(3 * ease(ramp(t, 0, at('weeks', 1, true) + .2)))), { a: ramp(t, .2, .3) * (1 - cl * .6), lit: .6 });
    G.pill(c, PX, 1290, '1 word', ramp(t, at('word') - .1, .3) * (1 - ramp(t, at('close') - .1, .3)), 30, true);
  });

  // S2 (L02-L03): the idea for your business, since March; the name gets better; three logos
  G.scene(S[1], S[2], (c, lt, t) => {
    const hk = ramp(t, at('business') - .2, .35), nm = ramp(t, at('name') - .2, at('better') - at('name') + .4);
    G.floor(c); you(c, { lit: .55 });
    phone(c, { glow: .6 }, c => note(c, { heading: hk > 0, dim: 1 - hk, name: nm, logos: ramp(t, at('three') - .1, .9), rows: 5, y0: SY + 170 }));
    G.calendar(c, 230, 560, 170, 'MAR', { a: ramp(t, at('march') - .3, .3), lit: .9 });
    G.tag(c, 230, 690, 'Started in March', ramp(t, at('march') - .1, .3), 24, '255,255,255');
  });

  // S3 (L04-L07): one more pass; zero readers; someone could call it a bad idea; in the notes app nobody can
  G.scene(S[2], S[3], (c, lt, t) => {
    const rd = ramp(t, at('reader') - .3, .3), bad = ramp(t, at('bad') - .4, .3), lock = ease(ramp(t, at('nobody') - .2, .5));
    G.floor(c); you(c, { lit: .5 });
    phone(c, { glow: .6 }, c => note(c, { name: 1, logos: 1, rows: 5, y0: SY + 170 }));
    G.pill(c, PX, 1290, 'One more pass', ramp(t, at('pass') - .2, .3) * (1 - ramp(t, at('reader') - .4, .25)), 30, true);
    G.counter(c, 230, 600, 0, 110, { prefix: '', a: rd, label: 'Readers' });
    bubble(c, 250, 330, 'Bad idea?', bad * (1 - lock), false);
    // the hiding place: a dim box closes around the phone
    if (lock > 0) { c.save(); c.globalAlpha *= lock; line(c, .5); c.setLineDash([16, 14]); c.beginPath(); c.roundRect(PX - PW / 2 - 30, PY - PH / 2 - 30, PW + 60, PH + 60, 60); c.stroke(); c.restore(); }
    G.pill(c, PX, 1290, 'Safe', ramp(t, at('chance') - .2, .3), 30, true);
  });

  // S4 (L08): by now it's perfect, and it hasn't earned a single dollar (calendar runs March to December)
  G.scene(S[3], S[4], (c, lt, t) => {
    const M = ['MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const mi = Math.floor(9.99 * ease(ramp(t, at('now') - .2, at('perfect') - at('now') + .6)));
    G.floor(c); you(c, { lit: .45 });
    phone(c, { glow: .7, lit: .9 }, c => note(c, { name: 1, logos: 1, rows: 5, y0: SY + 170 }));
    G.calendar(c, 230, 560, 170, M[mi], { lit: .8 });
    G.tag(c, PX, 1290, 'Perfect', ramp(t, at('perfect') - .2, .3) * (1 - ramp(t, at('earned') - .3, .3)), 26, '255,255,255');
    G.counter(c, 230, 790, 0, 96, { a: ramp(t, at('dollar') - .4, .3), label: 'Earned' });
  });

  // S5 (L09): a hidden idea is safe from every no, and from every yes (both bounce off the closed box)
  G.scene(S[4], S[5], (c, lt, t) => {
    const hit = (t0) => { const u = clamp((t - t0) / .9); return u < .5 ? lerp(-60, 330, ease(u * 2)) : lerp(330, 280, ease((u - .5) * 2)); };
    G.floor(c); you(c, { lit: .4 });
    phone(c, { glow: .5, lit: .7 }, c => note(c, { name: 1, logos: 1, rows: 5, y0: SY + 170 }));
    c.save(); line(c, .8); c.beginPath(); c.roundRect(PX - PW / 2 - 30, PY - PH / 2 - 30, PW + 60, PH + 60, 60); c.stroke(); c.restore();
    G.pill(c, hit(at('no') - .45), 420, 'No', ramp(t, at('no') - .5, .2), 34, true);
    G.pill(c, hit(at('yes') - .45), 640, 'Yes', ramp(t, at('yes') - .5, .2), 34);
    G.ring(c, PX - PW / 2 - 30, 420, ramp(t, at('no') - .05, .7), 120);
    G.ring(c, PX - PW / 2 - 30, 640, ramp(t, at('yes') - .05, .7), 120);
  }, { push: .05 });

  // S6 (L10-L14): the build: one person who might pay for it; copy the note; paste it into a message; the name can wait; send
  G.scene(S[5], S[6], (c, lt, t) => {
    const k = ramp(t, at('pick') - .2, at('send') - at('pick') + .4);
    const cp = ease(ramp(t, at('copy') - .1, .5)), ps = ease(ramp(t, at('paste') - .1, .5)), sd = ease(ramp(t, at('send') - .05, .5));
    G.spotlight(c, 230, F, lerp(.2, 1, k));
    G.floor(c); you(c, { lit: lerp(.5, 1, k) });
    phone(c, { glow: lerp(.6, 1, k), lit: lerp(.8, 1, k) }, c => {
      if (ps < .5) {                                   // the note, with a copy lifting off it
        note(c, { name: 1, logos: 1, rows: 5, y0: SY + 170 });
        if (cp > 0) { c.save(); c.globalAlpha *= cp * (1 - ps * 2); line(c, 1); c.strokeRect(SX + 30 + 14 * cp, SY + 140 - 14 * cp, SW - 60, 230); c.restore(); }
      } else {                                         // the message thread: one contact, the pasted note as a bubble
        G.tag(c, PX, SY + 60, 'To: 1 person', 1, 22, '255,255,255');
        c.save(); line(c, .9); c.beginPath(); c.arc(PX, SY + 140, 34, 0, Math.PI * 2); c.stroke(); c.restore();
        const by = lerp(SY + 420, SY + 260 - 160 * sd, ease(ramp(t, at('paste') + .2, .4)));
        c.save(); c.globalAlpha *= 1 - sd; c.fillStyle = 'rgba(255,255,255,.92)'; c.shadowColor = '#fff'; c.shadowBlur = 24;
        c.beginPath(); c.roundRect(SX + 70, by, SW - 100, 230, 26); c.fill(); c.shadowBlur = 0; c.fillStyle = '#0a0a0a';
        for (let i = 0; i < 4; i++) c.fillRect(SX + 100, by + 70 + i * 36, i === 3 ? 120 : 200, 8);
        c.font = '800 26px "Inter Tight"'; c.textAlign = 'center'; c.fillText('NAME v7', PX + 15, by + 44); c.restore();
        if (sd > 0) { c.save(); c.globalAlpha *= sd; G.tag(c, PX, SY + 330, 'Sent', 1, 30, '255,255,255'); c.restore(); }
      }
    });
    G.pill(c, PX, 1290, '1 person who might pay', ramp(t, at('pick') - .1, .3) * (1 - ramp(t, at('copy') - .2, .25)), 28, true);
    G.pill(c, PX, 1290, 'Name can wait', ramp(t, at('wait') - .1, .3) * (1 - ramp(t, at('send') - .2, .25)), 28, true);
    G.arrow(c, PX + 120, PY - PH / 2 - 20, PX + 300, 190, clamp(sd * 1.6), 1);
    G.ring(c, PX, PY - 100, ramp(t, at('send') - .05, .9), 300);
  }, { push: .08 });

  // S7 (L15): payoff: your idea finally has a reader
  G.scene(S[6], S[7], (c, lt, t) => {
    const hk = ramp(t, at('reader', 2) - .15, .4), rk = ramp(t, at('finally') - .1, .3);
    G.spotlight(c, 230, F, 1); G.floor(c); you(c, { lit: 1 });
    phone(c, { glow: 1, lit: 1 }, c => { G.tag(c, PX, SY + 60, 'Business idea', 1, 22, '255,255,255'); G.tag(c, PX, SY + SH - 60, 'Read', rk, 26, '255,255,255');
      c.save(); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) c.fillRect(SX + 50, SY + 150 + i * 40, i % 3 === 2 ? 170 : 250, 8); c.restore(); });
    G.counter(c, 230, 600, rk > .5 ? 1 : 0, 110, { prefix: '', a: rk, label: 'Reader' });
    G.headline(c, [['Your idea', true], ['has a reader', false]], 228, 62, hk, 1);
    G.ring(c, 230, 600, ramp(t, at('reader', 2) - .05, 1), 220);
  }, { push: .06 });

  G.overlay((c, t) => G.captions(c, t));
})();
