// ---------- costumes: role and period clothes on the house stick figure ----------
// Character units: head centre (0, -.765), head radius .19, torso x +-.125, y -.62..-.27, shoulders (+-.1, -.535).
// A costume is a plain object merged into drawStick's options: cols, belt, hat, outfit (inside the torso),
// outfitTop (over the arms) and prop (held in a hand). Hats are looked up in HATS by name.
const HATS = {};

// ---- WW2 infantry (generic: olive drab, no insignia, no flags) ----
const OLIVE = '#5f6b37', OLIVE_DK = '#4a5429', WEB = '#b9a66c';
HATS.helmet = (ctx, hx, hy, hr, lw) => {
  // chin strap first, so the dome sits over it
  ctx.beginPath(); ctx.moveTo(hx - hr * .97, hy - hr * .42); ctx.quadraticCurveTo(hx - hr * .9, hy + hr * .55, hx - hr * .45, hy + hr * .9);   // strap down the sides, under the chin
  ctx.moveTo(hx + hr * .97, hy - hr * .42); ctx.quadraticCurveTo(hx + hr * .9, hy + hr * .55, hx + hr * .45, hy + hr * .9); ctx.lineWidth = .009; ctx.strokeStyle = '#3b3a26'; ctx.stroke();
  const rimY = hy - hr * .45;  // above the brows, so the face stays readable
  const dome = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.22, rimY + .012); ctx.quadraticCurveTo(hx - hr * 1.1, hy - hr * 1.42, hx, hy - hr * 1.38); ctx.quadraticCurveTo(hx + hr * 1.1, hy - hr * 1.42, hx + hr * 1.22, rimY + .012); ctx.quadraticCurveTo(hx, rimY + .045, hx - hr * 1.22, rimY + .012); ctx.closePath(); };
  dome(); ctx.fillStyle = OLIVE; ctx.fill();
  ctx.save(); dome(); ctx.clip();
  ctx.fillStyle = 'rgba(20,25,0,.22)'; ctx.fillRect(hx + hr * .35, hy - hr * 2, hr * 2, hr * 3);          // shade side
  ctx.fillStyle = 'rgba(255,255,230,.22)'; ellipse(ctx, hx - hr * .45, hy - hr * 1.05, hr * .32, hr * .12, -.35); ctx.fill();
  ctx.fillStyle = 'rgba(30,35,10,.35)'; for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) { circle(ctx, hx + i * .045 + (j % 2) * .022, hy - hr * 1.2 + j * .05, .006); ctx.fill(); } // net
  ctx.restore();
  dome(); fillStroke(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.2, rimY + .01); ctx.quadraticCurveTo(hx, rimY + .04, hx + hr * 1.2, rimY + .01); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); // rim edge
};
function soldierTorso(ctx, { tw, tTop, tBot, lw }) {
  ctx.fillStyle = OLIVE_DK;                                                   // shirt collar V
  ctx.beginPath(); ctx.moveTo(-.055, tTop); ctx.lineTo(0, tTop + .07); ctx.lineTo(.055, tTop); ctx.closePath(); ctx.fill();
  for (const sx of [-1, 1]) {                                                 // breast pockets with flaps
    rrect(ctx, sx * .055 - .03, tTop + .075, .06, .065, .008); ctx.fillStyle = OLIVE_DK; ctx.fill();
    rrect(ctx, sx * .055 - .033, tTop + .07, .066, .022, .006); ctx.fillStyle = '#525d2e'; ctx.fill();
    circle(ctx, sx * .055, tTop + .085, .006); ctx.fillStyle = '#2e2e1c'; ctx.fill();
  }
  ctx.strokeStyle = WEB; ctx.lineWidth = .022;                                // webbing straps
  ctx.beginPath(); ctx.moveTo(-.075, tTop - .01); ctx.lineTo(-.06, -.34); ctx.moveTo(.075, tTop - .01); ctx.lineTo(.06, -.34); ctx.stroke();
  ctx.fillStyle = WEB; ctx.fillRect(-tw, -.355, tw * 2, .045);                 // web belt + pouches
  for (const px of [-.085, -.03, .03, .085]) { rrect(ctx, px - .022, -.36, .044, .055, .006); fillStroke(ctx, '#a8955c', .006); }
}
function rifle(ctx, k, h, ang, side) {
  if (k !== 'R') return;
  // held at port arms, steep, so it stays in front of the body and clear of anyone beside him
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(side * -1.05);
  rrect(ctx, .06, -.04, .26, .014, .004); fillStroke(ctx, '#2a2a2c', .006);        // barrel
  rrect(ctx, -.06, -.03, .3, .026, .006); fillStroke(ctx, '#6b4426', .008);        // wooden fore-end
  ctx.beginPath(); ctx.moveTo(-.06, -.03); ctx.lineTo(-.16, -.008); ctx.lineTo(-.16, .042); ctx.lineTo(-.06, -.004); ctx.closePath(); fillStroke(ctx, '#7a4e2b', .008); // stock
  ctx.restore();
}
const SOLDIER = { cols: [OLIVE, OLIVE], belt: false, hat: 'helmet', outfit: soldierTorso, prop: rifle };

