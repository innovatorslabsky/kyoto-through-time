const fs = require('fs');
const { PNG } = require('pngjs');

// Load base meadow
const meadowPng = PNG.sync.read(fs.readFileSync('meadow_orig.png'));

// Palette Definitions
const PALETTE = {
  // Outline
  outline: { r: 30, g: 24, b: 20 },
  darkOutline: { r: 20, g: 16, b: 14 },
  
  // Kawara Tiles (Curved Japanese clay tiles)
  tileHighlight: { r: 104, g: 114, b: 136 },
  tileLit: { r: 68, g: 76, b: 94 },
  tileMid: { r: 50, g: 56, b: 70 },
  tileShadow: { r: 34, g: 38, b: 48 },
  tileDeepShadow: { r: 22, g: 24, b: 32 },
  
  // Aged Timber & Wood (Cedar, Hinoki)
  woodLit: { r: 120, g: 78, b: 48 },
  woodMid: { r: 86, g: 54, b: 34 },
  woodShadow: { r: 56, g: 34, b: 20 },
  woodDark: { r: 38, g: 22, b: 14 },
  
  // Plaster Walls (Shikkui / Juraku earthen walls)
  plasterLit: { r: 244, g: 238, b: 226 },
  plasterMid: { r: 224, g: 214, b: 198 },
  plasterShadow: { r: 174, g: 164, b: 150 },
  
  // Shoji paper screens
  shojiLit: { r: 252, g: 248, b: 240 },
  shojiShadow: { r: 218, g: 210, b: 200 },
  
  // Vermilion Lacquer (Torii, Shrine, Pagoda)
  vermilionHighlight: { r: 246, g: 86, b: 64 },
  vermilionLit: { r: 218, g: 54, b: 40 },
  vermilionShadow: { r: 156, g: 32, b: 22 },
  vermilionDark: { r: 96, g: 20, b: 14 },
  
  // Gold / Brass (Spire, bells, orrery, lantern glow)
  goldLit: { r: 246, g: 200, b: 64 },
  goldShadow: { r: 190, g: 144, b: 36 },
  
  // Stone / Granite
  stoneLit: { r: 156, g: 154, b: 162 },
  stoneMid: { r: 120, g: 118, b: 126 },
  stoneShadow: { r: 84, g: 82, b: 90 },
  stoneDark: { r: 54, g: 52, b: 60 },
  
  // Sakura Blossom Pink
  sakuraHighlight: { r: 254, g: 204, b: 220 },
  sakuraLit: { r: 236, g: 144, b: 172 },
  sakuraShadow: { r: 184, g: 88, b: 120 },
  
  // Bamboo Green
  bambooLit: { r: 140, g: 196, b: 80 },
  bambooMid: { r: 90, g: 148, b: 48 },
  bambooShadow: { r: 54, g: 96, b: 32 },

  // Water / Canal
  waterLit: { r: 76, g: 148, b: 210 },
  waterMid: { r: 48, g: 108, b: 174 },
  waterDeep: { r: 32, g: 74, b: 126 }
};

// Iso Projection Helper
function iso(u, v, z = 0) {
  return {
    x: Math.round(64 + (u - v) * 64),
    y: Math.round(64 + (u + v) * 32 - z)
  };
}

class KyotoCanvas {
  constructor(basePng) {
    this.png = new PNG({ width: 128, height: 128 });
    for (let i = 0; i < this.png.data.length; i++) {
      this.png.data[i] = basePng.data[i];
    }
  }

