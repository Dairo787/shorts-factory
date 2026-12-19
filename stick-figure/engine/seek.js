// render2d.mjs contract: draw the frame for 'hf-seek' time onto canvas#c (shorts-factory 2026-12-19)
addEventListener('hf-seek', e => renderFrame(Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(e.detail.time * FPS)))));
