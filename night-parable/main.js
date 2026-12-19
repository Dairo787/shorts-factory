// ?s=<slug> loads stories/<slug>/story.js; without it the original "Lights On" (story.js) runs.
const q = new URLSearchParams(location.search), slug = q.get('s');
const base = slug ? `./stories/${slug}/` : './';
const { init, drawFrame } = await import(base + 'story.js');
const { DUR } = await import(base + 'timeline.js');
const g = document.getElementById('c').getContext('2d');
await document.fonts.load('800 64px IT'); await document.fonts.load('700 32px IN');
init();
window.addEventListener('hf-seek', e => drawFrame(g, e.detail.time));
if (q.has('play')) { const s = performance.now(); const loop = () => { drawFrame(g, ((performance.now() - s) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
else drawFrame(g, +(q.get('t') || 0));
window.__ready = true;
