/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.18.2, build 159: the message that goes with the design PDF, the video or both (R.shareText): short, in one
   style, another text for each, a shorter one for a revised design; the contact and the team's line.
   6.19.0: in the form of the messages Bharat pasted (24 Dec): each line of a fact or of a file with its own sign; the
   arrester's shadow not named when it is very small; the figures (R.message) in the same form; the customer's number as
   WhatsApp's links take it.
   7.0.0: the shade is the plan's main line, of the whole year, the same in the message, the document and the video (R.clientLine).
   node --test test/share159.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data']) require('../www/js/engine/' + f + '.js');
const { plan: PL, solar: SO, report: R, training: TR, shade: SH } = globalThis.RP;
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

test('the message with the design PDF: a greeting, one headline, the shade, the file, the contact, the team', () => {
  const o = site('b1'), t = text(o, 'pdf'), L = t.split('\n');
  assert.strictEqual(t, ['Hi Shravan Chaudhary ji,', '', 'Your rooftop solar design is ready! \uD83D\uDCD0', '', '\u2600\uFE0F No shade from buildings or trees all year, 9 am to 3 pm', '\uD83D\uDCC4 Design PDF attached', '',
    'Please review it and share your confirmation.', '', 'Questions? Rajkumar Chahar (Project Coordinator): 9811100001', '', 'Team ST Green Energy', 'www.stgreenenergy.in'].join('\n'));
  // (his word of 24 Dec, 03:28: "the design is made after the site measurement not before") no message speaks of a
  // draft or of a measurement to come; a plan with measurements pending only does not say "ready"
  const d = text(site(), 'pdf');
  assert.match(d, /\nHere is your rooftop solar design\. \uD83D\uDCD0\n/);
  for (const k of ['pdf', 'both', 'video']) for (const rev of [false, true]) assert.ok(!/draft|measure|final sizes/i.test(text(site(), k, { revised: rev })), k);
  assert.ok(L.length <= 13 && t.length < 320, 'short: ' + L.length + ' lines, ' + t.length + ' characters');
  assert.ok(!/[\u2013\u2014]/.test(t), 'no dash');
  assert.ok(!/units|kWp|kW\b|panels of/.test(t), 'no numbers of the system: they are in the document');
});

test('another text for the document, for the document with the video, and for the video alone', () => {
  // build 161: the message never goes on the PDF (WhatsApp drops it there). 6.19.0: it says what comes with it
  const o = site('b1'), pdf = text(o, 'pdf'), both = text(o, 'both'), video = text(o, 'video');
  assert.match(video, /\nYour rooftop solar design in 3D is ready! \uD83C\uDFA5\n/);
  assert.ok(!/attached/.test(video), 'the video carries its message itself');
  assert.strictEqual(both, pdf.replace('Design PDF attached', 'Design PDF attached\n\uD83C\uDFA5 3D video attached'));
  assert.strictEqual(new Set([pdf, both, video]).size, 3);
  for (const t of [pdf, both, video]) assert.ok(!t.includes('next message'));
});

test('a revised design: another text, shorter', () => {
  const o = site('b1'), pdf = text(o, 'pdf'), rev = text(o, 'pdf', { revised: true });
  assert.strictEqual(rev, ['Hi Shravan Chaudhary ji,', '', 'Your revised solar design is ready! \uD83D\uDCD0', '', 'Questions? Rajkumar Chahar: 9811100001', '', 'Team ST Green Energy'].join('\n'));
  assert.ok(rev.length < pdf.length / 2, rev.length + ' against ' + pdf.length);
  assert.match(text(o, 'video', { revised: true }), /\nThe 3D video of your revised solar design is ready! \uD83C\uDFA5\n/);
  const both = text(o, 'both', { revised: true });
  assert.ok(both.includes('\n\uD83D\uDCC4 Design PDF attached\n\uD83C\uDFA5 3D video attached\n') && both.length < pdf.length, 'two files: it names them');
});

test('the shade in one line: none, or some with where to read more', () => {
  const clear = site('b1'), tall = site('i3');
  assert.strictEqual(clear.res.shade.decPanels, 0);
  assert.ok(tall.res.shade.decPanels >= 2);
  // (7.0.0: the most panels in shade on any one day, and the days with any: the main line)
  const a = text(clear, 'pdf'), b = text(tall, 'pdf'), L = R.mainLine(tall.plan, S, tall.res), n = 'Up to ' + L.n + ' of ' + tall.res.count;
  assert.ok(L.state === 'shade' && L.n >= tall.res.shade.decPanels, 'the day with the most is not under 21 December');
  assert.match(a, /\n\u2600\uFE0F No shade from buildings or trees all year, 9 am to 3 pm\n/);
  // (28 Dec: and what it takes of the year, where units are known)
  // (and in a message no days and no hours: what throws it and what it takes, the rest is in the document)
  assert.match(b, new RegExp('\\n\u26C5 ' + n + ' panels partly shaded\\. Over the whole day shade takes (\\d+%|less than 1%) of the year\'s units(, most of it [^.]+)?, already counted\\. Details in the PDF\\.\\n'));
  assert.ok(text(tall, 'pdf', { revised: true }).includes('\n\u26C5 ' + n + ' panels partly shaded'), 'a revision says its shade when there is some');
  assert.ok(!/No shade|\u26C5/.test(text(clear, 'pdf', { revised: true })), 'and nothing of it when there is none');
  assert.ok(!/Details in the PDF/.test(text(tall, 'video')), 'the video alone has no document to point to');
  // 7.0.0: one place says it: the document's line, the video's and the message's come from it
  assert.ok(b.includes(R.clientLine(tall.plan, S, tall.res, null).brief) && R.message(tall.plan, S, tall.res, null, {}).includes(R.clientLine(tall.plan, S, tall.res, null).text));
  // without an arrester nothing throws a line on them either
  clear.plan.la = [];
  const bare = R.evaluate(clear.plan, S); R.shadeOf(clear.plan, S, bare);
  if (!(bare.W.rods || []).length) assert.strictEqual(R.clientLine(clear.plan, S, bare, null).text, 'Shadow-free all year, 9 am to 3 pm');
});

