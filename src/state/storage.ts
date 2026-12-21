import { DEFAULT_CHARACTER } from '../data/defaults';
import type { CharacterState } from '../types/character';

const STORAGE_KEY = 'poe2_character_planner_v1';

function normalizeCharacterState(raw: unknown): CharacterState {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_CHARACTER;
  }

  const parsed = raw as Partial<CharacterState>;
  if (parsed.schemaVersion !== 1 || !parsed.meta || !parsed.defenses) {
    throw new Error('JSON inválido ou incompatível com schemaVersion 1.');
  }

  const rawResistances = parsed.defenses.resistances;
  const defaultRes = DEFAULT_CHARACTER.defenses.resistances;

  return {
    schemaVersion: 1,
    updatedAt:
      typeof parsed.updatedAt === 'string'
        ? parsed.updatedAt
        : new Date().toISOString(),
    meta: {
      ...DEFAULT_CHARACTER.meta,
      ...parsed.meta,
    },
    attributes: {
      ...DEFAULT_CHARACTER.attributes,
      ...(parsed.attributes ?? {}),
    },
    defenses: {
      ...DEFAULT_CHARACTER.defenses,
      ...parsed.defenses,
      spirit: {
        ...DEFAULT_CHARACTER.defenses.spirit,
        ...(parsed.defenses.spirit ?? {}),
      },
      resistances: {
        fire: { ...defaultRes.fire, ...(rawResistances?.fire ?? {}) },
        cold: { ...defaultRes.cold, ...(rawResistances?.cold ?? {}) },
        lightning: { ...defaultRes.lightning, ...(rawResistances?.lightning ?? {}) },
        chaos: { ...defaultRes.chaos, ...(rawResistances?.chaos ?? {}) },
      },
    },
    gear: Array.isArray(parsed.gear) ? parsed.gear : DEFAULT_CHARACTER.gear,
    skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_CHARACTER.skills,
    progression: Array.isArray(parsed.progression)
      ? parsed.progression
      : DEFAULT_CHARACTER.progression,
    notes: typeof parsed.notes === 'string' ? parsed.notes : DEFAULT_CHARACTER.notes,
  };
}

export function loadCharacterState(): CharacterState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CHARACTER;

    return normalizeCharacterState(JSON.parse(raw));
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
  const parsed: unknown = JSON.parse(jsonText);
  const normalized = normalizeCharacterState(parsed);

  return {
    ...normalized,
    updatedAt: new Date().toISOString(),
  };
}