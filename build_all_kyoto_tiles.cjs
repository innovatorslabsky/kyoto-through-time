const fs = require('fs');
const { PNG } = require('pngjs');
const { Canvas, C, iso, createBaseTile } = require('./make_kyoto_tiles.cjs');

if (!fs.existsSync('kyoto_tiles')) {
  fs.mkdirSync('kyoto_tiles');
}

// 56 Generator Builders
const BUILDERS = {};

// B01: Machiya Townhouse
BUILDERS['b01_cottage_red'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.2, 0.2, 0.78, 0.78);
  c.drawPlinth(0.24, 0.24, 0.76, 0.76, 4);
  c.drawWallPrism(0.26, 0.26, 0.74, 0.74, 4, 32);
  c.drawShojiLattice(0.28, 0.52, 0.74, 6, 17, 3);
  c.drawNoren(0.55, 0.70, 0.74, 18, 11, { r: 36, g: 68, b: 110 }); // Indigo noren
  c.drawShojiLattice(0.30, 0.68, 0.74, 21, 32, 4); // upper window
  // intermediate eave
  c.drawKyotoRoof(0.24, 0.24, 0.76, 0.76, 18, 20, { overhang: 0.04, hip: false });
  // main roof
  c.drawKyotoRoof(0.22, 0.22, 0.78, 0.78, 34, 52, { overhang: 0.07, hip: true });
  // bench & stone step
  const s = iso(0.62, 0.75, 0);
  c.setPixel(s.x, s.y + 3, C.stoneLit); c.setPixel(s.x + 1, s.y + 3, C.stoneMid);
  return c.png;
};

// B02: Chaya Tea House
BUILDERS['b02_tudor_inn'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.18, 0.18, 0.8, 0.8);
  c.drawPlinth(0.22, 0.22, 0.78, 0.78, 4);
  c.drawWallPrism(0.24, 0.24, 0.76, 0.76, 4, 30);
  c.drawShojiLattice(0.26, 0.50, 0.76, 6, 26, 3);
  c.drawNoren(0.54, 0.72, 0.76, 26, 16, C.vermilionLit);
  c.drawKyotoRoof(0.20, 0.20, 0.80, 0.80, 32, 50, { overhang: 0.08, hip: true });
  // Red cloth tea bench (cha-seki) in front
  const b0 = iso(0.14, 0.74, 0); const b1 = iso(0.28, 0.74, 0);
  const b2 = iso(0.28, 0.84, 0); const b3 = iso(0.14, 0.84, 0);
  c.fillPoly([
    { x: b3.x, y: b3.y - 4 }, { x: b2.x, y: b2.y - 4 },
    { x: b1.x, y: b1.y - 4 }, { x: b0.x, y: b0.y - 4 }
  ], C.vermilionLit, C.outline);
  // Red hanging paper lantern
  c.drawLantern(0.50, 0.80, 28, 'paper');
  c.drawLantern(0.74, 0.80, 28, 'paper');
  // Small sakura branch
  c.drawSakuraTree(0.86, 0.32, 0);
  return c.png;
};

