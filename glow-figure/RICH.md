# The WireFocus picture: rich scenes (owner-approved 2027-01-02)

Every `wirefocus/<slug>/story.js` is built this way. `build.py` refuses a story without `R.render(`.
Read `glow-figure/rich.js` (figure with arms, props, places, camera, transitions) and `glow-figure/example-rich/story.js`
(the approved video) first. Do not copy the example's story or props where they do not fit the script.

## Skeleton
```js
'use strict';
(() => {
  const { ramp, out, ease, back, clamp, lerp, lineStart: L } = G;
  const { fig, seg, rect, text, shot, lamp, win, desk, put, grey } = R;   // take what you use
  const at = (w, n) => G.at(w, n), F = 1330;                              // F = floor line
  shot(0, L(1), [[0, 540, 760, 1], [L(1), 540, 740, 1.08]], (c, t, far) => { far(.4, c => { /* room */ }); /* actors */ });
  // later shots: same, plus { arrive: 'left' | 'right' | 'up' | 'down' | 'zoom' | 'fade' }; the last one ends at G.dur + 1
  G.overlay((c, t) => R.render(c, t));
  G.overlay((c, t) => G.captions(c, t));
})();
```

## Rules
1. Every spoken action happens on screen at that word (`at('word', n)`, `L(line)`). Never fixed seconds.
2. One running object carries the story from the first shot to the last.
3. Every scene is a place (room, street, shop, gym): a back layer at 10 to 35% brightness, never brighter than the hero.
4. Something visibly changes at least every 2 s; a new picture about every 3 s; the camera always moves a little and goes
   toward the thing being talked about. No still picture, no empty black scene.
5. The figure (`You`) acts: holds, pulls, carries, points, builds. Arms only while a hand does something. Other people react.
6. The last picture is the first picture with one change.
7. Bright: `You` = 1, the thing being talked about = 1, others .5, props .6, room .2 to .35.
8. No mouths or faces. No text, tag or label over a body or a head. Nothing below y 1375 (captions live there).
   Keep text and important things inside x 65 to 1015 and y 150 to 1330, at every camera zoom.
9. Only a few large words on screen (one to three per picture). On-screen numbers match the script and the ledger. Dollars only.
   Made-up example numbers are fine only if the script or caption treats them as an example.
10. No swear word on any prop or label.

## Check
Render stills at 20 or more times (first second, every scene, the middle of every action, every transition settled) and look at each:
cut-off text, overlaps, figures floating or clipped by the camera, props that do not read as what they are, dead scenes.
