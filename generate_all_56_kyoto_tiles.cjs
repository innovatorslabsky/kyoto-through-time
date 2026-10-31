const fs = require('fs');
const { PNG } = require('pngjs');
const { Canvas, C, iso, createBaseTile } = require('./build_kyoto_pack.cjs');

const BUILDERS = {};

// Helper: standard Kyoto building with base, walls, and curved roof
function makeKyotoBuilding(options = {}) {
  const c = new Canvas(createBaseTile());
  const u0 = options.u0 || 0.24;
  const v0 = options.v0 || 0.24;
  const u1 = options.u1 || 0.76;
  const v1 = options.v1 || 0.76;
  const zH = options.zH || 28;
  const zR = options.zR || 48;

  c.drawShadow(u0 - 0.04, v0 - 0.04, u1 + 0.04, v1 + 0.04);
  c.drawPlinth(u0, v0, u1, v1, options.plinthH || 4);
  
  c.drawWallPrism(u0 + 0.02, v0 + 0.02, u1 - 0.02, v1 - 0.02, options.plinthH || 4, zH, {
    lit: options.wallLit || C.plasterLit,
    shadow: options.wallShd || C.plasterMid,
    timberLit: options.timberLit || C.woodMid,
    timberShd: options.timberShd || C.woodDark
  });

  if (options.hasShoji !== false) {
    c.drawShojiLattice(u0 + 0.04, (u0 + u1) / 2 - 0.02, v1 - 0.02, (options.plinthH || 4) + 2, zH - 4, options.shojiCols || 3);
  }

  if (options.norenColor) {
    c.drawNoren((u0 + u1) / 2 + 0.02, u1 - 0.04, v1 - 0.02, zH - 4, (options.plinthH || 4) + 12, options.norenColor);
  }

  if (options.twoStory) {
    c.drawShojiLattice(u0 + 0.06, u1 - 0.06, v1 - 0.02, zH * 0.55, zH - 2, 4);
    c.drawKyotoRoof(u0 - 0.01, v0 - 0.01, u1 + 0.01, v1 + 0.01, zH * 0.5, zH * 0.54, { overhang: 0.03, hip: false });
  }

  c.drawKyotoRoof(u0 - 0.02, v0 - 0.02, u1 + 0.02, v1 + 0.02, zH + (options.plinthH || 4) + 2, zR + (options.plinthH || 4), {
    overhang: options.roofOverhang || 0.07,
    hip: options.hip !== false,
    tileLit: options.tileLit || C.kawaraLit,
    tileShd: options.tileShd || C.kawaraShd
  });

  if (options.decor) {
    options.decor(c);
  }

  return c.png;
}

// B01: Machiya Townhouse
BUILDERS['b01_cottage_red'] = () => makeKyotoBuilding({
  twoStory: true, norenColor: C.indigoNoren, zH: 32, zR: 52,
  decor: (c) => {
    const s = iso(0.62, 0.76, 0);
    c.setPixel(s.x, s.y + 3, C.stoneLit); c.setPixel(s.x + 1, s.y + 3, C.stoneMid);
  }
});

// B02: Chaya Tea House
BUILDERS['b02_tudor_inn'] = () => makeKyotoBuilding({
  norenColor: C.vermilionLit, zH: 28, zR: 48,
  decor: (c) => {
    // Red felt tea bench
    const b0 = iso(0.14, 0.74, 0); const b1 = iso(0.28, 0.74, 0);
    const b2 = iso(0.28, 0.84, 0); const b3 = iso(0.14, 0.84, 0);
    c.fillPoly([{ x: b3.x, y: b3.y - 4 }, { x: b2.x, y: b2.y - 4 }, { x: b1.x, y: b1.y - 4 }, { x: b0.x, y: b0.y - 4 }], C.vermilionLit, C.outline);
    c.drawLantern(0.48, 0.80, 26, 'paper');
    c.drawLantern(0.72, 0.80, 26, 'paper');
    c.drawSakuraTree(0.86, 0.30, 0);
  }
});

// B03: Swordsmith Forge
BUILDERS['b03_blacksmith_forge'] = () => makeKyotoBuilding({
  wallLit: C.earthLit, wallShd: C.earthMid, zH: 26, zR: 46,
  decor: (c) => {
    // Furnace chimney
    const ch = iso(0.68, 0.35, 4);
    c.fillPoly([{ x: ch.x - 3, y: ch.y - 32 }, { x: ch.x + 3, y: ch.y - 32 }, { x: ch.x + 3, y: ch.y }, { x: ch.x - 3, y: ch.y }], C.stoneLit, C.outline);
    // Anvil & water trough
    const an = iso(0.42, 0.62, 4);
    c.fillPoly([{ x: an.x - 2, y: an.y - 6 }, { x: an.x + 2, y: an.y - 6 }, { x: an.x + 2, y: an.y - 2 }, { x: an.x - 2, y: an.y - 2 }], C.stoneDark, C.outline);
    c.drawLine(an.x - 4, an.y - 8, an.x + 4, an.y - 5, C.stoneHi); // blade
    const tr = iso(0.30, 0.68, 4);
    c.fillPoly([{ x: tr.x - 4, y: tr.y - 4 }, { x: tr.x + 4, y: tr.y - 4 }, { x: tr.x + 4, y: tr.y }, { x: tr.x - 4, y: tr.y }], C.woodMid, C.outline);
    c.setPixel(tr.x, tr.y - 2, C.waterLit);
  }
});

