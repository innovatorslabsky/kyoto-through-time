const fs = require('fs');
const { PNG } = require('pngjs');

// Helper to create 128x128 RGBA buffer
function createTileCanvas(baseImagePath) {
  let png;
  if (baseImagePath && fs.existsSync(baseImagePath)) {
    png = PNG.sync.read(fs.readFileSync(baseImagePath));
  } else {
    png = new PNG({ width: 128, height: 128 });
    for (let i = 0; i < png.data.length; i += 4) {
      png.data[i] = 0; png.data[i+1] = 0; png.data[i+2] = 0; png.data[i+3] = 0;
    }
  }
  return png;
}

// Convert isometric coordinates (u: 0..1 NW-SE, v: 0..1 NE-SW, z: height in pixels) to screen (x, y)
// u goes along NW -> SE axis (screen dx = +64, dy = +32)
// v goes along NE -> SW axis (screen dx = -64, dy = +32)
// z goes up (screen dy = -z)
// Ground center is at u=0.5, v=0.5 -> x = 64, y = 96
function isoToScreen(u, v, z = 0) {
  const x = Math.round(64 + (u - v) * 64);
  const y = Math.round(64 + (u + v) * 32 - z);
  return { x, y };
}

function hexToRgba(hex, alpha = 255) {
  const num = parseInt(hex.replace('#', ''), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    a: alpha
  };
}

class PixelRenderer {
  constructor(png) {
    this.png = png;
    this.width = png.width;
    this.height = png.height;
  }

  setPixel(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    const idx = (y * this.width + x) << 2;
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

  // Draw convex quad
  fillQuad(p0, p1, p2, p3, color, outlineColor) {
    const minY = Math.max(0, Math.min(p0.y, p1.y, p2.y, p3.y));
    const maxY = Math.min(this.height - 1, Math.max(p0.y, p1.y, p2.y, p3.y));
    const edges = [[p0, p1], [p1, p2], [p2, p3], [p3, p0]];

    for (let y = minY; y <= maxY; y++) {
      let xIntersects = [];
      for (const [a, b] of edges) {
        if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
          const t = (y - a.y) / (b.y - a.y);
          xIntersects.push(a.x + t * (b.x - a.x));
        }
      }
      if (xIntersects.length >= 2) {
        xIntersects.sort((a, b) => a - b);
        const minX = Math.round(xIntersects[0]);
        const maxX = Math.round(xIntersects[xIntersects.length - 1]);
        for (let x = minX; x <= maxX; x++) {
          this.setPixel(x, y, color);
        }
      }
    }

    if (outlineColor) {
      this.drawLine(p0.x, p0.y, p1.x, p1.y, outlineColor);
      this.drawLine(p1.x, p1.y, p2.x, p2.y, outlineColor);
      this.drawLine(p2.x, p2.y, p3.x, p3.y, outlineColor);
      this.drawLine(p3.x, p3.y, p0.x, p0.y, outlineColor);
    }
  }
}

console.log('PixelRenderer helper loaded');
