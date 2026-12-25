/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 4): the colour of every material by its name, linear 0 to 1.
   PROVISIONAL: the numbers of the references for the house, so that everybody sees the same start. */
(function (root) {
  const RP = root.RP || (root.RP = {}); RP.look = RP.look || {};
  const P = (RP.look.palette = {});
  P.C = {
    wall: [0.60, 0.58, 0.535], band: [0.68, 0.665, 0.62], coping: [0.68, 0.665, 0.62], plinth: [0.60, 0.58, 0.535],
    'slab-tiles': [0.47, 0.455, 0.425], 'slab-plain': [0.68, 0.665, 0.62], 'slab-mosaic': [0.66, 0.65, 0.62], 'slab-terracotta': [0.36, 0.20, 0.13],
    civil: [0.40, 0.41, 0.41], door: [0.23, 0.15, 0.10], doorFrame: [0.68, 0.665, 0.62], tankBlack: [0.025, 0.025, 0.028], lid: [0.025, 0.025, 0.028],
    archWhite: [0.44, 0.45, 0.455], archCap: [0.52, 0.53, 0.535], archGrey: [0.20, 0.21, 0.22],
  };
  P.paint = function (key, m) { const c = P.C[key]; if (c && m.color) m.color.setRGB(c[0], c[1], c[2]); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