// B04: Kyoto Watermill
BUILDERS['b04_windmill'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 26, zR: 46,
  decor: (c) => {
    c.drawWaterwheel(0.76, 0.48, 14, 11);
  }
});

// B05: Riverside Watermill
BUILDERS['b05_watermill'] = () => {
  const png = createBaseTile();
  const c = new Canvas(png);
  // Canal water along front
  for (let u = 0; u <= 1.0; u += 0.05) {
    const p = iso(u, 0.84, 0);
    for (let dy = 0; dy < 14; dy++) c.setPixel(p.x, p.y + dy, (dy % 2 === 0) ? C.waterLit : C.waterMid);
  }
  c.drawShadow(0.18, 0.18, 0.74, 0.74);
  c.drawPlinth(0.22, 0.22, 0.72, 0.72, 5);
  c.drawWallPrism(0.24, 0.24, 0.70, 0.70, 5, 26, { lit: C.woodLit, shadow: C.woodMid });
  c.drawKyotoRoof(0.20, 0.20, 0.74, 0.74, 30, 48, { hip: true });
  c.drawWaterwheel(0.74, 0.48, 14, 11);
  return c.png;
};

// B06: Wagashi Sweets Shop
BUILDERS['b06_bakery'] = () => makeKyotoBuilding({
  norenColor: { r: 236, g: 120, b: 160 }, zH: 28, zR: 48,
  decor: (c) => {
    // Dango table
    const tb = iso(0.38, 0.80, 0);
    c.fillPoly([{ x: tb.x - 5, y: tb.y - 6 }, { x: tb.x + 5, y: tb.y - 6 }, { x: tb.x + 5, y: tb.y - 2 }, { x: tb.x - 5, y: tb.y - 2 }], C.vermilionLit, C.outline);
    c.setPixel(tb.x - 2, tb.y - 7, C.sakuraLit);
    c.setPixel(tb.x, tb.y - 7, C.shojiLit);
    c.setPixel(tb.x + 2, tb.y - 7, C.bambooLit);
  }
});

// B07: Kampo Herbal Shop
BUILDERS['b07_apothecary'] = () => makeKyotoBuilding({
  norenColor: { r: 48, g: 110, b: 64 }, zH: 28, zR: 48,
  decor: (c) => {
    for (let i = 0; i < 4; i++) {
      const hp = iso(0.30 + i * 0.10, 0.75, 27);
      c.drawLine(hp.x, hp.y, hp.x, hp.y + 4, C.bambooShd);
      c.setPixel(hp.x, hp.y + 5, C.bambooHi);
    }
  }
});

// B08: Hinomi Fire Watchtower
BUILDERS['b08_watchtower'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.3, 0.3, 0.7, 0.7);
  c.drawPlinth(0.32, 0.32, 0.68, 0.68, 4);
  const l0 = iso(0.34, 0.34, 4); const l1 = iso(0.66, 0.34, 4);
  const l2 = iso(0.66, 0.66, 4); const l3 = iso(0.34, 0.66, 4);
  const t0 = iso(0.38, 0.38, 48); const t1 = iso(0.62, 0.38, 48);
  const t2 = iso(0.62, 0.62, 48); const t3 = iso(0.38, 0.62, 48);
  c.drawLine(l0.x, l0.y, t0.x, t0.y, C.woodLit);
  c.drawLine(l1.x, l1.y, t1.x, t1.y, C.woodShd);
  c.drawLine(l2.x, l2.y, t2.x, t2.y, C.woodShd);
  c.drawLine(l3.x, l3.y, t3.x, t3.y, C.woodLit);
  c.fillPoly([t3, t2, t1, t0], C.woodMid, C.outline);
  const bp = iso(0.50, 0.50, 52);
  c.fillPoly([{ x: bp.x - 2, y: bp.y - 4 }, { x: bp.x + 2, y: bp.y - 4 }, { x: bp.x + 3, y: bp.y }, { x: bp.x - 3, y: bp.y }], C.goldLit, C.outline);
  c.drawKyotoRoof(0.35, 0.35, 0.65, 0.65, 54, 66, { hip: true, overhang: 0.05 });
  return c.png;
};

// B09: Buddhist Temple
BUILDERS['b09_chapel'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.18, 0.18, 0.82, 0.82);
  c.drawPlinth(0.20, 0.20, 0.80, 0.80, 6);
  c.drawWallPrism(0.24, 0.24, 0.76, 0.76, 6, 32, {
    lit: C.plasterLit, shadow: C.plasterMid, timberLit: C.vermilionLit, timberShd: C.vermilionMid
  });
  c.drawShojiLattice(0.28, 0.72, 0.76, 8, 28, 5);
  c.drawKyotoRoof(0.20, 0.20, 0.80, 0.80, 24, 30, { overhang: 0.08, hip: true });
  c.drawWallPrism(0.30, 0.30, 0.70, 0.70, 30, 14, { lit: C.vermilionLit, shadow: C.vermilionMid });
  c.drawKyotoRoof(0.24, 0.24, 0.76, 0.76, 44, 64, { overhang: 0.09, hip: true });
  const peak = iso(0.50, 0.50, 65);
  c.setPixel(peak.x, peak.y - 1, C.goldHi); c.setPixel(peak.x, peak.y - 2, C.goldLit);
  const ib = iso(0.50, 0.86, 0);
  c.setPixel(ib.x, ib.y - 4, C.stoneDark); c.setPixel(ib.x, ib.y - 5, C.stoneMid);
  c.drawLantern(0.22, 0.86, 0, 'stone');
  c.drawLantern(0.78, 0.86, 0, 'stone');
  return c.png;
};

