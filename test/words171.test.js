// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* The words of the screen as a test (docs/now/words.md). Every text there is, is read from the files themselves by tools/dev/texts.cjs: the screens, sheets, toasts and pads, the reports, the
   document, the video, the messages, the customer's page, Training, the greetings, aria labels, what CSS writes and the notices of the Android side.
   1. (7.0.0) The word list: one word for each thing. No text anywhere may hold a word it replaces, or a word of Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu or Kannada
      (engine/words.js, the one list that the search and the document read too).
   2. (6.17.1) The register: no phrase of the list NOT below ("the app", "you", "stands on", "by hand", "typed"). Not asked of the texts of OWN, and of the pages that speak to the customer only
      in part.
   3. No em dash and no en dash. No supplier's name in a text the customer reads.
   4. The names of the objects in plan.js, the word list and the table in docs/now/words.md are one and the same.
   WORDS=1 node test/words171.test.js prints every text that fails, with its file and line, and fails nothing. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), JS = path.join(ROOT, 'www', 'js');
const T = require('../tools/dev/texts.cjs'), W = require('../www/js/engine/words.js');
const ALL = T.gather();
const short = (f) => f.replace(/^www\/js\//, '');
const engine = () => { for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'shapefit', 'looks', 'cities', 'plan']) require('../www/js/engine/' + f + '.js'); return { RP: globalThis.RP, SET: globalThis.RP.plan.SETTINGS }; };

