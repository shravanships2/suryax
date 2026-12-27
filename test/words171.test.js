// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 6.17.1: the standard for words (docs/ui-redesign-proposal.md, section 2), as a test. Every text the code holds is read
   from its strings, and none may carry a phrase of the list below: the register of the notes ("the app", "you",
   "stands on", "brings it back", "by hand"), a name the redesign replaced ("Best position", "Sun map", "Wall gap",
   "empty places"), or a plain verb where the trade has a term ("typed", "pick", "turn the", "worked out").
   6.17.3: Training is read (trainui.js, engine/training.js): its guides and sample plans were written new in the
   standard. Not read: engine/examples.js, the plans of the checks (no screen lists them since 6.17.3; a link of a check
   opens one); the Electrical layout (elecui.js, engine/elec.js), which waits for his word.
   WORDS=1 node test/words171.test.js prints every text that fails, with its file and line, and fails nothing. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'www', 'js');
const SKIP = new Set(['config.js', 'elecui.js', 'engine/elec.js', 'engine/examples.js']);

// Texts that are not the app's to change: the company's standing points on page 2 of the PDF (his words, taken from
// his form on 7 Dec 2026 and edited in App settings), and the first line of the message, which speaks to the customer.
// (6.18.2, build 159: the short message that goes with the design PDF and the video, R.shareText: addressed to the
// client, in the style of the messages he pasted on 24 Dec, one of them with an exclamation mark. 6.19.0: the message with
// the figures, R.message, in the same style)
// (6.20.0: the message with the design link, R.shareText and R.message; the steps the customer's page lists, LK.STEPS)
const OWN = ['\\uD83C\\uDFE0 See your roof in 3D: ', 'Please review it. You can approve it', 'Subsidy in your account', 'Thank you for approving your rooftop solar design', 'We have assumed the shortest possible cable routing.', 'Your rooftop solar design from ST Green Energy:',
  'Your rooftop solar design is ready', 'Here is your rooftop solar design', 'Your rooftop solar design in', 'Your revised solar design', 'The 3D video of your revised', 'Please review it and share your confirmation.'];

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
  // names the redesign replaced
  [/\bbest position\b/i, 'Best position (Optimise, optimised position)'], [/\bsun map\b/i, 'Sun map (Irradiance map)'], [/\bfit check\b/i, 'Fit check (Table sizes that fit)'],
  [/\bwall gap\b/i, 'Wall gap (Parapet clearance)'], [/\bempty places?\b|\bplaces? empty\b/i, 'empty places (slots)'], [/\bshade zone\b/i, 'Shade zone (Shadow area)'],
  [/\bshade free\b/i, 'shade free (shadow-free)'], [/\bmake a copy\b/i, 'Make a copy (Duplicate)'], [/\bthis day\b/i, 'this day'], [/\bkeep free\b/i, 'Keep free (Keep-out area)'],
  [/\blift above\b/i, 'Lift above (Height above base)'], [/\bmanual layout\b/i, 'manual layout'],
];

function texts(f) {
  let s = fs.readFileSync(path.join(DIR, f), 'utf8');
  // comments say what was before: blanked, the lines kept
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  s = s.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:'"\\])\/\/[^\n]*/gm, (m, a) => a + ' '.repeat(m.length - a.length));
  const out = [];
  const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
  let m;
  while ((m = re.exec(s))) {
    const t = (m[1] || m[2] || m[3] || '').replace(/\\'/g, "'").replace(/\\u2019/g, "'").replace(/\\u00a0/g, ' ').replace(/<[^>]+>/g, ' ');
    if (t.length < 4 || !/[A-Za-z]{3}/.test(t)) continue;
    // not a text: a selector, a path, a key (no space in it). A class list of plain words is read as a text: none of
    // them holds a phrase of the list, and a text in small letters (": pick a direction") must not pass unread
    if (!/\s/.test(t.trim()) || /^[a-z0-9_\-:.#\[\]=">+*,()\/ ]*[#\[\]=>*\/][a-z0-9_\-:.#\[\]=">+*,()\/ ]*$/.test(t)) continue;
    // not on a screen: a line of the log
    if (/^ROOFAPP\b/.test(t)) continue;
    // his own words, and a message addressed to the customer
    if (OWN.some((x) => t.startsWith(x))) continue;
    out.push({ line: s.slice(0, m.index).split('\n').length, t });
  }
  return out;
}
/* 6.20.0: the customer's page speaks to the customer: "you" and "please" are right there, the rest of the list is not */
const PAGE = ['page/stage.js', 'page/story.js', 'page/answer.js', 'page/page.js'], TO_HIM = new Set(['you', 'please, sorry', 'our', 'we']);
function files() {
  const top = fs.readdirSync(DIR).filter((f) => f.endsWith('.js'));
  const eng = fs.readdirSync(path.join(DIR, 'engine')).filter((f) => f.endsWith('.js')).map((f) => 'engine/' + f);
  return top.concat(eng, PAGE).filter((f) => !SKIP.has(f));
}
function faults() {
  const out = [];
  for (const f of files()) for (const x of texts(f)) for (const [re, name] of NOT) if (re.test(x.t) && !(PAGE.includes(f) && TO_HIM.has(name))) out.push(f + ':' + x.line + ': [' + name + '] ' + x.t.slice(0, 200));
  return out;
}

if (process.env.WORDS) {
  const F = faults();
  console.log(F.join('\n'));
  console.log(F.length + ' texts');
} else {
  test('6.17.1: no text of a screen carries a phrase of the "not" list', () => {
    const F = faults();
    assert.equal(F.length, 0, '\n' + F.slice(0, 40).join('\n') + (F.length > 40 ? '\n... and ' + (F.length - 40) + ' more' : ''));
  });
  test('6.17.1: the names of the redesign are on the screens', () => {
    const has = (f, t) => assert.ok(fs.readFileSync(path.join(DIR, f), 'utf8').includes(t), f + ': ' + t);
    has('build.js', 'Mounted on'); has('build.js', 'Height above base'); has('share.js', 'Standard values used');      // (7.0.0: Required and Standard value used in the place of the list of pending measurements)
    has('settings.js', 'Applies to new plans.'); has('ui.js', 'Set by the company'); has('tools.js', 'Horizontal distance to the object');
    has('tools.js', 'Compass not available on this device. Select the direction manually.'); has('app.js', 'Plan format not supported by this version.');
  });
}