// B03: Swordsmith Forge
BUILDERS['b03_blacksmith_forge'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.2, 0.2, 0.8, 0.8);
  c.drawPlinth(0.22, 0.22, 0.78, 0.78, 4);
  // Open timber forge shed
  c.drawWallPrism(0.24, 0.24, 0.60, 0.76, 4, 28, { lit: C.earthLit, shadow: C.earthMid });
  c.drawKyotoRoof(0.20, 0.20, 0.82, 0.80, 30, 48, { overhang: 0.06 });
  // Stone brick furnace chimney on right
  const ch0 = iso(0.64, 0.30, 4); const ch1 = iso(0.74, 0.30, 4);
  const ch2 = iso(0.74, 0.40, 4); const ch3 = iso(0.64, 0.40, 4);
  c.fillPoly([
    { x: ch3.x, y: ch3.y - 36 }, { x: ch2.x, y: ch2.y - 36 },
    ch2, ch3
  ], C.stoneLit, C.outline);
  c.fillPoly([
    { x: ch2.x, y: ch2.y - 36 }, { x: ch1.x, y: ch1.y - 36 },
    ch1, ch2
  ], C.stoneMid, C.outline);
  // Glowing forge fire
  const fPos = iso(0.68, 0.50, 6);
  c.setPixel(fPos.x, fPos.y, C.goldHi); c.setPixel(fPos.x + 1, fPos.y, C.vermilionHi);
  // Anvil on tree stump
  const an = iso(0.40, 0.60, 4);
  c.fillPoly([
    { x: an.x - 2, y: an.y - 6 }, { x: an.x + 2, y: an.y - 6 },
    { x: an.x + 2, y: an.y - 2 }, { x: an.x - 2, y: an.y - 2 }
  ], C.stoneDark, C.outline);
  // Katana blade shimmer
  c.drawLine(an.x - 4, an.y - 8, an.x + 4, an.y - 5, C.stoneHi);
  // Water quenching trough
  const tr = iso(0.28, 0.68, 4);
  c.fillPoly([
    { x: tr.x - 4, y: tr.y - 4 }, { x: tr.x + 4, y: tr.y - 4 },
    { x: tr.x + 4, y: tr.y }, { x: tr.x - 4, y: tr.y }
  ], C.woodMid, C.outline);
  c.setPixel(tr.x, tr.y - 2, C.waterLit); c.setPixel(tr.x + 1, tr.y - 2, C.waterLit);
  return c.png;
};

// B04: Kyoto Watermill
BUILDERS['b04_windmill'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.2, 0.2, 0.8, 0.8);
  c.drawPlinth(0.25, 0.25, 0.75, 0.75, 4);
  c.drawWallPrism(0.28, 0.28, 0.72, 0.72, 4, 28, { lit: C.woodLit, shadow: C.woodMid });
  c.drawShojiLattice(0.32, 0.52, 0.72, 6, 24, 2);
  c.drawKyotoRoof(0.24, 0.24, 0.76, 0.76, 30, 48, { hip: true, tileLit: C.thatchLit, tileShd: C.thatchShd });
  // Large turning waterwheel on right side
  c.drawWaterwheel(0.76, 0.50, 16, 12, true);
  return c.png;
};

// B05: Riverside Watermill
BUILDERS['b05_watermill'] = () => {
  const c = new Canvas(createBaseTile());
  // Draw water canal strip along front
  for (let u = 0; u <= 1.0; u += 0.05) {
    const p = iso(u, 0.85, 0);
    for (let dy = 0; dy < 12; dy++) {
      c.setPixel(p.x, p.y + dy, (dy % 2 === 0) ? C.waterLit : C.waterMid);
    }
  }
  c.drawShadow(0.18, 0.18, 0.76, 0.74);
  c.drawPlinth(0.22, 0.22, 0.72, 0.72, 5);
  c.drawWallPrism(0.24, 0.24, 0.70, 0.70, 5, 26, { lit: C.woodLit, shadow: C.woodMid });
  c.drawKyotoRoof(0.20, 0.20, 0.74, 0.74, 29, 46, { hip: true });
  // Big wooden paddle waterwheel on canal
  c.drawWaterwheel(0.74, 0.48, 14, 11, true);
  return c.png;
};

// B06: Wagashi Sweets Shop
BUILDERS['b06_bakery'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.2, 0.2, 0.78, 0.78);
  c.drawPlinth(0.24, 0.24, 0.76, 0.76, 4);
  c.drawWallPrism(0.26, 0.26, 0.74, 0.74, 4, 30);
  // Pink sweets showcase noren
  c.drawShojiLattice(0.28, 0.48, 0.74, 6, 24, 3);
  c.drawNoren(0.52, 0.72, 0.74, 25, 15, { r: 236, g: 120, b: 160 }); // Sakura pink noren
  c.drawKyotoRoof(0.22, 0.22, 0.78, 0.78, 32, 50, { overhang: 0.07, hip: true });
  // Outdoor showcase table with dango plate
  const tb = iso(0.38, 0.82, 0);
  c.fillPoly([
    { x: tb.x - 5, y: tb.y - 6 }, { x: tb.x + 5, y: tb.y - 6 },
    { x: tb.x + 5, y: tb.y - 2 }, { x: tb.x - 5, y: tb.y - 2 }
  ], C.vermilionLit, C.outline);
  // Tri-color Dango dots: pink, white, green
  c.setPixel(tb.x - 2, tb.y - 7, C.sakuraLit);
  c.setPixel(tb.x, tb.y - 7, C.shojiLit);
  c.setPixel(tb.x + 2, tb.y - 7, C.bambooLit);
  return c.png;
};