// B10: Shinto Shrine
BUILDERS['b10_wizard_tower'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.20, 0.20, 0.80, 0.80);
  c.drawPlinth(0.28, 0.24, 0.72, 0.68, 5);
  c.drawWallPrism(0.30, 0.26, 0.70, 0.66, 5, 26, {
    lit: C.woodLit, shadow: C.woodMid, timberLit: C.vermilionLit, timberShd: C.vermilionMid
  });
  c.drawKyotoRoof(0.26, 0.22, 0.74, 0.70, 30, 48, { overhang: 0.08, hip: true });
  c.drawTorii(0.50, 0.86, 0, 1.15);
  c.drawLantern(0.32, 0.88, 0, 'stone');
  c.drawLantern(0.68, 0.88, 0, 'stone');
  return c.png;
};

// B11: Miyadaiku Workshop (Carpenter)
BUILDERS['b11_carpenter_sawmill'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, zH: 26, zR: 44,
  decor: (c) => {
    // Stacks of lumber logs
    for (let i = 0; i < 3; i++) {
      const lp = iso(0.22, 0.82 + i * 0.04, 0);
      c.drawLine(lp.x - 6, lp.y - 2, lp.x + 6, lp.y + 4, C.woodHi);
    }
    // Sawhorse
    const sh = iso(0.74, 0.74, 0);
    c.drawLine(sh.x, sh.y, sh.x - 3, sh.y - 5, C.woodMid);
    c.drawLine(sh.x, sh.y, sh.x + 3, sh.y - 5, C.woodMid);
  }
});

// B12: Merchant Machiya
BUILDERS['b12_general_store'] = () => makeKyotoBuilding({
  twoStory: true, norenColor: { r: 180, g: 60, b: 30 }, zH: 32, zR: 52,
  decor: (c) => {
    // Rice sacks & barrels
    c.drawBarrel(0.26, 0.80, 0);
    c.drawBarrel(0.34, 0.82, 0);
    // Kanban shop sign
    const kb = iso(0.48, 0.76, 20);
    c.fillPoly([{ x: kb.x - 2, y: kb.y - 8 }, { x: kb.x + 2, y: kb.y - 8 }, { x: kb.x + 2, y: kb.y }, { x: kb.x - 2, y: kb.y }], C.woodMid, C.outline);
  }
});

// B13: Yakitori Shop
BUILDERS['b13_barn_silo'] = () => makeKyotoBuilding({
  norenColor: C.vermilionLit, zH: 26, zR: 46,
  decor: (c) => {
    c.drawLantern(0.44, 0.78, 24, 'paper');
    c.drawLantern(0.68, 0.78, 24, 'paper');
    c.drawBarrel(0.22, 0.76, 0, true); // Sake barrel
    // Smoke
    const sm = iso(0.50, 0.50, 48);
    c.setPixel(sm.x, sm.y - 4, { r: 230, g: 230, b: 235 });
    c.setPixel(sm.x + 1, sm.y - 7, { r: 230, g: 230, b: 235 });
  }
});

// B14: Nishiki Market Hall
BUILDERS['b14_town_hall'] = () => makeKyotoBuilding({
  u0: 0.18, v0: 0.18, u1: 0.82, v1: 0.82, zH: 30, zR: 54,
  wallLit: C.woodLit, wallShd: C.woodMid, norenColor: C.indigoNoren,
  decor: (c) => {
    c.drawLantern(0.30, 0.82, 28, 'paper');
    c.drawLantern(0.50, 0.82, 28, 'paper');
    c.drawLantern(0.70, 0.82, 28, 'paper');
  }
});

// B15: Ryō Exchange House
BUILDERS['b15_library_scholar'] = () => makeKyotoBuilding({
  twoStory: true, zH: 34, zR: 54,
  decor: (c) => {
    // Gold chest in front
    const gc = iso(0.48, 0.78, 0);
    c.fillPoly([{ x: gc.x - 4, y: gc.y - 5 }, { x: gc.x + 4, y: gc.y - 5 }, { x: gc.x + 4, y: gc.y }, { x: gc.x - 4, y: gc.y }], C.goldLit, C.outline);
  }
});

// B16: Chōchin Lantern Workshop
BUILDERS['b16_alchemist_workshop'] = () => makeKyotoBuilding({
  zH: 28, zR: 48,
  decor: (c) => {
    // Array of colorful drying lanterns
    c.drawLantern(0.30, 0.80, 26, 'paper');
    c.drawLantern(0.44, 0.82, 24, 'paper');
    c.drawLantern(0.58, 0.80, 26, 'paper');
    c.drawLantern(0.72, 0.82, 24, 'paper');
  }
});

