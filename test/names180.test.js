/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.18.0: structures named by their height (the eleventh paper, section 2): the name of a type, of a plan's copy made
   before, of a site-cut structure; the groups; the availability; the line a document writes.
   node --test test/names180.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data']) require('../www/js/engine/' + f + '.js');
const { plan: PL, types: T, solar: SO, kit: K, training: TR } = globalThis.RP;
const S = () => JSON.parse(JSON.stringify(PL.SETTINGS));

test('6.18.0: a type is named by the supplier, the height of its columns in feet and the coating', () => {
  assert.equal(T.nameOf(T.ASK_HDG), 'ASK 6 × 8 ft · HDG');
  assert.equal(T.nameOf(T.ASK_ZAM), 'ASK 6 × 8 ft · ZAM');
  assert.equal(T.productOf(T.ASK_HDG), 'ASK 6 × 8 ft');
  // the trade's round numbers: 1,800 is 6, 2,400 is 8; a half foot is written as a half
  assert.equal(T.heightText(1800, 2400), '6 × 8 ft');
  assert.equal(T.heightText(1829, 2438), '6 × 8 ft');
  assert.equal(T.heightText(2700, 3300), '9 × 11 ft');
  assert.equal(T.heightText(2286, 2743), '7½ × 9 ft');
  assert.equal(T.heightText(null, 2400), '');
  // a name someone entered stays; a type without its columns yet is named without a height
  const own = Object.assign(T.clone(T.ASK_HDG), { name: 'Rooftop 150', named: true });
  assert.equal(T.nameOf(own), 'Rooftop 150');
  const blank = Object.assign(T.clone(T.ASK_HDG), { frame: Object.assign(T.clone(T.ASK_HDG.frame), { colFront: null, colBack: null }) });
  assert.equal(T.nameOf(blank), 'ASK · HDG');
  assert.equal(T.columnsText(1800, 2400), 'Columns 1,800 / 2,400 mm');
});

test('6.18.0: a plan\'s copy of its type made before carries the old name: it is named again from its own columns', () => {
  const kit = T.toKit(T.ASK_HDG);
  assert.equal(kit.label, 'ASK 6 × 8 ft · HDG'); assert.equal(kit.type.named, false); assert.equal(kit.type.short, 'ASK');
  // as 6.17.5 copied it: the name by the column's depth, no mark of whether it was entered
  const old = T.clone(kit);
  old.label = 'ASK 150 Hot dip'; old.sets.hdg.label = 'ASK 150 Hot dip';
  old.type = { id: 'ask-150-hdg', name: 'ASK 150 Hot dip', supplier: 'ASK Solar Structures', coat: 'hdg', cat: 'prefab' };
  assert.equal(T.kitName(old, 'hdg'), 'ASK 6 × 8 ft · HDG');
  // a name is not a number: the plan is not told that its type has changed
  assert.ok(T.sameKit(kit, old));
  const st = S();
  const p = { solar: { structure: { kind: 'prefab', set: 'hdg' }, kit: old } };
  const o = T.ofPlan(p, st);
  assert.equal(o.name, 'ASK 6 × 8 ft · HDG'); assert.ok(!o.changed); assert.equal(o.group, 'elevated'); assert.equal(o.short, 'ASK');
  // a copy whose name was entered keeps it, and one with other columns says its own height
  const cp = T.clone(old); cp.type.name = 'ASK 150 Hot dip (copy)';
  assert.equal(T.kitName(cp, 'hdg'), 'ASK 150 Hot dip (copy)');
  const tall = T.clone(old); tall.frame.colFront = 2700; tall.frame.colBack = 3300;
  assert.equal(T.kitName(tall, 'hdg'), 'ASK 9 × 11 ft · HDG');
  const zam = T.clone(T.toKit(T.ASK_ZAM)); zam.type = { id: 'ask-160-zam', name: 'ASK 160 ZAM', supplier: 'ASK Solar Structures', coat: 'zam', cat: 'prefab' };
  assert.equal(T.kitName(zam, 'zam'), 'ASK 6 × 8 ft · ZAM');
  // a plan made before 6.13.0 has the one kit with the two steels and no type
  const before = { solar: { structure: { kind: 'prefab', set: 'zam' }, kit: T.clone(K.KIT) } };
  assert.equal(T.ofPlan(before, st).name, 'ASK 6 × 8 ft · ZAM'); assert.ok(T.ofPlan(before, st).old);
  assert.equal(T.ofPlan({ solar: { structure: { kind: 'prefab', set: 'hdg' } } }, st).name, 'ASK 6 × 8 ft · HDG');
});

