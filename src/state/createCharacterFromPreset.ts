import { CLASS_PRESETS, type ClassPreset } from '../data/classPresets';
import { DEFAULT_CHARACTER } from '../data/defaults';
import type { CharacterState } from '../types/character';

export function createCharacterFromPreset(
  classKey: keyof typeof CLASS_PRESETS,
  name: string,
  ascendancy = ''
): CharacterState {
  const preset: ClassPreset = CLASS_PRESETS[classKey] ?? CLASS_PRESETS.ranger;
  const trimmedName = name.trim() || preset.label;
  const cap = preset.defenses.resistances.capPct;

  return {
    ...DEFAULT_CHARACTER,
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    meta: {
      ...DEFAULT_CHARACTER.meta,
      name: trimmedName,
      class: preset.label,
      classId: preset.id,
      ascendancy: ascendancy.trim(),
      level: preset.level,
    },
    attributes: {
      strength: preset.attributes.strength,
      dexterity: preset.attributes.dexterity,
      intelligence: preset.attributes.intelligence,
    },
    defenses: {
      ...DEFAULT_CHARACTER.defenses,
      life: preset.resources.life,
      energyShield: preset.resources.energyShield,
      mana: preset.resources.mana,
      spirit: {
        total: preset.resources.spirit,
        reserved: 0,
      },
      resistances: {
        fire: { current: preset.defenses.resistances.fire, cap },
        cold: { current: preset.defenses.resistances.cold, cap },
        lightning: { current: preset.defenses.resistances.lightning, cap },
        chaos: { current: preset.defenses.resistances.chaos, cap },
      },
    },
  };
}