// B17: Kura Storehouse
BUILDERS['b17_twin_gatehouse'] = () => makeKyotoBuilding({
  wallLit: C.plasterLit, wallShd: C.plasterMid, timberLit: C.deepOutline, timberShd: C.deepOutline,
  twoStory: true, zH: 36, zR: 56,
  decor: (c) => {
    // Black lacquer corner trim
    c.drawPlinth(0.24, 0.24, 0.76, 0.76, 6);
  }
});

// B18: Tsukubai Stone Basin
BUILDERS['b18_greenhouse_orangery'] = () => {
  const c = new Canvas(createBaseTile());
  // Stone basin in serene moss garden
  c.drawPlinth(0.35, 0.35, 0.65, 0.65, 4);
  const b = iso(0.50, 0.50, 4);
  c.fillPoly([{ x: b.x - 7, y: b.y - 7 }, { x: b.x + 7, y: b.y - 7 }, { x: b.x + 7, y: b.y }, { x: b.x - 7, y: b.y }], C.stoneLit, C.outline);
  c.setPixel(b.x, b.y - 3, C.waterLit); c.setPixel(b.x + 1, b.y - 3, C.waterLit);
  // Bamboo water pipe (Kakehi)
  c.drawLine(b.x - 8, b.y - 12, b.x - 1, b.y - 5, C.bambooLit);
  c.drawBambooClump(0.24, 0.30, 3, 24);
  c.drawLantern(0.74, 0.40, 0, 'stone');
  c.drawSteppingStones([{ u: 0.35, v: 0.70 }, { u: 0.45, v: 0.76 }, { u: 0.55, v: 0.82 }]);
  return c.png;
};

// B19: Kiyomizu Pottery Kiln
BUILDERS['b19_lighthouse_dock'] = () => makeKyotoBuilding({
  wallLit: C.earthLit, wallShd: C.earthMid, zH: 26, zR: 46,
  decor: (c) => {
    // Terraced kiln roof & pots
    const p1 = iso(0.32, 0.80, 0);
    c.fillPoly([{ x: p1.x - 3, y: p1.y - 5 }, { x: p1.x + 3, y: p1.y - 5 }, { x: p1.x + 2, y: p1.y }, { x: p1.x - 2, y: p1.y }], { r: 190, g: 100, b: 60 }, C.outline);
    const p2 = iso(0.40, 0.82, 0);
    c.fillPoly([{ x: p2.x - 3, y: p2.y - 6 }, { x: p2.x + 3, y: p2.y - 6 }, { x: p2.x + 2, y: p2.y }, { x: p2.x - 2, y: p2.y }], C.stoneLit, C.outline);
  }
});

// B20: Kimono Atelier
BUILDERS['b20_noble_manor'] = () => makeKyotoBuilding({
  twoStory: true, norenColor: { r: 210, g: 60, b: 120 }, zH: 34, zR: 54,
  decor: (c) => {
    // Display silk rack
    const sk = iso(0.34, 0.80, 0);
    c.fillPoly([{ x: sk.x - 5, y: sk.y - 10 }, { x: sk.x + 5, y: sk.y - 10 }, { x: sk.x + 5, y: sk.y }, { x: sk.x - 5, y: sk.y }], { r: 240, g: 140, b: 170 }, C.outline);
  }
});

// B21: Kyoto Honey Apiary
BUILDERS['b21_japanese_pagoda_sw'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 42,
  decor: (c) => {
    // Stacked wooden beehive boxes (ju-bako)
    for (let i = 0; i < 3; i++) {
      const hp = iso(0.24 + i * 0.12, 0.80, 0);
      c.fillPoly([{ x: hp.x - 3, y: hp.y - 6 }, { x: hp.x + 3, y: hp.y - 6 }, { x: hp.x + 3, y: hp.y }, { x: hp.x - 3, y: hp.y }], C.woodHi, C.outline);
    }
  }
});

// B22: Tokei Bell Tower
BUILDERS['b22_japanese_pagoda_se'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.25, 0.25, 0.75, 0.75);
  c.drawPlinth(0.28, 0.28, 0.72, 0.72, 5);
  c.drawWallPrism(0.30, 0.30, 0.70, 0.70, 5, 34, { lit: C.woodLit, shadow: C.woodMid });
  // Large temple bronze bell
  const bp = iso(0.50, 0.50, 20);
  c.fillPoly([{ x: bp.x - 4, y: bp.y - 9 }, { x: bp.x + 4, y: bp.y - 9 }, { x: bp.x + 6, y: bp.y }, { x: bp.x - 6, y: bp.y }], C.goldLit, C.outline);
  c.drawKyotoRoof(0.26, 0.26, 0.74, 0.74, 38, 56, { hip: true, overhang: 0.08 });
  return c.png;
};

// B23: Stone Mason Yard
BUILDERS['b23_mediterranean_villa_sw'] = () => makeKyotoBuilding({
  wallLit: C.stoneLit, wallShd: C.stoneMid, zH: 24, zR: 44,
  decor: (c) => {
    c.drawLantern(0.30, 0.78, 0, 'stone');
    c.drawLantern(0.70, 0.78, 0, 'stone');
  }
});

