/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the customer's page as Bharat asked for it on 27 Dec 2026: the equipment without sizes in mm and with its anchoring, nothing that says something will be
   measured or verified later, four steps with a line that fills as the page is scrolled, a longer stay at Position on the roof. The design is one sent by 6.20
   (test/fixtures/design-v1.json) with a list of what was not measured and the five steps of before in it: a link already sent. */
const fs = require('fs'), path = require('path');
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok, BASE } = KIT, d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'design-v1.json'), 'utf8')), D = d.design || d;
  D.todo = ['Parapet height', 'Size of the staircase room'];
  await p.route('**/sample.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(D) }));
  await p.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=sample');
  await p.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('gone'), null, { timeout: 90000 }); await wait(600);
  ok('a design sent before opens', await p.evaluate(() => document.body.classList.contains('ready') && RP.stage.parts.length >= 6));
  const words = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  ok('nothing on the page says that something will be measured or verified later, and no Draft', !/draft|to be measured|verified on site|before installation|pending/i.test(words), (words.match(/.{30}(draft|to be measured|verified|before installation|pending).{30}/i) || [])[0]);
  const rows = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-part=equipment] .rows > div')].map((e) => [e.querySelector('dt').textContent, e.querySelector('dd').innerText.replace(/\s+/g, ' ')])));
  ok('Equipment: the panels by quantity, make and wattage only', /^\d+ × \S+ \d+ W$/.test(rows['Solar panels']), rows);
  ok('the structure with its height in feet, and how it is anchored; no size in mm, no column bases', / 6 × 8 ft$/.test(rows.Structure) && rows.Anchoring === 'Chemical anchoring' && !('Column bases' in rows) && !/mm/.test(JSON.stringify(rows)), rows);

  // the steps: four, and their line
  const steps = () => p.evaluate(() => [...document.querySelectorAll('.steps li')].map((e) => ({ t: e.innerText.replace(/\s+/g, ' ').trim(), on: e.classList.contains('on'), f: e.querySelector('.way') ? Number(e.querySelector('.way').style.getPropertyValue('--f') || 0) : null })));
  const s0 = await steps();
  ok('four steps, the last says only Switch-on', s0.length === 4 && s0[3].t === 'Switch-on', s0.map((x) => x.t));
  // the reading line of the page brought to a place of the list: 0 the first number, 1 the last
  const to = async (k) => { await p.evaluate((q) => { const l = document.querySelector('.steps'), mid = (e) => e.getBoundingClientRect().top + 11.5, a = mid(l.firstElementChild), z = mid(l.lastElementChild); window.scrollTo(0, window.scrollY + a + (z - a) * q - window.innerHeight * 0.62); }, k); await wait(320); return steps(); };
  const a = await to(-0.1), b = await to(0.5), c = await to(1.05), e = await to(0.5), f = await to(-0.1);
  const lit = (s) => s.filter((x) => x.on).length, fill = (s) => s.reduce((m, x) => m + (x.f || 0), 0);
  ok('scrolled down, the line fills and each number lights when the line reaches it', lit(a) === 0 && fill(a) === 0 && lit(b) >= 2 && lit(b) < 4 && fill(b) > 0.9 && fill(b) < 2.5 && lit(c) === 4 && fill(c) === 3, [a, b, c].map((s) => [lit(s), fill(s)]));
  ok('scrolled up again, it goes back', lit(e) === lit(b) && Math.abs(fill(e) - fill(b)) < 0.05 && lit(f) === 0 && fill(f) === 0, [e, f].map((s) => [lit(s), fill(s)]));

  // Position on the roof: the words and the view stay longer
  const h = await p.evaluate(async () => { const A = RP.page.anchors(), out = []; for (const k of [0, 0.2, 0.4, 0.5]) { window.scrollTo(0, A[1] + (A[2] - A[1]) * k); await new Promise((r) => setTimeout(r, 60)); out.push([Number(RP.page.placeOf(window.scrollY).toFixed(2)), Math.round(document.querySelector('[data-part=position] h2').getBoundingClientRect().top)]); } return { out, way: (A[2] - A[1]) / (A[4] - A[3]), top: Math.round(document.querySelector('#stage').getBoundingClientRect().bottom) }; });
  ok('Position on the roof is longer to scroll than another part, and for half of it the view and its words stand', h.way > 1.5 && h.out.every((x) => x[0] === 1) && Math.max(...h.out.map((x) => x[1])) - Math.min(...h.out.map((x) => x[1])) <= 2 && h.out[0][1] >= h.top, h);

  // the raised structure: a staircase headroom of ours with a tank on it stands between the camera and the table (one on each side of it: test/fixtures/design-headroom.json)
  const H = fs.readFileSync(path.join(__dirname, '..', '..', 'fixtures', 'design-headroom.json'), 'utf8');
  await p.unroute('**/sample.json'); await p.route('**/sample.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: H }));
  await p.goto(BASE.replace(/[^/]*$/, '') + 'design.html?c=sample');
  await p.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 90000 }); await wait(500);
  // (asked until the page has got there: on the build machine a scroll takes a while to reach the view)
  const IDS = ['hr0', 'tk0', 'hr2', 'tk2'], see = async (part) => {
    let o = null;
    for (let n = 0; n < 40; n++) {
      o = await p.evaluate(([k, ids]) => {
        window.scrollTo(0, RP.page.anchors()[RP.stage.parts.indexOf(k)]); RP.stage.rest(); RP.stage.rest();
        const o = {}; for (const id of ids) { let v = 0; RP.scene.group('b:' + id).traverse((x) => { if (x.isMesh) for (const m of [].concat(x.material)) v = Math.max(v, m.opacity); }); o[id] = Math.round(v * 100) / 100; }
        return o;
      }, [part, IDS]);
      const clear = Object.values(o).filter((v) => v < 0.2).length;
      if (part === 'structure' ? clear === 2 : clear === 0) break;
      await wait(150);
    }
    return o;
  };
  const st = await see('structure'), po = await see('position'), su = await see('sun'), back = await see('structure'), clear = Object.keys(st).filter((k) => st[k] < 0.2);
  ok('Raised structure: the staircase headroom before it and the tank on it are clear there, the one behind it is not; everything is solid again in the other parts', clear.length === 2 && clear[0].slice(2) === clear[1].slice(2) && Object.values(st).filter((v) => v === 1).length === 2 && Object.values(po).concat(Object.values(su)).every((v) => v === 1) && JSON.stringify(back) === JSON.stringify(st), { st, po, su, back });
};
module.exports = { name: 'page700', seconds: 60, flow };
