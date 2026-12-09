/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.7: the inverters we fit, with their size (Bharat, 9 Dec: "the sizes of inverter in ongrid of company's polycab,
   sungrow, havells, luminous, deye, waaree, and also hybrid too deye, vtac, cellchronic, sukam, and the default").
   W × H × D in mm as the inverter hangs on a wall (W across, H up, D out from the wall), and its weight, from the
   makers' datasheets and sellers' pages read on 9 Dec 2026 (src). A size not found is null: the Electrical layout
   then asks for it (6.8). Single phase, the sizes a house takes. The default of each kind is the brand the Quote
   Maker lists first (Havells on-grid, Deye hybrid): an assumption until Bharat names it. */
(function (root) {
  const RP = root.RP || (root.RP = {});

  const INVERTERS = [
    // on-grid
    { id: 'havells-3', make: 'Havells', model: 'Enviro GTi 3000 NG', type: 'ongrid', kw: 3, W: 321, H: 260.5, D: 131.5, kg: 6.3, src: 'Havells datasheet, Enviro GTi 1.1 to 4 kW single phase; Moglix, 6.3 kg' },
    { id: 'havells-5', make: 'Havells', model: 'Enviro GTi 5000 D', type: 'ongrid', kw: 5, W: null, H: null, D: null, kg: null, src: 'Size not found on the pages read' },
    { id: 'polycab-3', make: 'Polycab', model: 'PSIS-3K', type: 'ongrid', kw: 3, W: 277, H: 243, D: 130, kg: 4.96, src: 'Polycab datasheet, grid tie 2 to 6 kW (the smaller case); L&T SuFin, 4.96 kg' },
    { id: 'polycab-5', make: 'Polycab', model: 'PSIS-5K', type: 'ongrid', kw: 5, W: 350, H: 347, D: 137, kg: 8.5, src: 'Polycab datasheet, grid tie 2 to 6 kW: the larger case, taken for 5 kW (to confirm)' },
    { id: 'sungrow-3', make: 'Sungrow', model: 'SG3.0RS-S', type: 'ongrid', kw: 3, W: 320, H: 225, D: 120, kg: 6, src: 'Sungrow datasheet SG2.0 to 3.0RS-S' },
    { id: 'sungrow-5', make: 'Sungrow', model: 'SG5.0RS', type: 'ongrid', kw: 5, W: 410, H: 270, D: 150, kg: 10, src: 'Sungrow datasheet SG3.0 to 6.0RS' },
    { id: 'luminous-3', make: 'Luminous', model: 'NXI 130', type: 'ongrid', kw: 3, W: 310, H: 373, D: 160, kg: 7.7, src: 'Luminous catalogue; L&T SuFin' },
    { id: 'luminous-5', make: 'Luminous', model: 'NXI 150', type: 'ongrid', kw: 5, W: 310, H: 543, D: 160, kg: 8.9, src: 'L&T SuFin (the older Luminous catalogue gives 11.5 kg)' },
    { id: 'deye-5', make: 'Deye', model: 'SUN-5K-G04', type: 'ongrid', kw: 5, W: 330, H: 323, D: 190, kg: 8, src: 'Deye datasheet SUN-3.6 to 6K-G04 (one case for 3.6 to 6 kW)' },
    { id: 'waaree-3', make: 'Waaree', model: 'W1-3K-G3', type: 'ongrid', kw: 3, W: 321, H: 260.5, D: 131.5, kg: 6.3, src: 'Waaree W1 single phase 1 to 3 kW (ENF listing)' },
    // hybrid
    { id: 'deye-h5', make: 'Deye', model: 'SUN-5K-SG04LP1', type: 'hybrid', kw: 5, W: 330, H: 433, D: 229, kg: null, src: 'Deye datasheet SUN-3 to 6K-SG04LP1 (cabinet size; weight not clear on the page read)' },
    { id: 'vtac-h5', make: 'V-TAC', model: 'VT-6607105 (5 kW)', type: 'hybrid', kw: 5, W: 370, H: 513, D: 192, kg: 17, src: 'Sellers\' pages (513 × 370 × 192, 17 kg): which side is up is not stated, taken as the usual upright wall case' },
    { id: 'cellcronic-h5', make: 'Cellcronic', model: 'Ultra Pro 5 kW-48V', type: 'hybrid', kw: 5, W: 303, H: 505, D: 135, kg: 14.5, ip: 'IP20: indoors only', src: 'Cellcronic brochure' },
    { id: 'sukam-h5', make: 'Su-Kam', model: 'Hybrid 5 kW', type: 'hybrid', kw: 5, W: null, H: null, D: null, kg: null, src: 'Size not found on the pages read' },
  ];
  const DEFAULT = { ongrid: 'Havells', hybrid: 'Deye' };
  const TYPES = { ongrid: 'On-grid', hybrid: 'Hybrid' };

  const byId = (id) => INVERTERS.find((x) => x.id === id) || null;
  /* the model for a system of kw (the panels' kWp): of the brand asked (else the default brand), the smallest
     whose AC size is at least the panels' kWp over 1.25 (DC to AC up to 1.25: an assumption, open point 125), else
     the biggest of that brand */
  const DC_AC = 1.25;
  function pick(type, kw, make) {
    const t = TYPES[type] ? type : 'ongrid', mk = String(make || DEFAULT[t]).toLowerCase();
    const list = INVERTERS.filter((x) => x.type === t && x.make.toLowerCase() === mk).sort((a, b) => a.kw - b.kw);
    if (!list.length) return null;
    return list.find((x) => x.kw >= (kw || 0) / DC_AC - 0.01) || list[list.length - 1];
  }
  const makes = (type) => [...new Set(INVERTERS.filter((x) => x.type === type).map((x) => x.make))];
  const sizeText = (x) => (x && x.W ? Math.round(x.W) + ' × ' + Math.round(x.H) + ' × ' + Math.round(x.D) + ' mm' : 'Size to measure');

  RP.equip = { INVERTERS, DEFAULT, TYPES, DC_AC, byId, pick, makes, sizeText };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.equip;
})(typeof globalThis !== 'undefined' ? globalThis : this);