// B24: Timber Yard
BUILDERS['b24_mediterranean_villa_se'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 42,
  decor: (c) => {
    // Log stacks
    for (let z = 0; z < 6; z += 3) {
      const p = iso(0.40, 0.80, z);
      c.drawLine(p.x - 8, p.y - 2, p.x + 8, p.y + 3, C.woodLit);
    }
  }
});

// B25: Riverside Boat Dock
BUILDERS['b25_bayou_boathouse_sw'] = () => {
  const c = new Canvas(createBaseTile());
  // Canal water
  for (let u = 0; u <= 1.0; u += 0.05) {
    const p = iso(u, 0.80, 0);
    for (let dy = 0; dy < 16; dy++) c.setPixel(p.x, p.y + dy, (dy % 2 === 0) ? C.waterLit : C.waterMid);
  }
  c.drawShadow(0.18, 0.18, 0.74, 0.70);
  c.drawPlinth(0.22, 0.22, 0.70, 0.68, 4);
  c.drawWallPrism(0.24, 0.24, 0.68, 0.66, 4, 26);
  c.drawKyotoRoof(0.20, 0.20, 0.72, 0.70, 28, 46, { hip: true });
  // Takasebune boat in water
  const bt = iso(0.50, 0.88, 0);
  c.fillPoly([{ x: bt.x - 12, y: bt.y - 2 }, { x: bt.x + 12, y: bt.y - 2 }, { x: bt.x + 8, y: bt.y + 4 }, { x: bt.x - 8, y: bt.y + 4 }], C.woodMid, C.outline);
  return c.png;
};

// B26: Iron Mine
BUILDERS['b26_bayou_boathouse_se'] = () => makeKyotoBuilding({
  wallLit: C.stoneLit, wallShd: C.stoneMid, zH: 24, zR: 44,
  decor: (c) => {
    // Mine entrance
    const me = iso(0.50, 0.74, 4);
    c.fillPoly([{ x: me.x - 5, y: me.y - 12 }, { x: me.x + 5, y: me.y - 12 }, { x: me.x + 5, y: me.y }, { x: me.x - 5, y: me.y }], C.deepOutline, C.outline);
  }
});

// B27: Coal Mine
BUILDERS['b27_artisan_forge_sw'] = () => makeKyotoBuilding({
  wallLit: C.woodShd, wallShd: C.woodDark, zH: 24, zR: 44,
  decor: (c) => {
    // Coal pile
    const cp = iso(0.36, 0.82, 0);
    c.fillPoly([{ x: cp.x - 6, y: cp.y - 5 }, { x: cp.x + 6, y: cp.y - 5 }, { x: cp.x + 7, y: cp.y }, { x: cp.x - 7, y: cp.y }], C.deepOutline, C.outline);
  }
});

// B28: Gold Mine
BUILDERS['b28_artisan_forge_se'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, zH: 26, zR: 46,
  decor: (c) => {
    const gp = iso(0.40, 0.82, 0);
    c.fillPoly([{ x: gp.x - 4, y: gp.y - 4 }, { x: gp.x + 4, y: gp.y - 4 }, { x: gp.x + 4, y: gp.y }, { x: gp.x - 4, y: gp.y }], C.goldLit, C.outline);
  }
});

// B29: Gemstone Mine
BUILDERS['b29_botanical_conservatory_sw'] = () => makeKyotoBuilding({
  wallLit: C.stoneLit, wallShd: C.stoneMid, zH: 26, zR: 46,
  decor: (c) => {
    const gem = iso(0.50, 0.80, 0);
    c.setPixel(gem.x, gem.y - 3, { r: 120, g: 240, b: 200 }); // jade crystal
  }
});

// B30: Stone Quarry
BUILDERS['b30_botanical_conservatory_se'] = () => makeKyotoBuilding({
  wallLit: C.stoneLit, wallShd: C.stoneMid, zH: 24, zR: 44,
  decor: (c) => {
    // Granite blocks
    const gb = iso(0.36, 0.80, 0);
    c.fillPoly([{ x: gb.x - 5, y: gb.y - 5 }, { x: gb.x + 5, y: gb.y - 5 }, { x: gb.x + 5, y: gb.y }, { x: gb.x - 5, y: gb.y }], C.stoneHi, C.outline);
  }
});

// B31: Rice Paddy Farmhouse
BUILDERS['b31_highland_keep_sw'] = () => {
  const c = new Canvas(createBaseTile());
  // Flooded rice terrace in front
  for (let u = 0.2; u <= 0.8; u += 0.08) {
    for (let v = 0.65; v <= 0.9; v += 0.08) {
      const p = iso(u, v, 0);
      c.setPixel(p.x, p.y, C.waterLit);
      c.setPixel(p.x, p.y - 2, C.bambooHi); // rice seedling
    }
  }
  c.drawShadow(0.2, 0.2, 0.76, 0.62);
  c.drawPlinth(0.24, 0.24, 0.72, 0.60, 4);
  c.drawWallPrism(0.26, 0.26, 0.70, 0.58, 4, 24, { lit: C.woodLit, shadow: C.woodMid });
  c.drawKyotoRoof(0.22, 0.22, 0.74, 0.62, 28, 46, { hip: true, tileLit: C.thatchLit, tileShd: C.thatchShd });
  return c.png;
};

