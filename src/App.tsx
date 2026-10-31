import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { initIsometricStudio } from './studioEngine.js';
import {
  TownState,
  createInitialTownState,
  simulateTick,
  recalculateTownMetrics,
} from './game/simulationEngine';
import { getTileConfig, getTownRank } from './game/tileConfig';
import {
  getAllSavedTowns,
  getActiveTownId,
  setActiveTownId,
  saveTown,
  loadTown,
  SavedTown,
} from './game/storage';
import {
  ALL_QUESTS,
  INITIAL_QUEST_IDS,
  evaluateQuestContext,
  getNextAvailableQuestId,
  QuestEvaluationContext,
} from './game/questSystem';
import { renderSimulationOverlay } from './game/overlayRenderer';
import { SimulationHUD } from './components/SimulationHUD';
import { MyTownsModal } from './components/MyTownsModal';
import { QuestPanel } from './components/QuestPanel';
import { TutorialOverlay } from './components/TutorialOverlay';
import { EraCelebrationBanner } from './components/EraCelebrationBanner';
import { DebugPanelModal } from './components/DebugPanelModal';
import { ERAS, EraType, isEraUnlocked, checkEraAdvancement } from './game/eraSystem';
import { pedestrianSystem } from './game/pedestrians';
import './styles.css';

// STUDIO MARKUP: Contains ONLY the canvas, top-bar, and sidebar.
// Ghost snapshot modal was removed completely so zero DOM residue or accessibility clutter exists.
const STUDIO_MARKUP = `  <!-- Top utility bar -->
  <header class="top-bar">
    <div class="top-bar-left">
      <span class="top-bar-title">Isometric town builder</span>
      <span class="top-bar-subtitle">16×16 studio • 256 tiles</span>
    </div>

    <div class="top-bar-center">
      <div class="builder-tool-group" role="group" aria-label="Tool mode">
        <button type="button" class="builder-tool-btn active" id="builder-tool-paint" title="Paint / Build tool (Keys V or Esc)">
          <svg class="tool-pixel-icon" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges">
            <path d="M12 1h2v2h-2zM10 3h2v2h-2zM8 5h2v2H8zM6 7h2v2H6zM4 9h2v2H4zM2 11h2v2H2zM1 13h2v2H1z" />
          </svg>
          <span class="tool-btn-text">Build (V)</span>
        </button>
        <button type="button" class="builder-tool-btn" id="builder-tool-hand" title="Hand / Pan map tool (Key H)">
          <svg class="tool-pixel-icon" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges">
            <path d="M5 2h2v5H5zM8 1h2v6H8zM11 3h2v4h-2zM3 5h2v4H3zM3 8h9v5H3zM4 13h7v2H4z" />
          </svg>
          <span class="tool-btn-text">Pan (H)</span>
        </button>
      </div>
    </div>

    <div class="top-bar-right">
      <button type="button" class="builder-text-btn active" id="builder-animate-toggle" title="Toggle animation">Animate</button>
      <button type="button" class="builder-text-btn" id="builder-undo-btn">Undo</button>
      <div class="zoom-group">
        <button type="button" class="zoom-btn" id="builder-zoom-out" title="Zoom out">−</button>
        <span id="builder-zoom-readout" class="zoom-readout" title="Reset zoom to 100%">100%</span>
        <button type="button" class="zoom-btn" id="builder-zoom-in" title="Zoom in">+</button>
      </div>
      <button type="button" class="builder-text-btn" id="builder-reset-view-btn">Center view</button>
      <button type="button" class="builder-action-btn primary" id="builder-export-btn">Snapshot PNG</button>
    </div>
  </header>

  <!-- Left Fixed Control Panel / Sidebar -->
  <aside class="builder-sidebar" id="builder-sidebar">
    <!-- Presets Section -->
    <div class="sidebar-section-presets">
      <div class="sidebar-header">
        <span>Starter Presets</span>
      </div>
      <div class="preset-pill-grid">
        <button type="button" class="preset-pill active" data-preset="village">Living village</button>
        <button type="button" class="preset-pill" data-preset="riverside">Riverside valley</button>
        <button type="button" class="preset-pill" data-preset="market">Market capital</button>
        <button type="button" class="preset-pill" data-preset="spacious">Multi-biome world</button>
        <button type="button" class="preset-pill span-2" data-preset="meadow">Clear to meadow</button>
      </div>
    </div>

    <!-- Active Brush Card -->
    <div class="sidebar-brush-card" id="sidebar-brush-card">
      <div class="brush-thumb-wrap">
        <img id="sidebar-brush-img" class="brush-thumb pixelated" src="" alt="Active brush" />
      </div>
      <div class="brush-info">
        <div class="brush-title" id="sidebar-brush-name">Machiya Townhouse</div>
        <div class="brush-meta" id="sidebar-brush-meta">B01 • building</div>
        <div class="brush-doc" id="sidebar-brush-doc">Traditional two-story Kyoto machiya townhouse.</div>
      </div>
    </div>

    <!-- Palette Categories -->
    <div class="sidebar-section-categories">
      <div class="sidebar-header">
        <span>Palette Filters</span>
      </div>
      <div class="category-pills-wrap">
        <button type="button" class="builder-text-btn category-pill active" data-tray-cat="all">All (256)</button>
        <button type="button" class="builder-text-btn category-pill" data-tray-cat="building">Buildings (56)</button>
        <button type="button" class="builder-text-btn category-pill" data-tray-cat="road">Roads and waterways (36)</button>
        <button type="button" class="builder-text-btn category-pill" data-tray-cat="decoration">Village decor (12)</button>
        <button type="button" class="builder-text-btn category-pill" data-tray-cat="terrain">Terrain and slopes (44)</button>
        <button type="button" class="builder-text-btn category-pill" data-tray-cat="biome">Biomes and coasts (58)</button>
        <button type="button" class="builder-text-btn category-pill" data-tray-cat="landmark">Landmarks and wildlife (50)</button>
      </div>
    </div>

    <!-- Tile Palette Grid -->
    <div class="sidebar-tray-grid" id="builder-tray">
      <!-- Populated via JavaScript -->
    </div>

    <!-- Sidebar Footer -->
    <div class="sidebar-footer">
      <span>Click: paint • Space: pan • Scroll: zoom</span>
    </div>
  </aside>

  <!-- Canvas Container -->
  <div id="canvas-container">
    <canvas id="builder-canvas"></canvas>
  </div>
`;

