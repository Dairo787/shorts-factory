// ---------- compositor: shots, transitions, captions, grade ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const WARP = window.WARP || null;
function warpMap(x, from, to) { const A = WARP.anchors; if (x <= A[0][from]) return x - A[0][from] + A[0][to]; for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1][from]) { const k = (x - A[i][from]) / (A[i + 1][from] - A[i][from]); return A[i][to] + k * (A[i + 1][to] - A[i][to]); } const L = A[A.length - 1]; return x - L[from] + L[to]; }
const toOld = t => WARP ? warpMap(t, 1, 0) : t, toNew = t => WARP ? warpMap(t, 0, 1) : t;
const DUR = WARP ? WARP.new_end + 0.6 : SHOTS[SHOTS.length - 1].end;
window.SHOT_SPANS = SHOTS.map((s, i) => [toNew(s.start), i === SHOTS.length - 1 ? DUR : toNew(s.end)]);
const TOTAL_FRAMES = Math.round(DUR * FPS);

// grain tiles
const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

// local patch: approved captions. web/breaks.js sets window.BREAKS = { lines: one list of caption strings per script line,
// emphasis: [[line index, word index in line], ...] (0-based), band: [y_min, y_max] } from the scene spec.
// They are shown as written (only a trailing full stop or comma is dropped) and timed from WORDS:
// in = first word start rounded down to a frame; out = next in inside a line; at a line end min(last end + .15, next in);
// a gap over .6 s clears .3 s after the last word. A caption that does not match the voice words stops the render.
// Emphasised words get CAP_ACCENT; the caption is centred in the band (AI Town caption band y 1060-1240 when absent).
const CAP_ACCENT = '#ffd23a';  // local patch: the one emphasis colour (the engine's burst yellow)
function approvedChunks({ lines: B, emphasis = [], band = [1060, 1240] }) {
  const norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), fr = t => Math.floor(t * FPS + 1e-6) / FPS;
  const ch = [], y = (band[0] + band[1]) / 2;
  for (const [li, wi] of emphasis) if (!(wi < WORDS.filter(w => w.line === li).length)) throw new Error(`emphasis word ${wi} is not in line ${li + 1}`);
  if (WORDS.some(w => w.line >= B.length)) throw new Error(`breaks.js has ${B.length} lines but the voice has more`);
  B.forEach((caps, li) => {
    const ws = WORDS.filter(w => w.line === li); let i = 0;
    for (const c of caps) {
      const cw = c.split(/\s+/), seg = ws.slice(i, i + cw.length);
      if (seg.length !== cw.length || seg.some((w, k) => norm(w.w) !== norm(cw[k])))
        throw new Error(`approved caption "${c}" (line ${li + 1}) does not match the voice words "${seg.map(w => w.w).join(' ')}"`);
      const emph = cw.map((_, k) => k).filter(k => emphasis.some(([l, w]) => l === li && w === i + k));
      i += cw.length; ch.push({ text: c, show: c.replace(/[.,]+$/, ''), emph, y, s: seg[0].s, e: seg[seg.length - 1].e, eol: i === ws.length });
    }
    if (i !== ws.length) throw new Error(`approved captions for line ${li + 1} leave out words: ${ws.slice(i).map(w => w.w).join(' ')}`);
  });
  return ch.map((c, k) => {
    const n = ch[k + 1], nin = n && fr(n.s);
    const e = c.eol ? (n ? Math.min(c.e + .15, nin) : c.e + .15) : n.s - c.e > .6 ? c.e + .3 : nin;
    return { ...c, s: fr(c.s), e };
  });
}
// captions: approved breaks when given, else the engine's own 1-2 word chunks
const CHUNKS = window.BREAKS ? approvedChunks(window.BREAKS) : (() => {
  const ch = []; let cur = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 2 || (cur.text + ' ' + w.w).length > 13 || /[.,?!]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .5 ? n.s : c.e + .25; });
  return ch;
})();
// caption style: all lowercase, no punctuation (hyphens become spaces; letters, digits and % stay)
const capText = s => s.toLowerCase().replace(/[-\u2013\u2014]/g, ' ').replace(/[^\p{L}\p{N}% ]/gu, '').replace(/\s+/g, ' ').trim();
// local patch: word by word, centred as one line, so an emphasised word can take CAP_ACCENT
const capWidth = (ctx, words) => { ctx.font = '700 70px Poppins'; return words.reduce((a, w) => a + ctx.measureText(w).width, 0) + ctx.measureText(' ').width * (words.length - 1); };
function capWords(ctx, words, emph, sw) {
  ctx.font = '700 70px Poppins'; const sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width);
  let x = -capWidth(ctx, words) / 2;
  words.forEach((w, k) => { text(ctx, w, x, 0, 70, emph.includes(k) ? CAP_ACCENT : '#fff', '#111', sw, 'Poppins', 700, 'left'); x += ws[k] + sp; });
}
function drawCaption(ctx, t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .1); let sc = .82 + .18 * backOut(k);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, c.y ?? 1345);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  const str = c.show ?? capText(c.text);  // local patch: approved captions keep their case
  // local patch: approved captions never exceed the 690 px band (outline included), pop-in included
  if (c.y != null) sc = Math.min(sc, 690 / ((c.emph.length ? capWidth(ctx, str.split(/\s+/)) : (ctx.font = '700 70px Poppins', ctx.measureText(str).width)) + 13));
  ctx.scale(sc, sc);
  const draw = sw => c.emph?.length ? capWords(ctx, str.split(/\s+/), c.emph, sw) : text(ctx, str, 0, 0, 70, '#fff', '#111', sw, 'Poppins', 700);
  draw(13);
  ctx.shadowColor = 'transparent'; draw(0);
  ctx.restore();
}
function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore();
}
function blit(src, dx, blur) {
  // horizontal motion blur by averaging shifted copies
  const n = blur > 2 ? 9 : 1;
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = dx + off; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - W, 0); if (x < 0) out.drawImage(src, x + W, 0); }
  out.restore();
}
function renderFrame(f) {
  const tNew = f / FPS; const t = Math.min(toOld(tNew), SHOTS[SHOTS.length - 1].end - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  const WT = .2; // whip half-length (6 frames)
  out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  let dx = 0, blur = 0, done = false;
  // outgoing whip
  if (s.tr === 'whip' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT); dx = -p * 420; blur = p * 260; }
  const prev = SHOTS[i - 1];
  if (prev && prev.tr === 'whip' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT); dx = p * 420; blur = p * 260; }
  renderShot(bctx, i, t);
  blit(buf, dx, blur);
  // grade: vignette + grain
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const g = out.createRadialGradient(540, 900, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,20,.32)'); out.fillStyle = g; out.fillRect(0, 0, W, H);
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = .07; const gr = grains[f % 4]; const pat = out.createPattern(gr, 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(-256, -256, W + 512, H + 512);
  out.restore();
  drawCaption(out, tNew);
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
