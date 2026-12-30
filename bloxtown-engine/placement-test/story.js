// cinema
// Planted faults for the placement check (placement-test.sh): with the fixes off it must find them, with them on nothing.
const me = cast('me', 'hero'), mum = cast('mum', 'mum'), dad = cast('dad', 'dad');
const park = place('park');
const tent = thing((g) => { box(g, plastic('#f2a62b'), 0, 2, 0, 5, 4, 4); });
const basket = thing((g) => { cyl(g, plastic('#c8a46a'), 0, 1.3, 0, 1.2, 2.6); });
const clock = thing('clock');
shot(0, park, { who: [me.stand('center'), mum.stand('center')], with: [tent.at('center')] });
shot(w('two'), park, { cam: { on: dad, size: 'medium' }, who: [dad.carry('center', { hold: basket })] });
shot(w('three'), park, { cam: { on: clock, size: 'close' }, who: [], with: [clock.at('left', { y: 5 })] });
