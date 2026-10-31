export type TileGameplayCategory =
  | 'residential'
  | 'commercial'
  | 'community'
  | 'service_water'
  | 'service_fire'
  | 'production'
  | 'decor'
  | 'road'
  | 'terrain'
  | 'biome'
  | 'landmark';

export interface TileConfig {
  cost: number;
  upkeep: number;
  category: TileGameplayCategory;
  categoryLabel: string;
  maxPop?: number;
  jobs?: number;
  isWood?: boolean;
  isWell?: boolean;
  isFireStation?: boolean;
  waterRadius?: number;
  fireRadius?: number;
  happinessBonus?: number;
  requiredRank: 1 | 2 | 3 | 4; // 1: Village (0), 2: Town (50), 3: Historic City (150), 4: Metropolis (300)
  requiredEra?: 'edo' | 'meiji' | 'showa' | 'modern';
}

export interface TownRank {
  rank: 1 | 2 | 3 | 4;
  name: string;
  title: string;
  icon: string;
  minPop: number;
  nextPop: number | null;
}

export const TOWN_RANKS: TownRank[] = [
  { rank: 1, name: 'Village', title: 'Quiet Peaceful Village', icon: '🌾', minPop: 0, nextPop: 50 },
  { rank: 2, name: 'Town', title: 'Trading Town', icon: '🏘️', minPop: 50, nextPop: 150 },
  { rank: 3, name: 'Historic City', title: 'Prosperous Historic City', icon: '🏰', minPop: 150, nextPop: 300 },
  { rank: 4, name: 'Metropolis', title: 'Grand Imperial Metropolis', icon: '👑', minPop: 300, nextPop: null },
];

export function getTownRank(pop: number): TownRank {
  if (pop >= 300) return TOWN_RANKS[3];
  if (pop >= 150) return TOWN_RANKS[2];
  if (pop >= 50) return TOWN_RANKS[1];
  return TOWN_RANKS[0];
}

