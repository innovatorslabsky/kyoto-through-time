const fs = require('fs');
const { PNG } = require('pngjs');

const meadowPng = PNG.sync.read(fs.readFileSync('meadow_orig.png'));

function createBaseTile() {
  const png = new PNG({ width: 128, height: 128 });
  for (let i = 0; i < png.data.length; i++) png.data[i] = meadowPng.data[i];
  return png;
}

function iso(u, v, z = 0) {
  return {
    x: Math.round(64 + (u - v) * 64),
    y: Math.round(64 + (u + v) * 32 - z)
  };
}

const C = {
  outline: { r: 26, g: 22, b: 18 },
  deepOutline: { r: 16, g: 14, b: 12 },
  kawaraHi: { r: 106, g: 116, b: 138 },
  kawaraLit: { r: 68, g: 76, b: 94 },
  kawaraMid: { r: 50, g: 56, b: 70 },
  kawaraShd: { r: 34, g: 38, b: 48 },
  kawaraDark: { r: 22, g: 24, b: 32 },
  thatchHi: { r: 184, g: 154, b: 100 },
  thatchLit: { r: 148, g: 120, b: 74 },
  thatchMid: { r: 116, g: 90, b: 54 },
  thatchShd: { r: 84, g: 62, b: 34 },
  woodHi: { r: 132, g: 88, b: 54 },
  woodLit: { r: 96, g: 62, b: 38 },
  woodMid: { r: 70, g: 44, b: 26 },
  woodShd: { r: 48, g: 28, b: 16 },
  woodDark: { r: 32, g: 18, b: 10 },
  plasterLit: { r: 246, g: 240, b: 230 },
  plasterMid: { r: 226, g: 218, b: 202 },
  plasterShd: { r: 176, g: 166, b: 152 },
  earthLit: { r: 210, g: 176, b: 130 },
  earthMid: { r: 178, g: 144, b: 102 },
  shojiLit: { r: 254, g: 250, b: 244 },
  vermilionHi: { r: 250, g: 92, b: 70 },
  vermilionLit: { r: 222, g: 56, b: 42 },
  vermilionMid: { r: 174, g: 38, b: 26 },
  vermilionShd: { r: 108, g: 22, b: 14 },
  stoneHi: { r: 164, g: 162, b: 170 },
  stoneLit: { r: 132, g: 130, b: 138 },
  stoneMid: { r: 96, g: 94, b: 102 },
  stoneShd: { r: 66, g: 64, b: 72 },
  stoneDark: { r: 42, g: 40, b: 46 },
  goldHi: { r: 255, g: 224, b: 90 },
  goldLit: { r: 246, g: 196, b: 54 },
  sakuraHi: { r: 255, g: 214, b: 228 },
  sakuraLit: { r: 240, g: 150, b: 180 },
  sakuraShd: { r: 188, g: 94, b: 126 },
  bambooHi: { r: 160, g: 212, b: 96 },
  bambooLit: { r: 110, g: 168, b: 60 },
  bambooShd: { r: 64, g: 112, b: 36 },
  waterLit: { r: 84, g: 156, b: 218 },
  waterMid: { r: 52, g: 116, b: 182 },
  indigoNoren: { r: 36, g: 66, b: 108 }
};

class Canvas {
  constructor(basePng) {
    this.png = new PNG({ width: 128, height: 128 });
    if (basePng) {
      for (let i = 0; i < this.png.data.length; i++) this.png.data[i] = basePng.data[i];
    }
  }

