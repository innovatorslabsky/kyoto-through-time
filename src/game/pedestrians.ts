// ============================================================================
// Visual-Only Walking Pedestrians (Townspeople) System for Kyoto Through Time
// ============================================================================
// - Tiny pixel townspeople walking along roads and paths
// - 4 period-authentic Kyoto outfit variants: Indigo, Chestnut Brown, Slate Grey (Traveler with Kasa Hat), Muted Red
// - 2-frame walk bob with directional facing
// - Depth-sorted into the isometric rendering pipeline
// - Pauses when game is paused; resumes when running
// - Zero gameplay, economic, quest, or save file impact
// ============================================================================

export interface Pedestrian {
  id: number;
  r: number;
  c: number;
  targetR: number;
  targetC: number;
  prevR: number;
  prevC: number;
  progress: number;
  speed: number;
  variant: number; // 0: Indigo, 1: Brown, 2: Grey Traveler, 3: Muted Red
  facing: 'left' | 'right';
  bobFrame: 0 | 1;
  waitTimer: number;
}

// 4 outfit variants × 2 frames × 2 directions = 16 cached offscreen canvases
const SPRITE_CACHE: Record<string, HTMLCanvasElement> = {};
let spritesInitialized = false;

// Pre-render pixel-art pedestrian sprites
function initPedestrianSprites() {
  if (spritesInitialized) return;
  spritesInitialized = true;

  // 14x20 pixel templates
  // Color palette definitions
  interface OutfitPalette {
    hair: string;
    hairDark: string;
    skin: string;
    skinShadow: string;
    eye: string;
    kimono: string;
    kimonoDark: string;
    kimonoLight: string;
    obi: string;
    obiDark: string;
    sandal: string;
    hat?: string;
    hatDark?: string;
  }

  const PALETTES: OutfitPalette[] = [
    // 0: Indigo Commoner / Artisan
    {
      hair: '#1e2029',
      hairDark: '#12131a',
      skin: '#fbd3a2',
      skinShadow: '#e2b37e',
      eye: '#2b211b',
      kimono: '#2d4b75',
      kimonoDark: '#1c314f',
      kimonoLight: '#466c9f',
      obi: '#f0ece1',
      obiDark: '#cfc8b8',
      sandal: '#d4ba88',
    },
    // 1: Chestnut Brown Merchant / Shopkeeper
    {
      hair: '#1f1b18',
      hairDark: '#14110e',
      skin: '#fcd3a5',
      skinShadow: '#e3b482',
      eye: '#261b14',
      kimono: '#6d4838',
      kimonoDark: '#462c21',
      kimonoLight: '#8f624d',
      obi: '#e2d5c3',
      obiDark: '#c1b19b',
      sandal: '#cbaf7c',
    },
    // 2: Slate Grey Traveler with Kasa Straw Hat
    {
      hair: '#242a30',
      hairDark: '#181b20',
      skin: '#fad4a7',
      skinShadow: '#e0b585',
      eye: '#222328',
      kimono: '#546575',
      kimonoDark: '#394652',
      kimonoLight: '#75889c',
      obi: '#ded9cf',
      obiDark: '#bebaaF',
      sandal: '#c5a774',
      hat: '#d8b67b',
      hatDark: '#9f7e45',
    },
    // 3: Muted Terracotta Red Townswoman / Resident
    {
      hair: '#1c1b22',
      hairDark: '#111017',
      skin: '#fedbb0',
      skinShadow: '#e5bc8f',
      eye: '#291b1d',
      kimono: '#993d3d',
      kimonoDark: '#6b2525',
      kimonoLight: '#be5454',
      obi: '#f4e7c5',
      obiDark: '#d4c59d',
      sandal: '#cfb482',
    },
  ];

  const SPRITE_W = 16;
  const SPRITE_H = 22;

  // Draw 14x20 character on a 16x22 canvas
  for (let variant = 0; variant < 4; variant++) {
    const pal = PALETTES[variant];

    for (let frame = 0; frame < 2; frame++) {
      // Build right-facing sprite first
      const canvasR = document.createElement('canvas');
      canvasR.width = SPRITE_W;
      canvasR.height = SPRITE_H;
      const ctxR = canvasR.getContext('2d');
      if (!ctxR) continue;
      ctxR.imageSmoothingEnabled = false;

      const pSize = 1;
      const ox = 1;
      const oy = frame === 1 ? 1 : 2; // Frame 1 has subtle 1px bob upwards

      const setPixel = (x: number, y: number, color: string) => {
        ctxR.fillStyle = color;
        ctxR.fillRect(ox + x, oy + y, pSize, pSize);
      };

      // Kasa Straw Hat for variant 2
      if (pal.hat && pal.hatDark) {
        // Broad straw hat
        for (let x = 5; x <= 8; x++) setPixel(x, 0, pal.hat);
        for (let x = 3; x <= 10; x++) setPixel(x, 1, pal.hat);
        for (let x = 2; x <= 11; x++) setPixel(x, 2, (x >= 7 ? pal.hatDark : pal.hat));
        for (let x = 1; x <= 12; x++) setPixel(x, 3, pal.hatDark);
      } else {
        // Traditional topknot & dark hair
        for (let x = 6; x <= 7; x++) setPixel(x, 0, pal.hairDark);
        for (let x = 4; x <= 9; x++) setPixel(x, 1, pal.hair);
        for (let x = 3; x <= 10; x++) setPixel(x, 2, (x >= 7 ? pal.hairDark : pal.hair));
        for (let x = 3; x <= 10; x++) setPixel(x, 3, (x >= 8 ? pal.hairDark : pal.hair));
      }

      // Face
      for (let y = 4; y <= 6; y++) {
        for (let x = 4; x <= 9; x++) {
          const isShadow = x >= 8;
          setPixel(x, y, isShadow ? pal.skinShadow : pal.skin);
        }
      }
      // Hair sideburns
      setPixel(3, 4, pal.hairDark);
      setPixel(3, 5, pal.hairDark);

      // Eye dot (right-facing: near x=8)
      setPixel(8, 5, pal.eye);

      // Neck / collar
      for (let x = 5; x <= 8; x++) {
        setPixel(x, 7, pal.skinShadow);
      }
      setPixel(6, 7, pal.obi);

      // Kimono upper torso (rows 8-10)
      for (let y = 8; y <= 10; y++) {
        for (let x = 3; x <= 10; x++) {
          let c = pal.kimono;
          if (x <= 5) c = pal.kimonoLight;
          else if (x >= 8) c = pal.kimonoDark;
          setPixel(x, y, c);
        }
      }

      // Obi sash (waist rows 10-11)
      for (let x = 4; x <= 9; x++) {
        setPixel(x, 10, x >= 7 ? pal.obiDark : pal.obi);
        setPixel(x, 11, x >= 7 ? pal.obiDark : pal.obi);
      }

      // Kimono lower body (rows 12-14)
      for (let y = 12; y <= 14; y++) {
        for (let x = 4; x <= 9; x++) {
          let c = pal.kimono;
          if (x <= 5) c = pal.kimonoLight;
          else if (x >= 8) c = pal.kimonoDark;
          setPixel(x, y, c);
        }
      }

      // Walking legs / lower robe stride
      if (frame === 0) {
        // Frame 0: Left leg back, Right leg forward
        // Robe split
        for (let x = 4; x <= 6; x++) setPixel(x, 15, pal.kimonoLight);
        for (let x = 7; x <= 9; x++) setPixel(x, 15, pal.kimonoDark);

        // Legs / ankles
        setPixel(4, 16, pal.skinShadow);
        setPixel(8, 16, pal.skin);
        setPixel(4, 17, pal.skinShadow);
        setPixel(9, 17, pal.skin);

        // Waraji straw sandals
        setPixel(3, 18, pal.sandal);
        setPixel(4, 18, pal.sandal);
        setPixel(8, 18, pal.sandal);
        setPixel(9, 18, pal.sandal);
      } else {
        // Frame 1: Right leg forward step, Left leg trailing
        for (let x = 4; x <= 6; x++) setPixel(x, 15, pal.kimonoLight);
        for (let x = 7; x <= 9; x++) setPixel(x, 15, pal.kimonoDark);

        // Legs
        setPixel(5, 16, pal.skin);
        setPixel(7, 16, pal.skinShadow);
        setPixel(5, 17, pal.skin);
        setPixel(8, 17, pal.skinShadow);

        // Waraji sandals
        setPixel(5, 18, pal.sandal);
        setPixel(6, 18, pal.sandal);
        setPixel(7, 18, pal.sandal);
        setPixel(8, 18, pal.sandal);
      }

      // Cache Right-facing
      SPRITE_CACHE[`${variant}_right_${frame}`] = canvasR;

      // Generate Left-facing by mirroring horizontally
      const canvasL = document.createElement('canvas');
      canvasL.width = SPRITE_W;
      canvasL.height = SPRITE_H;
      const ctxL = canvasL.getContext('2d');
      if (ctxL) {
        ctxL.imageSmoothingEnabled = false;
        ctxL.save();
        ctxL.translate(SPRITE_W, 0);
        ctxL.scale(-1, 1);
        ctxL.drawImage(canvasR, 0, 0);
        ctxL.restore();
        SPRITE_CACHE[`${variant}_left_${frame}`] = canvasL;
      }
    }
  }
}

