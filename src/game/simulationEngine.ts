import { getTileConfig, getTownRank, TOWN_RANKS, TileConfig, TownRank } from './tileConfig';

export interface HouseState {
  pop: number;
  hasWater: boolean;
  hasJobs: boolean;
  abandonedTicks: number;
  isAbandoned: boolean;
}

export interface FireState {
  duration: number; // ticks fire has been burning
  extinguishing: boolean; // being fought by watchtower
}

export interface TownState {
  id: string;
  name: string;
  createdAt: number;
  lastSavedAt: number;
  coins: number;
  taxRate: number; // e.g. 0.09 for 9% (0.05 - 0.15)
  speed: 0 | 1 | 2; // 0: pause, 1: 1x, 2: 2x
  day: number; // 1 to 120
  year: number; // 1, 2, ...
  tickCount: number;

  population: number;
  maxCapacity: number;
  totalJobs: number;
  happiness: number; // 0 to 100

  // 3 Demand bars: -100 to +100
  demandResidential: number;
  demandCommercial: number;
  demandCommunity: number;

  // Financials
  weeklyIncome: number;
  weeklyUpkeep: number;
  weeklyNet: number;

  // Spatial states: key is `${row}_${col}`
  houses: Record<string, HouseState>;
  fires: Record<string, FireState>;

  // Festival
  isHarvestFestival: boolean;
  harvestDaysLeft: number;

  // Active rank & era
  rank: 1 | 2 | 3 | 4;
  era: 'edo' | 'meiji' | 'showa' | 'modern';

