/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper: the trade icons the family does not have, drawn on its grid: 24 x 24, 2 px margin, 2 px stroke,
   rounded ends. Each: s = stroked path, f = filled shapes (circles as [cx, cy, r], or a path). Used by the icon sheet
   and by the mock screens. */
(function (root) {
  const TRADE = {
    // the table's steel from the side: the rafter on its two columns, a base plate under each
    structure: { s: 'M3.5 15.2l17-7.4M7.5 13.6V20M16.5 9.6V20M5.5 20h4M14.5 20h4' },
    // irradiance over the roof: dots that grow toward the sunniest corner
    irradiance: { c: [[6, 18, 0.9], [12, 18, 1.3], [18, 18, 1.75], [6, 12, 1.3], [12, 12, 1.75], [18, 12, 2.15], [6, 6, 1.75], [12, 6, 2.15], [18, 6, 2.6]] },
    // the lightning arrester: its rod on a base, the air terminal's three points
    arrester: { s: 'M12 20V3.5M12 8.5L8.5 5M12 8.5L15.5 5M8 20h8' },
    // the sun's path over the horizon, the sun on it
    sunpath: { s: 'M3 18.5h18M4.5 18.5a7.5 9 0 0 1 15 0', c: [[16.3, 11.1, 2.6]] },
    // a keep-out area: hatched
    keepout: { s: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4.6 12.4l7.8-7.8M5.2 18.8L18.8 5.2M11.6 19.4l7.8-7.8' },
    // the plan view: the roof from above, the mumty in its corner
    plan: { s: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 13h6a1 1 0 0 1 1 1v6' },
    // a table of panels from above: two rows
    table: { s: 'M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 12h18M9 6v12M15 6v12' },
  };
  const svg = (name, size, color) => {
    const t = TRADE[name], c = color || 'currentColor';
    return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" class="tic">' +
      (t.s ? '<path d="' + t.s + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
      (t.c || []).map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + c + '"/>').join('') + '</svg>';
  };
  const api = { TRADE, svg };
  if (typeof module !== 'undefined') module.exports = api; else root.TRADE_ICONS = api;
})(typeof window !== 'undefined' ? window : globalThis);