// Map specific Kyoto tiles to explicit gameplay rules with balanced economic upkeeps
const CUSTOM_TILE_CONFIGS: Record<string, Partial<TileConfig>> = {
  // Residential machiya & houses (upkeep: 0, maxPop: 6-10)
  b01_cottage_red: { cost: 120, upkeep: 0, category: 'residential', categoryLabel: 'Machiya Townhouse', maxPop: 6, isWood: true, requiredRank: 1 },
  b20_noble_manor: { cost: 280, upkeep: 1, category: 'residential', categoryLabel: 'Samurai Residence', maxPop: 10, isWood: false, requiredRank: 3 },
  b23_mediterranean_villa_sw: { cost: 180, upkeep: 0, category: 'residential', categoryLabel: 'Courtyard Machiya (SW)', maxPop: 8, isWood: true, requiredRank: 2 },
  b24_mediterranean_villa_se: { cost: 180, upkeep: 0, category: 'residential', categoryLabel: 'Courtyard Machiya (SE)', maxPop: 8, isWood: true, requiredRank: 2 },
  b39_desert_caravanserai_sw: { cost: 260, upkeep: 1, category: 'commercial', categoryLabel: 'Ryokan Inn (SW)', jobs: 8, isWood: true, requiredRank: 2 },
  b40_desert_caravanserai_se: { cost: 260, upkeep: 1, category: 'commercial', categoryLabel: 'Ryokan Inn (SE)', jobs: 8, isWood: true, requiredRank: 2 },
  b43_nomad_yurt_sw: { cost: 110, upkeep: 0, category: 'residential', categoryLabel: 'Thatched Minka (SW)', maxPop: 6, isWood: true, requiredRank: 1 },
  b44_nomad_yurt_se: { cost: 110, upkeep: 0, category: 'residential', categoryLabel: 'Thatched Minka (SE)', maxPop: 6, isWood: true, requiredRank: 1 },

  // Commercial / Shops / Workshops (upkeep: 1)
  b02_tudor_inn: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Chaya Tea House', jobs: 8, isWood: true, requiredRank: 1 },
  b03_blacksmith_forge: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Swordsmith Forge', jobs: 6, isWood: false, requiredRank: 1 },
  b06_bakery: { cost: 150, upkeep: 1, category: 'commercial', categoryLabel: 'Wagashi Sweets Shop', jobs: 5, isWood: true, requiredRank: 1 },
  b07_apothecary: { cost: 160, upkeep: 1, category: 'commercial', categoryLabel: 'Kampo Herbal Shop', jobs: 5, isWood: true, requiredRank: 1 },
  b11_carpenter_sawmill: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Miyadaiku Workshop', jobs: 6, isWood: true, requiredRank: 1 },
  b12_general_store: { cost: 200, upkeep: 1, category: 'commercial', categoryLabel: 'Merchant Machiya', jobs: 8, isWood: true, requiredRank: 1 },
  b16_alchemist_workshop: { cost: 190, upkeep: 1, category: 'commercial', categoryLabel: 'Chōchin Lantern Workshop', jobs: 6, isWood: false, requiredRank: 2 },
  b27_artisan_forge_sw: { cost: 170, upkeep: 1, category: 'commercial', categoryLabel: 'Kiyomizu Potter Studio (SW)', jobs: 6, isWood: false, requiredRank: 2 },
  b28_artisan_forge_se: { cost: 170, upkeep: 1, category: 'commercial', categoryLabel: 'Kiyomizu Potter Studio (SE)', jobs: 6, isWood: false, requiredRank: 2 },
  b35_apothecary_tower_sw: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Yakitori & Izakaya (SW)', jobs: 6, isWood: true, requiredRank: 2 },
  b36_apothecary_tower_se: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Yakitori & Izakaya (SE)', jobs: 6, isWood: true, requiredRank: 2 },
  b47_winery_press_barn_sw: { cost: 220, upkeep: 1, category: 'commercial', categoryLabel: 'Sake Brewery (SW)', jobs: 7, isWood: true, requiredRank: 2 },
  b48_winery_press_barn_se: { cost: 220, upkeep: 1, category: 'commercial', categoryLabel: 'Sake Brewery (SE)', jobs: 7, isWood: true, requiredRank: 2 },
  b51_waterworks_pump_house_sw: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Tofu & Soba Workshop (SW)', jobs: 6, isWood: true, requiredRank: 2 },
  b52_waterworks_pump_house_se: { cost: 180, upkeep: 1, category: 'commercial', categoryLabel: 'Tofu & Soba Workshop (SE)', jobs: 6, isWood: true, requiredRank: 2 },
  b53_glassblower_studio_sw: { cost: 210, upkeep: 1, category: 'commercial', categoryLabel: 'Nishijin Weaving Mill (SW)', jobs: 6, isWood: false, requiredRank: 2 },
  b54_glassblower_studio_se: { cost: 210, upkeep: 1, category: 'commercial', categoryLabel: 'Nishijin Weaving Mill (SE)', jobs: 6, isWood: false, requiredRank: 2 },
  b55_desert_kasbah_sw: { cost: 190, upkeep: 1, category: 'commercial', categoryLabel: 'Washi Paper Mill (SW)', jobs: 6, isWood: true, requiredRank: 2 },
  b56_desert_kasbah_se: { cost: 190, upkeep: 1, category: 'commercial', categoryLabel: 'Washi Paper Mill (SE)', jobs: 6, isWood: true, requiredRank: 2 },

  // Water Wells (radius 4, upkeep: 0)
  d02_village_well: { cost: 80, upkeep: 0, category: 'service_water', categoryLabel: 'Wishing Well', isWell: true, waterRadius: 4, happinessBonus: 8, requiredRank: 1 },
  r30_plaza_var6_stone_wellhouse: { cost: 100, upkeep: 0, category: 'service_water', categoryLabel: 'Ancient Stone Wellhouse', isWell: true, waterRadius: 4, happinessBonus: 10, requiredRank: 1 },

  // Fire Watchtowers (radius 6, upkeep: 2)
  b08_watchtower: { cost: 200, upkeep: 2, category: 'service_fire', categoryLabel: 'Hinomi Fire Watchtower', isFireStation: true, fireRadius: 6, isWood: false, requiredRank: 1 },
  b31_highland_keep_sw: { cost: 260, upkeep: 2, category: 'service_fire', categoryLabel: 'Mountain Guard Station (SW)', isFireStation: true, fireRadius: 6, isWood: false, requiredRank: 2 },
  b32_highland_keep_se: { cost: 260, upkeep: 2, category: 'service_fire', categoryLabel: 'Mountain Guard Station (SE)', isFireStation: true, fireRadius: 6, isWood: false, requiredRank: 2 },

  // Production / Agriculture
  b04_windmill: { cost: 170, upkeep: 1, category: 'production', categoryLabel: 'Suisha Watermill', jobs: 5, isWood: true, requiredRank: 1 },
  b05_watermill: { cost: 190, upkeep: 1, category: 'production', categoryLabel: 'Traditional River Weir', jobs: 6, isWood: true, requiredRank: 1 },
  b13_barn_silo: { cost: 160, upkeep: 1, category: 'production', categoryLabel: 'Kura Rice Storehouse', jobs: 4, isWood: false, requiredRank: 1 },
  b33_lumber_sawmill_sw: { cost: 180, upkeep: 1, category: 'production', categoryLabel: 'Kitayama Timber Yard (SW)', jobs: 5, isWood: true, requiredRank: 2 },
  b34_lumber_sawmill_se: { cost: 180, upkeep: 1, category: 'production', categoryLabel: 'Kitayama Timber Yard (SE)', jobs: 5, isWood: true, requiredRank: 2 },
  b41_pottery_kiln_sw: { cost: 190, upkeep: 1, category: 'production', categoryLabel: 'Noborigama Kiln (SW)', jobs: 6, isWood: false, requiredRank: 2 },
  b42_pottery_kiln_se: { cost: 190, upkeep: 1, category: 'production', categoryLabel: 'Noborigama Kiln (SE)', jobs: 6, isWood: false, requiredRank: 2 },

  // Civic, Temples & Shrines (upkeep: 2)
  b09_chapel: { cost: 240, upkeep: 2, category: 'community', categoryLabel: 'Buddhist Temple', jobs: 4, happinessBonus: 15, requiredRank: 1 },
  b10_wizard_tower: { cost: 260, upkeep: 2, category: 'community', categoryLabel: 'Shinto Shrine', jobs: 4, happinessBonus: 18, requiredRank: 2 },
  b14_town_hall: { cost: 360, upkeep: 3, category: 'community', categoryLabel: 'Nishiki Hall & Belltower', jobs: 10, happinessBonus: 20, requiredRank: 2 },
  b15_library_scholar: { cost: 280, upkeep: 2, category: 'community', categoryLabel: 'Monastic Archive', jobs: 6, happinessBonus: 15, requiredRank: 2 },
  b17_twin_gatehouse: { cost: 300, upkeep: 2, category: 'community', categoryLabel: 'Sanmon Temple Gate', jobs: 6, happinessBonus: 14, requiredRank: 2 },
  b18_greenhouse_orangery: { cost: 280, upkeep: 2, category: 'community', categoryLabel: 'Bonsai & Zen Pavilion', jobs: 5, happinessBonus: 16, requiredRank: 2 },
  b19_lighthouse_dock: { cost: 420, upkeep: 3, category: 'community', categoryLabel: 'Five-Story Pagoda', jobs: 6, happinessBonus: 22, requiredRank: 3 },
  b21_japanese_pagoda_sw: { cost: 320, upkeep: 2, category: 'community', categoryLabel: 'Yasaka Pagoda (SW)', jobs: 5, happinessBonus: 18, requiredRank: 2 },
  b22_japanese_pagoda_se: { cost: 320, upkeep: 2, category: 'community', categoryLabel: 'Yasaka Pagoda (SE)', jobs: 5, happinessBonus: 18, requiredRank: 2 },
  b29_botanical_conservatory_sw: { cost: 280, upkeep: 2, category: 'community', categoryLabel: 'Tea Master Pavilion (SW)', jobs: 5, happinessBonus: 16, requiredRank: 2 },
  b30_botanical_conservatory_se: { cost: 280, upkeep: 2, category: 'community', categoryLabel: 'Tea Master Pavilion (SE)', jobs: 5, happinessBonus: 16, requiredRank: 2 },
  b45_clocktower_guildhall_sw: { cost: 320, upkeep: 2, category: 'community', categoryLabel: 'Tokei Bell Tower (SW)', jobs: 6, happinessBonus: 16, requiredRank: 2 },
  b46_clocktower_guildhall_se: { cost: 320, upkeep: 2, category: 'community', categoryLabel: 'Tokei Bell Tower (SE)', jobs: 6, happinessBonus: 16, requiredRank: 2 },
  b49_amphitheater_stage_sw: { cost: 300, upkeep: 2, category: 'community', categoryLabel: 'Noh Theater Stage (SW)', jobs: 6, happinessBonus: 18, requiredRank: 2 },
  b50_amphitheater_stage_se: { cost: 300, upkeep: 2, category: 'community', categoryLabel: 'Noh Theater Stage (SE)', jobs: 6, happinessBonus: 18, requiredRank: 2 },

  // Water docks & slipways
  b25_bayou_boathouse_sw: { cost: 180, upkeep: 1, category: 'road', categoryLabel: 'Riverside Boat Dock (SW)', jobs: 4, requiredRank: 2 },
  b26_bayou_boathouse_se: { cost: 180, upkeep: 1, category: 'road', categoryLabel: 'Riverside Boat Dock (SE)', jobs: 4, requiredRank: 2 },
  b37_shipyard_drydock_sw: { cost: 240, upkeep: 1, category: 'production', categoryLabel: 'Riverboat Slipway (SW)', jobs: 6, requiredRank: 2 },
  b38_shipyard_drydock_se: { cost: 240, upkeep: 1, category: 'production', categoryLabel: 'Riverboat Slipway (SE)', jobs: 6, requiredRank: 2 },

  // Village decor items (upkeep: 0)
  d01_plaza_fountain: { cost: 160, upkeep: 1, category: 'community', categoryLabel: 'Fountain / Tsukubai Stone Basin', happinessBonus: 16, requiredRank: 1 },
  d03_market_stalls: { cost: 120, upkeep: 0, category: 'commercial', categoryLabel: 'Market Stalls', jobs: 6, isWood: true, requiredRank: 1 },
  d08_stone_statue_plaza: { cost: 140, upkeep: 0, category: 'community', categoryLabel: 'Plaza Stone Monument', happinessBonus: 12, requiredRank: 1 },
  d09_merchant_cart_camp: { cost: 110, upkeep: 0, category: 'commercial', categoryLabel: 'Merchant Cart', jobs: 4, isWood: true, requiredRank: 1 },

  // MEIJI ERA TILES (8 TILES)
  m_meiji_01_red_brick_school: { cost: 380, upkeep: 2, category: 'community', categoryLabel: 'Red Brick School (Meiji)', jobs: 12, happinessBonus: 15, requiredRank: 2, requiredEra: 'meiji' },
  m_meiji_02_gas_streetlamp: { cost: 50, upkeep: 0, category: 'decor', categoryLabel: 'Gas Streetlamp (Meiji)', happinessBonus: 8, requiredRank: 1, requiredEra: 'meiji' },
  m_meiji_03_tram_depot_track: { cost: 220, upkeep: 1, category: 'road', categoryLabel: 'Tram Depot & Tracks (Meiji)', jobs: 6, requiredRank: 2, requiredEra: 'meiji' },
  m_meiji_04_western_bank: { cost: 480, upkeep: 2, category: 'commercial', categoryLabel: 'Western Architecture Bank (Meiji)', jobs: 16, requiredRank: 2, requiredEra: 'meiji' },
  m_meiji_05_brick_factory: { cost: 420, upkeep: 2, category: 'production', categoryLabel: 'Brick Factory Chimney (Meiji)', jobs: 18, requiredRank: 2, requiredEra: 'meiji' },
  m_meiji_06_brick_koban: { cost: 180, upkeep: 1, category: 'service_fire', categoryLabel: 'Brick Kōban Police Station (Meiji)', jobs: 4, isFireStation: true, fireRadius: 6, requiredRank: 1, requiredEra: 'meiji' },
  m_meiji_07_post_office: { cost: 260, upkeep: 1, category: 'community', categoryLabel: 'Meiji Post Office', jobs: 8, happinessBonus: 10, requiredRank: 2, requiredEra: 'meiji' },
  m_meiji_08_steam_railway: { cost: 520, upkeep: 3, category: 'road', categoryLabel: 'Steam Railway Station (Meiji)', jobs: 14, requiredRank: 2, requiredEra: 'meiji' },

  // SHOWA ERA TILES (8 TILES)
  s_showa_01_danchi_apartments: { cost: 550, upkeep: 1, category: 'residential', categoryLabel: 'Danchi Concrete Apartments (Showa)', maxPop: 24, requiredRank: 2, requiredEra: 'showa' },
  s_showa_02_neon_diner: { cost: 280, upkeep: 1, category: 'commercial', categoryLabel: 'Neon Diner & Store (Showa)', jobs: 10, requiredRank: 2, requiredEra: 'showa' },
  s_showa_03_retro_cinema: { cost: 450, upkeep: 2, category: 'community', categoryLabel: 'Retro Cinema (Showa)', jobs: 12, happinessBonus: 20, requiredRank: 2, requiredEra: 'showa' },
  s_showa_04_electric_train_station: { cost: 480, upkeep: 2, category: 'road', categoryLabel: 'Electric Train Station (Showa)', jobs: 12, requiredRank: 2, requiredEra: 'showa' },
  s_showa_05_bus_terminal: { cost: 240, upkeep: 1, category: 'road', categoryLabel: 'Urban Bus Terminal (Showa)', jobs: 8, requiredRank: 2, requiredEra: 'showa' },
  s_showa_06_concrete_school: { cost: 460, upkeep: 2, category: 'community', categoryLabel: 'Concrete School (Showa)', jobs: 16, happinessBonus: 14, requiredRank: 2, requiredEra: 'showa' },
  s_showa_07_municipal_hospital: { cost: 650, upkeep: 3, category: 'community', categoryLabel: 'Municipal Hospital (Showa)', jobs: 20, happinessBonus: 18, requiredRank: 3, requiredEra: 'showa' },
  s_showa_08_steel_radio_tower: { cost: 750, upkeep: 3, category: 'landmark', categoryLabel: 'Steel Radio Tower (Showa)', jobs: 6, happinessBonus: 25, requiredRank: 3, requiredEra: 'showa' },

  // MODERN ERA TILES (8 TILES)
  x_modern_01_glass_skyscraper: { cost: 1200, upkeep: 4, category: 'commercial', categoryLabel: 'Glass Office Tower (Modern)', jobs: 35, requiredRank: 3, requiredEra: 'modern' },
  x_modern_02_kyoto_tower: { cost: 1800, upkeep: 5, category: 'landmark', categoryLabel: 'Kyoto Observation Tower (Modern)', jobs: 20, happinessBonus: 35, requiredRank: 4, requiredEra: 'modern' },
  x_modern_03_subway_entrance: { cost: 350, upkeep: 1, category: 'road', categoryLabel: 'Subway Entrance (Modern)', jobs: 8, requiredRank: 2, requiredEra: 'modern' },
  x_modern_04_konbini_247: { cost: 320, upkeep: 1, category: 'commercial', categoryLabel: '24/7 Konbini Convenience Store', jobs: 8, requiredRank: 2, requiredEra: 'modern' },
  x_modern_05_modern_hotel: { cost: 1100, upkeep: 4, category: 'residential', categoryLabel: 'Modern High-Rise Hotel & Residences', maxPop: 40, jobs: 15, requiredRank: 3, requiredEra: 'modern' },
  x_modern_06_shopping_plaza: { cost: 1500, upkeep: 5, category: 'commercial', categoryLabel: 'Modern Shopping Plaza', jobs: 40, requiredRank: 3, requiredEra: 'modern' },
  x_modern_07_shinkansen_station: { cost: 2000, upkeep: 6, category: 'landmark', categoryLabel: 'Shinkansen Bullet Train Station', jobs: 30, requiredRank: 4, requiredEra: 'modern' },
  x_modern_08_fountain_park: { cost: 400, upkeep: 1, category: 'decor', categoryLabel: 'Fountain Park (Modern)', happinessBonus: 24, requiredRank: 2, requiredEra: 'modern' },
};

