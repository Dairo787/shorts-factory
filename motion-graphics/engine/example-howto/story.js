// Practical "how to" test: How to Drive a Car (automatic, left-hand drive). One step per line, one picture per step.
'use strict';
(() => {
const { DUR, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, lineS, at, clamp, smooth, ticker, scene, show, cutPop, kword } = M;
const S = (n) => n > 12 ? DUR : lineS('L' + String(n).padStart(2, '0'));
const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
const op = (id, v) => set(id, { opacity: clamp(v, 0, 1).toFixed(2) });
const ramp = (t, a, d = .35) => smooth((t - a) / d);
const T = (x, y, s, text, col = WHT, id = '') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', ROAD = '#2A3157', GRN = '#5BE38A';
const pill = (id, x, y, w, text, col) => `<g id="${id}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, 36, text)}</g>`;
const tick = (id, x, y) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="42" fill="${GRN}"/><path d="M${x - 20},${y} L${x - 5},${y + 16} L${x + 22},${y - 15}" stroke="${NAVY}" stroke-width="11" fill="none" stroke-linecap="round"/></g>`;
function step(n, title, from) {                      // one scene per step, with a numbered header
  const id = n ? 's' + n : 'x' + from; const s = scene(id); show(id, S(from), from === 12 ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (n) add('s' + n + 'pop', `<circle cx="125" cy="375" r="46" fill="${AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);
// top view of a car, nose up
const carTop = (id, col, blink) => `<g id="${id}"><rect x="-62" y="-115" width="124" height="230" rx="36" fill="${col}" stroke="${WHT}" stroke-width="5"/><rect x="-46" y="-62" width="92" height="52" rx="14" fill="${NAVY}"/><rect x="-46" y="48" width="92" height="36" rx="12" fill="${NAVY}"/>
  ${blink ? `<circle id="${blink}" cx="-58" cy="-104" r="20" fill="${AMB}" opacity="0"/><circle id="${blink}b" cx="-58" cy="104" r="20" fill="${AMB}" opacity="0"/>` : ''}</g>`;
const road = (id) => `<rect x="260" y="290" width="560" height="750" fill="${ROAD}"/><path id="${id}" d="M540,290 V1040" stroke="${WHT}" stroke-width="12" stroke-dasharray="55 45" opacity=".8"/><path d="M262,290 V1040 M818,290 V1040" stroke="${WHT}" stroke-width="10"/>`;
// pedals, seen by the driver
const pedals = (k) => `<g id="${k}B"><rect x="255" y="560" width="230" height="200" rx="34" fill="${METAL}" stroke="${COR}" stroke-width="10"/><path d="M280,610 H460 M280,660 H460 M280,710 H460" stroke="${NAVY}" stroke-width="12"/></g>
  <g id="${k}G"><rect x="640" y="500" width="150" height="320" rx="34" fill="${METAL}" stroke="${GRN}" stroke-width="10"/><path d="M665,570 H765 M665,640 H765 M665,710 H765" stroke="${NAVY}" stroke-width="12"/></g>
  ${T(370, 850, 52, 'BRAKE', COR)}${T(715, 890, 52, 'GAS', GRN)}`;
const shoe = (id) => `<g id="${id}"><path d="M-62,-70 Q-62,-125 0,-125 Q62,-125 62,-70 L52,95 Q48,135 0,135 Q-48,135 -52,95Z" fill="${CYN}" opacity=".88" stroke="${WHT}" stroke-width="6"/>${T(0, 20, 34, 'right', NAVY)}${T(0, 58, 34, 'foot', NAVY)}</g>`;
const push = (id, v) => set(id, { transform: `translate(0 ${(24 * v).toFixed(1)})` });

// intro: the car on a road
let c = step(0, '', 1);
add(c, road('r0') + `<g transform="translate(680 740)">${carTop('c0', '#2E5BD6')}</g>` + pill('p0', 540, 400, 520, 'AUTOMATIC car', AMB));
run(1, (t) => set('r0', { 'stroke-dashoffset': (-t * 160).toFixed(0) }));

// 1 seat
c = step(1, 'Set your seat', 2);
add(c, `<path d="M120,920 H960" stroke="${METAL}" stroke-width="16"/><path d="M790,915 L750,860" stroke="${METAL}" stroke-width="26" stroke-linecap="round"/><path d="M725,885 L765,830" stroke="${COR}" stroke-width="34" stroke-linecap="round"/><path d="M625,500 L680,600 M652,550 L760,620" stroke="${METAL}" stroke-width="22" fill="none" stroke-linecap="round"/>
 <g id="seat"><path d="M250,500 L310,790 H560" stroke="${DARK}" stroke-width="80" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M300,830 V912 M520,830 V912" stroke="${METAL}" stroke-width="20"/>
 <circle cx="330" cy="470" r="62" fill="${WHT}"/><path d="M335,545 L380,720" stroke="${CYN}" stroke-width="76" stroke-linecap="round"/><path d="M385,725 L570,690 L720,850" stroke="${CYN}" stroke-width="58" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M360,580 L520,620 L640,540" stroke="${WHT}" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
 <circle cx="775" cy="545" r="0"/><path id="ar" d="M250,975 H470 M440,950 L472,975 L440,1000" stroke="${AMB}" stroke-width="14" fill="none" stroke-linecap="round"/>` + tick('k1', 940, 470));
run(2, (t) => { set('seat', { transform: `translate(${(-110 * (1 - ramp(t, S(2) + .6, 1.4))).toFixed(1)} 0)` }); op('k1', ramp(t, at('fully'))); });

// 2 mirrors and belt
c = step(2, 'Mirrors and belt', 3);
const mirror = (id, x, y, w, h, label) => `<g id="${id}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="44" fill="#3D6FE6" stroke="${METAL}" stroke-width="12"/><path d="M${x - w / 2 + 20},${y + 15} H${x + w / 2 - 20}" stroke="${ROAD}" stroke-width="30"/>${T(x, y + h / 2 + 52, 34, label, DIM)}</g>`;
add(c, mirror('m1', 540, 500, 320, 110, 'rear-view') + mirror('m2', 200, 660, 200, 130, 'left side') + mirror('m3', 880, 660, 200, 130, 'right side')
 + `<circle cx="540" cy="750" r="55" fill="${WHT}"/><path d="M430,1040 Q430,820 540,820 Q650,820 650,1040Z" fill="${CYN}"/><path id="belt" d="M615,830 L465,1015" stroke="${AMB}" stroke-width="34" stroke-linecap="round"/><rect id="buckle" x="432" y="985" width="66" height="52" rx="10" fill="${COR}"/>` + tick('k2', 760, 920));
const beltLen = 240;
run(3, (t) => { const b = ramp(t, at('buckle'), .6); set('belt', { 'stroke-dasharray': beltLen, 'stroke-dashoffset': (beltLen * (1 - b)).toFixed(0) }); op('k2', ramp(t, at('belt') + .1)); });

// 3 pedals
c = step(3, 'Know your pedals', 4);
add(c, pedals('p3') + shoe('f3'));
run(4, (t) => {
  const g = ramp(t, at('gas') - .2), back = ramp(t, at('both') - .9, .7), x = 370 + 345 * g - 345 * back;
  set('f3', { transform: `translate(${x.toFixed(0)} 660)` }); op('f3', ramp(t, at('left') - .2)); push('p3B', t > at('brake') && g < .1 ? 1 : 0); push('p3G', g > .9 && back < .1 ? 1 : 0);
});

// 4 brake + start
c = step(4, 'Brake, then start', 5);
add(c, `<g transform="translate(-20 120) scale(.85)">${pedals('p4')}<g transform="translate(370 660)">${shoe('f4')}</g></g>
 <circle id="sb" cx="850" cy="640" r="105" fill="${DARK}" stroke="${CYN}" stroke-width="12"/>${T(850, 630, 36, 'START')}${T(850, 678, 36, 'ENGINE')}${pill('on', 850, 830, 280, 'engine on', GRN)}`);
run(5, (t) => { const b = ramp(t, S(5) + .2); push('p4B', b); set('f4', { transform: `translate(0 ${(24 * b).toFixed(0)})` }); const on = t > at('start') + .25; set('sb', { stroke: on ? GRN : CYN, r: t > at('start') && !on ? 92 : 105 }); op('on', on ? 1 : 0); });

// 5 gear + parking brake
c = step(5, 'D, then parking brake', 6);
add(c, `<rect x="180" y="440" width="260" height="520" rx="50" fill="${DARK}"/><rect id="sel" x="200" y="462" width="220" height="112" rx="26" fill="${AMB}"/>`
 + ['P  park', 'R  reverse', 'N  neutral', 'D  drive'].map((s, i) => T(310, 532 + i * 125, 40, s)).join('')
 + `<circle id="pb" cx="760" cy="640" r="120" fill="${DARK}" stroke="${COR}" stroke-width="14"/>${T(760, 672, 92, '(P)', COR, 'pbT')}${T(760, 830, 38, 'parking brake', DIM)}${T(760, 890, 44, 'ON', COR, 'pbS')}`);
run(6, (t) => { set('sel', { y: (462 + 375 * ramp(t, at('lever') + .2, .9)).toFixed(0) }); const off = t > at('release') + .3; set('pb', { stroke: off ? GREY : COR }); set('pbT', { fill: off ? GREY : COR }); $('pbS').textContent = off ? 'OFF' : 'ON'; set('pbS', { fill: off ? GRN : COR }); });

// 6 look and signal
c = step(6, 'Look, then signal', 7);
add(c, road('r6') + `<g id="cones"><path id="c1" d="M615,745 L290,440 L290,900Z" fill="${CYN}" opacity="0"/></g><g transform="translate(680 760)">${carTop('c6', '#2E5BD6', 'bl')}</g>`
 + pill('l1', 250, 480, 300, '1  mirrors', CYN) + pill('l2', 250, 580, 300, '2  shoulder', CYN) + pill('l3', 250, 680, 300, '3  signal', AMB));
run(7, (t) => { op('l1', ramp(t, at('mirrors', 2))); op('l2', ramp(t, at('shoulder'))); op('l3', ramp(t, at('signal'))); op('c1', .3 * ramp(t, at('look')));
  const on = t > at('signal') && Math.floor((t - at('signal')) * 3) % 2 === 0; op('bl', on); op('blb', on); });

// 7 move off
c = step(7, 'Move off gently', 8);
add(c, road('r7') + `<g id="m7">${carTop('c7', '#2E5BD6', 'bm')}</g>` + pill('g1', 190, 560, 290, 'brake: off', COR) + pill('g2', 190, 670, 290, 'gas: gentle', GRN)
 + `<rect x="80" y="740" width="220" height="40" rx="20" fill="${NAVY}"/><rect id="gb" x="86" y="746" width="0" height="28" rx="14" fill="${GRN}"/>`);
run(8, (t) => { const go = at('gently'), d = Math.max(0, t - go), m = smooth(d / 2.2);
  set('m7', { transform: `translate(${(680 - 0 * m).toFixed(0)} ${(820 - 270 * m).toFixed(0)})` }); set('r7', { 'stroke-dashoffset': (-d * d * 60).toFixed(0) });
  op('g1', ramp(t, at('lift'))); op('g2', ramp(t, go)); set('gb', { width: (90 * ramp(t, go, 1.2)).toFixed(0) });
  const on = Math.floor(t * 3) % 2 === 0; op('bm', on); op('bmb', on); });

// 8 steering
c = step(8, 'Hands at 9 and 3', 9);
add(c, `<g id="wh"><circle cx="540" cy="720" r="240" fill="none" stroke="${METAL}" stroke-width="54"/><path d="M300,720 H780 M540,720 V960" stroke="${METAL}" stroke-width="36"/><circle cx="540" cy="720" r="70" fill="${DARK}"/>
 <circle cx="300" cy="720" r="58" fill="${CYN}" stroke="${WHT}" stroke-width="6"/><circle cx="780" cy="720" r="58" fill="${CYN}" stroke="${WHT}" stroke-width="6"/></g>`
 + pill('n9', 160, 720, 110, '9', AMB) + pill('n3', 920, 720, 110, '3', AMB) + pill('far', 540, 462, 440, 'eyes far ahead', CYN));
run(9, (t) => { set('wh', { transform: `rotate(${(14 * Math.sin((t - at('go') + .8) * 2.4) * ramp(t, at('look'))).toFixed(1)} 540 720)` }); op('n9', ramp(t, at('nine'))); op('n3', ramp(t, at('three'))); op('far', ramp(t, at('far'))); });

// 9 stop
c = step(9, 'Stop smoothly', 10);
add(c, road('r9') + `<path d="M545,480 H815" stroke="${WHT}" stroke-width="26"/>${T(680, 455, 40, 'STOP', WHT)}<g id="m9">${carTop('c9', '#2E5BD6')}</g>` + pill('s1', 190, 620, 300, 'gas: off early', GRN) + pill('s2', 190, 740, 300, 'brake: smooth', COR));
run(10, (t) => { const k = clamp((t - S(10)) / (S(11) - S(10) - .5), 0, 1), e = 1 - (1 - k) * (1 - k);
  set('m9', { transform: `translate(680 ${(910 - 290 * e).toFixed(0)})` }); set('r9', { 'stroke-dashoffset': (-700 * e).toFixed(0) }); op('s1', ramp(t, at('lift', 2))); op('s2', ramp(t, at('press', 3))); });

// 10 park
c = step(10, 'Park', 11);
const row = (i, text) => `<rect x="200" y="${470 + i * 130}" width="680" height="100" rx="30" fill="${NAVY}" stroke="${GREY}" stroke-width="4"/><text x="240" y="${534 + i * 130}" font-size="42" font-weight="700" fill="${WHT}">${text}</text>` + tick('q' + i, 820, 520 + i * 130);
add(c, ['Foot on brake', 'Lever to P', 'Parking brake ON', 'Engine off'].map((s, i) => row(i, s)).join(''));
run(11, (t) => [at('foot', 2), at('choose'), at('set', 2), at('switch')].forEach((a, i) => op('q' + i, ramp(t, a + .2))));

// practise
c = step(0, '', 12);
add(c, `<rect x="130" y="330" width="820" height="670" rx="40" fill="${ROAD}"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${200 + i * 170},340 V500" stroke="${WHT}" stroke-width="8"/>`).join('')
 + `<g id="m12">${carTop('c12', '#2E5BD6')}</g>` + pill('z1', 540, 900, 640, 'quiet place + qualified driver', AMB));
ticker(S(12), DUR, (t) => { const a = (t - S(12)) * .9; set('m12', { transform: `translate(${(540 + 190 * Math.sin(a)).toFixed(0)} ${(690 - 70 * Math.cos(a)).toFixed(0)}) rotate(${(90 + 25 * Math.sin(a)).toFixed(0)})` }); });

kword('DRIVE', at('drive'), S(2), true); kword('SEAT', at('seat'), S(3), true); kword('MIRRORS', at('mirrors'), at('buckle'), true); kword('BELT', at('belt'), S(4), true);
kword('BRAKE', at('brake'), at('gas') - .1); kword('GAS', at('gas'), S(5), true); kword('START', at('start'), S(6), true); kword('D', at('d'), at('release'), true); kword('RELEASE', at('release'), S(7));
kword('LOOK', at('look'), at('signal')); kword('SIGNAL', at('signal'), S(8), true); kword('GENTLY', at('gently'), S(9), true); kword('9 & 3', at('nine'), S(10), true);
kword('SMOOTH', at('smoothly'), S(11), true); kword('PARK', at('park'), S(12), true); kword('PRACTISE', at('practise'), null, true);
})();