// B32: Vegetable Farmhouse
BUILDERS['b32_highland_keep_se'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 44,
  decor: (c) => {
    // Daikon radish drying rack
    for (let i = 0; i < 4; i++) {
      const dp = iso(0.28 + i * 0.10, 0.80, 0);
      c.drawLine(dp.x, dp.y - 6, dp.x, dp.y - 1, C.shojiLit);
    }
  }
});

// B33: Pumpkin Farm
BUILDERS['b33_lumber_sawmill_sw'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 44,
  decor: (c) => {
    // Kabocha pumpkins on ground
    const p1 = iso(0.32, 0.80, 0); c.setPixel(p1.x, p1.y - 1, { r: 230, g: 140, b: 40 });
    const p2 = iso(0.44, 0.82, 0); c.setPixel(p2.x, p2.y - 1, { r: 230, g: 140, b: 40 });
  }
});

// B34: Berry Orchard
BUILDERS['b34_lumber_sawmill_se'] = () => makeKyotoBuilding({
  zH: 24, zR: 44,
  decor: (c) => {
    // Berry bushes
    const b1 = iso(0.30, 0.80, 0);
    c.fillPoly([{ x: b1.x - 4, y: b1.y - 6 }, { x: b1.x + 4, y: b1.y - 6 }, { x: b1.x + 4, y: b1.y }, { x: b1.x - 4, y: b1.y }], C.bambooLit, C.outline);
    c.setPixel(b1.x, b1.y - 3, C.vermilionLit);
  }
});

// B35: Apple Orchard
BUILDERS['b35_apothecary_tower_sw'] = () => makeKyotoBuilding({
  zH: 26, zR: 46,
  decor: (c) => {
    // Fruit tree with red apples
    c.drawSakuraTree(0.80, 0.35, 0);
  }
});

// B36: Vineyard
BUILDERS['b36_apothecary_tower_se'] = () => makeKyotoBuilding({
  zH: 24, zR: 44,
  decor: (c) => {
    // Bamboo grape arbor
    const g0 = iso(0.24, 0.78, 0); const g1 = iso(0.40, 0.78, 0);
    c.drawLine(g0.x, g0.y - 8, g1.x, g1.y - 8, C.bambooLit);
    c.setPixel(g0.x + 2, g0.y - 5, { r: 120, g: 50, b: 140 }); // grapes
  }
});

// B37: Bamboo Grove Keeper Hut
BUILDERS['b37_shipyard_drydock_sw'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawBambooClump(0.18, 0.24, 4, 30);
  c.drawBambooClump(0.80, 0.30, 4, 32);
  c.drawShadow(0.25, 0.25, 0.75, 0.75);
  c.drawPlinth(0.28, 0.28, 0.72, 0.72, 4);
  c.drawWallPrism(0.30, 0.30, 0.70, 0.70, 4, 24, { lit: C.woodLit, shadow: C.woodMid });
  c.drawKyotoRoof(0.26, 0.26, 0.74, 0.74, 28, 46, { hip: true, tileLit: C.thatchLit, tileShd: C.thatchShd });
  return c.png;
};

// B38: Cattle Ranch
BUILDERS['b38_shipyard_drydock_se'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 44,
  decor: (c) => {
    // Post fence & black cow silhouette
    const cw = iso(0.36, 0.80, 0);
    c.fillPoly([{ x: cw.x - 5, y: cw.y - 6 }, { x: cw.x + 5, y: cw.y - 6 }, { x: cw.x + 5, y: cw.y }, { x: cw.x - 5, y: cw.y }], C.deepOutline, C.outline);
  }
});

// B39: Sheep Pasture
BUILDERS['b39_desert_caravanserai_sw'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 44,
  decor: (c) => {
    const sh = iso(0.36, 0.80, 0);
    c.fillPoly([{ x: sh.x - 4, y: sh.y - 5 }, { x: sh.x + 4, y: sh.y - 5 }, { x: sh.x + 4, y: sh.y }, { x: sh.x - 4, y: sh.y }], C.plasterLit, C.outline);
  }
});

// B40: Poultry Coop
BUILDERS['b40_desert_caravanserai_se'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 22, zR: 40,
  decor: (c) => {
    const ch = iso(0.36, 0.80, 0);
    c.setPixel(ch.x, ch.y - 2, C.shojiLit); c.setPixel(ch.x, ch.y - 3, C.vermilionLit);
  }
});

// B41: Riverside Fishing Hut
BUILDERS['b41_pottery_kiln_sw'] = () => {
  const c = new Canvas(createBaseTile());
  // Water strip
  for (let u = 0; u <= 1.0; u += 0.05) {
    const p = iso(u, 0.82, 0);
    for (let dy = 0; dy < 16; dy++) c.setPixel(p.x, p.y + dy, (dy % 2 === 0) ? C.waterLit : C.waterMid);
  }
  c.drawPlinth(0.24, 0.24, 0.72, 0.68, 5);
  c.drawWallPrism(0.26, 0.26, 0.70, 0.66, 5, 24, { lit: C.woodLit, shadow: C.woodMid });
  c.drawKyotoRoof(0.22, 0.22, 0.74, 0.70, 28, 44, { hip: true, tileLit: C.thatchLit, tileShd: C.thatchShd });
  return c.png;
};

// B42: Mountain Lodge
BUILDERS['b42_pottery_kiln_se'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, zH: 28, zR: 48,
  decor: (c) => {
    c.drawPlinth(0.24, 0.24, 0.76, 0.76, 6);
  }
});