// Check if a tile is a road/path
export function isRoadTile(tid: string): boolean {
  if (!tid) return false;
  if (tid.startsWith('r')) return true;
  if (tid === 'm_meiji_03_tram_depot_track') return true;
  if (tid === 's_showa_05_bus_terminal') return true;
  if (tid === 'x_modern_03_subway_entrance') return true;
  return false;
}

// Check if a tile is an open walkable ground (when no roads exist)
export function isOpenWalkableTile(tid: string): boolean {
  if (!tid) return false;
  // Exclude buildings
  if (tid.startsWith('b')) return false;
  if (tid.startsWith('m_meiji_') && !isRoadTile(tid)) return false;
  if (tid.startsWith('s_showa_') && !isRoadTile(tid)) return false;
  if (tid.startsWith('x_modern_') && !isRoadTile(tid)) return false;
  // Exclude water and canals
  if (tid.startsWith('c')) return false;
  if (/water|river|canal|sea|ocean|lake|coast/i.test(tid)) return false;
  // Exclude tall landmarks
  if (tid.startsWith('l')) return false;
  // Open terrain, meadows, dirt, flat slopes are walkable
  return true;
}

// Find all walkable cells on the grid
export function findWalkableGrid(grid: string[][]): Array<{ r: number; c: number }> {
  const rows = grid.length;
  const cols = grid[0] ? grid[0].length : 0;
  const roadCells: Array<{ r: number; c: number }> = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (isRoadTile(grid[r][c])) {
        roadCells.push({ r, c });
      }
    }
  }

  // If roads exist, townspeople strictly walk on roads!
  if (roadCells.length > 0) {
    return roadCells;
  }

  // Fallback when NO roads exist in the town yet:
  // Townspeople stroll on open tiles adjacent to houses!
  const yardCells: Array<{ r: number; c: number }> = [];
  const visited = new Set<string>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tid = grid[r][c];
      const isHouse = tid.startsWith('b') || tid.startsWith('m_meiji_') || tid.startsWith('s_showa_');
      if (isHouse) {
        // Check 4 adjacent neighbors
        const neighbors = [
          { r: r - 1, c },
          { r: r + 1, c },
          { r, c: c - 1 },
          { r, c: c + 1 },
        ];
        for (const n of neighbors) {
          if (n.r >= 0 && n.r < rows && n.c >= 0 && n.c < cols) {
            const key = `${n.r}_${n.c}`;
            if (!visited.has(key) && isOpenWalkableTile(grid[n.r][n.c])) {
              visited.add(key);
              yardCells.push(n);
            }
          }
        }
      }
    }
  }

  if (yardCells.length > 0) {
    return yardCells;
  }

  // Last resort (brand new empty world): allow central open meadow tiles
  const defaultOpen: Array<{ r: number; c: number }> = [];
  for (let r = 4; r < 12; r++) {
    for (let c = 4; c < 12; c++) {
      if (isOpenWalkableTile(grid[r][c])) {
        defaultOpen.push({ r, c });
      }
    }
  }
  return defaultOpen;
}