/* ---------- 1: the word list ---------- */
// where a word that is on no screen has to stand in the code: [the file, the text, why]
const MAY = [
  [/^engine\/words\.js$/, /./, 'the list itself'],
  [/^v4\//, /./, 'the reader of plans of 4.x: no screen of its own'],
  [/^engine\/plan\.js$/, /^(Part floor|Tank on a stand|Tin shed|Duct \(tattar\)|Keep free|Other thing|Pipe run|Column stub|Masonry tank|Square tank|Overhead tank|Shade over the duct)$/, 'names the app gave in old plans, read as today\'s (nameNow)'],
  [/^engine\/link\.js$/, /^Masonry tank$/, 'the fingerprint of a design that was sent stays what it was'],
  [/^app\.js$/, /^The inverter is planned on the ground floor\. An inverter on the terrace is charged/, 'an older default, found in the settings by its words'],
  [/^doc\.js$/, /^Terrace$/, 'a choice of old plans, printed as Roof'],
  [/^look\//, /textureLod|vec[234]\(/, 'a shader'],
];
const wrongWords = () => ALL.filter((x) => !MAY.some(([f, t]) => f.test(short(x.file)) && t.test(x.t))).map((x) => ({ x, w: W.wrong(x.t) })).filter((q) => q.w).map(({ x, w }) => short(x.file) + ':' + x.line + ': [' + w.t + ', the word is ' + w.w + '] ' + x.t.slice(0, 200));

/* ---------- 2: the register ---------- */
// (the Electrical layout waits for his word: only the word list is asked of it. The plans of the checks, engine/examples.js, are on no screen)
const SKIP = /^(config\.js|elecui\.js|engine\/(elec|examples|words)\.js|v4\/|look\/|vendor\/)|\.java$|\.css$/;
// Texts that are not the app's to change: the company's standing points on page 2 of the PDF (his words, taken from
// his form on 7 Dec 2026 and edited in Company settings), and the first line of the message, which speaks to the customer.
// (6.18.2, build 159: the short message that goes with the design PDF and the video, R.shareText: addressed to the
// client, in the style of the messages he pasted on 24 Dec, one of them with an exclamation mark. 6.19.0: the message with
// the figures, R.message, in the same style)
// (6.20.0: the message with the design link, R.shareText and R.message; the steps the customer's page lists, LK.STEPS)
const OWN = ['\uD83C\uDFE0 See your roof in 3D:', 'Please review it. You can approve it', 'Please review it. You can ask for a change', 'Subsidy in your account', 'Thank you for approving your rooftop solar design', 'We have assumed the shortest possible cable routing.', 'Your rooftop solar design from ST Green Energy:',
  'Your rooftop solar design is ready', 'Here is your rooftop solar design', 'Your rooftop solar design in', 'Your revised solar design', 'The 3D video of your revised', 'Please review it and share your confirmation.', 'The inverter is planned on the ground floor.'];
const NOT = [
  // the register of the notes
  [/\bthe app\b/i, 'the app'], [/\b[Ww]e\b/, 'we'], [/\bours?\b/i, 'our'], [/\byou(r|rs)?\b/i, 'you'],
  [/\bby hand\b/i, 'by hand'], [/\bby itself\b/i, 'by itself'], [/\bbrings?\b/i, 'brings'], [/\bstands? (on|in|against|over|up)\b/i, 'stands on'],
  [/\bwhat (it )?stands\b/i, 'what stands'], [/\bput (it |them )?right\b/i, 'put right'], [/(?<!one-|two-)\bfingers?\b/i, 'finger'], [/\bwhat if\b/i, 'what if'],
  [/\bthings?\b/i, 'thing'], [/\b(any|every|some|no)thing\b/i, 'anything, everything, nothing'], [/\bgoes\b/i, 'goes'], [/\bcomes?\b/i, 'comes'],
  [/\bstays?\b/i, 'stays'], [/\bgets?\b|\bgot\b/i, 'gets'], [/\bmade\b|\bmak(e|es|ing) (a|an|the|it|its|them|this|any|again|sure)\b/i, 'made, make (create, render, set)'], [/\byet\b/i, 'yet'], [/\bstill\b/i, 'still'],
  [/\beither way\b/i, 'either way'], [/\bwhichever\b/i, 'whichever'], [/\bone more\b/i, 'one more'], [/\bas (it|they) (was|were)\b/i, 'as it was'],
  [/\bas before\b/i, 'as before'], [/\bwhere (it|they) (was|were)\b/i, 'where it was'], [/\b[Aa] tap\b/, 'a tap'], [/\bhow far\b/i, 'how far'],
  [/\bno room\b|\broom (to|for)\b/i, 'room'], [/\bplease\b|\bsorry\b|\boops\b|\bokay\b/i, 'please, sorry'], [/[a-z]!(\s|$)/, 'an exclamation mark'],
  [/\b(can|don|won|isn|doesn|didn|aren|couldn|wasn)'t\b|\bit's\b|\bthat's\b/i, 'a contraction'],
  // a plain verb where the trade has a term
  [/\btyped\b|\b[Tt]ype (the|its|it|a|in)\b/, 'type (enter)'], [/\bpick(s|ed)?\b/i, 'pick (select)'], [/\b[Tt]urn(s|ed|ing)? (the|it|its|a)\b/, 'turn (rotate)'],
  [/\bslides?\b/i, 'slide (move, drag)'], [/\b(go(es|ing)?|run(s|ning)?) round\b|\bround (the|it|its)\b/i, 'round (around)'], [/\bworked out\b/i, 'worked out (calculated)'],
  [/\btake(s|n)? (it|them|the|a|its) \w+ (off|away)\b|\btake (it|them) off\b/i, 'take off (remove)'], [/\bputs?\b/i, 'put (place)'], [/, facing \d|\bpanel facing\b|the way it faces/i, 'facing (azimuth, orientation)'], [/\bchoose\b|\bchosen\b/i, 'choose (select)'], [/\b(no|other|another) apps?\b/i, 'app (application)'],
  [/\b(that|the|a|another|this) picture\b/i, 'picture (image)'], [/\bthe sun is down\b|\baltitude\b/i, 'altitude (elevation)'], [/\bmumbles?\b|\bnamaste\b/i, 'a cute line'], [/\bmagic|\bsmart(er)?\b|\bawesome\b|\bamazing\b|\beasy\b|\beasily\b|\bsimply\b|\bjust\b/i, 'filler'],
  // names the redesign replaced
  [/\bmanual layout\b/i, 'manual layout'], [/\bthis day\b/i, 'this day'], [/\bmake a copy\b/i, 'Make a copy (Duplicate)'], [/\blift above\b/i, 'Lift above (Height above base)'], [/\bplaces? empty\b/i, 'empty places (slots)'],
  // 7.0.0: a wall is named by its side ("the rear wall", PL.wallName); its number alone stands only on the 3D view and while an outline is drawn
  [/^(From|Gap to|Parapet on|Door in|Section on|on|of) wall $/i, 'a wall by its number alone (PL.wallName)'],
];
/* 6.20.0: the customer's page speaks to the customer: "you" and "please" are right there, the rest of the list is not */
const PAGE = /^page\/|^www\/design\.html$/, TO_HIM = new Set(['you', 'please, sorry', 'our', 'we']);
const register = () => {
  const out = [];
  for (const x of ALL) {
    const f = short(x.file);
    if (SKIP.test(f) || OWN.some((o) => x.t.startsWith(o)) || (f === 'engine/report.js' && x.t === 'Your') || (f === 'engine/plan.js' && MAY.some(([a, t]) => a.test(f) && t.test(x.t)))) continue;
    for (const [re, name] of NOT) if (re.test(x.t) && !(PAGE.test(f) && TO_HIM.has(name))) out.push(f + ':' + x.line + ': [' + name + '] ' + x.t.slice(0, 200));
  }
  return out;
};

const say = (F) => '\n' + F.slice(0, 40).join('\n') + (F.length > 40 ? '\n... and ' + (F.length - 40) + ' more' : '');
if (process.env.WORDS) {
  const F = wrongWords().concat(register());
  console.log(F.join('\n'));
  console.log(ALL.length + ' texts read, ' + F.length + ' fail');
} else {
  test('7.0.0: every text is read: more than 5,000 of them, in the code, the two pages, the styles and the Android side', () => {
    const by = (re) => ALL.filter((x) => re.test(x.file)).length;
    assert.ok(ALL.length > 5000, String(ALL.length)); assert.ok(by(/doc\.js$/) > 250); assert.ok(by(/page\//) > 150); assert.ok(by(/\.html$/) > 15); assert.ok(by(/\.java$/) > 5); assert.ok(by(/trainui\.js$/) > 150);
    // the reader itself: a sentence in small letters, a text between tags, a label that is read out
    assert.ok(T.isText(': pick a direction')); assert.ok(T.isText('panels shaded')); assert.ok(!T.isText('bt gy bl')); assert.deepEqual(T.spoken('<b aria-label="Rear wall">Depth</b>').filter((t) => T.isText(t)), ['Rear wall', 'Depth']);
  });
  test('7.0.0: no text holds a word that the word list replaces, or a local word', () => {
    const F = wrongWords();
    assert.equal(F.length, 0, say(F));
    // and the list does catch them
    for (const t of ['Mumty 1', 'Door of the mumty', 'Duct with tattar', 'Tin shed', 'the chajja edge', 'Jaali', 'Patti roof', 'Pani ki tanki', 'Shared terrace', 'App settings', 'a storey higher', 'Design document']) assert.ok(W.wrong(t), t);
    for (const t of ['Staircase headroom', 'Duct opening', 'Grill cover', 'Sunshade', 'Metal sheet roof', 'Perforated parapet', 'Stone slab roof', 'Tin Ltd'.slice(4), 'tinted glass', 'Pattern', 'margin', 'Company settings']) assert.equal(W.wrong(t), null, t);
  });
  test('6.17.1: no text of a screen carries a phrase of the "not" list', () => {
    const F = register();
    assert.equal(F.length, 0, say(F));
  });
  test('7.0.0: no em dash and no en dash in any text; the supplier in none the customer reads', () => {
    const D = T.gather(true).filter((x) => /[\u2013\u2014]/.test(x.t)).map((x) => x.file + ':' + x.line + ' ' + x.t.slice(0, 100));
    assert.equal(D.length, 0, say(D));
    const S = ALL.filter((x) => /page\/|design\.html$|video\.js$/.test(x.file) && /\bASK\b/.test(x.t)).map((x) => x.file + ':' + x.line + ' ' + x.t.slice(0, 100));
    assert.equal(S.length, 0, say(S));
    const { RP, SET } = engine(), p = RP.plan.newPlan(SET, {});
    assert.ok(!/\bASK\b/i.test(RP.types.docText(p, SET)), RP.types.docText(p, SET)); assert.ok(!/\bASK\b/i.test(RP.types.clientText(p, SET)));
  });
  test('7.0.0: the objects, their presets and the roofs have the word of the list', () => {
    const PL = engine().RP.plan, all = Object.assign({}, PL.KINDS, PL.PRESETS), said = {};
    for (const e of W.LIST) for (const k of e.keys) if (all[k]) said[k] = e.w;
    for (const [k, w] of Object.entries(said)) if (!['palm', 'gate1', 'gate2'].includes(k)) assert.equal(all[k].label.replace(/ \(.*\)$/, ''), w, k);
    for (const [k, r] of Object.entries(PL.ROOFS)) assert.ok(W.LIST.some((e) => e.w === r.label + ' roof' || e.w === r.label), k + ': ' + r.label);
    // everything that can be added has a row in the list
    for (const k of Object.keys(PL.KINDS)) if (!['house', 'nmumty', 'gate'].includes(k)) assert.ok(W.of(k), k + ' has no word in engine/words.js');
  });
  test('7.0.0: the table in docs/now/words.md is the list', () => {
    const r = execFileSync(process.execPath, [path.join(ROOT, 'tools', 'dev', 'words-doc.mjs'), '-check'], { encoding: 'utf8' });
    assert.match(r, /up to date/);
  });
  test('7.0.0: the search understands the local words of seven languages, brands and misspellings', () => {
    const Q = {
      mumty: 'mumty mumti mamti momty mumpty mamty jeena zeena jina stairs chilekotha padikattu padikkattu metlu mettilu', chajja: 'chhajja chajja chaja sajja karnish', duct: 'tattar tatar jaal shaft ots', '@open': 'jaali jali jalli', shed: 'tin teen patra rekula tagadu thagadu',
      '@stone': 'patti patiya', tank: 'tanki taki sintex', palm: 'naral nariyal nariyel narkel tengina coconut cocunut', neighbour: 'padosi padoshi shejari neighbor', slope: 'khaprail khaprel kavelu naliya henchu oodu', '@par': 'mundair munder mundher pittagoda kathada parapit',
      pots: 'gamla gamle', powerline: 'bijli', pole: 'khamba khamb kambam stambham', dry: 'kapde', heater: 'geyser giser', '@concrete': 'lantar', balcony: 'balcany', cooler: 'kooler', dish: 'chhatri chatri', pray: 'mandir puja pooja', sit: 'jhula jhoola', liftroom: 'lift elevator', tower: 'jio',
      hoarding: 'hording banner', '@faces': 'vastu', box: 'generator genset', room: 'room kamra kholi arai gadi', wall: 'deewar divar bhint suvar goda gode deyal', tree: 'ped maram chettu mara jhaad gachh',
    }, bad = [];
    for (const [k, list] of Object.entries(Q)) for (const q of list.split(' ')) { const r = W.find(q) || []; if (r[0] !== k) bad.push(q + ' gives ' + (r[0] || 'nothing') + ', not ' + k); }
    for (const [q, k] of [['pani ki tanki', 'tank'], ['paani ki tanki', 'tank'], ['thanni thotti', 'tank'], ['neella tanki', 'tank'], ['overhead tank', 'tank'], ['tin shed', 'shed'], ['stair room', 'mumty'], ['thennai maram', 'palm'], ['kobbari chettu', 'palm'], ['pitta goda', '@par'], ['kaipidi suvar', '@par'], ['bijli ka taar', 'powerline'], ['dish antena', 'dish'], ['mobile tawar', 'tower']]) { const r = W.find(q) || []; if (r[0] !== k) bad.push(q + ' gives ' + (r[0] || 'nothing') + ', not ' + k); }
    assert.deepEqual(bad, []);
    for (const q of ['qwx', 'xyz', 'blorpt']) assert.deepEqual(W.find(q), [], q);
    assert.equal(W.find(''), null);
  });
  test('6.17.1: the names of the redesign are on the screens', () => {
    const has = (f, t) => assert.ok(fs.readFileSync(path.join(JS, f), 'utf8').includes(t), f + ': ' + t);
    has('build.js', 'Mounted on'); has('build.js', 'Height above base'); has('share.js', 'Standard values used');      // (7.0.0: Required and Standard value used in the place of the list of pending measurements)
    has('settings.js', 'Applies to new plans.'); has('ui.js', 'Set by the company'); has('tools.js', 'Horizontal distance to the object');
    has('tools.js', 'Compass not available on this device. Select the direction manually.'); has('app.js', 'Plan format not supported by this version.');
  });
}