test('6.18.0: the groups Elevated and Low by the front column, one product with its coatings, a named type by itself', () => {
  const st = S();
  let pr = T.products(st);
  assert.deepEqual(pr.map((x) => [x.group, x.name, x.types.map((t) => t.coat).join()]), [['elevated', 'ASK 6 × 8 ft', 'hdg,zam']]);
  assert.equal(T.groupOf(1800), 'elevated'); assert.equal(T.groupOf(1500), 'elevated'); assert.equal(T.groupOf(1499), 'low'); assert.equal(T.groupOf(305), 'low');
  const low = Object.assign(T.clone(T.ASK_HDG), { id: 'low-1', frame: Object.assign(T.clone(T.ASK_HDG.frame), { colFront: 300, colBack: 900 }) });
  const copy = Object.assign(T.clone(T.ASK_HDG), { id: 'ask-copy', name: 'ASK 6 × 8 ft · HDG (copy)', named: true });
  st.types = st.types.concat([copy, low]);
  pr = T.products(st);
  assert.deepEqual(pr.map((x) => x.group + ':' + x.name + ':' + x.types.length), ['elevated:ASK 6 × 8 ft:2', 'elevated:ASK 6 × 8 ft · HDG (copy):1', 'low:ASK 1 × 3 ft:1']);
  assert.deepEqual(T.products(st, (t) => t.coat === 'zam').map((x) => x.name), ['ASK 6 × 8 ft']);
});

test('6.18.0: availability: his two types In stock, the site-cut sizes Not offered, the column extension To order', () => {
  const st = S();
  assert.equal(st.version, 18);
  assert.deepEqual(T.list(st).map(T.stockOf), ['stock', 'stock']);
  assert.deepEqual(SO.STRUCTURES.map((k) => T.siteStock(st, k.key)), ['none', 'none', 'none', 'none', 'none']);
  assert.equal(T.extStock(st), 'order');
  assert.deepEqual(Object.keys(T.STOCK), ['stock', 'order', 'none']);
  assert.deepEqual(SO.STRUCTURES.map((k) => k.label), ['Site-cut 4 × 6 ft', 'Site-cut 6 × 8 ft', 'Site-cut 6 × 10 ft', 'Site-cut 8 × 10 ft', 'Site-cut 1 × 3 ft']);
  for (const k of SO.STRUCTURES) assert.equal(T.siteName(k), k.label);
  // a type kept from before has no mark: it is In stock; a wrong word is read as the default
  assert.equal(T.stockOf({}), 'stock'); assert.equal(T.stockOf({ stock: 'later' }), 'stock'); assert.equal(T.siteStock({ siteCut: { '6x8': 'order' } }, '6x8'), 'order');
  // the type of new plans is one that is offered
  assert.equal(T.defaultType(st).id, 'ask-150-hdg');
  st.types[0].stock = 'none';
  assert.equal(T.defaultType(st).id, 'ask-160-zam');
  st.types[1].stock = 'order';
  assert.equal(T.defaultType(st).id, 'ask-160-zam');
  st.types[1].stock = 'none';
  assert.equal(T.defaultType(st).id, 'ask-150-hdg', 'with nothing offered the default stays the type that was chosen');
});

