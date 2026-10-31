import { TownState } from './simulationEngine';

export type EraType = 'edo' | 'meiji' | 'showa' | 'modern';

export interface EraConfig {
  id: EraType;
  nameVi: string;
  nameEn: string;
  icon: string;
  incomeMultiplier: number;
  reqPop: number;
  reqCoins: number;
  reqDays: number;
  prevEra?: EraType;
  nextEra?: EraType;
}

export const ERAS: Record<EraType, EraConfig> = {
  edo: {
    id: 'edo',
    nameVi: 'Edo Period',
    nameEn: 'Edo Period',
    icon: '🏯',
    incomeMultiplier: 1.0,
    reqPop: 0,
    reqCoins: 0,
    reqDays: 0,
    nextEra: 'meiji',
  },
  meiji: {
    id: 'meiji',
    nameVi: 'Meiji Era',
    nameEn: 'Meiji Era',
    icon: '🧱',
    incomeMultiplier: 1.3,
    reqPop: 150,
    reqCoins: 15000,
    reqDays: 240,
    prevEra: 'edo',
    nextEra: 'showa',
  },
  showa: {
    id: 'showa',
    nameVi: 'Showa Era',
    nameEn: 'Showa Era',
    icon: '🏭',
    incomeMultiplier: 1.7,
    reqPop: 400,
    reqCoins: 50000,
    reqDays: 480,
    prevEra: 'meiji',
    nextEra: 'modern',
  },
  modern: {
    id: 'modern',
    nameVi: 'Modern Era',
    nameEn: 'Modern Era',
    icon: '🌃',
    incomeMultiplier: 2.2,
    reqPop: 800,
    reqCoins: 120000,
    reqDays: 720,
    prevEra: 'showa',
  },
};

export const ERA_ORDER: EraType[] = ['edo', 'meiji', 'showa', 'modern'];

export function isEraUnlocked(currentEra: EraType, targetEra: EraType): boolean {
  const currentIdx = ERA_ORDER.indexOf(currentEra);
  const targetIdx = ERA_ORDER.indexOf(targetEra);
  return currentIdx >= targetIdx;
}

export function checkEraAdvancement(state: TownState): {
  canAdvance: boolean;
  nextEraConfig: EraConfig | null;
  progressPercent: number;
  missingRequirements: string[];
} {
  const currentCfg = ERAS[state.era || 'edo'];
  if (!currentCfg.nextEra) {
    return {
      canAdvance: false,
      nextEraConfig: null,
      progressPercent: 100,
      missingRequirements: [],
    };
  }

  const nextCfg = ERAS[currentCfg.nextEra];
  const missing: string[] = [];

  const totalDays = Math.max(state.day || 1, ((state.year || 1) - 1) * 120 + (state.day || 1));
  const popMet = state.population >= nextCfg.reqPop;
  const coinsMet = state.coins >= nextCfg.reqCoins;
  const daysMet = totalDays >= nextCfg.reqDays;

  if (!popMet) missing.push(`Population: ${state.population}/${nextCfg.reqPop}`);
  if (!coinsMet) missing.push(`Treasury: ${state.coins.toLocaleString()}/${nextCfg.reqCoins.toLocaleString()}`);
  if (!daysMet) missing.push(`Town Age: ${totalDays}/${nextCfg.reqDays} days`);

  const pPop = Math.min(1, state.population / Math.max(1, nextCfg.reqPop));
  const pCoins = Math.min(1, state.coins / Math.max(1, nextCfg.reqCoins));
  const pDays = Math.min(1, totalDays / Math.max(1, nextCfg.reqDays));
  const progressPercent = Math.round(((pPop + pCoins + pDays) / 3) * 100);

  return {
    canAdvance: popMet && coinsMet && daysMet,
    nextEraConfig: nextCfg,
    progressPercent,
    missingRequirements: missing,
  };
}

export interface EraTileDefinition {
  id: string;
  labelVi: string;
  labelEn: string;
  category: 'building' | 'road' | 'decoration' | 'landmark';
  era: EraType;
  cost: number;
  upkeep: number;
  jobs?: number;
  maxPop?: number;
  happinessBonus?: number;
  isFireStation?: boolean;
  fireRadius?: number;
  docVi: string;
  docEn: string;
}