// B07: Kampo Herbal Shop
BUILDERS['b07_apothecary'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.2, 0.2, 0.78, 0.78);
  c.drawPlinth(0.24, 0.24, 0.76, 0.76, 4);
  c.drawWallPrism(0.26, 0.26, 0.74, 0.74, 4, 32);
  c.drawShojiLattice(0.28, 0.50, 0.74, 6, 26, 3);
  c.drawNoren(0.54, 0.72, 0.74, 26, 16, { r: 48, g: 110, b: 64 }); // Forest green herbal noren
  c.drawKyotoRoof(0.22, 0.22, 0.78, 0.78, 34, 52, { hip: true });
  // Hanging dried herbs under eaves
  for (let i = 0; i < 4; i++) {
    const hp = iso(0.30 + i * 0.10, 0.75, 27);
    c.drawLine(hp.x, hp.y, hp.x, hp.y + 4, C.bambooShd);
    c.setPixel(hp.x, hp.y + 5, C.bambooHi);
  }
  // Mortar & pestle on stone plinth
  const mp = iso(0.20, 0.78, 0);
  c.setPixel(mp.x, mp.y - 2, C.stoneLit); c.setPixel(mp.x, mp.y - 3, C.stoneHi);
  return c.png;
};

// B08: Hinomi Fire Watchtower
BUILDERS['b08_watchtower'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.3, 0.3, 0.7, 0.7);
  c.drawPlinth(0.32, 0.32, 0.68, 0.68, 4);
  // High timber framework legs (ladder tower)
  const l0 = iso(0.34, 0.34, 4); const l1 = iso(0.66, 0.34, 4);
  const l2 = iso(0.66, 0.66, 4); const l3 = iso(0.34, 0.66, 4);
  const t0 = iso(0.38, 0.38, 48); const t1 = iso(0.62, 0.38, 48);
  const t2 = iso(0.62, 0.62, 48); const t3 = iso(0.38, 0.62, 48);
  // Four heavy timber corner struts
  c.drawLine(l0.x, l0.y, t0.x, t0.y, C.woodLit);
  c.drawLine(l1.x, l1.y, t1.x, t1.y, C.woodShd);
  c.drawLine(l2.x, l2.y, t2.x, t2.y, C.woodShd);
  c.drawLine(l3.x, l3.y, t3.x, t3.y, C.woodLit);
  // Cross braces
  for (let z = 16; z <= 38; z += 12) {
    const bL = iso(0.36, 0.64, z); const bR = iso(0.64, 0.64, z);
    c.drawLine(bL.x, bL.y, bR.x, bR.y, C.woodMid);
  }
  // Watch platform deck
  c.fillPoly([t3, t2, t1, t0], C.woodMid, C.outline);
  // Bronze fire bell
  const bp = iso(0.50, 0.50, 52);
  c.fillPoly([
    { x: bp.x - 2, y: bp.y - 4 }, { x: bp.x + 2, y: bp.y - 4 },
    { x: bp.x + 3, y: bp.y }, { x: bp.x - 3, y: bp.y }
  ], C.goldLit, C.outline);
  // Small pyramid roof cap
  c.drawKyotoRoof(0.35, 0.35, 0.65, 0.65, 54, 66, { hip: true, overhang: 0.05 });
  return c.png;
};