// ---- Napoleon (bicorne worn sideways, blue coat, white waistcoat, gold epaulettes) ----
HATS.bicorne = (ctx, hx, hy, hr, lw) => {
  const base = hy - hr * .62;
  const hat = () => {
    ctx.beginPath(); ctx.moveTo(hx - hr * 1.75, base + .03);                   // left horn tip
    ctx.quadraticCurveTo(hx - hr * 1.0, hy - hr * 1.95, hx, hy - hr * 1.88);  // tall front fold
    ctx.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.95, hx + hr * 1.75, base + .03);
    ctx.quadraticCurveTo(hx + hr * .9, base - .035, hx, base - .02);
    ctx.quadraticCurveTo(hx - hr * .9, base - .035, hx - hr * 1.75, base + .03); ctx.closePath();
  };
  hat(); ctx.fillStyle = '#1c1a20'; ctx.fill();
  ctx.save(); hat(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.08)'; ellipse(ctx, hx - hr * .5, hy - hr * 1.5, hr * .6, hr * .2, -.2); ctx.fill(); ctx.restore();
  hat(); fillStroke(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.6, base + .02); ctx.quadraticCurveTo(hx - hr * .95, hy - hr * 1.8, hx, hy - hr * 1.74);   // gold edge
  ctx.quadraticCurveTo(hx + hr * .95, hy - hr * 1.8, hx + hr * 1.6, base + .02); ctx.lineWidth = .012; ctx.strokeStyle = '#e2b94a'; ctx.stroke();
  const cx = hx + hr * .62, cy = hy - hr * 1.32;                                // cockade (blue, white, red)
  for (const [r, c] of [[.042, '#25408f'], [.029, '#f4f1ea'], [.016, '#cf2f2f']]) { circle(ctx, cx, cy, r); fillStroke(ctx, c, .007); }
};
function napoleonTorso(ctx, { tw, tTop, tBot }) {
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath();                                 // white waistcoat between the coat fronts
  ctx.moveTo(-.035, tTop); ctx.lineTo(.035, tTop); ctx.lineTo(.03, -.33); ctx.lineTo(-.03, -.33); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8322c'; ctx.fillRect(-tw, tTop - .01, tw * 2, .04);       // red collar
  ctx.fillStyle = '#e2b94a'; for (let i = 0; i < 4; i++) { circle(ctx, -.062, tTop + .08 + i * .065, .009); ctx.fill(); circle(ctx, .062, tTop + .08 + i * .065, .009); ctx.fill(); }
  ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-tw, -.315, tw * 2, .05);           // white breeches top under the coat
}
function epaulettes(ctx, { lw }) {
  for (const sx of [-1, 1]) {
    ellipse(ctx, sx * .108, -.6, .05, .022, sx * .25); fillStroke(ctx, '#e2b94a', lw * .7);
    for (let i = -2; i <= 2; i++) line(ctx, sx * .108 + i * .016, -.585, sx * .108 + i * .019, -.555, .007, '#c99a2e');  // fringe
  }
}
const NAPOLEON = { cols: ['#24346f', '#24346f'], belt: false, hat: 'bicorne', outfit: napoleonTorso, outfitTop: epaulettes };