/* Bharat, 24 Dec, 22:08: "in the text don't write about the la shadow if it's like very small shadow" */
test('the arrester\'s shadow in a message: not named when it is very small, named when it is not', async () => {
  const o = site('b1'), y = await SH.yearShade(o.res.W, o.res.tables, S, {});
  for (const x of y.objects) x.name = R.shadeName(o.res.W, o.res.tables, x.id);
  const line = y.objects.find((x) => x.thin);
  assert.ok(line && !y.days, 'the sample house: the arrester\'s line and nothing else');
  assert.ok(R.thinShare(y, S) > 0 && R.thinShare(y, S) < 0.05, 'a small part of the year: ' + R.thinShare(y, S));
  // the person at work still reads it; the customer reads that no building and no tree shades the panels
  assert.match(R.yearLine(y, S).text, /arrester's thin shadow line/);
  assert.strictEqual(R.yearLine(y, S, true).text, 'No shade from buildings or trees, 9 am to 3 pm, all year');
  for (const kind of ['pdf', 'both', 'video']) {
    const t = R.shareText(o.plan, S, o.res, y, { kind, contact: WHO, company: CO });
    assert.ok(!/arrester|lightning|thin/i.test(t) && t.includes('\u2600\uFE0F No shade from buildings or trees'), t);
  }
  assert.ok(!/arrester|thin/i.test(R.message(o.plan, S, o.res, y, {})), 'nor in the message with the figures');
  // a wide line that crosses every panel for hours, every day, is told to the customer too
  const wide = { n: 6, days: 0, periods: [], objects: [Object.assign({}, line, { panels: 6, minutes: 240, days: 365 })] };
  assert.ok(R.thinShare(wide, S) > 0.05, String(R.thinShare(wide, S)));
  assert.match(R.yearLine(wide, S, true).text, /^Only the lightning arrester's thin shadow line, /);
});

test('the figures as a message: a headline, a line a fact, each with its sign', () => {
  const o = site('b1'), t = R.message(o.plan, S, o.res, null, { contact: WHO, company: CO }), L = t.split('\n');
  assert.deepStrictEqual(L.slice(0, 4), ['Hi Shravan Chaudhary ji,', '', 'Your rooftop solar design in brief: \uD83D\uDCD0', '']);
  for (const [sign, name] of [['\u26A1', 'System: '], ['\uD83C\uDFD7\uFE0F', 'Structure: '], ['\uD83D\uDCCF', 'Panel height: '], ['\u2600\uFE0F', 'No shade from buildings or trees all year'], ['\uD83D\uDCA1', 'Generation: about ']]) assert.ok(L.some((l) => l.startsWith(sign + ' ' + name)), name + t);
  assert.ok(L.find((l) => l.includes('units a year')).endsWith('*') && L.some((l) => /^\*Indicative estimate: 1,310 units per kW a year/.test(l)), 'units a year always with the estimate note');
  assert.deepStrictEqual(L.slice(-4), ['Questions? Rajkumar Chahar (Project Coordinator): 9811100001', '', 'Team ST Green Energy', 'www.stgreenenergy.in']);
  assert.ok(!/draft|to be measured/i.test(R.message(site().plan, S, site().res, null, {})), 'no word of a draft');
  assert.ok(!/[\u2013\u2014]/.test(t));
});

/* Bharat, 24 Dec, 22:08: "it's not opening the chat of the number put in for the plan": the number as wa.me takes it */
test('the customer\'s mobile as WhatsApp\'s links take it', () => {
  for (const t of ['98765 43210', '9876543210', '098765 43210', '+91 98765 43210', '+91-98765-43210', '91 98765 43210', '0091 98765 43210', '0562 2850000, 98765 43210', '98765 43210 / 97626 69702']) assert.strictEqual(R.waNumber(t), '919876543210', t);
  for (const t of ['', null, '12345', '0562 2850000', '1234567890', '98765 4321', 'no number']) assert.strictEqual(R.waNumber(t), '', String(t));
  assert.strictEqual(R.waNumber('+971 50 123 4567'), '971501234567', 'a number of another country, with its +');
  assert.strictEqual(R.waShow('919876543210'), '98765 43210');
  assert.strictEqual(R.waShow('971501234567'), '+971501234567');
});

test('the contact and the team: what is not set is left out', () => {
  const o = site('b1');
  assert.match(text(o, 'pdf', { contact: { name: 'Raj', phone: '+91 98111 00001' } }), /\nQuestions\? Raj: 9811100001\n/);
  assert.match(text(o, 'pdf', { contact: { phone: '97626 69501 · 97626 69702' } }), /\nQuestions\? Call 9762669501\n/);
  assert.ok(!/Questions/.test(text(o, 'pdf', { contact: {} })), 'no number, no line');
  assert.ok(text(o, 'pdf', { company: { name: 'Sun Roofs' } }).endsWith('\nTeam Sun Roofs'));
  assert.strictEqual(R.webText('https://www.stgreenenergy.in/'), 'www.stgreenenergy.in');
  assert.strictEqual(R.webText('design.stgreenenergy.in'), 'design.stgreenenergy.in');
  assert.strictEqual(R.phoneText('0562 2850000'), '0562 2850000', 'a number that is not a mobile stays as it was entered');
  o.plan.site.customer = '';
  assert.ok(text(o, 'pdf').startsWith('Hi,\n'));
});