  // Tutorial & Quests
  tutorialCompleted?: boolean;
  activeQuestIds?: string[];
  completedQuestIds?: string[];
  earlyLandmarkUnlocked?: boolean;
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonInfo {
  season: Season;
  name: string;
  icon: string;
  tint: string;
  dayInSeason: number;
}

export function getSeasonInfo(day: number): SeasonInfo {
  // Normalize day to 1..120 within the year (30 days per season)
  const d = Math.max(1, Math.round(day || 1));
  const dayInYear = ((d - 1) % 120) + 1;

  if (dayInYear <= 30) {
    return {
      season: 'spring',
      name: 'Spring',
      icon: '🌸',
      tint: 'rgba(90, 210, 120, 0.04)',
      dayInSeason: dayInYear,
    };
  }
  if (dayInYear <= 60) {
    return {
      season: 'summer',
      name: 'Summer',
      icon: '☀️',
      tint: 'rgba(255, 225, 90, 0.045)',
      dayInSeason: dayInYear - 30,
    };
  }
  if (dayInYear <= 90) {
    return {
      season: 'autumn',
      name: 'Autumn',
      icon: '🍁',
      tint: 'rgba(240, 140, 40, 0.06)',
      dayInSeason: dayInYear - 60,
    };
  }
  return {
    season: 'winter',
    name: 'Winter',
    icon: '❄️',
    tint: 'rgba(160, 210, 255, 0.07)',
    dayInSeason: dayInYear - 90,
  };
}

export function createInitialTownState(id?: string, name?: string): TownState {
  return {
    id: id || 'town_' + Date.now(),
    name: name || 'Kyoto Haven',
    createdAt: Date.now(),
    lastSavedAt: Date.now(),
    coins: 5000,
    taxRate: 0.09,
    speed: 1,
    day: 1,
    year: 1,
    tickCount: 0,
    population: 0,
    maxCapacity: 0,
    totalJobs: 5,
    happiness: 75,
    demandResidential: 40,
    demandCommercial: 20,
    demandCommunity: 20,
    weeklyIncome: 0,
    weeklyUpkeep: 0,
    weeklyNet: 0,
    houses: {},
    fires: {},
    isHarvestFestival: false,
    harvestDaysLeft: 0,
    rank: 1,
    era: 'edo',
    tutorialCompleted: false,
    activeQuestIds: ['quest_new_street', 'quest_water_village', 'quest_greenery'],
    completedQuestIds: [],
    earlyLandmarkUnlocked: false,
  };
}

export interface SimulationResult {
  state: TownState;
  tilesBurnedOut: { row: number; col: number }[];
  rankChanged?: { oldRank: TownRank; newRank: TownRank };
  eraChanged?: { oldEra: string; newEra: string };
  notifications: string[];
}

export function simulateTick(
  state: TownState,
  grid: string[][],
  rows = 16,
  cols = 16
): SimulationResult {
  const next = JSON.parse(JSON.stringify(state)) as TownState;
  const tilesBurnedOut: { row: number; col: number }[] = [];
  const notifications: string[] = [];

  next.tickCount += 1;
  next.day += 1;
  if (next.day > 120) {
    const rawTotalDays = ((next.year || 1) - 1) * 120 + next.day;
    next.year = Math.floor((rawTotalDays - 1) / 120) + 1;
    next.day = ((rawTotalDays - 1) % 120) + 1;
    notifications.push(`🎉 Happy New Year! Year ${next.year} has arrived in the realm!`);
  } else if (next.day < 1) {
    next.day = 1;
  }

  // Harvest Festival: Autumn days 75 - 79 (5 days)
  if (next.day >= 75 && next.day <= 79) {
    next.isHarvestFestival = true;
    next.harvestDaysLeft = 80 - next.day;
  } else {
    next.isHarvestFestival = false;
    next.harvestDaysLeft = 0;
  }

  // 1. Scan Grid for infrastructure
  const wells: { r: number; c: number; radius: number }[] = [];
  const watchtowers: { r: number; c: number; radius: number }[] = [];
  let countedJobs = 5; // Base homestead jobs
  let totalUpkeep = 0;
  let totalCapacity = 0;
  const houseCells: { r: number; c: number; config: TileConfig }[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tid = grid[r][c];
      const cfg = getTileConfig(tid);

      totalUpkeep += cfg.upkeep;

      if (cfg.jobs) {
        countedJobs += cfg.jobs;
      }

      if (cfg.isWell) {
        wells.push({ r, c, radius: cfg.waterRadius || 4 });
      }

      if (cfg.isFireStation) {
        watchtowers.push({ r, c, radius: cfg.fireRadius || 6 });
      }

      if (cfg.category === 'residential') {
        houseCells.push({ r, c, config: cfg });
        totalCapacity += cfg.maxPop || 6;
      }
    }
  }

  next.totalJobs = countedJobs;
  next.maxCapacity = Math.max(totalCapacity, next.population);

  // 2. Fire Simulation
  const nextFires: Record<string, FireState> = {};
  const fireKeys = Object.keys(next.fires);

  // Check watchtower extinguishing
  for (const fKey of fireKeys) {
    const [rStr, cStr] = fKey.split('_');
    const r = parseInt(rStr, 10);
    const c = parseInt(cStr, 10);
    const fire = next.fires[fKey];
    fire.duration += 1;

    // Check if within watchtower radius
    const coveredByWatchtower = watchtowers.some(
      (wt) => Math.max(Math.abs(wt.r - r), Math.abs(wt.c - c)) <= wt.radius
    );

    if (coveredByWatchtower) {
      fire.extinguishing = true;
      // Extinguished in 2-3 ticks!
      if (fire.duration >= 3) {
        notifications.push(`🚒 Watchtower firefighters extinguished the fire at [${r}, ${c}]!`);
        continue; // Fire extinguished!
      }
    } else {
      fire.extinguishing = false;
      // Burned out after 10 ticks without watchtower
      if (fire.duration >= 10) {
        tilesBurnedOut.push({ row: r, col: c });
        notifications.push(`🔥 Building at [${r}, ${c}] burned down to ashes!`);
        continue;
      }

      // Chance to spread to adjacent houses
      if (Math.random() < 0.08) {
        const neighbors = [
          [r - 1, c],
          [r + 1, c],
          [r, c - 1],
          [r, c + 1],
        ];
        for (const [nr, nc] of neighbors) {
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            const nKey = `${nr}_${nc}`;
            const nTile = grid[nr][nc];
            const nCfg = getTileConfig(nTile);
            if (nCfg.isWood && !nextFires[nKey] && !next.fires[nKey]) {
              nextFires[nKey] = { duration: 0, extinguishing: false };
              notifications.push(`⚠️ Fire spread to adjacent building at [${nr}, ${nc}]!`);
              break;
            }
          }
        }
      }
    }