// B09: Buddhist Temple (Kondō)
BUILDERS['b09_chapel'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.18, 0.18, 0.82, 0.82);
  c.drawPlinth(0.20, 0.20, 0.80, 0.80, 6);
  // Vermilion sanctuary hall
  c.drawWallPrism(0.24, 0.24, 0.76, 0.76, 6, 32, {
    lit: C.plasterLit, shadow: C.plasterMid, timberLit: C.vermilionLit, timberShd: C.vermilionMid
  });
  c.drawShojiLattice(0.28, 0.72, 0.76, 8, 28, 5);
  // Lower sweeping eave
  c.drawKyotoRoof(0.20, 0.20, 0.80, 0.80, 24, 30, { overhang: 0.08, hip: true });
  // Upper tier
  c.drawWallPrism(0.30, 0.30, 0.70, 0.70, 30, 14, { lit: C.vermilionLit, shadow: C.vermilionMid });
  // Upper grand sweeping roof
  c.drawKyotoRoof(0.24, 0.24, 0.76, 0.76, 44, 64, { overhang: 0.09, hip: true });
  // Gold roof ornament
  const peak = iso(0.50, 0.50, 65);
  c.setPixel(peak.x, peak.y - 1, C.goldHi); c.setPixel(peak.x, peak.y - 2, C.goldLit);
  // Stone incense burner (Jōkōro) in front courtyard
  const ib = iso(0.50, 0.86, 0);
  c.setPixel(ib.x, ib.y - 4, C.stoneDark); c.setPixel(ib.x, ib.y - 5, C.stoneMid);
  c.setPixel(ib.x, ib.y - 7, { r: 210, g: 210, b: 220 }); // rising white smoke
  c.drawLantern(0.22, 0.86, 0, 'stone');
  c.drawLantern(0.78, 0.86, 0, 'stone');
  return c.png;
};

// B10: Shinto Shrine
BUILDERS['b10_wizard_tower'] = () => {
  const c = new Canvas(createBaseTile());
  c.drawShadow(0.20, 0.20, 0.80, 0.80);
  // Stone steps
  c.drawPlinth(0.28, 0.24, 0.72, 0.68, 5);
  c.drawWallPrism(0.30, 0.26, 0.70, 0.66, 5, 26, {
    lit: C.woodLit, shadow: C.woodMid, timberLit: C.vermilionLit, timberShd: C.vermilionMid
  });
  // Shinto Shimenawa sacred straw rope & white paper zigzags (shide)
  const sm0 = iso(0.32, 0.66, 24); const sm1 = iso(0.68, 0.66, 24);
  c.drawLine(sm0.x, sm0.y, sm1.x, sm1.y, C.goldLit);
  for (let i = 1; i <= 3; i++) {
    const sp = iso(0.32 + i * 0.09, 0.66, 23);
    c.setPixel(sp.x, sp.y, C.shojiLit); c.setPixel(sp.x, sp.y + 1, C.shojiLit);
  }
  // Sweeping irimoya roof with crossed chigi horns
  c.drawKyotoRoof(0.26, 0.22, 0.74, 0.70, 30, 48, { overhang: 0.08, hip: true });
  // Chigi crossed roof fins
  const cg0 = iso(0.30, 0.46, 49); c.drawLine(cg0.x - 2, cg0.y - 3, cg0.x + 2, cg0.y + 2, C.goldLit);
  const cg1 = iso(0.70, 0.46, 49); c.drawLine(cg1.x - 2, cg1.y + 2, cg1.x + 2, cg1.y - 3, C.goldLit);
  // Grand Vermilion Torii gate at entrance
  c.drawTorii(0.50, 0.86, 0, 1.15);
  c.drawLantern(0.32, 0.88, 0, 'stone');
  c.drawLantern(0.68, 0.88, 0, 'stone');
  return c.png;
};

// Batch 1: B01 - B10
console.log('Generating B01 to B10...');
for (let id of Object.keys(BUILDERS)) {
  const png = BUILDERS[id]();
  fs.writeFileSync(`kyoto_tiles/${id}.png`, PNG.sync.write(png));
  console.log(`Generated ${id}.png`);
}