// Default fallback generator based on category prefix
export function getTileConfig(tileId: string): TileConfig {
  if (CUSTOM_TILE_CONFIGS[tileId]) {
    const custom = CUSTOM_TILE_CONFIGS[tileId];
    return {
      cost: custom.cost ?? 120,
      upkeep: custom.upkeep ?? 0,
      category: custom.category ?? 'decor',
      categoryLabel: custom.categoryLabel ?? 'Building',
      maxPop: custom.maxPop,
      jobs: custom.jobs,
      isWood: custom.isWood ?? false,
      isWell: custom.isWell ?? false,
      isFireStation: custom.isFireStation ?? false,
      waterRadius: custom.waterRadius ?? 0,
      fireRadius: custom.fireRadius ?? 0,
      happinessBonus: custom.happinessBonus ?? 0,
      requiredRank: custom.requiredRank ?? 1,
      requiredEra: custom.requiredEra,
    };
  }

  // Prefix classification
  const prefix = tileId[0];

  // Buildings (b)
  if (prefix === 'b') {
    const num = parseInt(tileId.slice(1, 3), 10) || 1;
    let reqRank: 1 | 2 | 3 | 4 = 1;
    if (num > 35) reqRank = 3;
    else if (num > 20) reqRank = 2;

    const isResidential = /cottage|house|villa|manor|dwelling|chalet|longhouse|boathouse|residence|hall|homestead|cabin|lodge|machiya|minka/i.test(tileId);
    if (isResidential) {
      return {
        cost: 130,
        upkeep: 0,
        category: 'residential',
        categoryLabel: 'Residential Machiya',
        maxPop: 6,
        isWood: true,
        requiredRank: reqRank,
      };
    }

    return {
      cost: 180,
      upkeep: 1,
      category: 'commercial',
      categoryLabel: 'Commercial / Service Building',
      jobs: 5,
      isWood: num % 2 === 1,
      requiredRank: reqRank,
    };
  }

  // Decorations (d)
  if (prefix === 'd') {
    return {
      cost: 30,
      upkeep: 0,
      category: 'decor',
      categoryLabel: 'Landscape & Greenery',
      happinessBonus: 6,
      requiredRank: 1,
    };
  }

  // Roads (r, c)
  if (prefix === 'r' || (prefix === 'c' && tileId.includes('road'))) {
    return {
      cost: 10,
      upkeep: 0,
      category: 'road',
      categoryLabel: 'Roads & Stone Paving',
      requiredRank: 1,
    };
  }

  // Canals (c)
  if (prefix === 'c') {
    return {
      cost: 15,
      upkeep: 0,
      category: 'road',
      categoryLabel: 'Canals & River Docks',
      happinessBonus: 4,
      requiredRank: 1,
    };
  }

  // Terrain slopes & plateaus (s)
  if (prefix === 's') {
    return {
      cost: 10,
      upkeep: 0,
      category: 'terrain',
      categoryLabel: 'Terrain & Slopes',
      requiredRank: 1,
    };
  }

  // Biomes / Beaches (m)
  if (prefix === 'm') {
    const num = parseInt(tileId.slice(1, 3), 10) || 1;
    let reqRank: 1 | 2 | 3 | 4 = 1;
    if (num > 30) reqRank = 3;
    else if (num > 15) reqRank = 2;

    return {
      cost: 20,
      upkeep: 0,
      category: 'biome',
      categoryLabel: 'Ecosystem & Biome',
      requiredRank: reqRank,
    };
  }

  // Landmarks (l)
  if (prefix === 'l') {
    const num = parseInt(tileId.slice(1, 3), 10) || 1;
    let reqRank: 1 | 2 | 3 | 4 = 2;
    if (num > 35) reqRank = 4;
    else if (num > 18) reqRank = 3;

    return {
      cost: 350,
      upkeep: 3,
      category: 'landmark',
      categoryLabel: 'Landmark & Monument',
      jobs: 8,
      happinessBonus: 25,
      requiredRank: reqRank,
    };
  }

  // Default fallback
  return {
    cost: 10,
    upkeep: 0,
    category: 'decor',
    categoryLabel: 'Natural Scenery',
    requiredRank: 1,
  };
}