    nextFires[fKey] = fire;
  }

  // Spontaneous combustion risk for wooden buildings without watchtower
  if (Object.keys(nextFires).length === 0 && Math.random() < 0.003) {
    // Pick a random wooden house not covered by watchtowers
    const woodenHouses = houseCells.filter(({ r, c, config }) => {
      if (!config.isWood) return false;
      const covered = watchtowers.some(
        (wt) => Math.max(Math.abs(wt.r - r), Math.abs(wt.c - c)) <= wt.radius
      );
      return !covered;
    });

    if (woodenHouses.length > 0) {
      const target = woodenHouses[Math.floor(Math.random() * woodenHouses.length)];
      const tKey = `${target.r}_${target.c}`;
      nextFires[tKey] = { duration: 0, extinguishing: false };
      notifications.push(`🔥 Fire broke out at wooden building [${target.r}, ${target.c}]! Watchtower needed!`);
    }
  }

  next.fires = nextFires;

  // 3. Happiness calculation
  let baseHappiness = 70;

  // Greenery & decor bonus:
  let decorCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cfg = getTileConfig(grid[r][c]);
      if (cfg.category === 'decor' || cfg.happinessBonus) {
        decorCount++;
      }
    }
  }
  baseHappiness += Math.min(18, decorCount * 0.7);

  // Tax rate effect: default 9% (0.09) is neutral
  // 5% (+8 happiness), 15% (-14 happiness)
  const taxDelta = (0.09 - next.taxRate) * 140;
  baseHappiness += taxDelta;

  // Fire penalty
  const activeFiresCount = Object.keys(next.fires).length;
  if (activeFiresCount > 0) {
    baseHappiness -= Math.min(30, activeFiresCount * 15);
  }

  // Harvest Festival bonus: +15
  if (next.isHarvestFestival) {
    baseHappiness += 15;
  }

  next.happiness = Math.max(0, Math.min(100, Math.round(baseHappiness)));

  // 4. Housing & Population Migration
  let totalPop = 0;
  const nextHouses: Record<string, HouseState> = {};

  for (const { r, c, config } of houseCells) {
    const key = `${r}_${c}`;
    const prevHouse = next.houses[key] || {
      pop: 0,
      hasWater: false,
      hasJobs: true,
      abandonedTicks: 0,
      isAbandoned: false,
    };

    // Check water availability (within radius 4 of any well)
    const hasWater = wells.some(
      (w) => Math.max(Math.abs(w.r - r), Math.abs(w.c - c)) <= w.radius
    );

    // Check fire on this house
    const isOnFire = Boolean(next.fires[key]);

    // Local happiness
    let localHappiness = next.happiness;
    if (!hasWater) localHappiness -= 25;
    if (isOnFire) localHappiness -= 50;

    // Abandonment check: if local happiness < 25 for 3 consecutive weeks (30 ticks)
    let abandonedTicks = prevHouse.abandonedTicks || 0;
    let isAbandoned = prevHouse.isAbandoned || false;

    if (localHappiness < 25) {
      abandonedTicks += 1;
      if (abandonedTicks >= 30) {
        isAbandoned = true;
      }
    } else {
      abandonedTicks = Math.max(0, abandonedTicks - 2);
      if (localHappiness >= 50 && hasWater && !isOnFire) {
        isAbandoned = false;
      }
    }

    let pop = prevHouse.pop || 0;
    const maxPop = config.maxPop || 6;

    if (isAbandoned || isOnFire) {
      // Residents flee
      pop = Math.max(0, pop - 1);
    } else if (hasWater && localHappiness >= 50) {
      // Growth allowed!
      // Grow if room exists:
      if (pop < maxPop) {
        // Growth chance / speed:
        // When population is 0 or low, allow steady immigration
        // Every 3 ticks, or if happiness is very high (> 75), growth is accelerated!
        const growthInterval = localHappiness >= 75 ? 2 : 4;
        if (next.tickCount % growthInterval === 0) {
          pop += 1;
        }
      }
    } else if (localHappiness < 40) {
      // Population stagnates or slowly leaves
      if (next.tickCount % 10 === 0 && pop > 1) {
        pop -= 1;
      }
    }

    nextHouses[key] = {
      pop,
      hasWater,
      hasJobs: true,
      abandonedTicks,
      isAbandoned,
    };

    if (!isAbandoned) {
      totalPop += pop;
    }
  }

  next.houses = nextHouses;
  // If population was set externally (e.g. debug Set Population, cheat, or initial load),
  // maintain the explicit population rather than wiping it out if house count is still low.
  if (state.population > 0 && totalPop < state.population) {
    next.population = Math.max(state.population, totalPop);
  } else {
    next.population = totalPop;
  }

  // 5. Demand Calculation (smooth 12% per tick)
  // Residential demand: drives housing desire. Boosted when jobs > pop, happiness high, taxes low.
  // Commercial demand: drives shop desire. Boosted when pop > jobs, taxes low.
  // Community demand: drives civic/park/well desire. Boosted when pop grows and needs services.
  const taxModifier = (0.09 - next.taxRate) * 400; // Tax 15% -> -24; Tax 5% -> +16

  const jobSurplus = next.totalJobs - next.population;
  const rawTargetRes = Math.min(100, Math.max(-100, (jobSurplus * 3) + (next.happiness - 50) * 1.2 + taxModifier));

  const popSurplus = next.population - next.totalJobs;
  const rawTargetCom = Math.min(100, Math.max(-100, (popSurplus * 4) + (next.happiness - 50) * 0.8 + taxModifier));

  const serviceNeed = Math.min(100, Math.max(-100, (next.population * 1.5) - (wells.length * 15 + watchtowers.length * 20)));
  const rawTargetCivic = Math.min(100, Math.max(-100, serviceNeed + (next.happiness < 60 ? 20 : 0)));

  // Smooth 12% per tick
  next.demandResidential = Math.round(next.demandResidential * 0.88 + rawTargetRes * 0.12);
  next.demandCommercial = Math.round(next.demandCommercial * 0.88 + rawTargetCom * 0.12);
  next.demandCommunity = Math.round(next.demandCommunity * 0.88 + rawTargetCivic * 0.12);

  // 6. Era Progression (Edo -> Meiji -> Showa -> Modern)
  // Edo -> Meiji: pop >= 150, coins >= 15000, days >= 240
  // Meiji -> Showa: pop >= 400, coins >= 50000, days >= 480
  // Showa -> Modern: pop >= 800, coins >= 120000, days >= 720
  let eraChanged: { oldEra: string; newEra: string } | undefined;
  const curEra = next.era || 'edo';
  let targetEra = curEra;
  const totalDays = ((next.year || 1) - 1) * 120 + next.day;

  if (curEra === 'edo' && next.population >= 150 && next.coins >= 15000 && totalDays >= 240) {
    targetEra = 'meiji';
  } else if (curEra === 'meiji' && next.population >= 400 && next.coins >= 50000 && totalDays >= 480) {
    targetEra = 'showa';
  } else if (curEra === 'showa' && next.population >= 800 && next.coins >= 120000 && totalDays >= 720) {
    targetEra = 'modern';
  }

  if (targetEra !== curEra) {
    eraChanged = { oldEra: curEra, newEra: targetEra };
    next.era = targetEra;
    const eraName = targetEra === 'meiji' ? 'Meiji Era' : targetEra === 'showa' ? 'Showa Era' : 'Modern Era';
    notifications.push(`🎉 New Era: ${eraName}!`);
  }

  // 7. Town Rank Progression (Immediately synchronized with current population)
  const currentRankInfo = getTownRank(next.population);
  let rankChanged: { oldRank: TownRank; newRank: TownRank } | undefined;

  next.rank = currentRankInfo.rank;
  if (currentRankInfo.rank !== state.rank) {
    const oldRankInfo = TOWN_RANKS[state.rank - 1] || TOWN_RANKS[0];
    rankChanged = { oldRank: oldRankInfo, newRank: currentRankInfo };
    notifications.push(
      `🏆 PROMOTION: Town upgraded to ${currentRankInfo.icon} ${currentRankInfo.name}! New buildings unlocked!`
    );
  }

  // 8. Financials (calculated with updated era multiplier: Edo x1, Meiji x1.3, Showa x1.7, Modern x2.2)
  const taxPercent = (next.taxRate || 0.09) * 100; // 5 to 15
  const baseWeeklyIncome = Math.round(next.population * taxPercent * 0.4 + next.totalJobs * taxPercent * 0.2);
  const eraMult = next.era === 'modern' ? 2.2 : next.era === 'showa' ? 1.7 : next.era === 'meiji' ? 1.3 : 1.0;
  const weeklyIncome = Math.round(baseWeeklyIncome * eraMult);
  const weeklyNet = weeklyIncome - totalUpkeep;

  next.weeklyIncome = weeklyIncome;
  next.weeklyUpkeep = totalUpkeep;
  next.weeklyNet = weeklyNet;

  if (next.tickCount % 10 === 0) {
    next.coins += weeklyNet;
  }

  return {
    state: next,
    tilesBurnedOut,
    rankChanged,
    eraChanged,
    notifications,
  };
}

