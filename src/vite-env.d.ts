/// <reference types="vite/client" />

interface Window {
  __isometricStudio?: {
    getGrid: () => string[][];
    setGrid: (g: string[][]) => void;
    setTile: (r: number, c: number, tid: string) => void;
    getTile: (r: number, c: number) => string | null;
    getActiveBrush: () => string;
    setActiveBrush: (id: string) => void;
    getTileMap: () => Record<string, any>;
    getAllTiles: () => any[];
    getPresets: () => Record<string, string[][]>;
    requestRender: () => void;
    centerCamera: () => void;
    ROWS: number;
    COLS: number;
    HALF_W: number;
    QUARTER_W: number;
    ORIGIN_X: number;
    ORIGIN_Y: number;
    refreshPalette: () => void;
    togglePedestrians?: (show?: boolean) => void;
    undo?: () => void;
  };
  __simulationInterceptor?: {
    onBeforePlace: (r: number, c: number, activeBrush: string, oldTile: string) => boolean;
    onAfterPlace: (r: number, c: number, activeBrush: string, oldTile: string) => void;
    onAfterUndo?: (
      grid: string[][],
      action?: {
        row?: number | null;
        col?: number | null;
        placedTile?: string | null;
        oldTile?: string | null;
        previousGrid?: string[][];
      }
    ) => void;
    onPresetLoaded?: (pName: string, grid: string[][]) => void;
  };
  __simulationOverlayRenderer?: (ctx: CanvasRenderingContext2D, constants: any) => void;
  __simulationPedestriansUpdate?: (grid: string[][], dt: number) => void;
  __simulationPedestriansRenderDepth?: (ctx: CanvasRenderingContext2D, depth: number, constants: any) => void;
  __simulationTogglePedestrians?: (show?: boolean) => void;
  __simulationIsTileLocked?: (tileId: string) => { requiredRank: number; requiredRankTitle: string } | null;
  __simulationOnTileClick?: (tileId: string) => boolean;
  __simulationOnHoverCell?: (r: number | null, c: number | null, tid: string | null, tileData: any, screenX: number, screenY: number) => void;
  __simulationOnHoverTrayTile?: (tileData: any, screenX: number, screenY: number) => void;
  __builderAnim?: {
    isAnimated: boolean;
    animFrame: number;
    animTime: number;
  };
}
