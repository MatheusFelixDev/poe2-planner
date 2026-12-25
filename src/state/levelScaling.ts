import { CLASS_PRESETS } from '../data/classPresets';
import { DEFAULT_CHARACTER } from '../data/defaults';
import type { CharacterState } from '../types/character';

export const LIFE_PER_LEVEL = 12;
export const MANA_PER_LEVEL = 6;

export function getLevelGain(level: number) {
  const safeLevel = Math.max(1, Math.floor(level) || 1);
  const levelsGained = safeLevel - 1;

  return {
    levelsGained,
    lifeGain: levelsGained * LIFE_PER_LEVEL,
    manaGain: levelsGained * MANA_PER_LEVEL,
  };
}

export function getBasePresetForMeta(meta: CharacterState['meta']) {
  const presetKey =
    (meta.classId && meta.classId in CLASS_PRESETS ? meta.classId : undefined) ??
    Object.values(CLASS_PRESETS).find((p) => p.label === meta.class)?.id ??
    'ranger';

  return CLASS_PRESETS[presetKey];
}

/**
 * Recalcula Vida e Mana preservando qualquer bônus extra que o usuário
 * tenha adicionado manualmente acima do preset base + ganho de nível anterior.
 */
export function applyLevelScaling(
  prev: CharacterState,
  nextLevel: number
): CharacterState {
  const safeNextLevel = Math.max(1, Math.floor(nextLevel) || 1);
  const preset = getBasePresetForMeta(prev.meta);

  const prevGain = getLevelGain(prev.meta.level);
  const nextGain = getLevelGain(safeNextLevel);

  const prevExpectedLife = preset.resources.life + prevGain.lifeGain;
  const prevExpectedMana = preset.resources.mana + prevGain.manaGain;

  const extraLifeBonus = prev.defenses.life - prevExpectedLife;
  const extraManaBonus = prev.defenses.mana - prevExpectedMana;

  return {
    ...prev,
    updatedAt: new Date().toISOString(),
    meta: {
      ...prev.meta,
      level: safeNextLevel,
    },
    defenses: {
      ...prev.defenses,
      life: Math.max(1, preset.resources.life + nextGain.lifeGain + extraLifeBonus),
      mana: Math.max(0, preset.resources.mana + nextGain.manaGain + extraManaBonus),
    },
  };
}

export function resetCharacterToLevel1(prev: CharacterState): CharacterState {
  const preset = getBasePresetForMeta(prev.meta);
  const cap = preset.defenses.resistances.capPct;

  return {
    ...DEFAULT_CHARACTER,
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    meta: {
      ...DEFAULT_CHARACTER.meta,
      id: prev.meta.id,
      name: prev.meta.name,
      class: preset.label,
      classId: preset.id,
      ascendancy: prev.meta.ascendancy,
      league: prev.meta.league,
      mode: prev.meta.mode,
      goal: prev.meta.goal,
      level: 1,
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
