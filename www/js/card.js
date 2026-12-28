/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: one layout for every card in the tray (Bharat, 27 Dec 2026: "Use the same layout on every card: house, staircase headroom, tables, tank, neighbours and the rest").
   The order is written down here and nowhere else; the cards of build.js and solarui.js give their cells by the names below and RP.card.draw sets them.

   Head      the picture of the thing, its name, what it stands on with its size (or what is wrong with it, in red), the cross
   size      Size: length, width, height, as the tape gives them; a tank: diameter, height, capacity; a table: its sets and its panels
   pos       Position: from two walls, the rotation; a table: its civil blocks from two walls, its azimuth
   height    Height: what carries it: a stand, the floor, the parapet or the wall it is fixed to, the height above its base; a table: its columns, its panel edges
   options   Options: what only this kind has. A second part of the thing (the pipe of a tank, the shade over a duct) has a heading of its own after them
   look      Appearance
   more      More: the outline
   Actions   Rotate, Move, Duplicate, Delete, in this order: in the bar on the model beside the thing (adding.js). What has no bar there (the house, which fills the view, and the
             lightning arrester) has its actions at the end of its card */
(function (root) {
  const RP = root.RP, { h, icon, ic } = RP.ui;
  const C = (RP.card = {});
  C.ORDER = [['size', 'Size'], ['pos', 'Position'], ['height', 'Height'], ['options', 'Options'], ['look', 'Appearance'], ['more', 'More']];
  C.ACTIONS = ['turn90', 'move', 'copy', 'delete'];

  /* one number or choice: its name, its value (a text, or an element), what a tap does */
  C.cell = (label, value, run, cls, key) => h('button', { class: 'cd' + (cls ? ' ' + cls : ''), data: key ? { cell: key } : {}, onclick: run }, h('small', { text: label }), typeof value === 'string' ? h('b', { text: value }) : value);
  /* up to three cells in one line; label: one line over them (the roof inside the parapet, the walls) */
  C.line = (key, cells, label) => { const l = (cells || []).filter(Boolean); return l.length ? h('div', { class: 'tri' + (l.length === 3 ? '' : ' n' + l.length), data: { row: key } }, label ? h('small', { class: 'trl', text: label }) : null, l) : null; };
  const lines = (key, cells) => { const l = cells.filter(Boolean), out = []; for (let i = 0; i < l.length; ) { const n = l.length - i === 4 ? 2 : 3; out.push(C.line(key, l.slice(i, i + n))); i += n; } return out; };
  // note: at the right end of the line, what the numbers under it are measured to
  C.title = (text, key, note) => h('div', { class: 'cdsec', data: key ? { sec: key } : {} }, text, note ? h('small', { text: note }) : null);
  const isRow = (x) => x && x.nodeType && (x.classList.contains('tri') || x.classList.contains('wide') || x.classList.contains('sv-row'));

  /* o: { pic (an element), name, line, tone: 'red' (it does not fit) or 'amb' (a warning) } */
  C.head = (t, o) => {
    const el = h('div', { class: 'selhead' }, o.pic, h('div', { class: 'm' }, h('b', { text: o.name }), h('span', { class: o.tone || '', text: o.line })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => RP.app.select(null) }));
    t.appendChild(el);
    return el;
  };
  /* parts: { size, pos, height, options, look, more }, each a list of cells (Position and Height stand side by side, up to three in a line; a row or a wide cell keeps its own line) or of parts
     with a name of their own, { title, key, cells }. notes: { pos: 'Civil blocks from the walls' } */
  C.draw = (t, parts) => {
    const out = [];
    for (const [key, name] of C.ORDER) {
      const all = [].concat(parts[key] || []).filter(Boolean), own = all.filter((x) => x.cells), cells = all.filter((x) => !x.cells);
      if (cells.length) {
        out.push(C.title(name, key, parts.notes && parts.notes[key]));
        if (key === 'pos' || key === 'height') { const side = cells.filter((x) => !isRow(x)); out.push(...cells.filter(isRow), ...lines(key, side)); } else out.push(...cells);
      }
      for (const g of own) { const l = g.cells.filter(Boolean); if (l.length) out.push(C.title(g.title, g.key), ...l); }
    }
    t.appendChild(h('div', { class: 'cards' }, out));
  };
  /* the actions of what has no bar on the model: [[icon, words, run, key]] */
  C.acts = (t, list) => { const l = list.filter(Boolean); if (l.length) t.appendChild(h('div', { class: 'row acts2' }, l.map(([i, text, run, key]) => h('button', { class: 'chip', data: { act: key }, onclick: run }, ic(i, 16), text)))); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
