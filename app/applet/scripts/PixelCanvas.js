const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

// Load base grass template from d12
const d12Data = fs.readFileSync('/tmp/d12_orig.png');
const d12Png = PNG.sync.read(d12Data);

class PixelCanvas {
  constructor(width = 128, height = 128) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
    // Copy base grass
    for (let i = 0; i < this.data.length; i++) {
      this.data[i] = d12Png.data[i];
    }
  }

  getPixel(x, y) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return null;
    const idx = (y * this.width + x) * 4;
    return [this.data[idx], this.data[idx + 1], this.data[idx + 2], this.data[idx + 3]];
  }

  setPixel(x, y, r, g, b, a = 255) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    const idx = (y * this.width + x) * 4;
    if (a >= 255) {
      this.data[idx] = r;
      this.data[idx + 1] = g;
      this.data[idx + 2] = b;
      this.data[idx + 3] = 255;
    } else if (a > 0) {
      const alpha = a / 255;
      const inv = 1 - alpha;
      this.data[idx] = Math.round(r * alpha + this.data[idx] * inv);
      this.data[idx + 1] = Math.round(g * alpha + this.data[idx + 1] * inv);
      this.data[idx + 2] = Math.round(b * alpha + this.data[idx + 2] * inv);
      this.data[idx + 3] = Math.min(255, Math.round(this.data[idx + 3] + a));
    }
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    const num = parseInt(hex, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  setPixelHex(x, y, hex, a = 255) {
    const [r, g, b] = this.hexToRgb(hex);
    this.setPixel(x, y, r, g, b, a);
  }

  toScreen(isoX, isoY, isoZ) {
    return {
      sx: Math.round(64 + (isoX - isoY)),
      sy: Math.round(96 + (isoX + isoY) * 0.5 - isoZ)
    };
  }

  // Draw ground shadow
  drawGroundShadow(minX, maxX, minY, maxY) {
    // Cast shadow towards +X, +Y on ground (SE)
    const shadowOffset = 6;
    for (let x = minX; x <= maxX + shadowOffset; x++) {
      for (let y = minY; y <= maxY + shadowOffset; y++) {
        const { sx, sy } = this.toScreen(x, y, 0);
        const p = this.getPixel(sx, sy);
        if (p && p[3] > 100) {
          // Darken existing grass/ground pixel
          this.setPixel(sx, sy, Math.round(p[0] * 0.55), Math.round(p[1] * 0.6), Math.round(p[2] * 0.55), p[3]);
        }
      }
    }
  }

  // Draw stone foundation or pathway
  drawStonePaving(minX, maxX, minY, maxY) {
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const { sx, sy } = this.toScreen(x, y, 0);
        const noise = ((x * 13 + y * 37) % 7);
        const color = noise < 2 ? '#8e8c89' : noise < 5 ? '#a2a09c' : '#787673';
        this.setPixelHex(sx, sy, color);
      }
    }
  }

  // Draw isometric 3D box
  drawIsoBox(minX, maxX, minY, maxY, minZ, maxZ, options = {}) {
    const {
      topColor = '#e8dfcf',
      swColor = '#dcd3c3',
      seColor = '#b8af9f',
      outlineColor = '#3a281a',
      isWall = false,
      hasLattice = false,
      timberFrame = true
    } = options;

    // Draw SW face (minY edge from minX to maxX)
    // Left face illuminated by top-left sun
    for (let x = minX; x <= maxX; x++) {
      for (let z = minZ; z <= maxZ; z++) {
        const { sx, sy } = this.toScreen(x, minY, z);
        let color = swColor;
        if (hasLattice) {
          // Timber lattice pattern
          const isPost = (x === minX || x === maxX || (x - minX) % 6 === 0);
          const isBeam = (z === minZ || z === maxZ || (z - minZ) % 6 === 0);
          if (isPost || isBeam) {
            color = timberFrame ? '#4a3220' : '#684a32';
          } else {
            color = '#faf6ed'; // Shoji paper
          }
        }
        this.setPixelHex(sx, sy, color);
      }
    }

    // Draw SE face (maxX edge from minY to maxY)
    // Right face shaded
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        const { sx, sy } = this.toScreen(maxX, y, z);
        let color = seColor;
        if (hasLattice) {
          const isPost = (y === minY || y === maxY || (y - minY) % 6 === 0);
          const isBeam = (z === minZ || z === maxZ || (z - minZ) % 6 === 0);
          if (isPost || isBeam) {
            color = '#382414';
          } else {
            color = '#ddd6c8'; // Shaded shoji
          }
        }
        this.setPixelHex(sx, sy, color);
      }
    }

    // Draw Top face (at maxZ)
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        const { sx, sy } = this.toScreen(x, y, maxZ);
        this.setPixelHex(sx, sy, topColor);
      }
    }

    // Outline edges
    if (outlineColor) {
      for (let z = minZ; z <= maxZ; z++) {
        const p1 = this.toScreen(minX, minY, z);
        this.setPixelHex(p1.sx, p1.sy, outlineColor);
        const p2 = this.toScreen(maxX, minY, z);
        this.setPixelHex(p2.sx, p2.sy, outlineColor);
        const p3 = this.toScreen(maxX, maxY, z);
        this.setPixelHex(p3.sx, p3.sy, outlineColor);
      }
      for (let x = minX; x <= maxX; x++) {
        const p1 = this.toScreen(x, minY, minZ);
        this.setPixelHex(p1.sx, p1.sy, outlineColor);
        const p2 = this.toScreen(x, minY, maxZ);
        this.setPixelHex(p2.sx, p2.sy, outlineColor);
      }
      for (let y = minY; y <= maxY; y++) {
        const p1 = this.toScreen(maxX, y, minZ);
        this.setPixelHex(p1.sx, p1.sy, outlineColor);
        const p2 = this.toScreen(maxX, y, maxZ);
        this.setPixelHex(p2.sx, p2.sy, outlineColor);
      }
    }
  }

  // Draw traditional curved Japanese kawara tile roof
  drawCurvedJapaneseRoof(minX, maxX, minY, maxY, zBase, zPeak, options = {}) {
    const {
      roofLight = '#98b0d8',
      roofMain = '#728ab8',
      roofShadow = '#526894',
      roofDark = '#384870',
      outlineColor = '#242e4e',
      eaveFlare = 3,
      ridgeEndGold = true,
      orientation = 'sw' // 'sw' or 'se'
    } = options;

    const eaveMinX = minX - eaveFlare;
    const eaveMaxX = maxX + eaveFlare;
    const eaveMinY = minY - eaveFlare;
    const eaveMaxY = maxY + eaveFlare;

    // Roof ridge line runs across the roof
    if (orientation === 'sw') {
      // Ridge runs along X axis (yMid = (minY + maxY) / 2)
      const yMid = (eaveMinY + eaveMaxY) / 2;
      const yHalf = (eaveMaxY - eaveMinY) / 2;

      for (let x = eaveMinX; x <= eaveMaxX; x++) {
        for (let y = eaveMinY; y <= eaveMaxY; y++) {
          const distFromRidge = Math.abs(y - yMid) / yHalf; // 0 at ridge, 1 at eave
          // Gentle concave curve (sori): z curves down slightly faster then flattens/curves up at eave
          const curveFactor = Math.pow(distFromRidge, 1.25);
          const z = zPeak - (zPeak - zBase) * curveFactor;

          const { sx, sy } = this.toScreen(x, y, z);

          // Tile ribs and shading
          const isNorthSlope = y < yMid;
          const isSouthSlope = y >= yMid;
          const rib = Math.abs(x % 2) === 0;

          let color;
          if (isNorthSlope) {
            color = rib ? roofLight : roofMain;
          } else {
            color = rib ? roofShadow : roofDark;
          }

          // Eave edge highlight
          if (y === eaveMinY || y === eaveMaxY || x === eaveMinX || x === eaveMaxX) {
            color = outlineColor;
          }

          this.setPixelHex(sx, sy, color);
        }
      }

      // Draw ornamental ridge beam (mune)
      for (let x = eaveMinX - 1; x <= eaveMaxX + 1; x++) {
        const { sx, sy } = this.toScreen(x, yMid, zPeak + 1);
        this.setPixelHex(sx, sy, '#2a354c');
        const { sx: sx2, sy: sy2 } = this.toScreen(x, yMid, zPeak + 2);
        this.setPixelHex(sx2, sy2, '#485878');
      }

      // Golden or stone ridge end ornaments (onigawara)
      if (ridgeEndGold) {
        const pLeft = this.toScreen(eaveMinX - 1, yMid, zPeak + 2);
        this.setPixelHex(pLeft.sx, pLeft.sy, '#e2b448');
        this.setPixelHex(pLeft.sx, pLeft.sy - 1, '#f8d868');
        const pRight = this.toScreen(eaveMaxX + 1, yMid, zPeak + 2);
        this.setPixelHex(pRight.sx, pRight.sy, '#e2b448');
        this.setPixelHex(pRight.sx, pRight.sy - 1, '#f8d868');
      }

    } else {
      // Ridge runs along Y axis (xMid = (minX + maxX) / 2)
      const xMid = (eaveMinX + eaveMaxX) / 2;
      const xHalf = (eaveMaxX - eaveMinX) / 2;

      for (let x = eaveMinX; x <= eaveMaxX; x++) {
        for (let y = eaveMinY; y <= eaveMaxY; y++) {
          const distFromRidge = Math.abs(x - xMid) / xHalf;
          const curveFactor = Math.pow(distFromRidge, 1.25);
          const z = zPeak - (zPeak - zBase) * curveFactor;

          const { sx, sy } = this.toScreen(x, y, z);
          const isWestSlope = x < xMid;
          const rib = Math.abs(y % 2) === 0;

          let color;
          if (isWestSlope) {
            color = rib ? roofLight : roofMain;
          } else {
            color = rib ? roofShadow : roofDark;
          }

          if (y === eaveMinY || y === eaveMaxY || x === eaveMinX || x === eaveMaxX) {
            color = outlineColor;
          }

          this.setPixelHex(sx, sy, color);
        }
      }

      // Ridge beam along Y
      for (let y = eaveMinY - 1; y <= eaveMaxY + 1; y++) {
        const { sx, sy } = this.toScreen(xMid, y, zPeak + 1);
        this.setPixelHex(sx, sy, '#2a354c');
        const { sx: sx2, sy: sy2 } = this.toScreen(xMid, y, zPeak + 2);
        this.setPixelHex(sx2, sy2, '#485878');
      }

      if (ridgeEndGold) {
        const pN = this.toScreen(xMid, eaveMinY - 1, zPeak + 2);
        this.setPixelHex(pN.sx, pN.sy, '#e2b448');
        const pS = this.toScreen(xMid, eaveMaxY + 1, zPeak + 2);
        this.setPixelHex(pS.sx, pS.sy, '#e2b448');
      }
    }
  }

  // Draw stone lantern (tōrō)
  drawStoneLantern(x, y, z = 0) {
    const { sx, sy } = this.toScreen(x, y, z);
    // Base plinth
    this.setPixelHex(sx - 1, sy, '#787a80');
    this.setPixelHex(sx, sy, '#8e9096');
    this.setPixelHex(sx + 1, sy, '#66686e');
    // Shaft
    this.setPixelHex(sx, sy - 1, '#8e9096');
    this.setPixelHex(sx, sy - 2, '#8e9096');
    // Firebox with warm light
    this.setPixelHex(sx - 1, sy - 3, '#f59f00');
    this.setPixelHex(sx, sy - 3, '#ffd43b');
    this.setPixelHex(sx + 1, sy - 3, '#f08c00');
    // Hexagonal stone roof
    this.setPixelHex(sx - 2, sy - 4, '#787a80');
    this.setPixelHex(sx - 1, sy - 4, '#8e9096');
    this.setPixelHex(sx, sy - 4, '#a2a4aa');
    this.setPixelHex(sx + 1, sy - 4, '#8e9096');
    this.setPixelHex(sx + 2, sy - 4, '#66686e');
    // Top jewel finial
    this.setPixelHex(sx, sy - 5, '#e2b448');
  }

  // Draw Bonsai or Sakura cherry tree
  drawJapaneseTree(x, y, z = 0, type = 'cherry') {
    const { sx, sy } = this.toScreen(x, y, z);
    // Gnarly brown trunk
    const trunkColor = '#5c3a21';
    this.setPixelHex(sx, sy, trunkColor);
    this.setPixelHex(sx, sy - 1, trunkColor);
    this.setPixelHex(sx + 1, sy - 2, trunkColor);
    this.setPixelHex(sx, sy - 3, trunkColor);
    this.setPixelHex(sx - 1, sy - 4, trunkColor);
    this.setPixelHex(sx, sy - 5, trunkColor);

    // Foliage canopy
    const clusters = [
      { ox: 0, oy: -7, r: 4 },
      { ox: -3, oy: -6, r: 3 },
      { ox: 3, oy: -6, r: 3 },
      { ox: 0, oy: -10, r: 3 },
    ];

    clusters.forEach(c => {
      for (let dx = -c.r; dx <= c.r; dx++) {
        for (let dy = -c.r; dy <= c.r; dy++) {
          if (dx * dx + dy * dy <= c.r * c.r) {
            const px = sx + c.ox + dx;
            const py = sy + c.oy + dy;
            let col;
            if (type === 'cherry') {
              col = (dy < 0 && dx < 0) ? '#ffc9db' : dy < 0 ? '#f783ac' : '#d6336c';
            } else if (type === 'pine') {
              col = (dy < 0 && dx < 0) ? '#40c057' : dy < 0 ? '#2f9e44' : '#2b8a3e';
            } else { // Autumn maple
              col = (dy < 0 && dx < 0) ? '#ffa94d' : dy < 0 ? '#f76707' : '#d9480f';
            }
            this.setPixelHex(px, py, col);
          }
        }
      }
    });
  }

  // Draw Torii gate
  drawToriiGate(x, y, z = 0, size = 12) {
    const redLight = '#e03131';
    const redMain = '#c92a2a';
    const redDark = '#a61e1e';
    const blackTop = '#212529';

    const pLeft = this.toScreen(x - size / 2, y, z);
    const pRight = this.toScreen(x + size / 2, y, z);
    const height = Math.round(size * 1.2);

    // Left pillar
    for (let h = 0; h <= height; h++) {
      this.setPixelHex(pLeft.sx, pLeft.sy - h, redLight);
      this.setPixelHex(pLeft.sx + 1, pLeft.sy - h, redDark);
    }
    // Right pillar
    for (let h = 0; h <= height; h++) {
      this.setPixelHex(pRight.sx, pRight.sy - h, redLight);
      this.setPixelHex(pRight.sx + 1, pRight.sy - h, redDark);
    }
    // Lower lintel (nuki)
    const nukiH = Math.round(height * 0.75);
    for (let px = pLeft.sx - 1; px <= pRight.sx + 2; px++) {
      this.setPixelHex(px, pLeft.sy - nukiH, redMain);
    }
    // Upper main curved crossbeam (kasagi & shimaki)
    const topH = height + 1;
    for (let px = pLeft.sx - 3; px <= pRight.sx + 4; px++) {
      this.setPixelHex(px, pLeft.sy - topH, redMain);
      this.setPixelHex(px, pLeft.sy - topH - 1, blackTop);
    }
    // Upward flare at ends
    this.setPixelHex(pLeft.sx - 4, pLeft.sy - topH - 2, blackTop);
    this.setPixelHex(pRight.sx + 5, pRight.sy - topH - 2, blackTop);
  }

  // Draw Waterwheel (suisha)
  drawWaterwheel(x, y, z = 0, radius = 9) {
    const { sx, sy } = this.toScreen(x, y, z + radius);
    const woodLight = '#a67c52';
    const woodDark = '#6e4c2b';
    const water = '#74c0fc';

    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
      const rx = Math.round(Math.cos(angle) * radius);
      const ry = Math.round(Math.sin(angle) * radius * 0.6); // isometric foreshortening
      this.setPixelHex(sx + rx, sy + ry, woodDark);
      // Spokes to axle
      for (let step = 0; step < radius; step += 2) {
        const spx = Math.round(sx + Math.cos(angle) * step);
        const spy = Math.round(sy + Math.sin(angle) * step * 0.6);
        this.setPixelHex(spx, spy, woodLight);
      }
    }
    // Axle
    this.setPixelHex(sx, sy, '#495057');
    this.setPixelHex(sx, sy + 1, '#343a40');
    // Splash
    this.setPixelHex(sx - radius + 1, sy + radius * 0.4, water);
    this.setPixelHex(sx - radius, sy + radius * 0.5, '#e7f5ff');
  }

  // Draw Sake barrels stack (komodaru)
  drawSakeBarrels(x, y, z = 0) {
    const { sx, sy } = this.toScreen(x, y, z);
    // Draw 3 straw barrels: 2 on bottom, 1 on top
    const barrels = [
      { ox: -2, oy: 0 },
      { ox: 3, oy: 0 },
      { ox: 0, oy: -4 }
    ];
    barrels.forEach(b => {
      const bx = sx + b.ox;
      const by = sy + b.oy;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const isEdge = (Math.abs(dx) === 2 || Math.abs(dy) === 2);
          const col = isEdge ? '#8d704b' : '#f1e2cc';
          this.setPixelHex(bx + dx, by + dy, col);
        }
      }
      // Red emblem in center
      this.setPixelHex(bx, by, '#c92a2a');
    });
  }

  toPngBuffer() {
    const png = new PNG({ width: this.width, height: this.height });
    for (let i = 0; i < this.data.length; i++) {
      png.data[i] = this.data[i];
    }
    return PNG.sync.write(png);
  }

  toDataUri() {
    const buf = this.toPngBuffer();
    return 'data:image/png;base64,' + buf.toString('base64');
  }
}

module.exports = { PixelCanvas };