// B43: Forester Cabin
BUILDERS['b43_nomad_yurt_sw'] = () => makeKyotoBuilding({
  tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 42,
  decor: (c) => {
    // Stacked firewood
    const fw = iso(0.30, 0.80, 0);
    c.drawLine(fw.x - 4, fw.y - 2, fw.x + 4, fw.y + 1, C.woodHi);
  }
});

// B44: Charcoal Kiln
BUILDERS['b44_nomad_yurt_se'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.25, 0.25, 0.75, 0.75);
  // Earthen kiln dome
  const k = iso(0.50, 0.50, 0);
  c.fillPoly([
    { x: k.x - 16, y: k.y }, { x: k.x - 12, y: k.y - 18 },
    { x: k.x + 12, y: k.y - 18 }, { x: k.x + 16, y: k.y }
  ], C.earthMid, C.outline);
  c.setPixel(k.x, k.y - 20, C.stoneMid); // smoke hole
  c.setPixel(k.x, k.y - 24, { r: 220, g: 220, b: 230 });
  return c.png;
};

// B45: Tile Kiln
BUILDERS['b45_clocktower_guildhall_sw'] = () => makeKyotoBuilding({
  wallLit: C.earthLit, wallShd: C.earthMid, zH: 26, zR: 46,
  decor: (c) => {
    // Stack of finished grey kawara tiles
    const tk = iso(0.34, 0.80, 0);
    c.fillPoly([{ x: tk.x - 5, y: tk.y - 6 }, { x: tk.x + 5, y: tk.y - 6 }, { x: tk.x + 5, y: tk.y }, { x: tk.x - 5, y: tk.y }], C.kawaraLit, C.outline);
  }
});

// B46: Glassworks
BUILDERS['b46_clocktower_guildhall_se'] = () => makeKyotoBuilding({
  zH: 26, zR: 46,
  decor: (c) => {
    // Glass windchimes (furin)
    const f1 = iso(0.38, 0.76, 26); c.setPixel(f1.x, f1.y, C.waterLit);
    const f2 = iso(0.62, 0.76, 26); c.setPixel(f2.x, f2.y, C.waterLit);
  }
});

// B47: Washi Paper Mill
BUILDERS['b47_winery_press_barn_sw'] = () => makeKyotoBuilding({
  wallLit: C.plasterLit, wallShd: C.plasterMid, zH: 26, zR: 46,
  decor: (c) => {
    // White paper drying frame
    const pf = iso(0.36, 0.80, 0);
    c.fillPoly([{ x: pf.x - 4, y: pf.y - 8 }, { x: pf.x + 4, y: pf.y - 8 }, { x: pf.x + 4, y: pf.y }, { x: pf.x - 4, y: pf.y }], C.shojiLit, C.outline);
  }
});

// B48: Nishijin Weaving Workshop
BUILDERS['b48_winery_press_barn_se'] = () => makeKyotoBuilding({
  twoStory: true, norenColor: { r: 160, g: 40, b: 110 }, zH: 32, zR: 52
});

// B49: Sake Brewery (Sakagura)
BUILDERS['b49_amphitheater_stage_sw'] = () => makeKyotoBuilding({
  twoStory: true, norenColor: C.indigoNoren, zH: 34, zR: 56,
  decor: (c) => {
    // Giant cedar ball (Sugidama) above entrance
    const sg = iso(0.62, 0.76, 22);
    c.fillPoly([{ x: sg.x - 3, y: sg.y - 3 }, { x: sg.x + 3, y: sg.y - 3 }, { x: sg.x + 3, y: sg.y + 3 }, { x: sg.x - 3, y: sg.y + 3 }], C.bambooShd, C.outline);
    // Sake barrels (Komodaru)
    c.drawBarrel(0.24, 0.80, 0, true);
    c.drawBarrel(0.34, 0.82, 0, true);
  }
});

// B50: Winery (Sake Fermentation)
BUILDERS['b50_amphitheater_stage_se'] = () => makeKyotoBuilding({
  zH: 28, zR: 48,
  decor: (c) => {
    c.drawBarrel(0.30, 0.80, 0, true);
  }
});

// B51: Tofu Workshop
BUILDERS['b51_waterworks_pump_house_sw'] = () => makeKyotoBuilding({
  norenColor: C.shojiLit, zH: 26, zR: 46,
  decor: (c) => {
    // Water basin with white tofu
    const tb = iso(0.36, 0.80, 0);
    c.fillPoly([{ x: tb.x - 4, y: tb.y - 4 }, { x: tb.x + 4, y: tb.y - 4 }, { x: tb.x + 4, y: tb.y }, { x: tb.x - 4, y: tb.y }], C.waterLit, C.outline);
    c.setPixel(tb.x, tb.y - 2, C.shojiLit);
  }
});

// B52: Kura Rice Storehouse
BUILDERS['b52_waterworks_pump_house_se'] = () => makeKyotoBuilding({
  wallLit: C.plasterLit, wallShd: C.plasterMid, timberLit: C.deepOutline, timberShd: C.deepOutline,
  twoStory: true, zH: 36, zR: 56,
  decor: (c) => {
    // Straw rice bales (kome-dawara)
    const rb = iso(0.32, 0.80, 0);
    c.fillPoly([{ x: rb.x - 5, y: rb.y - 4 }, { x: rb.x + 5, y: rb.y - 4 }, { x: rb.x + 5, y: rb.y }, { x: rb.x - 5, y: rb.y }], C.thatchLit, C.outline);
  }
});

