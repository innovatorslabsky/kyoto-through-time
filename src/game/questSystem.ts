import { TownState } from './simulationEngine';
import { getTileConfig } from './tileConfig';

export interface QuestEvaluationContext {
  residentialCount: number;
  wellCount: number;
  treeCount: number;
  roadCount: number;
  commercialCount: number;
  meijiSchoolCount: number;
  gaslampCount: number;
  glassSkyscraperCount: number;
  population: number;
  isHarvestFestival: boolean;
  happiness: number;
}

export interface QuestDefinition {
  id: string;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  target: number;
  rewardCoins: number;
  rewardLandmarkUnlock?: boolean;
  category: 'build' | 'water' | 'nature' | 'event' | 'population' | 'road' | 'commercial';
  icon: string;
  getProgress: (ctx: QuestEvaluationContext) => number;
}

export const ALL_QUESTS: Record<string, QuestDefinition> = {
  quest_new_street: {
    id: 'quest_new_street',
    titleVi: 'New Street',
    titleEn: 'New Street',
    descVi: 'Build 5 houses for your citizens',
    descEn: 'Build 5 houses for your citizens',
    target: 5,
    rewardCoins: 300,
    category: 'build',
    icon: '🏘️',
    getProgress: (ctx) => ctx.residentialCount,
  },
  quest_water_village: {
    id: 'quest_water_village',
    titleVi: 'Water for the Village',
    titleEn: 'Water for the Village',
    descVi: 'Place 2 wells to ensure clean water supply',
    descEn: 'Place 2 wells to ensure clean water supply',
    target: 2,
    rewardCoins: 200,
    category: 'water',
    icon: '💧',
    getProgress: (ctx) => ctx.wellCount,
  },
  quest_greenery: {
    id: 'quest_greenery',
    titleVi: 'Greenery',
    titleEn: 'Greenery',
    descVi: 'Plant 8 trees to beautify the town',
    descEn: 'Plant 8 trees to beautify the town',
    target: 8,
    rewardCoins: 200,
    category: 'nature',
    icon: '🌲',
    getProgress: (ctx) => ctx.treeCount,
  },
  quest_harvest_festival: {
    id: 'quest_harvest_festival',
    titleVi: 'Harvest Festival',
    titleEn: 'Harvest Festival',
    descVi: 'Celebrate during the Autumn Harvest Festival',
    descEn: 'Celebrate during the Autumn Harvest Festival',
    target: 1,
    rewardCoins: 500,
    category: 'event',
    icon: '🌾',
    getProgress: (ctx) => (ctx.isHarvestFestival ? 1 : 0),
  },
  quest_bustling_town: {
    id: 'quest_bustling_town',
    titleVi: 'Bustling Town',
    titleEn: 'Bustling Town',
    descVi: 'Reach 50 residents + early unlock 1 landmark tile',
    descEn: 'Reach 50 residents + early unlock 1 landmark tile',
    target: 50,
    rewardCoins: 800,
    rewardLandmarkUnlock: true,
    category: 'population',
    icon: '🏮',
    getProgress: (ctx) => ctx.population,
  },
  quest_clear_pathways: {
    id: 'quest_clear_pathways',
    titleVi: 'Clear Pathways',
    titleEn: 'Clear Pathways',
    descVi: 'Pave 10 road or canal pathways',
    descEn: 'Pave 10 road or canal pathways',
    target: 10,
    rewardCoins: 250,
    category: 'road',
    icon: '🛤️',
    getProgress: (ctx) => ctx.roadCount,
  },
  quest_market_commerce: {
    id: 'quest_market_commerce',
    titleVi: 'Bustling Commerce',
    titleEn: 'Bustling Commerce',
    descVi: 'Build 4 shops or artisan workshops',
    descEn: 'Build 4 shops or artisan workshops',
    target: 4,
    rewardCoins: 350,
    category: 'commercial',
    icon: '🏬',
    getProgress: (ctx) => ctx.commercialCount,
  },
  quest_zen_harmony: {
    id: 'quest_zen_harmony',
    titleVi: 'Zen Harmony',
    titleEn: 'Zen Harmony',
    descVi: 'Maintain town Happiness at 80% or higher',
    descEn: 'Maintain town Happiness at 80% or higher',
    target: 80,
    rewardCoins: 400,
    category: 'nature',
    icon: '⛩️',
    getProgress: (ctx) => ctx.happiness,
  },
  quest_prosperous_realm: {
    id: 'quest_prosperous_realm',
    titleVi: 'Prosperous Realm',
    titleEn: 'Prosperous Realm',
    descVi: 'Grow town population to 100 citizens',
    descEn: 'Grow town population to 100 citizens',
    target: 100,
    rewardCoins: 1000,
    rewardLandmarkUnlock: true,
    category: 'population',
    icon: '👑',
    getProgress: (ctx) => ctx.population,
  },

  // Era Quests (Part 3)
  quest_meiji_school: {
    id: 'quest_meiji_school',
    titleVi: 'Meiji Heritage',
    titleEn: 'Meiji Heritage',
    descVi: 'Build your first red brick school',
    descEn: 'Build your first red brick school',
    target: 1,
    rewardCoins: 400,
    category: 'build',
    icon: '🏫',
    getProgress: (ctx) => ctx.meijiSchoolCount,
  },
  quest_city_gaslamps: {
    id: 'quest_city_gaslamps',
    titleVi: 'City Lights',
    titleEn: 'City Lights',
    descVi: 'Place 4 western gas streetlamps',
    descEn: 'Place 4 western gas streetlamps',
    target: 4,
    rewardCoins: 400,
    category: 'nature',
    icon: '🏮',
    getProgress: (ctx) => ctx.gaslampCount,
  },
  quest_modern_skyscraper: {
    id: 'quest_modern_skyscraper',
    titleVi: 'Modernization',
    titleEn: 'Modernization',
    descVi: 'Construct 1 glass office skyscraper',
    descEn: 'Construct 1 glass office skyscraper',
    target: 1,
    rewardCoins: 1000,
    category: 'build',
    icon: '🏢',
    getProgress: (ctx) => ctx.glassSkyscraperCount,
  },
};