// Runtime Pedestrian Manager
class PedestrianSystem {
  private pedestrians: Pedestrian[] = [];
  private nextId = 1;
  private enabled = true;

  constructor() {
    initPedestrianSprites();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public getPedestrians(): Pedestrian[] {
    return this.pedestrians;
  }

  public update(grid: string[][], population: number, gameSpeed: number, dt: number) {
    if (!this.enabled || !grid || grid.length === 0) return;

    // Paused when gameSpeed is 0
    if (gameSpeed === 0) return;

    const walkable = findWalkableGrid(grid);
    if (walkable.length === 0) {
      this.pedestrians = [];
      return;
    }

    // Target count: scales gently with population, STRICTLY capped at 16 max (min 3)
    const targetCount = Math.min(16, Math.max(3, Math.floor(Math.sqrt(population || 0) * 0.8) + 3));

    // Spawn if below target count
    if (this.pedestrians.length < targetCount && walkable.length > 0) {
      const startCell = walkable[Math.floor(Math.random() * walkable.length)];
      const neighbors = this.getWalkableNeighbors(startCell.r, startCell.c, walkable);
      const targetCell = neighbors.length > 0 ? neighbors[Math.floor(Math.random() * neighbors.length)] : startCell;

      const dx = (targetCell.c - startCell.c) - (targetCell.r - startCell.r);
      const facing: 'left' | 'right' = dx >= 0 ? 'right' : 'left';

      this.pedestrians.push({
        id: this.nextId++,
        r: startCell.r,
        c: startCell.c,
        targetR: targetCell.r,
        targetC: targetCell.c,
        prevR: startCell.r,
        prevC: startCell.c,
        progress: 0.0,
        // Walking speed: 0.35 to 0.45 tiles per sec (gentle, relaxing stroll)
        speed: 0.35 + Math.random() * 0.1,
        variant: Math.floor(Math.random() * 4),
        facing,
        bobFrame: 0,
        waitTimer: 0,
      });
    }

    // Despawn excess
    if (this.pedestrians.length > targetCount) {
      this.pedestrians.pop();
    }

    // Advance each pedestrian
    const speedMult = gameSpeed === 2 ? 1.9 : 1.0;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];

      // Check if current tile is still valid
      const curTid = grid[p.r] ? grid[p.r][p.c] : '';
      const isCurValid = isRoadTile(curTid) || isOpenWalkableTile(curTid);
      if (!isCurValid) {
        // Tile was replaced by building/water; respawn to a valid tile
        const repl = walkable[Math.floor(Math.random() * walkable.length)];
        p.r = repl.r;
        p.c = repl.c;
        p.targetR = repl.r;
        p.targetC = repl.c;
        p.prevR = repl.r;
        p.prevC = repl.c;
        p.progress = 0;
        continue;
      }

      // Handle pause/wait timer (e.g. pausing briefly at intersection)
      if (p.waitTimer > 0) {
        p.waitTimer -= dt * speedMult;
        continue;
      }

      p.progress += dt * p.speed * speedMult;
      p.bobFrame = Math.floor(p.progress * 4) % 2 === 0 ? 0 : 1;

      // Reached destination cell
      if (p.progress >= 1.0) {
        p.r = p.targetR;
        p.c = p.targetC;
        p.progress = 0.0;

        // Occasional brief pause to enjoy the scenery (12% chance)
        if (Math.random() < 0.12) {
          p.waitTimer = 0.8 + Math.random() * 0.8;
        }

        const neighbors = this.getWalkableNeighbors(p.r, p.c, walkable);

        if (neighbors.length === 0) {
          // Isolated cell
          p.targetR = p.r;
          p.targetC = p.c;
        } else if (neighbors.length === 1) {
          // Dead end: turn around
          const next = neighbors[0];
          p.prevR = p.r;
          p.prevC = p.c;
          p.targetR = next.r;
          p.targetC = next.c;
        } else {
          // Multiple choices: prefer going forward instead of immediately reversing
          const forwardChoices = neighbors.filter((n) => !(n.r === p.prevR && n.c === p.prevC));
          const chosen = forwardChoices.length > 0
            ? forwardChoices[Math.floor(Math.random() * forwardChoices.length)]
            : neighbors[Math.floor(Math.random() * neighbors.length)];

          p.prevR = p.r;
          p.prevC = p.c;
          p.targetR = chosen.r;
          p.targetC = chosen.c;
        }

        // Update facing direction
        const dx = (p.targetC - p.c) - (p.targetR - p.r);
        p.facing = dx >= 0 ? 'right' : 'left';
      }
    }
  }

  private getWalkableNeighbors(
    r: number,
    c: number,
    walkable: Array<{ r: number; c: number }>
  ): Array<{ r: number; c: number }> {
    const candidates = [
      { r: r - 1, c },
      { r: r + 1, c },
      { r, c: c - 1 },
      { r, c: c + 1 },
    ];
    const isWalkable = (row: number, col: number) =>
      walkable.some((w) => w.r === row && w.c === col);

    return candidates.filter((n) => isWalkable(n.r, n.c));
  }

  // Draw pedestrians matching the current depth layer
  public renderAtDepth(
    ctx: CanvasRenderingContext2D,
    depth: number,
    constants: {
      ROWS: number;
      COLS: number;
      HALF_W: number;
      QUARTER_W: number;
      ORIGIN_X: number;
      ORIGIN_Y: number;
    }
  ) {
    if (!this.enabled || this.pedestrians.length === 0) return;

    const { HALF_W, QUARTER_W, ORIGIN_X, ORIGIN_Y } = constants;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];

      const curR = p.r + (p.targetR - p.r) * p.progress;
      const curC = p.c + (p.targetC - p.c) * p.progress;
      const pDepth = Math.round(curR + curC);

      // Strictly draw only when depth matches the current isometric rendering layer
      if (pDepth !== depth) continue;

      // Screen isometric projection
      const screenX = ORIGIN_X + (curC - curR) * HALF_W + 64;
      const screenY = ORIGIN_Y + (curR + curC) * QUARTER_W + 96;

      // 1. Subtle ground contact shadow
      ctx.fillStyle = 'rgba(20, 24, 34, 0.26)';
      ctx.beginPath();
      ctx.ellipse(Math.round(screenX), Math.round(screenY - 2), 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Pre-rendered pixel character sprite
      const cacheKey = `${p.variant}_${p.facing}_${p.bobFrame}`;
      const sprite = SPRITE_CACHE[cacheKey];
      if (sprite) {
        // Sprite is 16x22, centered at screenX, feet at screenY - 2
        const drawX = Math.round(screenX - 8);
        const drawY = Math.round(screenY - 21);
        ctx.drawImage(sprite, drawX, drawY);
      }
    }
  }
}

export const pedestrianSystem = new PedestrianSystem();
