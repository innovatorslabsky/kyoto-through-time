import { TownState, getSeasonInfo } from './simulationEngine';

// Pre-render 3 frames of pixel-art fire to offscreen canvases for crisp pixelated rendering
const FIRE_FRAME_CANVASES: HTMLCanvasElement[] = [];

function initFireFrames() {
  if (FIRE_FRAME_CANVASES.length > 0) return;

  const framePixels = [
    // Frame 0 (center tall flame, small side flickers)
    [
      '........YY........',
      '.......YYYY.......',
      '......YOOOYY......',
      '.....YOOOOOOY.....',
      '....YORRRROOOY....',
      '...YORRRRRROOOY...',
      '..YOORRRRRRROOOY..',
      '..OORRRDRRRROOO...',
      '..OORRDDDRRROOO...',
      '..OORRDDDRRROO....',
      '...OORRRRRROO.....',
      '....OORRRROO......',
      '.....OORROO.......',
      '......OOOO........',
      '..................',
      '.......Y..........',
    ],
    // Frame 1 (flickering left, rising ember)
    [
      '.......YY.........',
      '......YYYY........',
      '.....YYOOOYY......',
      '....YORROOOOY.....',
      '...YORRRRROOOY....',
      '..YORRRRRRROOY....',
      '..OORRRDRRRROOY...',
      '..OORRDDDRRROO....',
      '...OORDDDRRRO.....',
      '...OORRRRRROO.....',
      '....OORRRROO......',
      '.....OORROO.......',
      '......OOOO........',
      '........Y.........',
      '..................',
      '.........Y........',
    ],
    // Frame 2 (flickering right, crackling embers)
    [
      '.........YY.......',
      '........YYYY......',
      '......YYOOOYY.....',
      '.....YOOOOOROY....',
      '....YOOORRRRROY...',
      '...YOORRRRRRROOY..',
      '....OORRRDRRROOY..',
      '....OORRDDDRRROO..',
      '.....OORDDDRRRO...',
      '.....OORRRRRROO...',
      '......OORRRROO....',
      '.......OORROO.....',
      '........OOOO......',
      '.....Y............',
      '..................',
      '...........Y......',
    ],
  ];

  const palette: Record<string, string> = {
    Y: '#ffe066', // Bright yellow flame tip
    O: '#ff922b', // Vibrant orange body
    R: '#e03131', // Deep crimson heart
    D: '#9c1c1c', // Dark red base
  };

  framePixels.forEach((grid) => {
    const canvas = document.createElement('canvas');
    canvas.width = 36;
    canvas.height = 36;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      const pixelSize = 2;
      for (let y = 0; y < grid.length; y++) {
        const row = grid[y];
        for (let x = 0; x < row.length; x++) {
          const char = row[x];
          if (palette[char]) {
            ctx.fillStyle = palette[char];
            ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
          }
        }
      }
    }
    FIRE_FRAME_CANVASES.push(canvas);
  });
}

export function renderSimulationOverlay(
  ctx: CanvasRenderingContext2D,
  state: TownState,
  constants: {
    ROWS: number;
    COLS: number;
    HALF_W: number;
    QUARTER_W: number;
    ORIGIN_X: number;
    ORIGIN_Y: number;
    animTime: number;
  }
) {
  initFireFrames();

  const { ROWS, COLS, HALF_W, QUARTER_W, ORIGIN_X, ORIGIN_Y, animTime } = constants;

  // 1. Seasonal map atmosphere tint
  const season = getSeasonInfo(state.day);
  ctx.save();
  const worldW = (ROWS + COLS) * HALF_W + 128;
  const worldH = HALF_W + (ROWS + COLS) * QUARTER_W + 128;
  ctx.fillStyle = season.tint;
  ctx.fillRect(-100, -100, worldW + 200, worldH + 200);
  ctx.restore();

  // 2. Render overlays on individual houses: abandoned gray wash & warning icon
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r}_${c}`;
      const house = state.houses[key];
      const ox = ORIGIN_X + (c - r) * HALF_W;
      const oy = ORIGIN_Y + (r + c) * QUARTER_W;

      // Abandoned house overlay
      if (house && house.isAbandoned) {
        ctx.save();
        // Diamond ground gray tint
        ctx.beginPath();
        ctx.moveTo(ox + 64, oy + 48);
        ctx.lineTo(ox + 120, oy + 76);
        ctx.lineTo(ox + 64, oy + 104);
        ctx.lineTo(ox + 8, oy + 76);
        ctx.closePath();
        ctx.fillStyle = 'rgba(70, 75, 85, 0.48)';
        ctx.fill();

        // Warning Icon floating above
        const bob = Math.sin(animTime * 3 + r + c) * 3;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚠️', ox + 64, oy + 28 + bob);

        ctx.font = '600 10px monospace';
        ctx.fillStyle = '#ff6b6b';
        ctx.fillText('ABANDONED', ox + 64, oy + 44 + bob);
        ctx.restore();
      }

      // Fire simulation 3-frame pixel-art animation
      const fire = state.fires[key];
      if (fire) {
        ctx.save();
        const frameIndex = Math.floor(animTime * 6) % 3;
        const fireCanvas = FIRE_FRAME_CANVASES[frameIndex];
        if (fireCanvas) {
          // Draw fire centered on the roof of the burning house
          const fireX = ox + 64 - fireCanvas.width / 2;
          const fireY = oy + 32 - fireCanvas.height / 2 + Math.sin(animTime * 4) * 2;
          ctx.drawImage(fireCanvas, fireX, fireY);

          // If being extinguished by watchtower, draw water spray sparkles
          if (fire.extinguishing) {
            ctx.fillStyle = 'rgba(120, 220, 255, 0.8)';
            for (let i = 0; i < 4; i++) {
              const sx = ox + 44 + Math.sin(animTime * 8 + i * 2) * 20;
              const sy = oy + 20 + Math.cos(animTime * 8 + i * 3) * 14;
              ctx.fillRect(sx, sy, 3, 3);
            }
          }
        }
        ctx.restore();
      }
    }
  }
}