test('6.18.0: a document writes the structure by its group and height, the coating in words', () => {
  const st = S();
  const p = (type) => ({ solar: { structure: { kind: 'prefab', set: type.coat }, kit: T.toKit(type) } });
  assert.equal(T.docText(p(T.ASK_HDG), st), 'Prefabricated kit, elevated, 6 × 8 ft, hot-dip galvanised');
  assert.equal(T.docText(p(T.ASK_ZAM), st), 'Prefabricated kit, elevated, 6 × 8 ft, ZAM coated');
  const own = Object.assign(T.clone(T.ASK_HDG), { name: 'Rooftop 150', named: true });
  // 7.0.0: a type with a name of its own is written by its group and height too: a name may hold the supplier's, which the customer never reads; the team reads both
  assert.equal(T.docText(p(own), st), 'Prefabricated kit, elevated, 6 × 8 ft, hot-dip galvanised');
  assert.equal(T.docText(p(own), st, true), 'Prefabricated kit, Rooftop 150');
  assert.equal(T.docText(p(T.ASK_ZAM), st, true), 'ASK prefabricated kit, elevated, 6 × 8 ft, ZAM coated');
  assert.equal(T.docText({ solar: { structure: { kind: 'raised', front: 1829, back: 2438, steel: 'gi' } } }, st), 'Site-cut structure, elevated, 6 × 8 ft, GI');
  // build 161 (his word of 24 Dec: "in video don't say ask structure say zam or hot dip na with it's height"): for
  // a client, the coating and the height, never the supplier or a type's own name
  assert.equal(T.clientText(p(T.ASK_HDG), st), 'Hot-dip galvanised, elevated, 6 × 8 ft');
  assert.equal(T.clientText(p(T.ASK_ZAM), st), 'ZAM coated, elevated, 6 × 8 ft');
  assert.ok(!/Rooftop|ASK|kit/i.test(T.clientText(p(own), st)) && / ft$/.test(T.clientText(p(own), st)), T.clientText(p(own), st));
  assert.equal(T.clientText({ solar: { structure: { kind: 'raised', front: 1829, back: 2438, steel: 'hdg' } } }, st), 'Hot-dip galvanised, elevated, 6 × 8 ft');
  assert.equal(T.clientText({ solar: { structure: { kind: 'raised', front: 1829, back: 2438, steel: 'gi' } } }, st), 'GI, elevated, 6 × 8 ft');
  assert.equal(T.docText({ solar: { structure: { kind: 'low', front: 305, back: 914, steel: 'hdg' } } }, st), 'Site-cut structure, low, 1 × 3 ft, hot-dip galvanised');
  assert.equal(T.ofPlan({ solar: { structure: { kind: 'raised', front: 1829, back: 2438 } } }, st).name, 'Site-cut 6 × 8 ft');
});

/* 6.20.0 (Bharat, 25 Dec 2026): a structure with longer columns is named by the height it stands at */
test('the name of a structure with a column extension says its true height', () => {
  const st = PL.mergeDeep(PL.SETTINGS, {}), p = TR.build('i2', st);
  assert.deepEqual(T.standing(p), [{ front: 2700, back: 3300, extra: 900 }]);
  assert.equal(T.standText(p), '9 × 11 ft');
  assert.equal(T.nowName(p, st), 'ASK 9 × 11 ft · HDG');
  assert.equal(T.extText(p), '6 × 8 ft kit, columns +900 mm');
  assert.equal(T.clientText(p, st), 'Hot-dip galvanised, elevated, 9 × 11 ft');
  assert.equal(T.docText(p, st), 'Prefabricated kit, elevated, 9 × 11 ft, hot-dip galvanised');
  // the kit of the plan stays the kit he buys
  assert.equal(T.ofPlan(p, st).name, 'ASK 6 × 8 ft · HDG');
  // one table of its own height beside the others
  p.tables = [{ ours: true, size: '2x3' }, { ours: true, size: '2x3', extra: 0 }];
  assert.equal(T.standText(p), '9 × 11 ft and 6 × 8 ft');
  // the kit as it comes says nothing of an extension
  const q = TR.build('b1', st);
  assert.equal(T.extText(q), ''); assert.equal(T.nowName(q, st), 'ASK 6 × 8 ft · HDG'); assert.equal(T.clientText(q, st), 'Hot-dip galvanised, elevated, 6 × 8 ft');
  // the sample says its own height on its card
  assert.match(TR.info('i2').site, /9 × 11 ft/);
});