  setPixel(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= 128 || y < 0 || y >= 128) return;
    const idx = (y * 128 + x) << 2;
    const a = color.a !== undefined ? color.a : 255;
    if (a <= 0) return;
    if (a < 255 && this.png.data[idx+3] > 0) {
      const srcA = a / 255;
      const dstA = this.png.data[idx+3] / 255;
      const outA = srcA + dstA * (1 - srcA);
      this.png.data[idx] = Math.round((color.r * srcA + this.png.data[idx] * dstA * (1 - srcA)) / outA);
      this.png.data[idx+1] = Math.round((color.g * srcA + this.png.data[idx+1] * dstA * (1 - srcA)) / outA);
      this.png.data[idx+2] = Math.round((color.b * srcA + this.png.data[idx+2] * dstA * (1 - srcA)) / outA);
      this.png.data[idx+3] = Math.round(outA * 255);
    } else {
      this.png.data[idx] = color.r;
      this.png.data[idx+1] = color.g;
      this.png.data[idx+2] = color.b;
      this.png.data[idx+3] = a;
    }
  }

  drawLine(x0, y0, x1, y1, color) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let currX = x0, currY = y0;
    while (true) {
      this.setPixel(currX, currY, color);
      if (currX === x1 && currY === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; currX += sx; }
      if (e2 < dx) { err += dx; currY += sy; }
    }
  }

  fillPoly(points, color, outline = null) {
    if (points.length < 3) return;
    let minY = 128, maxY = 0;
    for (const p of points) {
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    minY = Math.max(0, Math.floor(minY));
    maxY = Math.min(127, Math.ceil(maxY));

    for (let y = minY; y <= maxY; y++) {
      let intersections = [];
      for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        const p1 = points[i];
        const p2 = points[j];
        if ((p1.y <= y && p2.y > y) || (p2.y <= y && p1.y > y)) {
          const t = (y - p1.y) / (p2.y - p1.y);
          intersections.push(p1.x + t * (p2.x - p1.x));
        }
      }
      if (intersections.length >= 2) {
        intersections.sort((a, b) => a - b);
        const startX = Math.round(intersections[0]);
        const endX = Math.round(intersections[intersections.length - 1]);
        for (let x = startX; x <= endX; x++) {
          this.setPixel(x, y, color);
        }
      }
    }

    if (outline) {
      for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        this.drawLine(points[i].x, points[i].y, points[j].x, points[j].y, outline);
      }
    }
  }

  // Draw soft ground shadow
  drawGroundShadow(u0, v0, u1, v1) {
    const s0 = iso(u0 + 0.04, v0, 0);
    const s1 = iso(u1 + 0.16, v0, 0);
    const s2 = iso(u1 + 0.16, v1 + 0.08, 0);
    const s3 = iso(u0 + 0.04, v1 + 0.08, 0);
    this.fillPoly([s0, s1, s2, s3], { r: 18, g: 36, b: 18, a: 115 });
  }

  // Stone base foundation
  drawFoundation(u0, v0, u1, v1, height = 4) {
    const f0 = iso(u0, v0, 0);
    const f1 = iso(u1, v0, 0);
    const f2 = iso(u1, v1, 0);
    const f3 = iso(u0, v1, 0);

    const t0 = iso(u0, v0, height);
    const t1 = iso(u1, v0, height);
    const t2 = iso(u1, v1, height);
    const t3 = iso(u0, v1, height);

    this.fillPoly([t3, t2, f2, f3], PALETTE.stoneLit, PALETTE.darkOutline);
    this.fillPoly([t2, t1, f1, f2], PALETTE.stoneShadow, PALETTE.darkOutline);
    this.fillPoly([t0, t1, t2, t3], PALETTE.stoneMid, PALETTE.darkOutline);
  }

  // Stone entrance steps
  drawSteps(uCenter, vFront, stepCount = 2, widthU = 0.2) {
    for (let i = 0; i < stepCount; i++) {
      const su0 = uCenter - widthU / 2;
      const su1 = uCenter + widthU / 2;
      const sv0 = vFront + i * 0.04;
      const sv1 = vFront + (i + 1) * 0.04;
      const sz = (stepCount - i - 1) * 2;
      const p0 = iso(su0, sv0, sz);
      const p1 = iso(su1, sv0, sz);
      const p2 = iso(su1, sv1, sz);
      const p3 = iso(su0, sv1, sz);
      this.fillPoly([p0, p1, p2, p3], PALETTE.stoneLit, PALETTE.darkOutline);
    }
  }

  // Wall box with customizable colors
  drawWallBox(u0, v0, u1, v1, zBase, zHeight, options = {}) {
    const litColor = options.litColor || PALETTE.plasterLit;
    const shadowColor = options.shadowColor || PALETTE.plasterShadow;
    const outline = options.outline || PALETTE.darkOutline;

    const b0 = iso(u0, v0, zBase);
    const b1 = iso(u1, v0, zBase);
    const b2 = iso(u1, v1, zBase);
    const b3 = iso(u0, v1, zBase);

    const t0 = iso(u0, v0, zBase + zHeight);
    const t1 = iso(u1, v0, zBase + zHeight);
    const t2 = iso(u1, v1, zBase + zHeight);
    const t3 = iso(u0, v1, zBase + zHeight);

    // Front-left (lit)
    this.fillPoly([t3, t2, b2, b3], litColor, outline);
    // Front-right (shaded)
    this.fillPoly([t2, t1, b1, b2], shadowColor, outline);

    // Timber corner posts
    if (options.timberPosts !== false) {
      const tColor = options.timberColor || PALETTE.woodMid;
      this.drawLine(b3.x, b3.y, t3.x, t3.y, tColor);
      this.drawLine(b3.x + 1, b3.y, t3.x + 1, t3.y, tColor);
      this.drawLine(b2.x, b2.y, t2.x, t2.y, PALETTE.woodDark);
      this.drawLine(b2.x + 1, b2.y, t2.x + 1, t2.y, PALETTE.woodDark);
      this.drawLine(b1.x, b1.y, t1.x, t1.y, PALETTE.woodDark);
    }

    return { b0, b1, b2, b3, t0, t1, t2, t3 };
  }

  // Authentic Kyoto Curved Roof
  drawCurvedRoof(u0, v0, u1, v1, zBase, zRidge, options = {}) {
    const overhang = options.overhang !== undefined ? options.overhang : 0.06;
    const tileLit = options.tileLit || PALETTE.tileLit;
    const tileShadow = options.tileShadow || PALETTE.tileShadow;
    const outline = PALETTE.darkOutline;

    const ou0 = u0 - overhang;
    const ov0 = v0 - overhang;
    const ou1 = u1 + overhang;
    const ov1 = v1 + overhang;

    const midV = (v0 + v1) / 2;

    // Curved eave points: corners kick upward slightly (+2px)
    const eLeft = iso(ou0, ov1, zBase + 2);
    const eFront = iso(ou1, ov1, zBase);
    const eRight = iso(ou1, ov0, zBase + 2);
    const eBack = iso(ou0, ov0, zBase);

    // Ridge endpoints
    let r0, r1;
    if (options.hipRoof) {
      const offset = (u1 - u0) * 0.22;
      r0 = iso(u0 + offset, midV, zRidge);
      r1 = iso(u1 - offset, midV, zRidge);
    } else {
      r0 = iso(ou0 + 0.02, midV, zRidge);
      r1 = iso(ou1 - 0.02, midV, zRidge);
    }

    // Fascia underside
    const eLeftUnder = iso(ou0, ov1, zBase - 2);
    const eFrontUnder = iso(ou1, ov1, zBase - 2);
    const eRightUnder = iso(ou1, ov0, zBase - 2);
    const eaveUnder = options.eaveUnder || PALETTE.woodDark;
    this.fillPoly([eLeft, eFront, eFrontUnder, eLeftUnder], eaveUnder, outline);
    this.fillPoly([eFront, eRight, eRightUnder, eFrontUnder], { r: eaveUnder.r * 0.7, g: eaveUnder.g * 0.7, b: eaveUnder.b * 0.7 }, outline);

    // Front-left roof slope (lit)
    this.fillPoly([eLeft, r0, r1, eFront], tileLit, outline);
    // Front-right roof slope (shaded)
    this.fillPoly([eFront, r1, eRight], tileShadow, outline);

    // Tile shingle lines
    const grooves = options.grooves || 5;
    for (let i = 1; i < grooves; i++) {
      const t = i / grooves;
      const gx0 = Math.round(eLeft.x + t * (eFront.x - eLeft.x));
      const gy0 = Math.round(eLeft.y + t * (eFront.y - eLeft.y));
      const gx1 = Math.round(r0.x + t * (r1.x - r0.x));
      const gy1 = Math.round(r0.y + t * (r1.y - r0.y));
      this.drawLine(gx0, gy0, gx1, gy1, PALETTE.tileShadow);
    }

    // Ridge cap (Mune)
    const r0Up = { x: r0.x, y: r0.y - 2 };
    const r1Up = { x: r1.x, y: r1.y - 2 };
    this.fillPoly([r0Up, r1Up, r1, r0], PALETTE.tileHighlight, outline);

    // Onigawara corner ornaments
    this.setPixel(r0Up.x - 1, r0Up.y - 1, PALETTE.stoneLit);
    this.setPixel(r0Up.x, r0Up.y - 1, PALETTE.stoneMid);
    this.setPixel(r1Up.x + 1, r1Up.y - 1, PALETTE.stoneLit);
    this.setPixel(r1Up.x, r1Up.y - 1, PALETTE.stoneMid);
  }

  // Draw Torii gate
  drawTorii(u, v, zBase, scale = 1.0) {
    const w = 0.16 * scale;
    const h = 26 * scale;
    const pLeft0 = iso(u - w/2, v, zBase);
    const pLeft1 = iso(u - w/2, v, zBase + h);
    const pRight0 = iso(u + w/2, v, zBase);
    const pRight1 = iso(u + w/2, v, zBase + h);

    // Main vermilion pillars
    this.drawLine(pLeft0.x, pLeft0.y, pLeft1.x, pLeft1.y, PALETTE.vermilionLit);
    this.drawLine(pLeft0.x + 1, pLeft0.y, pLeft1.x + 1, pLeft1.y, PALETTE.vermilionDark);
    this.drawLine(pRight0.x, pRight0.y, pRight1.x, pRight1.y, PALETTE.vermilionLit);
    this.drawLine(pRight0.x + 1, pRight0.y, pRight1.x + 1, pRight1.y, PALETTE.vermilionDark);

    // Lower lintel (Nuki)
    const nukiZ = zBase + h * 0.72;
    const nl = iso(u - w * 0.6, v, nukiZ);
    const nr = iso(u + w * 0.6, v, nukiZ);
    this.drawLine(nl.x, nl.y, nr.x, nr.y, PALETTE.vermilionLit);
    this.drawLine(nl.x, nl.y + 1, nr.x, nr.y + 1, PALETTE.vermilionDark);

    // Upper sweeping lintel (Kasagi & Shimaki) with black cap
    const topZ = zBase + h;
    const tl = iso(u - w * 0.8, v, topZ);
    const tr = iso(u + w * 0.8, v, topZ);
    this.drawLine(tl.x, tl.y - 1, tr.x, tr.y - 1, PALETTE.darkOutline); // black top
    this.drawLine(tl.x, tl.y, tr.x, tr.y, PALETTE.vermilionLit);
    this.drawLine(tl.x, tl.y + 1, tr.x, tr.y + 1, PALETTE.vermilionDark);
  }

  // Draw Lantern (Chōchin / Ishidōrō)
  drawLantern(u, v, z, type = 'paper') {
    const p = iso(u, v, z);
    if (type === 'paper') {
      // Red or amber hanging paper lantern
      this.drawLine(p.x, p.y - 6, p.x, p.y - 4, PALETTE.darkOutline); // string
      this.setPixel(p.x, p.y - 3, PALETTE.darkOutline); // cap
      this.setPixel(p.x - 1, p.y - 2, PALETTE.vermilionLit);
      this.setPixel(p.x, p.y - 2, PALETTE.goldLit);
      this.setPixel(p.x + 1, p.y - 2, PALETTE.vermilionShadow);
      this.setPixel(p.x - 1, p.y - 1, PALETTE.vermilionLit);
      this.setPixel(p.x, p.y - 1, PALETTE.goldLit);
      this.setPixel(p.x + 1, p.y - 1, PALETTE.vermilionShadow);
      this.setPixel(p.x, p.y, PALETTE.darkOutline); // base
    } else {
      // Stone lantern (Yukimi-dōrō / Kasuga-dōrō)
      this.drawLine(p.x, p.y + 1, p.x, p.y + 7, PALETTE.stoneMid); // stone pillar
      this.fillPoly([
        { x: p.x - 3, y: p.y - 1 }, { x: p.x + 3, y: p.y - 1 },
        { x: p.x + 2, y: p.y + 1 }, { x: p.x - 2, y: p.y + 1 }
      ], PALETTE.goldLit, PALETTE.darkOutline); // light chamber
      // stone cap
      this.fillPoly([
        { x: p.x, y: p.y - 4 }, { x: p.x + 4, y: p.y - 1 },
        { x: p.x - 4, y: p.y - 1 }
      ], PALETTE.stoneLit, PALETTE.darkOutline);
    }
  }

  // Draw Wooden Waterwheel (Mizuguruma)
  drawWaterwheel(u, v, zCenter, radius = 10, isFlume = true) {
    const c = iso(u, v, zCenter);
    // Draw circular wooden rim
    for (let a = 0; a < 360; a += 15) {
      const rad = a * Math.PI / 180;
      const px = Math.round(c.x + Math.cos(rad) * radius);
      const py = Math.round(c.y + Math.sin(rad) * (radius * 0.8));
      this.setPixel(px, py, PALETTE.woodMid);
      // inner hub
      const hx = Math.round(c.x + Math.cos(rad) * (radius * 0.4));
      const hy = Math.round(c.y + Math.sin(rad) * (radius * 0.32));
      this.setPixel(hx, hy, PALETTE.woodDark);
    }
    // Spokes
    this.drawLine(c.x - radius, c.y, c.x + radius, c.y, PALETTE.woodLit);
    this.drawLine(c.x, c.y - radius * 0.8, c.x, c.y + radius * 0.8, PALETTE.woodLit);
    // Axle
    this.setPixel(c.x, c.y, PALETTE.darkOutline);

    // Splashing water
    this.setPixel(c.x - 3, c.y + radius * 0.8, PALETTE.waterLit);
    this.setPixel(c.x + 2, c.y + radius * 0.8, PALETTE.waterLit);
    this.setPixel(c.x + 4, c.y + radius * 0.8 + 1, PALETTE.shojiLit);
  }

  // Draw Sakura Blossom Tree
  drawSakuraTree(u, v, zBase = 0) {
    const root = iso(u, v, zBase);
    const trunkTop = { x: root.x, y: root.y - 14 };

    // Trunk
    this.drawLine(root.x, root.y, trunkTop.x, trunkTop.y, PALETTE.woodDark);
    this.drawLine(root.x + 1, root.y, trunkTop.x + 1, trunkTop.y, PALETTE.woodMid);

    // Foliage puffs (delicate pink clusters)
    const puffs = [
      { dx: 0, dy: -22, r: 8 },
      { dx: -7, dy: -18, r: 6 },
      { dx: 6, dy: -17, r: 6 },
      { dx: -3, dy: -26, r: 5 }
    ];

    for (const puff of puffs) {
      const cx = trunkTop.x + puff.dx;
      const cy = trunkTop.y + puff.dy;
      for (let y = -puff.r; y <= puff.r; y++) {
        for (let x = -puff.r; x <= puff.r; x++) {
          if (x*x + y*y <= puff.r * puff.r) {
            const isHighlight = (y < -puff.r * 0.3 && x < 0);
            const isShadow = (y > puff.r * 0.3 || x > puff.r * 0.4);
            const col = isHighlight ? PALETTE.sakuraHighlight : isShadow ? PALETTE.sakuraShadow : PALETTE.sakuraLit;
            this.setPixel(cx + x, cy + y, col);
          }
        }
      }
    }

    // Fallen petals on ground
    for (let i = 0; i < 6; i++) {
      const px = root.x + (i * 7 % 13) - 6;
      const py = root.y + (i * 5 % 9) + 2;
      this.setPixel(px, py, PALETTE.sakuraLit);
    }
  }

  // Draw Stepping Stones (Tobi-ishi)
  drawSteppingStones(points) {
    for (const pt of points) {
      const p = iso(pt.u, pt.v, 0);
      this.setPixel(p.x, p.y, PALETTE.stoneLit);
      this.setPixel(p.x + 1, p.y, PALETTE.stoneMid);
      this.setPixel(p.x, p.y + 1, PALETTE.stoneShadow);
      this.setPixel(p.x + 1, p.y + 1, PALETTE.stoneDark);
    }
  }
}

console.log('KyotoCanvas generator engine ready.');

// Output folder
if (!fs.existsSync('kyoto_output')) {
  fs.mkdirSync('kyoto_output');
}

module.exports = {
  createBaseTile,
  KyotoCanvas,
  PALETTE,
  iso
};