  setPixel(x, y, color) {
    x = Math.round(x); y = Math.round(y);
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

  drawShadow(u0, v0, u1, v1) {
    const s0 = iso(u0 + 0.05, v0, 0);
    const s1 = iso(u1 + 0.16, v0, 0);
    const s2 = iso(u1 + 0.16, v1 + 0.08, 0);
    const s3 = iso(u0 + 0.05, v1 + 0.08, 0);
    this.fillPoly([s0, s1, s2, s3], { r: 18, g: 36, b: 18, a: 110 });
  }

  drawPlinth(u0, v0, u1, v1, height = 4) {
    const f0 = iso(u0, v0, 0);
    const f1 = iso(u1, v0, 0);
    const f2 = iso(u1, v1, 0);
    const f3 = iso(u0, v1, 0);

    const t0 = iso(u0, v0, height);
    const t1 = iso(u1, v0, height);
    const t2 = iso(u1, v1, height);
    const t3 = iso(u0, v1, height);

    this.fillPoly([t3, t2, f2, f3], C.stoneLit, C.outline);
    this.fillPoly([t2, t1, f1, f2], C.stoneMid, C.outline);
    this.fillPoly([t0, t1, t2, t3], C.stoneHi, C.outline);
  }

  drawWallPrism(u0, v0, u1, v1, zBase, zHeight, options = {}) {
    const lit = options.lit || C.plasterLit;
    const shadow = options.shadow || C.plasterMid;
    const outline = C.outline;

    const b0 = iso(u0, v0, zBase);
    const b1 = iso(u1, v0, zBase);
    const b2 = iso(u1, v1, zBase);
    const b3 = iso(u0, v1, zBase);

    const t0 = iso(u0, v0, zBase + zHeight);
    const t1 = iso(u1, v0, zBase + zHeight);
    const t2 = iso(u1, v1, zBase + zHeight);
    const t3 = iso(u0, v1, zBase + zHeight);

    this.fillPoly([t3, t2, b2, b3], lit, outline);
    this.fillPoly([t2, t1, b1, b2], shadow, outline);

    if (options.posts !== false) {
      const pLit = options.timberLit || C.woodMid;
      const pShd = options.timberShd || C.woodDark;
      this.drawLine(b3.x, b3.y, t3.x, t3.y, pLit);
      this.drawLine(b3.x + 1, b3.y, t3.x + 1, t3.y, pLit);
      this.drawLine(b2.x, b2.y, t2.x, t2.y, pShd);
      this.drawLine(b2.x + 1, b2.y, t2.x + 1, t2.y, pShd);
      this.drawLine(b1.x, b1.y, t1.x, t1.y, pShd);
    }

    return { b0, b1, b2, b3, t0, t1, t2, t3 };
  }

  drawKyotoRoof(u0, v0, u1, v1, zBase, zRidge, options = {}) {
    const ov = options.overhang !== undefined ? options.overhang : 0.06;
    const tileLit = options.tileLit || C.kawaraLit;
    const tileShd = options.tileShd || C.kawaraShd;
    const outline = C.deepOutline;

    const ou0 = u0 - ov;
    const ov0 = v0 - ov;
    const ou1 = u1 + ov;
    const ov1 = v1 + ov;
    const midV = (v0 + v1) / 2;

    const eLeft = iso(ou0, ov1, zBase + 2);
    const eFront = iso(ou1, ov1, zBase);
    const eRight = iso(ou1, ov0, zBase + 2);

    let r0, r1;
    if (options.hip) {
      const ro = (u1 - u0) * 0.22;
      r0 = iso(u0 + ro, midV, zRidge);
      r1 = iso(u1 - ro, midV, zRidge);
    } else {
      r0 = iso(ou0 + 0.02, midV, zRidge);
      r1 = iso(ou1 - 0.02, midV, zRidge);
    }

    const eLeftUnder = iso(ou0, ov1, zBase - 2);
    const eFrontUnder = iso(ou1, ov1, zBase - 2);
    const eRightUnder = iso(ou1, ov0, zBase - 2);
    this.fillPoly([eLeft, eFront, eFrontUnder, eLeftUnder], C.woodDark, outline);
    this.fillPoly([eFront, eRight, eRightUnder, eFrontUnder], { r: 24, g: 14, b: 8 }, outline);

    this.fillPoly([eLeft, r0, r1, eFront], tileLit, outline);
    this.fillPoly([eFront, r1, eRight], tileShd, outline);

    const grooves = options.grooves || 5;
    for (let i = 1; i < grooves; i++) {
      const t = i / grooves;
      const gx0 = Math.round(eLeft.x + t * (eFront.x - eLeft.x));
      const gy0 = Math.round(eLeft.y + t * (eFront.y - eLeft.y));
      const gx1 = Math.round(r0.x + t * (r1.x - r0.x));
      const gy1 = Math.round(r0.y + t * (r1.y - r0.y));
      this.drawLine(gx0, gy0, gx1, gy1, C.kawaraDark);
    }

    this.fillPoly([
      { x: r0.x, y: r0.y - 2 },
      { x: r1.x, y: r1.y - 2 },
      r1, r0
    ], C.kawaraHi, outline);

    this.setPixel(r0.x - 1, r0.y - 3, C.stoneHi);
    this.setPixel(r0.x, r0.y - 3, C.stoneMid);
    this.setPixel(r1.x + 1, r1.y - 3, C.stoneHi);
    this.setPixel(r1.x, r1.y - 3, C.stoneMid);
  }

  drawShojiLattice(u0, u1, vFront, z0, z1, cols = 4) {
    const s0 = iso(u0, vFront, z0);
    const s1 = iso(u1, vFront, z0);
    const s2 = iso(u1, vFront, z1);
    const s3 = iso(u0, vFront, z1);
    this.fillPoly([s3, s2, s1, s0], C.shojiLit, C.woodMid);

    for (let c = 1; c < cols; c++) {
      const tu = u0 + (c / cols) * (u1 - u0);
      const p0 = iso(tu, vFront, z0);
      const p1 = iso(tu, vFront, z1);
      this.drawLine(p0.x, p0.y, p1.x, p1.y, C.woodMid);
    }
  }

  drawNoren(u0, u1, vFront, zTop, zBottom, color = C.vermilionLit) {
    const p0 = iso(u0, vFront + 0.01, zBottom);
    const p1 = iso(u1, vFront + 0.01, zBottom);
    const p2 = iso(u1, vFront + 0.01, zTop);
    const p3 = iso(u0, vFront + 0.01, zTop);
    this.fillPoly([p3, p2, p1, p0], color, C.outline);
    const midX = Math.round((p0.x + p1.x) / 2);
    const midY = Math.round((p0.y + p2.y) / 2);
    this.setPixel(midX, midY, C.shojiLit);
    this.setPixel(midX + 1, midY, C.shojiLit);
  }

  drawLantern(u, v, z, type = 'paper') {
    const p = iso(u, v, z);
    if (type === 'paper') {
      this.drawLine(p.x, p.y - 5, p.x, p.y - 3, C.deepOutline);
      this.setPixel(p.x, p.y - 3, C.deepOutline);
      this.fillPoly([
        { x: p.x - 2, y: p.y - 2 }, { x: p.x + 2, y: p.y - 2 },
        { x: p.x + 2, y: p.y + 1 }, { x: p.x - 2, y: p.y + 1 }
      ], C.vermilionLit, C.outline);
      this.setPixel(p.x, p.y - 1, C.goldHi);
      this.setPixel(p.x, p.y + 2, C.deepOutline);
    } else {
      this.drawLine(p.x, p.y + 1, p.x, p.y + 6, C.stoneMid);
      this.fillPoly([
        { x: p.x - 3, y: p.y - 1 }, { x: p.x + 3, y: p.y - 1 },
        { x: p.x + 2, y: p.y + 1 }, { x: p.x - 2, y: p.y + 1 }
      ], C.goldLit, C.outline);
      this.fillPoly([
        { x: p.x, y: p.y - 4 }, { x: p.x + 4, y: p.y - 1 },
        { x: p.x - 4, y: p.y - 1 }
      ], C.stoneLit, C.outline);
    }
  }

  drawTorii(u, v, zBase, scale = 1.0) {
    const w = 0.16 * scale;
    const h = 26 * scale;
    const pLeft0 = iso(u - w/2, v, zBase);
    const pLeft1 = iso(u - w/2, v, zBase + h);
    const pRight0 = iso(u + w/2, v, zBase);
    const pRight1 = iso(u + w/2, v, zBase + h);

    this.drawLine(pLeft0.x, pLeft0.y, pLeft1.x, pLeft1.y, C.vermilionLit);
    this.drawLine(pLeft0.x + 1, pLeft0.y, pLeft1.x + 1, pLeft1.y, C.vermilionShd);
    this.drawLine(pRight0.x, pRight0.y, pRight1.x, pRight1.y, C.vermilionLit);
    this.drawLine(pRight0.x + 1, pRight0.y, pRight1.x + 1, pRight1.y, C.vermilionShd);

    const nukiZ = zBase + h * 0.72;
    const nl = iso(u - w * 0.6, v, nukiZ);
    const nr = iso(u + w * 0.6, v, nukiZ);
    this.drawLine(nl.x, nl.y, nr.x, nr.y, C.vermilionLit);
    this.drawLine(nl.x, nl.y + 1, nr.x, nr.y + 1, C.vermilionShd);

    const topZ = zBase + h;
    const tl = iso(u - w * 0.8, v, topZ);
    const tr = iso(u + w * 0.8, v, topZ);
    this.drawLine(tl.x, tl.y - 1, tr.x, tr.y - 1, C.deepOutline);
    this.drawLine(tl.x, tl.y, tr.x, tr.y, C.vermilionLit);
    this.drawLine(tl.x, tl.y + 1, tr.x, tr.y + 1, C.vermilionShd);
  }

  drawWaterwheel(u, v, zCenter, radius = 10) {
    const pt = iso(u, v, zCenter);
    for (let a = 0; a < 360; a += 15) {
      const rad = a * Math.PI / 180;
      const px = Math.round(pt.x + Math.cos(rad) * radius);
      const py = Math.round(pt.y + Math.sin(rad) * (radius * 0.8));
      this.setPixel(px, py, C.woodMid);
      const hx = Math.round(pt.x + Math.cos(rad) * (radius * 0.4));
      const hy = Math.round(pt.y + Math.sin(rad) * (radius * 0.32));
      this.setPixel(hx, hy, C.woodDark);
    }
    this.drawLine(pt.x - radius, pt.y, pt.x + radius, pt.y, C.woodLit);
    this.drawLine(pt.x, pt.y - radius * 0.8, pt.x, pt.y + radius * 0.8, C.woodLit);
    this.setPixel(pt.x, pt.y, C.deepOutline);
    this.setPixel(pt.x - 3, pt.y + radius * 0.8, C.waterLit);
    this.setPixel(pt.x + 2, pt.y + radius * 0.8, C.waterLit);
  }

  drawSakuraTree(u, v, zBase = 0) {
    const root = iso(u, v, zBase);
    const trunkTop = { x: root.x, y: root.y - 14 };

    this.drawLine(root.x, root.y, trunkTop.x, trunkTop.y, C.woodDark);
    this.drawLine(root.x + 1, root.y, trunkTop.x + 1, trunkTop.y, C.woodMid);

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
            const col = isHighlight ? C.sakuraHi : isShadow ? C.sakuraShd : C.sakuraLit;
            this.setPixel(cx + x, cy + y, col);
          }
        }
      }
    }

    for (let i = 0; i < 6; i++) {
      const px = root.x + (i * 7 % 13) - 6;
      const py = root.y + (i * 5 % 9) + 2;
      this.setPixel(px, py, C.sakuraLit);
    }
  }

  drawBambooClump(u, v, count = 4, height = 28) {
    for (let i = 0; i < count; i++) {
      const bu = u + (i * 0.04) - 0.06;
      const bv = v + ((i * 3) % 4) * 0.03 - 0.04;
      const p0 = iso(bu, bv, 0);
      const p1 = iso(bu, bv, height - (i * 3));
      this.drawLine(p0.x, p0.y, p1.x, p1.y, C.bambooLit);
      // Nodes
      for (let z = 6; z < height - 6; z += 7) {
        const np = iso(bu, bv, z);
        this.setPixel(np.x, np.y, C.bambooShd);
      }
      // Top leaves
      this.drawLine(p1.x, p1.y, p1.x - 3, p1.y + 2, C.bambooHi);
      this.drawLine(p1.x, p1.y, p1.x + 3, p1.y + 2, C.bambooHi);
    }
  }

  drawBarrel(u, v, z = 0, isSake = false) {
    const p = iso(u, v, z);
    const col = isSake ? C.shojiLit : C.woodMid;
    this.fillPoly([
      { x: p.x - 3, y: p.y - 7 }, { x: p.x + 3, y: p.y - 7 },
      { x: p.x + 4, y: p.y - 3 }, { x: p.x + 3, y: p.y },
      { x: p.x - 3, y: p.y }, { x: p.x - 4, y: p.y - 3 }
    ], col, C.outline);
    if (isSake) {
      // red kanji seal
      this.setPixel(p.x, p.y - 4, C.vermilionLit);
      this.setPixel(p.x, p.y - 3, C.vermilionLit);
    }
  }
}

console.log('Canvas engine prepared, creating builder map...');
module.exports = { Canvas, C, iso, createBaseTile };
