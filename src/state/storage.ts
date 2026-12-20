import { DEFAULT_CHARACTER } from '../data/defaults';
import type { CharacterState } from '../types/character';

const STORAGE_KEY = 'poe2_character_planner_v1';

export function loadCharacterState(): CharacterState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CHARACTER;

    const parsed = JSON.parse(raw) as Partial<CharacterState>;
    if (parsed.schemaVersion !== 1 || !parsed.meta || !parsed.defenses) {
      return DEFAULT_CHARACTER;
    }

    return {
      ...DEFAULT_CHARACTER,
      ...parsed,
      schemaVersion: 1,
    };
  } catch {
    return DEFAULT_CHARACTER;
  }
}

export function saveCharacterState(state: CharacterState): void {
  const normalized: CharacterState = {
    ...state,
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
}

export function exportCharacterJson(state: CharacterState): string {
  return JSON.stringify(state, null, 2);
}

export function importCharacterJson(jsonText: string): CharacterState {
  const parsed = JSON.parse(jsonText) as Partial<CharacterState>;
  if (parsed.schemaVersion !== 1 || !parsed.meta || !parsed.defenses) {
    throw new Error('JSON inválido ou incompatível com schemaVersion 1.');
  }
  return {
    ...DEFAULT_CHARACTER,
    ...parsed,
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
  };
}