export const ERA_TILES: EraTileDefinition[] = [
  // MEIJI ERA (8 TILES)
  {
    id: 'm_meiji_01_red_brick_school',
    labelVi: 'Red Brick Elementary School',
    labelEn: 'Red Brick Elementary School',
    category: 'building',
    era: 'meiji',
    cost: 380,
    upkeep: 2,
    jobs: 12,
    happinessBonus: 15,
    docVi: 'Meiji era western red brick schoolhouse featuring central clock tower.',
    docEn: 'Meiji era western red brick schoolhouse featuring central clock tower.',
  },
  {
    id: 'm_meiji_02_gas_streetlamp',
    labelVi: 'Western Gas Streetlamp',
    labelEn: 'Western Gas Streetlamp',
    category: 'decoration',
    era: 'meiji',
    cost: 50,
    upkeep: 0,
    happinessBonus: 8,
    docVi: 'Cast-iron gas streetlamp casting warm gaslight onto cobblestone avenues.',
    docEn: 'Cast-iron gas streetlamp casting warm gaslight onto cobblestone avenues.',
  },
  {
    id: 'm_meiji_03_tram_depot_track',
    labelVi: 'Tram Depot & Track',
    labelEn: 'Tram Depot & Track',
    category: 'road',
    era: 'meiji',
    cost: 220,
    upkeep: 1,
    jobs: 6,
    docVi: 'Paved tram trackway and brick carhouse for early urban electric streetcars.',
    docEn: 'Paved tram trackway and brick carhouse for early urban electric streetcars.',
  },
  {
    id: 'm_meiji_04_western_bank',
    labelVi: 'Western Masonry Bank',
    labelEn: 'Western Masonry Bank',
    category: 'building',
    era: 'meiji',
    cost: 480,
    upkeep: 2,
    jobs: 16,
    docVi: 'Neoclassical stone and granite bank with classical colonnade portico.',
    docEn: 'Neoclassical stone and granite bank with classical colonnade portico.',
  },
  {
    id: 'm_meiji_05_brick_factory',
    labelVi: 'Brick Chimney Factory',
    labelEn: 'Brick Chimney Factory',
    category: 'building',
    era: 'meiji',
    cost: 420,
    upkeep: 2,
    jobs: 18,
    docVi: 'Industrial textile mill with tall brick smokestack from early industrial era.',
    docEn: 'Industrial textile mill with tall brick smokestack from early industrial era.',
  },
  {
    id: 'm_meiji_06_brick_koban',
    labelVi: 'Red Brick Kōban',
    labelEn: 'Red Brick Kōban',
    category: 'building',
    era: 'meiji',
    cost: 180,
    upkeep: 1,
    jobs: 4,
    isFireStation: true,
    fireRadius: 6,
    docVi: 'Red brick police box with iconic red lantern providing safety.',
    docEn: 'Red brick police box with iconic red lantern providing safety.',
  },
  {
    id: 'm_meiji_07_post_office',
    labelVi: 'Meiji Postal Office',
    labelEn: 'Meiji Postal Office',
    category: 'building',
    era: 'meiji',
    cost: 260,
    upkeep: 1,
    jobs: 8,
    docVi: 'Central post and telegraph bureau featuring vintage red post pillar.',
    docEn: 'Central post and telegraph bureau featuring vintage red post pillar.',
  },
  {
    id: 'm_meiji_08_steam_railway',
    labelVi: 'Steam Railway Station',
    labelEn: 'Steam Railway Station',
    category: 'road',
    era: 'meiji',
    cost: 520,
    upkeep: 3,
    jobs: 14,
    docVi: 'Steam locomotive passenger terminal connecting Kyoto across the empire.',
    docEn: 'Steam locomotive passenger terminal connecting Kyoto across the empire.',
  },

  // SHOWA ERA (8 TILES)
  {
    id: 's_showa_01_danchi_apartments',
    labelVi: 'Danchi Concrete Apartments',
    labelEn: 'Danchi Concrete Apartments',
    category: 'building',
    era: 'showa',
    cost: 550,
    upkeep: 1,
    maxPop: 24,
    docVi: 'Post-war concrete public housing block providing high-density residential homes.',
    docEn: 'Post-war concrete public housing block providing high-density residential homes.',
  },
  {
    id: 's_showa_02_neon_diner',
    labelVi: 'Showa Neon Diner & Shops',
    labelEn: 'Showa Neon Diner & Shops',
    category: 'building',
    era: 'showa',
    cost: 280,
    upkeep: 1,
    jobs: 10,
    docVi: 'Retro Showa diner and coffeehouse with vibrant neon signboards.',
    docEn: 'Retro Showa diner and coffeehouse with vibrant neon signboards.',
  },
  {
    id: 's_showa_03_retro_cinema',
    labelVi: 'Retro Showa Cinema',
    labelEn: 'Retro Showa Cinema',
    category: 'building',
    era: 'showa',
    cost: 450,
    upkeep: 2,
    jobs: 12,
    happinessBonus: 20,
    docVi: 'Classic Art-Deco cinema featuring hand-painted movie billboards.',
    docEn: 'Classic Art-Deco cinema featuring hand-painted movie billboards.',
  },
  {
    id: 's_showa_04_electric_train_station',
    labelVi: 'Showa Electric Station',
    labelEn: 'Showa Electric Station',
    category: 'road',
    era: 'showa',
    cost: 480,
    upkeep: 2,
    jobs: 12,
    docVi: 'Elevated electric commuter rail transit terminal with overhead catenary.',
    docEn: 'Elevated electric commuter rail transit terminal with overhead catenary.',
  },
  {
    id: 's_showa_05_bus_terminal',
    labelVi: 'Showa Bus Terminal',
    labelEn: 'Showa Bus Terminal',
    category: 'road',
    era: 'showa',
    cost: 240,
    upkeep: 1,
    jobs: 8,
    docVi: 'City bus interchange with vintage green-and-cream municipal buses.',
    docEn: 'City bus interchange with vintage green-and-cream municipal buses.',
  },
  {
    id: 's_showa_06_concrete_school',
    labelVi: 'Concrete Elementary School',
    labelEn: 'Concrete Elementary School',
    category: 'building',
    era: 'showa',
    cost: 460,
    upkeep: 2,
    jobs: 16,
    docVi: 'Reinforced concrete public school with ribbon windows and rooftop yard.',
    docEn: 'Reinforced concrete public school with ribbon windows and rooftop yard.',
  },
  {
    id: 's_showa_07_municipal_hospital',
    labelVi: 'Municipal Hospital',
    labelEn: 'Municipal Hospital',
    category: 'building',
    era: 'showa',
    cost: 650,
    upkeep: 3,
    jobs: 20,
    happinessBonus: 18,
    docVi: 'Municipal general hospital with emergency bay and medical ward wings.',
    docEn: 'Municipal general hospital with emergency bay and medical ward wings.',
  },
  {
    id: 's_showa_08_steel_radio_tower',
    labelVi: 'Steel Radio Tower',
    labelEn: 'Steel Radio Tower',
    category: 'landmark',
    era: 'showa',
    cost: 750,
    upkeep: 3,
    jobs: 6,
    happinessBonus: 25,
    docVi: 'Lattice steel broadcast transmitter tower with red-and-white aviation paint.',
    docEn: 'Lattice steel broadcast transmitter tower with red-and-white aviation paint.',
  },

  // MODERN ERA (8 TILES)
  {
    id: 'x_modern_01_glass_skyscraper',
    labelVi: 'Glass Office Skyscraper',
    labelEn: 'Glass Office Skyscraper',
    category: 'building',
    era: 'modern',
    cost: 1200,
    upkeep: 4,
    jobs: 35,
    docVi: 'Sleek corporate high-rise tower with blue reflective glass curtain wall.',
    docEn: 'Sleek corporate high-rise tower with blue reflective glass curtain wall.',
  },
  {
    id: 'x_modern_02_kyoto_tower',
    labelVi: 'Kyoto Observation Tower',
    labelEn: 'Kyoto Observation Tower',
    category: 'landmark',
    era: 'modern',
    cost: 1800,
    upkeep: 5,
    jobs: 20,
    happinessBonus: 35,
    docVi: 'Iconic observation needle tower providing panoramic city views.',
    docEn: 'Iconic observation needle tower providing panoramic city views.',
  },
  {
    id: 'x_modern_03_subway_entrance',
    labelVi: 'Metro Subway Entrance',
    labelEn: 'Metro Subway Entrance',
    category: 'road',
    era: 'modern',
    cost: 350,
    upkeep: 1,
    jobs: 8,
    docVi: 'Contemporary glass-canopied underground metro transit portal.',
    docEn: 'Contemporary glass-canopied underground metro transit portal.',
  },
  {
    id: 'x_modern_04_konbini_247',
    labelVi: '24/7 Konbini Store',
    labelEn: '24/7 Konbini Store',
    category: 'building',
    era: 'modern',
    cost: 320,
    upkeep: 1,
    jobs: 8,
    docVi: 'Brightly lit 24-hour convenience store offering snacks and services.',
    docEn: 'Brightly lit 24-hour convenience store offering snacks and services.',
  },
  {
    id: 'x_modern_05_modern_hotel',
    labelVi: 'Modern High-Rise Hotel',
    labelEn: 'Modern High-Rise Hotel',
    category: 'building',
    era: 'modern',
    cost: 1100,
    upkeep: 4,
    jobs: 25,
    docVi: 'Contemporary luxury hotel featuring glass balconies and rooftop amenities.',
    docEn: 'Contemporary luxury hotel featuring glass balconies and rooftop amenities.',
  },
  {
    id: 'x_modern_06_shopping_plaza',
    labelVi: 'Commercial Plaza Mall',
    labelEn: 'Commercial Plaza Mall',
    category: 'building',
    era: 'modern',
    cost: 1500,
    upkeep: 5,
    jobs: 40,
    docVi: 'Multi-level department store and retail mall with giant digital billboard.',
    docEn: 'Multi-level department store and retail mall with giant digital billboard.',
  },
  {
    id: 'x_modern_07_shinkansen_station',
    labelVi: 'Shinkansen Bullet Terminal',
    labelEn: 'Shinkansen Bullet Terminal',
    category: 'landmark',
    era: 'modern',
    cost: 2000,
    upkeep: 6,
    jobs: 30,
    docVi: 'State-of-the-art Shinkansen bullet train station and high-speed concourse.',
    docEn: 'State-of-the-art Shinkansen bullet train station and high-speed concourse.',
  },
  {
    id: 'x_modern_08_fountain_park',
    labelVi: 'Modern Fountain Plaza',
    labelEn: 'Modern Fountain Plaza',
    category: 'decoration',
    era: 'modern',
    cost: 400,
    upkeep: 1,
    happinessBonus: 24,
    docVi: 'Contemporary urban park plaza featuring dancing water fountains.',
    docEn: 'Contemporary urban park plaza featuring dancing water fountains.',
  },
];