export default function App() {
  const [townState, setTownState] = useState<TownState>(() => {
    const activeId = getActiveTownId();
    let initial: TownState | null = null;
    if (activeId) {
      const saved = loadTown(activeId);
      if (saved) initial = saved.state;
    }
    if (!initial) {
      const all = getAllSavedTowns();
      if (all.length > 0) initial = all[0].state;
    }
    if (!initial) {
      initial = createInitialTownState();
    }
    if (initial && typeof localStorage !== 'undefined') {
      if (localStorage.getItem('isometric_tutorial_completed_' + initial.id) === 'true') {
        initial.tutorialCompleted = true;
      }
    }
    if (initial.coins < 0) {
      initial = { ...initial, coins: 1000 };
    }
    if (!initial.activeQuestIds || initial.activeQuestIds.length === 0) {
      initial = { ...initial, activeQuestIds: [...INITIAL_QUEST_IDS] };
    }
    if (!initial.completedQuestIds) {
      initial = { ...initial, completedQuestIds: [] };
    }
    if (!initial.era) {
      initial = { ...initial, era: 'edo' };
    }
    const correctRank = getTownRank(initial.population || 0).rank;
    initial = { ...initial, rank: correctRank };
    return initial;
  });

  const [isMyTownsOpen, setIsMyTownsOpen] = useState(false);
  const [isQuestOpen, setIsQuestOpen] = useState(false);
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [eraCelebration, setEraCelebration] = useState<{ era: EraType; title: string } | null>(null);

  // Tutorial step: 1 (Build 3 houses) -> 2 (Place well) -> 3 (Wait for pop) -> 4 (Open quest panel)
  const [tutorialStep, setTutorialStep] = useState<1 | 2 | 3 | 4 | null>(() => {
    // If town has completed or skipped tutorial, do not show
    if (townState.tutorialCompleted) return null;
    if (typeof localStorage !== 'undefined' && localStorage.getItem('isometric_tutorial_completed_' + townState.id) === 'true') {
      return null;
    }
    return 1;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [gridVersion, setGridVersion] = useState(0);
  const [activeTool, setActiveTool] = useState<'brush' | 'hand'>('brush');
  const [showPedestrians, setShowPedestrians] = useState(true);

  const [hoverInfo, setHoverInfo] = useState<{
    tileId: string;
    tileLabel?: string;
    tileDoc?: string;
    row?: number | null;
    col?: number | null;
    x: number;
    y: number;
    isMapCell?: boolean;
    hasWater?: boolean;
    isAbandoned?: boolean;
    isOnFire?: boolean;
    pop?: number;
  } | null>(null);

  const townStateRef = useRef<TownState>(townState);
  townStateRef.current = townState;
  const toastTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string, duration = 3000) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimeoutRef.current = null;
    }, duration);
  }, []);

  const handleTogglePedestrians = useCallback(() => {
    setShowPedestrians((prev) => {
      const next = !prev;
      pedestrianSystem.setEnabled(next);
      window.__isometricStudio?.requestRender();
      showToast(next ? '🚶 Walking townspeople: ON' : '🚶 Walking townspeople: OFF', 2000);
      return next;
    });
  }, [showToast]);

  const checkAndApplyEraAdvancement = useCallback(
    (st: TownState, triggerToast = true): TownState => {
      const curEra = st.era || 'edo';
      let targetEra = curEra;
      const effectiveDays = Math.max(st.day, ((st.year || 1) - 1) * 120 + st.day);
      const computedRank = getTownRank(st.population || 0).rank;
      const working = st.rank !== computedRank ? { ...st, rank: computedRank } : st;

      if (
        curEra === 'edo' &&
        working.population >= 150 &&
        working.coins >= 15000 &&
        (working.day >= 240 || effectiveDays >= 240)
      ) {
        targetEra = 'meiji';
      } else if (
        curEra === 'meiji' &&
        working.population >= 400 &&
        working.coins >= 50000 &&
        (working.day >= 480 || effectiveDays >= 480)
      ) {
        targetEra = 'showa';
      } else if (
        curEra === 'showa' &&
        working.population >= 800 &&
        working.coins >= 120000 &&
        (working.day >= 720 || effectiveDays >= 720)
      ) {
        targetEra = 'modern';
      }

      if (targetEra !== curEra) {
        const eraCfg = ERAS[targetEra];
        const eraName = eraCfg.nameEn;
        const bannerTitle = `🎉 New Era: ${eraName}!`;

        let updated = { ...working, era: targetEra, rank: computedRank };
        const grid = window.__isometricStudio?.getGrid();
        if (grid && grid.length > 0) {
          updated = recalculateTownMetrics(updated, grid);
        } else {
          const eraMult = eraCfg.incomeMultiplier;
          const taxPercent = (updated.taxRate || 0.09) * 100;
          const baseIncome = Math.round(updated.population * taxPercent * 0.4 + (updated.totalJobs || 5) * taxPercent * 0.2);
          updated.weeklyIncome = Math.round(baseIncome * eraMult);
          updated.weeklyNet = updated.weeklyIncome - updated.weeklyUpkeep;
          updated.maxCapacity = Math.max(updated.maxCapacity || 0, updated.population);
        }

        townStateRef.current = updated;
        setEraCelebration({
          era: targetEra,
          title: bannerTitle,
        });

        if (triggerToast) {
          showToast(bannerTitle, 4500);
        }

        if (window.__isometricStudio) {
          window.__isometricStudio.refreshPalette();
          if (grid && grid.length > 0) {
            saveTown(updated, grid);
          }
        }
        return updated;
      }
      return working;
    },
    [showToast]
  );

  // Keyboard shortcut: ~ or F2 opens Debug Panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '`' || e.key === '~' || e.key === 'F2') {
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          setIsDebugOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ensure town rank is immediately and safely synchronized whenever population changes (out of render path)
  useEffect(() => {
    const computedRank = getTownRank(townState.population || 0).rank;
    if (townState.rank !== computedRank) {
      setTownState((prev) => {
        if (prev.rank === computedRank) return prev;
        const next = { ...prev, rank: computedRank };
        townStateRef.current = next;
        return next;
      });
      if (window.__isometricStudio) {
        window.__isometricStudio.refreshPalette();
      }
    }
  }, [townState.population, townState.rank]);

  const handleApplyDebugState = useCallback(
    (updated: Partial<TownState>) => {
      const current = townStateRef.current;
      const targetPop = updated.population ?? current.population;
      const targetRank = getTownRank(targetPop).rank;

      let next: TownState = {
        ...current,
        ...updated,
        rank: targetRank,
      };

      const grid = window.__isometricStudio?.getGrid();
      if (grid && grid.length > 0) {
        next = recalculateTownMetrics(next, grid);
      } else {
        const eraMult = next.era === 'modern' ? 2.2 : next.era === 'showa' ? 1.7 : next.era === 'meiji' ? 1.3 : 1.0;
        const taxPercent = (next.taxRate || 0.09) * 100;
        const baseIncome = Math.round(next.population * taxPercent * 0.4 + (next.totalJobs || 5) * taxPercent * 0.2);
        next.weeklyIncome = Math.round(baseIncome * eraMult);
        next.weeklyNet = next.weeklyIncome - (next.weeklyUpkeep || 0);
        next.maxCapacity = Math.max(next.maxCapacity || 0, next.population);
      }

      next = checkAndApplyEraAdvancement(next);
      next.rank = getTownRank(next.population).rank;
      townStateRef.current = next;

      // Update state cleanly in event handler, outside render path
      setTownState(next);

      if (window.__isometricStudio) {
        if (grid && grid.length > 0) {
          saveTown(next, grid);
        }
        window.__isometricStudio.refreshPalette();
        window.__isometricStudio.requestRender();
      }

      showToast(
        `⚙️ Debug: Applied (Pop: ${next.population}, Treasury: ${next.coins}, Day: ${next.day})`,
        2500
      );
    },
    [checkAndApplyEraAdvancement, showToast]
  );

  // Expose global debug functions for console / test automation
  useEffect(() => {
    (window as any).__debugSetState = (partial: Partial<TownState>) => {
      handleApplyDebugState(partial);
    };
    (window as any).__debugSetMeiji = () => {
      handleApplyDebugState({ population: 150, coins: 15000, day: 240, era: 'meiji' });
    };
    (window as any).__debugSetShowa = () => {
      handleApplyDebugState({ population: 400, coins: 50000, day: 480, era: 'showa' });
    };
    (window as any).__debugSetModern = () => {
      handleApplyDebugState({ population: 800, coins: 120000, day: 720, era: 'modern' });
    };
    (window as any).__debugOpen = () => setIsDebugOpen(true);

    return () => {
      delete (window as any).__debugSetState;
      delete (window as any).__debugSetMeiji;
      delete (window as any).__debugSetShowa;
      delete (window as any).__debugSetModern;
      delete (window as any).__debugOpen;
    };
  }, [handleApplyDebugState]);

  const handleSetTool = useCallback((tool: 'brush' | 'hand') => {
    setActiveTool(tool);
    if ((window as any).__simulationSetTool) {
      (window as any).__simulationSetTool(tool);
    }
  }, []);

  useEffect(() => {
    (window as any).__simulationOnToolChange = (tool: 'brush' | 'hand') => {
      setActiveTool(tool);
    };
    return () => {
      (window as any).__simulationOnToolChange = null;
    };
  }, []);

  // Evaluate current grid context for Quests and Tutorial
  const questContext: QuestEvaluationContext = useMemo(() => {
    const grid = window.__isometricStudio?.getGrid() || [];
    return evaluateQuestContext(grid, townState);
  }, [gridVersion, townState]);

  // Real-time quest completion and tutorial progression engine
  const evaluateProgress = useCallback(() => {
    if (!window.__isometricStudio) return;
    const grid = window.__isometricStudio.getGrid();
    if (!grid || grid.length === 0) return;

    const currentSt = townStateRef.current;
    const ctx = evaluateQuestContext(grid, currentSt);
    const activeIds = currentSt.activeQuestIds && currentSt.activeQuestIds.length > 0
      ? [...currentSt.activeQuestIds]
      : [...INITIAL_QUEST_IDS];
    const completedIds = currentSt.completedQuestIds ? [...currentSt.completedQuestIds] : [];

    let coinsToAdd = 0;
    let landmarkUnlockTriggered = false;
    let questsChanged = false;

    for (let i = 0; i < activeIds.length; i++) {
      const qid = activeIds[i];
      const quest = ALL_QUESTS[qid];
      if (!quest) continue;

      const progress = quest.getProgress(ctx);
      if (progress >= quest.target && !completedIds.includes(qid)) {
        completedIds.push(qid);
        coinsToAdd += quest.rewardCoins;
        if (quest.rewardLandmarkUnlock) {
          landmarkUnlockTriggered = true;
        }
        questsChanged = true;

        showToast(
          `🎉 Quest completed: "${quest.titleEn}" (+${quest.rewardCoins}🪙)!`,
          3500
        );

        // Pick next quest from pool to ALWAYS maintain exactly 3 active quests
        const nextQid = getNextAvailableQuestId(activeIds, completedIds);
        if (nextQid) {
          activeIds[i] = nextQid;
        }
      }
    }

    if (questsChanged) {
      const nextState = {
        ...currentSt,
        coins: currentSt.coins + coinsToAdd,
        activeQuestIds: activeIds,
        completedQuestIds: completedIds,
        earlyLandmarkUnlocked: currentSt.earlyLandmarkUnlocked || landmarkUnlockTriggered,
      };
      townStateRef.current = nextState;
      setTownState(nextState);
      saveTown(nextState, grid);
    }
  }, [showToast]);

  // Initialize isometric studio
  useEffect(() => {
    initIsometricStudio();

    const activeId = getActiveTownId();
    if (activeId) {
      const saved = loadTown(activeId);
      if (saved && saved.grid && saved.grid.length > 0 && window.__isometricStudio) {
        window.__isometricStudio.setGrid(saved.grid);
      }
      if (saved && saved.state && saved.state.coins < 0) {
        setTownState((prev) => ({ ...prev, coins: 1000 }));
        showToast('Treasury emergency relief grant granted (+1,000🪙)!', 4000);
      }
    } else {
      const all = getAllSavedTowns();
      if (all.length > 0) {
        setActiveTownId(all[0].id);
        if (all[0].grid && all[0].grid.length > 0 && window.__isometricStudio) {
          window.__isometricStudio.setGrid(all[0].grid);
        }
        if (all[0].state.coins < 0) {
          setTownState((prev) => ({ ...prev, coins: 1000 }));
          showToast('Treasury emergency relief grant granted (+1,000🪙)!', 4000);
        }
      }
    }

    if (window.__isometricStudio) {
      window.__isometricStudio.refreshPalette();
    }
    setGridVersion((v) => v + 1);
  }, [showToast]);

  // Wire simulation hooks to studioEngine
  useEffect(() => {
    window.__simulationOverlayRenderer = (ctx, constants) => {
      renderSimulationOverlay(ctx, townStateRef.current, constants);
    };

    window.__simulationPedestriansUpdate = (grid: string[][], dt: number) => {
      const currentSt = townStateRef.current;
      pedestrianSystem.update(grid, currentSt.population || 0, currentSt.speed, dt);
    };

    window.__simulationPedestriansRenderDepth = (ctx: CanvasRenderingContext2D, depth: number, constants: any) => {
      pedestrianSystem.renderAtDepth(ctx, depth, constants);
    };

    window.__simulationTogglePedestrians = (show?: boolean) => {
      if (typeof show === 'boolean') {
        setShowPedestrians(show);
        pedestrianSystem.setEnabled(show);
      } else {
        handleTogglePedestrians();
      }
      window.__isometricStudio?.requestRender();
    };

    (window as any).__simulationIsTileEraUnlocked = (tileId: string) => {
      const cfg = getTileConfig(tileId);
      if (!cfg.requiredEra) return true;
      const curEra = (townStateRef.current.era || 'edo') as EraType;
      return isEraUnlocked(curEra, cfg.requiredEra);
    };

    window.__simulationIsTileLocked = (tileId: string) => {
      // Early landmark unlock bonus from quest
      if (tileId.startsWith('l') && townStateRef.current.earlyLandmarkUnlocked) {
        return null;
      }
      const cfg = getTileConfig(tileId);
      const effectiveRank = Math.max(
        townStateRef.current.rank || 1,
        getTownRank(townStateRef.current.population || 0).rank
      );
      if (cfg.requiredRank > effectiveRank) {
        const reqRankInfo = getTownRank(cfg.requiredRank === 2 ? 50 : cfg.requiredRank === 3 ? 150 : 300);
        return {
          requiredRank: cfg.requiredRank,
          requiredRankTitle: `${reqRankInfo.name} (${reqRankInfo.minPop}+ pop)`,
        };
      }
      return null;
    };

    window.__simulationOnTileClick = (tileId: string) => {
      if (tileId.startsWith('l') && townStateRef.current.earlyLandmarkUnlocked) {
        return true;
      }
      const cfg = getTileConfig(tileId);
      const effectiveRank = Math.max(
        townStateRef.current.rank || 1,
        getTownRank(townStateRef.current.population || 0).rank
      );
      if (cfg.requiredRank > effectiveRank) {
        const reqRankInfo = getTownRank(cfg.requiredRank === 2 ? 50 : cfg.requiredRank === 3 ? 150 : 300);
        showToast(`🔒 This building requires rank: ${reqRankInfo.name} (${reqRankInfo.minPop}+ pop)!`, 3500);
        return false;
      }
      if (cfg.requiredEra) {
        const curEra = (townStateRef.current.era || 'edo') as EraType;
        if (!isEraUnlocked(curEra, cfg.requiredEra)) {
          const reqEraCfg = ERAS[cfg.requiredEra];
          showToast(
            `🔒 This building requires ${reqEraCfg.nameEn}!`,
            3000
          );
          return false;
        }
      }
      return true;
    };

    window.__simulationInterceptor = {
      onBeforePlace: (r: number, c: number, activeBrush: string, oldTile: string) => {
        const current = townStateRef.current;
        const brushCfg = getTileConfig(activeBrush);

        // Check era lock
        if (brushCfg.requiredEra) {
          const curEra = (current.era || 'edo') as EraType;
          if (!isEraUnlocked(curEra, brushCfg.requiredEra)) {
            const reqEraCfg = ERAS[brushCfg.requiredEra];
            showToast(
              `🔒 ${reqEraCfg.nameEn} is not unlocked yet!`,
              3000
            );
            return false;
          }
        }

        // Check rank lock (with early landmark unlock exception)
        const effectiveRank = Math.max(
          current.rank || 1,
          getTownRank(current.population || 0).rank
        );
        if (brushCfg.requiredRank > effectiveRank) {
          if (activeBrush.startsWith('l') && current.earlyLandmarkUnlocked) {
            // Early landmark unlocked!
          } else {
            showToast(`🔒 This building is locked!`, 2500);
            return false;
          }
        }

        // If replacing with meadow / erasing -> refund 40% of old tile
        const isClearing = activeBrush === 'd12_meadow_wildflowers';
        if (isClearing) {
          const oldCfg = getTileConfig(oldTile);
          const refund = Math.round(oldCfg.cost * 0.4);
          if (refund > 0) {
            const nextCoins = current.coins + refund;
            townStateRef.current = { ...townStateRef.current, coins: nextCoins };
            setTownState((prev) => ({ ...prev, coins: nextCoins }));
            showToast(`🌿 Recycled 40% construction cost (+${refund} coins)!`, 2000);
          }
          return true;
        }

        // Normal construction: check cost
        const cost = brushCfg.cost;
        if (current.coins < cost) {
          showToast(`❌ Insufficient coins! Need ${cost} coins (you have ${current.coins}).`, 3000);
          return false;
        }

        // Deduct cost immediately
        const nextCoins = current.coins - cost;
        townStateRef.current = { ...townStateRef.current, coins: nextCoins };
        setTownState((prev) => ({ ...prev, coins: nextCoins }));
        showToast(`🔨 Constructed (-${cost} coins).`, 1500);
        return true;
      },

      onAfterPlace: () => {
        setGridVersion((v) => v + 1);
        if (window.__isometricStudio) {
          const grid = window.__isometricStudio.getGrid();
          if (grid && grid.length > 0) {
            const synced = recalculateTownMetrics(townStateRef.current, grid);
            townStateRef.current = synced;
            setTownState(synced);
            saveTown(synced, grid);
          }
        }
        evaluateProgress();
      },

      onAfterUndo: (
        grid: string[][],
        action?: {
          row?: number | null;
          col?: number | null;
          placedTile?: string | null;
          oldTile?: string | null;
          previousGrid?: string[][];
        }
      ) => {
        setGridVersion((v) => v + 1);
        if (grid && grid.length > 0) {
          // Identify the tile that was removed by this undo
          let removedTile: string | null = action?.placedTile || null;
          if (!removedTile && action?.previousGrid) {
            for (let r = 0; r < grid.length; r++) {
              for (let c = 0; c < grid[r].length; c++) {
                if (action.previousGrid[r] && action.previousGrid[r][c] !== grid[r][c]) {
                  removedTile = action.previousGrid[r][c];
                  break;
                }
              }
              if (removedTile) break;
            }
          }

          let refund = 0;
          if (removedTile && removedTile !== 'd12_meadow_wildflowers') {
            const tileCfg = getTileConfig(removedTile);
            refund = tileCfg.cost || 0;
          }

          const currentSt = townStateRef.current;
          const newCoins = refund > 0 ? currentSt.coins + refund : currentSt.coins;
          const stateWithRefund = { ...currentSt, coins: newCoins };
          townStateRef.current = stateWithRefund;

          const synced = recalculateTownMetrics(stateWithRefund, grid);
          townStateRef.current = synced;
          setTownState(synced);
          saveTown(synced, grid);

          if (refund > 0) {
            showToast(`↩️ Undone placement (+${refund} coins refunded).`, 2000);
          }
        }
        evaluateProgress();
      },

      onPresetLoaded: (pName: string, newGrid: string[][]) => {
        showToast(`🗺️ Loaded map preset: ${pName}`, 2500);
        setGridVersion((v) => v + 1);
        if (newGrid && newGrid.length > 0) {
          const synced = recalculateTownMetrics(townStateRef.current, newGrid);
          townStateRef.current = synced;
          setTownState(synced);
          saveTown(synced, newGrid);
        }
        evaluateProgress();
      },
    };

    window.__simulationOnHoverCell = (
      r: number | null,
      c: number | null,
      tid: string | null,
      tileData: any,
      screenX: number,
      screenY: number
    ) => {
      if (r === null || c === null || !tid) {
        setHoverInfo(null);
        return;
      }
      const st = townStateRef.current;
      const key = `${r}_${c}`;
      const house = st.houses[key];
      const fire = st.fires[key];

      setHoverInfo({
        tileId: tid,
        tileLabel: tileData?.label || tid,
        tileDoc: tileData?.doc || '',
        row: r,
        col: c,
        x: screenX,
        y: screenY,
        isMapCell: true,
        hasWater: house?.hasWater,
        isAbandoned: house?.isAbandoned,
        isOnFire: Boolean(fire),
        pop: house?.pop,
      });
    };

    window.__simulationOnHoverTrayTile = (tileData: any, screenX: number, screenY: number) => {
      if (!tileData) {
        setHoverInfo(null);
        return;
      }
      setHoverInfo({
        tileId: tileData.id,
        tileLabel: tileData.label,
        tileDoc: tileData.doc,
        x: screenX,
        y: screenY,
        isMapCell: false,
      });
    };
  }, [evaluateProgress, showToast, handleTogglePedestrians]);

  // Main Simulation Tick Loop (Every 1s = 1 game day)
  useEffect(() => {
    const currentSpeed = townState.speed;
    if (currentSpeed === 0) return; // Paused

    const intervalMs = currentSpeed === 2 ? 500 : 1000;

    const timer = setInterval(() => {
      if (!window.__isometricStudio) return;
      const grid = window.__isometricStudio.getGrid();
      if (!grid || grid.length === 0) return;

      const result = simulateTick(townStateRef.current, grid, 16, 16);

      // Handle burned out tiles
      if (result.tilesBurnedOut.length > 0) {
        result.tilesBurnedOut.forEach(({ row, col }) => {
          window.__isometricStudio?.setTile(row, col, 'd12_meadow_wildflowers');
        });
        setGridVersion((v) => v + 1);
      }

      // Handle notifications & rank changes
      if (result.notifications.length > 0) {
        showToast(result.notifications[0], 3500);
      }

      if (result.rankChanged) {
        window.__isometricStudio?.refreshPalette();
      }

      if (result.eraChanged) {
        const eraCfg = ERAS[result.eraChanged.newEra as EraType];
        const bannerTitle = `🎉 New Era: ${eraCfg.nameEn}!`;

        setEraCelebration({
          era: result.eraChanged.newEra as EraType,
          title: bannerTitle,
        });
        showToast(bannerTitle, 4500);
        window.__isometricStudio?.refreshPalette();
      }

      const verifiedState = checkAndApplyEraAdvancement(result.state, false);
      const computedRank = getTownRank(verifiedState.population || 0).rank;
      verifiedState.rank = computedRank;
      setTownState(verifiedState);
      townStateRef.current = verifiedState;
      window.__isometricStudio?.requestRender();
      evaluateProgress();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [townState.speed, evaluateProgress, showToast, checkAndApplyEraAdvancement]);

  // Auto-save every 30 seconds
  useEffect(() => {
    const autoSaveTimer = setInterval(() => {
      if (window.__isometricStudio) {
        const grid = window.__isometricStudio.getGrid();
        if (grid && grid.length > 0) {
          saveTown(townStateRef.current, grid);
        }
      }
    }, 30000);

    const handleBeforeUnload = () => {
      if (window.__isometricStudio) {
        const grid = window.__isometricStudio.getGrid();
        if (grid && grid.length > 0) {
          saveTown(townStateRef.current, grid);
        }
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(autoSaveTimer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleSetTaxRate = (rate: number) => {
    setTownState((prev) => {
      const updated = { ...prev, taxRate: rate };
      townStateRef.current = updated;
      showToast(
        `💰 Tax adjusted to: ${Math.round(rate * 100)}%`,
        2000
      );
      return updated;
    });
  };

  const handleSetSpeed = (speed: 0 | 1 | 2) => {
    setTownState((prev) => {
      const computedRank = getTownRank(prev.population || 0).rank;
      const updated = { ...prev, speed, rank: computedRank };
      townStateRef.current = updated;
      if (window.__isometricStudio) {
        window.__isometricStudio.refreshPalette();
      }
      return updated;
    });
  };

  const handleSelectTown = (id: string) => {
    const saved = loadTown(id);
    if (saved && window.__isometricStudio) {
      saveTown(townStateRef.current, window.__isometricStudio.getGrid());

      let targetState = saved.state;
      if (typeof localStorage !== 'undefined' && localStorage.getItem('isometric_tutorial_completed_' + targetState.id) === 'true') {
        targetState = { ...targetState, tutorialCompleted: true };
      }
      if (targetState.coins < 0) {
        targetState = { ...targetState, coins: 1000 };
      }
      if (!targetState.activeQuestIds || targetState.activeQuestIds.length === 0) {
        targetState.activeQuestIds = [...INITIAL_QUEST_IDS];
      }
      if (!targetState.completedQuestIds) {
        targetState.completedQuestIds = [];
      }

      showToast(
        `🏰 Switched to: ${saved.name}`,
        3000
      );

      townStateRef.current = targetState;
      setTownState(targetState);
      setTutorialStep(targetState.tutorialCompleted ? null : 1);
      window.__isometricStudio.setGrid(saved.grid);
      window.__isometricStudio.centerCamera();
      window.__isometricStudio.refreshPalette();
      setGridVersion((v) => v + 1);
    }
  };

  const handleTownCreated = (newTown: SavedTown) => {
    if (window.__isometricStudio) {
      saveTown(townStateRef.current, window.__isometricStudio.getGrid());

      const st = {
        ...newTown.state,
        tutorialCompleted: false,
        activeQuestIds: [...INITIAL_QUEST_IDS],
        completedQuestIds: [],
      };
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('isometric_tutorial_completed_' + st.id);
      }

      townStateRef.current = st;
      setTownState(st);
      // Automatically launch 4-step tutorial for newly created town at Step 1
      setTutorialStep(1);

      if (newTown.grid && newTown.grid.length > 0) {
        window.__isometricStudio.setGrid(newTown.grid);
      }
      window.__isometricStudio.centerCamera();
      window.__isometricStudio.refreshPalette();
      setIsMyTownsOpen(false);
      setGridVersion((v) => v + 1);
      showToast(
        `🎉 Created: ${newTown.name}`,
        3000
      );
    }
  };

  const handleOpenQuests = () => {
    setIsQuestOpen(true);
    // If player is on tutorial step 4 (open quest panel), complete tutorial and award +500 coins
    if (tutorialStep === 4) {
      setTutorialStep(null);
      const next = { ...townStateRef.current, coins: townStateRef.current.coins + 500, tutorialCompleted: true };
      townStateRef.current = next;
      setTownState(next);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('isometric_tutorial_completed_' + next.id, 'true');
      }
      if (window.__isometricStudio) {
        saveTown(next, window.__isometricStudio.getGrid());
      }
      showToast(
        '🎉 Tutorial Completed! +500 coins starter reward!',
        4000
      );
    }
  };

  const handleSkipTutorial = () => {
    setTutorialStep(null);
    const next = { ...townStateRef.current, coins: townStateRef.current.coins + 500, tutorialCompleted: true };
    townStateRef.current = next;
    setTownState(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('isometric_tutorial_completed_' + next.id, 'true');
    }
    if (window.__isometricStudio) {
      saveTown(next, window.__isometricStudio.getGrid());
    }
    showToast(
      '⏭️ Tutorial skipped. +500 coins awarded!',
      3500
    );
  };

  const handleReplayTutorial = () => {
    setTutorialStep(1);
    const next = { ...townStateRef.current, tutorialCompleted: false };
    townStateRef.current = next;
    setTownState(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('isometric_tutorial_completed_' + next.id);
    }
    if (window.__isometricStudio) {
      saveTown(next, window.__isometricStudio.getGrid());
    }
    showToast(
      '🔄 Replaying Tutorial (4 steps)!',
      3000
    );
  };

  const handleTutorialNext = () => {
    if (tutorialStep === 1) {
      setTutorialStep(2);
      showToast(
        '✓ Step 1 complete! Step 2: Place a water well (D02) near homes.',
        3000
      );
    } else if (tutorialStep === 2) {
      setTutorialStep(3);
      showToast(
        '✓ Water supplied! Step 3: Wait for residents to move in.',
        3000
      );
    } else if (tutorialStep === 3) {
      setTutorialStep(4);
      showToast(
        '✓ Citizens moved in! Step 4: Open Quest panel on the toolbar.',
        3000
      );
    } else if (tutorialStep === 4) {
      handleOpenQuests();
    }
  };

  const handleManualSave = useCallback(() => {
    if (window.__isometricStudio) {
      const grid = window.__isometricStudio.getGrid();
      if (grid && grid.length > 0) {
        const computedRank = getTownRank(townStateRef.current.population || 0).rank;
        const synchronizedState = {
          ...townStateRef.current,
          rank: computedRank,
          lastSavedAt: Date.now(),
        };
        townStateRef.current = synchronizedState;
        setTownState(synchronizedState);
        saveTown(synchronizedState, grid);
        showToast(
          `💾 Town saved successfully! (Pop: ${synchronizedState.population}, Treasury: ${synchronizedState.coins.toLocaleString()}🪙)`,
          2500
        );
      }
    }
  }, [showToast]);

  const handleOpenMyTowns = useCallback(() => {
    if (window.__isometricStudio) {
      const grid = window.__isometricStudio.getGrid();
      if (grid && grid.length > 0) {
        const computedRank = getTownRank(townStateRef.current.population || 0).rank;
        const synchronizedState = {
          ...townStateRef.current,
          rank: computedRank,
          lastSavedAt: Date.now(),
        };
        townStateRef.current = synchronizedState;
        saveTown(synchronizedState, grid);
      }
    }
    setIsMyTownsOpen(true);
  }, []);

  useEffect(() => {
    (window as any).__debugSaveTown = handleManualSave;
    return () => {
      delete (window as any).__debugSaveTown;
    };
  }, [handleManualSave]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Simulation Top HUD */}
      <SimulationHUD
        state={townState}
        onSetTaxRate={handleSetTaxRate}
        onSetSpeed={handleSetSpeed}
        onOpenMyTowns={handleOpenMyTowns}
        onSaveTown={handleManualSave}
        onOpenQuests={handleOpenQuests}
        onReplayTutorial={handleReplayTutorial}
        toastMessage={toastMessage}
        hoverInfo={hoverInfo}
        activeTool={activeTool}
        onSetTool={handleSetTool}
        onOpenDebug={() => setIsDebugOpen(true)}
        showPedestrians={showPedestrians}
        onTogglePedestrians={handleTogglePedestrians}
      />

      {/* Era Celebration Banner */}
      {eraCelebration && (
        <EraCelebrationBanner
          era={eraCelebration.era}
          title={eraCelebration.title}
          onDismiss={() => setEraCelebration(null)}
        />
      )}

      {/* Debug Control Panel Modal */}
      <DebugPanelModal
        isOpen={isDebugOpen}
        onClose={() => setIsDebugOpen(false)}
        townState={townState}
        onApplyState={handleApplyDebugState}
      />

      {/* Tutorial Overlay (Interactive 4-step guided spotlight) */}
      <TutorialOverlay
        step={tutorialStep}
        onNext={handleTutorialNext}
        onSkip={handleSkipTutorial}
        residentialCount={questContext.residentialCount}
        wellCount={questContext.wellCount}
        population={townState.population}
      />

      {/* Quest Panel Modal (Always 3 active quests with realtime progress) */}
      <QuestPanel
        isOpen={isQuestOpen}
        onClose={() => setIsQuestOpen(false)}
        activeQuestIds={townState.activeQuestIds || INITIAL_QUEST_IDS}
        questContext={questContext}
      />

      {/* Original Studio HTML Layout (Strictly Unchanged Art & Structure) */}
      <div
        style={{ width: '100%', height: '100%' }}
        dangerouslySetInnerHTML={{ __html: STUDIO_MARKUP }}
      />

      {/* My Towns Modal */}
      <MyTownsModal
        isOpen={isMyTownsOpen}
        onClose={() => setIsMyTownsOpen(false)}
        currentTownId={townState.id}
        currentTownState={townState}
        onSaveCurrent={handleManualSave}
        onSelectTown={handleSelectTown}
        onTownCreated={handleTownCreated}
      />
    </div>
  );
}
