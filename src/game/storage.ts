import { TownState, createInitialTownState } from './simulationEngine';
import { getTownRank } from './tileConfig';

export interface SavedTown {
  id: string;
  name: string;
  createdAt: number;
  lastSavedAt: number;
  state: TownState;
  grid: string[][];
}

const STORAGE_SAVES_KEY = 'isometric_town_builder_saves';
const STORAGE_ACTIVE_KEY = 'isometric_town_builder_active_id';

export function getAllSavedTowns(): SavedTown[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      parsed.forEach((t) => {
        if (t && t.state) {
          t.state.rank = getTownRank(t.state.population || 0).rank;
        }
      });
      return parsed;
    }
    return [];
  } catch (err) {
    console.warn('Failed to parse saved towns from localStorage', err);
    return [];
  }
}

export function getActiveTownId(): string | null {
  try {
    return localStorage.getItem(STORAGE_ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function setActiveTownId(id: string): void {
  try {
    localStorage.setItem(STORAGE_ACTIVE_KEY, id);
  } catch (err) {
    console.warn('Failed to set active town ID', err);
  }
}

export function loadTown(id: string): SavedTown | null {
  const towns = getAllSavedTowns();
  const town = towns.find((t) => t.id === id) || null;
  if (town && town.state) {
    town.state.rank = getTownRank(town.state.population || 0).rank;
  }
  return town;
}

export function saveTown(state: TownState, grid: string[][]): void {
  try {
    const towns = getAllSavedTowns();
    const existingIndex = towns.findIndex((t) => t.id === state.id);
    const now = Date.now();
    const computedRank = getTownRank(state.population || 0).rank;
    const synchronizedState: TownState = {
      ...state,
      rank: computedRank,
      lastSavedAt: now,
    };
    const updatedTown: SavedTown = {
      id: state.id,
      name: state.name,
      createdAt: state.createdAt || now,
      lastSavedAt: now,
      state: synchronizedState,
      grid: grid.map((r) => [...r]),
    };

    if (existingIndex >= 0) {
      towns[existingIndex] = updatedTown;
    } else {
      towns.unshift(updatedTown);
    }

    localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(towns));
    setActiveTownId(state.id);

    // Notify listeners (gallery modal, etc.) that a town was saved with fresh metadata
    // Defer via queueMicrotask to ensure no React component calls setState during another component's render!
    if (typeof window !== 'undefined') {
      queueMicrotask(() => {
        window.dispatchEvent(
          new CustomEvent('isometric:town-saved', {
            detail: { town: updatedTown, towns },
          })
        );
      });
    }
  } catch (err) {
    console.warn('Failed to save town to localStorage', err);
  }
}

export function createNewTown(name?: string, initialGrid?: string[][]): SavedTown {
  const towns = getAllSavedTowns();
  const id = 'town_' + Date.now();
  const townName = name || `Town #${towns.length + 1}`;
  const state = createInitialTownState(id, townName);

  const newTown: SavedTown = {
    id,
    name: townName,
    createdAt: Date.now(),
    lastSavedAt: Date.now(),
    state,
    grid: initialGrid ? initialGrid.map((r) => [...r]) : [],
  };

  towns.unshift(newTown);
  try {
    localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(towns));
    setActiveTownId(id);
  } catch (err) {
    console.warn('Failed to create new town in localStorage', err);
  }

  return newTown;
}

export function deleteTown(id: string): void {
  try {
    let towns = getAllSavedTowns();
    towns = towns.filter((t) => t.id !== id);
    localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(towns));
    if (getActiveTownId() === id) {
      if (towns.length > 0) {
        setActiveTownId(towns[0].id);
      } else {
        localStorage.removeItem(STORAGE_ACTIVE_KEY);
      }
    }
  } catch (err) {
    console.warn('Failed to delete town from localStorage', err);
  }
}

export function renameTown(id: string, newName: string): void {
  try {
    const towns = getAllSavedTowns();
    const town = towns.find((t) => t.id === id);
    if (town) {
      town.name = newName;
      town.state.name = newName;
      town.lastSavedAt = Date.now();
      localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(towns));
    }
  } catch (err) {
    console.warn('Failed to rename town', err);
  }
}

export function exportTownAsJson(town: SavedTown): string {
  return JSON.stringify(town, null, 2);
}

export function importTownFromJson(jsonStr: string): SavedTown {
  const parsed = JSON.parse(jsonStr) as SavedTown;
  if (!parsed || !parsed.grid || !parsed.state) {
    throw new Error('Invalid Town JSON data!');
  }
  // Generate a fresh unique ID to avoid collision
  parsed.id = 'town_' + Date.now();
  parsed.lastSavedAt = Date.now();
  parsed.state.id = parsed.id;
  if (parsed.state.coins < 0) {
    parsed.state.coins = 1000;
  }
  const towns = getAllSavedTowns();
  towns.unshift(parsed);
  localStorage.setItem(STORAGE_SAVES_KEY, JSON.stringify(towns));
  setActiveTownId(parsed.id);
  return parsed;
}
