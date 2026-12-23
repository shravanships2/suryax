/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.18.2, build 159: the message that goes with the design PDF, the video or both (R.shareText): short, in one
   style, another text for each, a shorter one for a revised design; the contact and the team's line.
   node --test test/share159.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data']) require('../www/js/engine/' + f + '.js');
const { plan: PL, solar: SO, report: R, training: TR } = globalThis.RP;
const S = PL.SETTINGS;
const CO = { name: 'ST Green Energy', web: 'stgreenenergy.in' }, WHO = { name: 'Rajkumar Chahar', role: 'Project Coordinator', phone: '98111 00001' };

/* a sample plan of Training is a finished survey: b1 an independent house with no shade on 21 December, i3 a house
   with a taller neighbour and panels shaded then. A plan just begun has measurements pending. */
function site(id) {
  let plan;
  if (id) plan = TR.build(id, S);
  else { plan = PL.newPlan(S, { l: 9000, w: 12000, floors: 1, faces: 180 }); plan.tables.push(SO.makeTable(plan, plan.blocks[0].id, [4500, 6000], 0, null, null, '2x3')); }
  plan.site.customer = 'Mr. Shravan Chaudhary';
  const res = R.evaluate(plan, S);
  R.shadeOf(plan, S, res);
  return { plan, res };
}
const text = (o, kind, more) => R.shareText(o.plan, S, o.res, null, Object.assign({ kind, contact: WHO, company: CO }, more || {}));

test('the message with the design PDF: a greeting, one headline, the shade, the contact, the team', () => {
  const o = site('b1'), t = text(o, 'pdf'), L = t.split('\n');
  assert.strictEqual(t, ['Hi Shravan Chaudhary ji,', '', 'Your rooftop solar design is ready! \u2600\uFE0F', '', '\u2705 No shade on the panels on 21 December, 9 am to 3 pm', '',
    'Questions about the design? Rajkumar Chahar (Project Coordinator): 9811100001', '', 'Team ST Green Energy', 'www.stgreenenergy.in'].join('\n'));
  // (his word of 24 Dec, 03:28: "the design is made after the site measurement not before") no message speaks of a
  // draft or of a measurement to come; a plan with measurements pending only does not say "ready"
  const d = text(site(), 'pdf');
  assert.match(d, /\nHere is your rooftop solar design\. \u2600\uFE0F\n/);
  for (const k of ['pdf', 'both', 'video']) for (const rev of [false, true]) assert.ok(!/draft|measure|final sizes/i.test(text(site(), k, { revised: rev })), k);
  assert.ok(L.includes('Questions about the design? Rajkumar Chahar (Project Coordinator): 9811100001'), t);
  assert.deepStrictEqual(L.slice(-3), ['', 'Team ST Green Energy', 'www.stgreenenergy.in']);
  assert.ok(L.length <= 10 && t.length < 260, 'short: ' + L.length + ' lines, ' + t.length + ' characters');
  assert.ok(!/[\u2013\u2014]/.test(t), 'no dash');
  assert.ok(!/units|kWp|kW\b|panels of/.test(t), 'no numbers of the system: they are in the document');
});

test('another text for the video, for both, and for the video that follows', () => {
  const o = site('b1'), pdf = text(o, 'pdf'), video = text(o, 'video'), both = text(o, 'both'), second = text(o, 'video2');
  assert.match(video, /\nHere is the 3D video of your rooftop solar design\. \uD83C\uDFA5\n/);
  assert.ok(both.includes('\uD83C\uDFA5 3D video in the next message') && !pdf.includes('next message') && !video.includes('next message'));
  assert.strictEqual(second, '\uD83C\uDFA5 3D video of your rooftop solar design');
  assert.strictEqual(new Set([pdf, video, both, second]).size, 4);
});

test('a revised design: another text, shorter', () => {
  const o = site('b1'), pdf = text(o, 'pdf'), rev = text(o, 'pdf', { revised: true });
  assert.strictEqual(rev, ['Hi Shravan Chaudhary ji,', '', 'Your revised solar design is attached. \u2705', '', 'Questions? Rajkumar Chahar: 9811100001', '', 'Team ST Green Energy'].join('\n'));
  assert.ok(rev.length < pdf.length - 60, rev.length + ' against ' + pdf.length);
  assert.match(text(o, 'video', { revised: true }), /\nThe 3D video of your revised solar design is attached\. \uD83C\uDFA5\n/);
  assert.match(text(o, 'both', { revised: true }), /attached\. \u2705 The 3D video is in the next message\.\n/);
  assert.strictEqual(text(o, 'video2', { revised: true }), '\uD83C\uDFA5 3D video of your revised rooftop solar design');
});

test('the shade in one line: none, or some with where to read more', () => {
  const clear = site('b1'), tall = site('i3');
  assert.strictEqual(clear.res.shade.decPanels, 0);
  assert.ok(tall.res.shade.decPanels >= 2);
  const a = text(clear, 'pdf'), b = text(tall, 'pdf'), n = tall.res.shade.decPanels + ' of ' + tall.res.count;
  assert.match(a, /\n\u2705 No shade on the panels on 21 December, 9 am to 3 pm\n/);
  assert.ok(b.includes('\n\u26C5 ' + n + ' panels partly shaded on 21 December, 9 am to 3 pm. Details in the document.\n'), b);
  assert.ok(text(tall, 'pdf', { revised: true }).includes('\n\u26C5 ' + n + ' panels partly shaded'), 'a revision says its shade when there is some');
  assert.ok(!/No shade|\u26C5/.test(text(clear, 'pdf', { revised: true })), 'and nothing of it when there is none');
  assert.ok(!/Details in the document/.test(text(tall, 'video')), 'the video alone has no document to point to');
  // with the year worked out, the year's own line
  const year = { days: 0, objects: [], periods: [] };
  assert.match(R.shareText(clear.plan, S, clear.res, year, { kind: 'pdf', contact: WHO, company: CO }), /\n\u2705 No shade on the panels, 9 am to 3 pm, all year\n/);
});

test('the contact and the team: what is not set is left out', () => {
  const o = site('b1');
  assert.match(text(o, 'pdf', { contact: { name: 'Raj', phone: '+91 98111 00001' } }), /\nQuestions about the design\? Raj: 9811100001\n/);
  assert.match(text(o, 'pdf', { contact: { phone: '97626 69501 · 97626 69702' } }), /\nQuestions about the design\? Call 9762669501\n/);
  assert.ok(!/Questions/.test(text(o, 'pdf', { contact: {} })), 'no number, no line');
  assert.ok(text(o, 'pdf', { company: { name: 'Sun Roofs' } }).endsWith('\nTeam Sun Roofs'));
  assert.strictEqual(R.webText('https://www.stgreenenergy.in/'), 'www.stgreenenergy.in');
  assert.strictEqual(R.webText('design.stgreenenergy.in'), 'design.stgreenenergy.in');
  assert.strictEqual(R.phoneText('0562 2850000'), '0562 2850000', 'a number that is not a mobile stays as it was entered');
  o.plan.site.customer = '';
  assert.ok(text(o, 'pdf').startsWith('Hi,\n'));
});