/**
 * Recomputes all town grid metrics (capacity, upkeep, income with era multiplier, day/year)
 * immediately without waiting for tick timer.
 */
export function recalculateTownMetrics(state: TownState, grid: string[][]): TownState {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  let totalUpkeep = 0;
  let totalCapacity = 0;
  let countedJobs = 5;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cfg = getTileConfig(grid[r][c]);
      totalUpkeep += cfg.upkeep;
      if (cfg.jobs) countedJobs += cfg.jobs;
      if (cfg.category === 'residential') {
        totalCapacity += cfg.maxPop || 6;
      }
    }
  }

  const effectiveCapacity = Math.max(totalCapacity, state.population || 0);
  const taxPercent = (state.taxRate || 0.09) * 100;
  const baseWeeklyIncome = Math.round((state.population || 0) * taxPercent * 0.4 + countedJobs * taxPercent * 0.2);
  const eraMult = state.era === 'modern' ? 2.2 : state.era === 'showa' ? 1.7 : state.era === 'meiji' ? 1.3 : 1.0;
  const weeklyIncome = Math.round(baseWeeklyIncome * eraMult);
  const weeklyNet = weeklyIncome - totalUpkeep;

  let day = state.day || 1;
  let year = state.year || 1;
  if (day > 120) {
    const total = (year - 1) * 120 + day;
    year = Math.floor((total - 1) / 120) + 1;
    day = ((total - 1) % 120) + 1;
  } else if (day < 1) {
    day = 1;
  }

  return {
    ...state,
    year,
    day,
    totalJobs: countedJobs,
    maxCapacity: effectiveCapacity,
    weeklyIncome,
    weeklyUpkeep: totalUpkeep,
    weeklyNet,
  };
}