export const INITIAL_QUEST_IDS = [
  'quest_new_street',
  'quest_water_village',
  'quest_greenery',
];

export const QUEST_POOL_ORDER = [
  'quest_new_street',
  'quest_water_village',
  'quest_greenery',
  'quest_meiji_school',
  'quest_city_gaslamps',
  'quest_harvest_festival',
  'quest_bustling_town',
  'quest_clear_pathways',
  'quest_market_commerce',
  'quest_zen_harmony',
  'quest_modern_skyscraper',
  'quest_prosperous_realm',
];

export function evaluateQuestContext(
  grid: string[][],
  state: TownState
): QuestEvaluationContext {
  let residentialCount = 0;
  let wellCount = 0;
  let treeCount = 0;
  let roadCount = 0;
  let commercialCount = 0;
  let meijiSchoolCount = 0;
  let gaslampCount = 0;
  let glassSkyscraperCount = 0;

  if (grid && Array.isArray(grid)) {
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      if (!row) continue;
      for (let c = 0; c < row.length; c++) {
        const tid = row[c];
        if (!tid) continue;
        const cfg = getTileConfig(tid);

        if (cfg.category === 'residential') {
          residentialCount++;
        }
        if (cfg.isWell) {
          wellCount++;
        }
        if (cfg.category === 'road') {
          roadCount++;
        }
        if (cfg.category === 'commercial') {
          commercialCount++;
        }

        // Era target buildings
        if (tid === 'm_meiji_01_red_brick_school') {
          meijiSchoolCount++;
        }
        if (tid === 'm_meiji_02_gas_streetlamp' || tid === 'd07_streetlamps_signpost') {
          gaslampCount++;
        }
        if (tid === 'x_modern_01_glass_skyscraper') {
          glassSkyscraperCount++;
        }

        // Tree detection
        if (
          tid === 'd04_oak_tree_park' ||
          tid === 'd05_pine_grove' ||
          tid === 'd06_cherry_garden' ||
          tid === 'x_modern_08_fountain_park' ||
          tid.startsWith('s21') ||
          tid.startsWith('s22') ||
          tid.startsWith('s23') ||
          tid.startsWith('s24') ||
          tid.startsWith('s25') ||
          /tree|pine|cherry|bamboo|willow|cedar|forest|grove|garden|park/i.test(tid)
        ) {
          treeCount++;
        }
      }
    }
  }

  return {
    residentialCount,
    wellCount,
    treeCount,
    roadCount,
    commercialCount,
    meijiSchoolCount,
    gaslampCount,
    glassSkyscraperCount,
    population: state.population || 0,
    isHarvestFestival: Boolean(state.isHarvestFestival),
    happiness: state.happiness || 0,
  };
}

export function getNextAvailableQuestId(
  currentActive: string[],
  completed: string[]
): string | null {
  for (const qid of QUEST_POOL_ORDER) {
    if (!currentActive.includes(qid) && !completed.includes(qid)) {
      return qid;
    }
  }
  // If all completed, recycle an uncompleted or pool quest that isn't active
  for (const qid of QUEST_POOL_ORDER) {
    if (!currentActive.includes(qid)) {
      return qid;
    }
  }
  return null;
}