// B53: Smokehouse
BUILDERS['b53_glassblower_studio_sw'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, zH: 26, zR: 46,
  decor: (c) => {
    // Chimney smoke
    const sm = iso(0.50, 0.50, 48);
    c.setPixel(sm.x, sm.y - 4, { r: 210, g: 210, b: 220 });
  }
});

// B54: Tavern Stable
BUILDERS['b54_glassblower_studio_se'] = () => makeKyotoBuilding({
  wallLit: C.woodLit, wallShd: C.woodMid, tileLit: C.thatchLit, tileShd: C.thatchShd, zH: 24, zR: 44,
  decor: (c) => {
    // Hay trough
    const ht = iso(0.34, 0.80, 0);
    c.fillPoly([{ x: ht.x - 4, y: ht.y - 4 }, { x: ht.x + 4, y: ht.y - 4 }, { x: ht.x + 4, y: ht.y }, { x: ht.x - 4, y: ht.y }], C.thatchHi, C.outline);
  }
});

// B55: Samurai Residence (Buke-yashiki)
BUILDERS['b55_desert_kasbah_sw'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.16, 0.16, 0.84, 0.84);
  c.drawPlinth(0.18, 0.18, 0.82, 0.82, 5);
  // Stately Nagayamon Gatehouse & Walls
  c.drawWallPrism(0.20, 0.20, 0.80, 0.80, 5, 28, {
    lit: C.plasterLit, shadow: C.plasterMid, timberLit: C.woodDark, timberShd: C.deepOutline
  });
  // Grand gate
  const g0 = iso(0.42, 0.80, 5); const g1 = iso(0.58, 0.80, 5);
  const g2 = iso(0.58, 0.80, 24); const g3 = iso(0.42, 0.80, 24);
  c.fillPoly([g3, g2, g1, g0], C.woodDark, C.deepOutline);
  // Sweeping Samurai roof
  c.drawKyotoRoof(0.16, 0.16, 0.84, 0.84, 33, 54, { overhang: 0.08, hip: true });
  return c.png;
};

// B56: Five-Story Pagoda (Gojūnotō)
BUILDERS['b56_desert_kasbah_se'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.22, 0.22, 0.78, 0.78);
  c.drawPlinth(0.26, 0.26, 0.74, 0.74, 6);

  // 5 Tiers of sweeping roofs
  const tiers = [
    { u: 0.28, zB: 6, zH: 14, zRoofB: 20, zRoofR: 26, ov: 0.08 },
    { u: 0.32, zB: 26, zH: 12, zRoofB: 38, zRoofR: 44, ov: 0.07 },
    { u: 0.35, zB: 44, zH: 11, zRoofB: 55, zRoofR: 60, ov: 0.06 },
    { u: 0.38, zB: 60, zH: 10, zRoofB: 70, zRoofR: 75, ov: 0.05 },
    { u: 0.41, zB: 75, zH: 9, zRoofB: 84, zRoofR: 90, ov: 0.05 }
  ];

  for (let t of tiers) {
    const u0 = t.u; const v0 = t.u;
    const u1 = 1 - t.u; const v1 = 1 - t.u;
    c.drawWallPrism(u0, v0, u1, v1, t.zB, t.zH, {
      lit: C.plasterLit, shadow: C.plasterMid, timberLit: C.vermilionLit, timberShd: C.vermilionMid
    });
    c.drawKyotoRoof(u0, v0, u1, v1, t.zRoofB, t.zRoofR, {
      overhang: t.ov, hip: true
    });
  }

  // Bronze Sōrin Spire on top (rings + sacred jewel)
  const topPoint = iso(0.50, 0.50, 92);
  c.drawLine(topPoint.x, topPoint.y, topPoint.x, topPoint.y - 18, C.goldHi);
  // 9 sacred rings (kūran)
  for (let r = 4; r < 14; r += 2) {
    c.drawLine(topPoint.x - 2, topPoint.y - r, topPoint.x + 2, topPoint.y - r, C.goldLit);
  }
  // Hōju jewel tip
  c.setPixel(topPoint.x, topPoint.y - 19, C.goldHi);
  c.setPixel(topPoint.x - 1, topPoint.y - 19, C.goldLit);

  return c.png;
};

console.log('Generating all 56 Kyoto building tiles...');
const uris = {};
let count = 0;

for (let id of Object.keys(BUILDERS)) {
  const png = BUILDERS[id]();
  const buffer = PNG.sync.write(png);
  fs.writeFileSync(`kyoto_tiles/${id}.png`, buffer);
  uris[id] = `data:image/png;base64,${buffer.toString('base64')}`;
  count++;
}

console.log(`Generated all ${count} Kyoto building tiles.`);
fs.writeFileSync('src/kyotoDataUris.js', 'export const KYOTO_TILE_URIS = ' + JSON.stringify(uris, null, 2) + ';\n');
console.log('Saved src/kyotoDataUris.js successfully.');
