// Not a video: fixed camera views to compare the two house looks (stills mode, houses=both). Owner request 2026-12-25.
const { lineStart, place, street, house, tree, shot, porchLight } = window.BT;
place('one'); const h = house('one', 0, -22, -1, { color: '#a9d3e8' }); tree('one', -15, -20); tree('one', 15, -20);
place('st'); const st = street('st', { len: 260, houses: [-48, -24, 0, 24, 48].flatMap((x) => [{ x, side: -1 }, { x, side: 1 }]), lamps: [-36, 36], trees: [{ x: -36, side: -1 }, { x: 12, side: -1 }, { x: 36, side: -1 }] });
place('sz'); const small = house('sz', -14, -22, -1, { w: 12, color: '#7fb2e8' }), big = house('sz', 8, -26, -1, { w: 18, color: '#f6efe0', roof: '#d9a52a', door: '#6a3fa8' });
for (const x of [h, small, big, ...st]) porchLight(x, [[0, 1]]);
[
  ['one', 'day', [0, 10, 26], [0, 8, -22], 48, 'front'],
  ['one', 'day', [-24, 9, 10], [0, 8, -26], 46, 'left'],
  ['one', 'day', [24, 26, 8], [0, 9, -28], 46, 'right high'],
  ['one', 'day', [34, 11, -27], [0, 10, -28], 44, 'gable side'],
  ['one', 'day', [-18, 18, -66], [0, 9, -28], 44, 'back'],
  ['one', 'day', [6, 42, 4], [0, 11, -28], 40, 'roof from above'],
  ['one', 'day', [4, 6, -4], [1, 4.6, -22], 50, 'door and porch'],
  ['one', 'day', [-8, 7, -6], [-3.6, 5.6, -22], 40, 'windows close'],
  ['st', 'day', [-22, 13, 16], [14, 7, -16], 55, 'street'],
  ['sz', 'day', [0, 12, 40], [0, 8, -24], 56, 'sizes'],
  ['one', 'night', [0, 10, 26], [0, 8, -22], 48, 'front night'],
  ['one', 'night', [-24, 9, 10], [0, 8, -26], 46, 'left night'],
  ['one', 'night', [4, 6, -4], [1, 4.6, -22], 50, 'door night'],
  ['st', 'night', [-22, 13, 16], [14, 7, -16], 55, 'street night'],
  ['sz', 'night', [0, 12, 40], [0, 8, -24], 56, 'sizes night'],
].forEach(([set, look, pos, at, fov, tag], i) => shot({ t: i ? lineStart(i) : 0, set, look, cam: { pos, look: at, fov }, tag }));
