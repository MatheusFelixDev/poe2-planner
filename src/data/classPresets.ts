export interface ClassPreset {
  id: string;
  label: string;
  level: 1;
  sourceVerified: true;
  attributes: {
    dexterity: number;
    intelligence: number;
    strength: number;
  };
  resources: {
    life: number;
    energyShield: number;
    mana: number;
    spirit: number;
    manaRegenPerSecond: number;
  };
  defenses: {
    armour: number;
    armourReductionPct: number;
    evasion: number;
    evasionChancePct: number;
    blockChancePct: number;
    resistances: {
      fire: number;
      cold: number;
      lightning: number;
      chaos: number;
      capPct: 75;
    };
    ailmentThreshold: number;
  };
  rage: {
    max: 30;
    inherentLossDelaySec: 4;
    inherentLossPerSec: 5;
  };
  charges: {
    power: 3;
    frenzy: 3;
    endurance: 3;
  };
}

const BASE_DEFENSES = {
  armour: 0,
  armourReductionPct: 0,
  evasion: 7,
  evasionChancePct: 5,
  blockChancePct: 0,
  resistances: {
    fire: 0,
    cold: 0,
    lightning: 0,
    chaos: 0,
    capPct: 75 as const,
  },
};

const BASE_RAGE = {
  max: 30 as const,
  inherentLossDelaySec: 4 as const,
  inherentLossPerSec: 5 as const,
};

const BASE_CHARGES = {
  power: 3 as const,
  frenzy: 3 as const,
  endurance: 3 as const,
};

export const CLASS_PRESETS: Record<string, ClassPreset> = {
  ranger: {
    id: 'ranger',
    label: 'Patrulheira',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 15, intelligence: 7, strength: 7 },
    resources: { life: 42, energyShield: 0, mana: 48, spirit: 0, manaRegenPerSecond: 1.9 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 21 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  witch: {
    id: 'witch',
    label: 'Bruxa',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 7, intelligence: 15, strength: 7 },
    resources: { life: 42, energyShield: 0, mana: 64, spirit: 0, manaRegenPerSecond: 2.6 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 21 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  huntress: {
    id: 'huntress',
    label: 'Caçadora',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 15, intelligence: 7, strength: 7 },
    resources: { life: 42, energyShield: 0, mana: 48, spirit: 0, manaRegenPerSecond: 1.9 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 21 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  duelist: {
    id: 'duelist',
    label: 'Duelista',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 11, intelligence: 7, strength: 11 },
    resources: { life: 50, energyShield: 0, mana: 48, spirit: 0, manaRegenPerSecond: 1.9 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 25 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  druid: {
    id: 'druid',
    label: 'Druida',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 7, intelligence: 11, strength: 11 },
    resources: { life: 50, energyShield: 0, mana: 56, spirit: 0, manaRegenPerSecond: 2.2 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 25 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  warrior: {
    id: 'warrior',
    label: 'Guerreiro',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 7, intelligence: 7, strength: 15 },
    resources: { life: 58, energyShield: 0, mana: 48, spirit: 0, manaRegenPerSecond: 1.9 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 29 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  sorceress: {
    id: 'sorceress',
    label: 'Feiticeira',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 7, intelligence: 15, strength: 7 },
    resources: { life: 42, energyShield: 0, mana: 64, spirit: 0, manaRegenPerSecond: 2.6 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 21 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  monk: {
    id: 'monk',
    label: 'Monge',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 11, intelligence: 11, strength: 7 },
    resources: { life: 42, energyShield: 0, mana: 56, spirit: 0, manaRegenPerSecond: 2.2 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 21 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  mercenary: {
    id: 'mercenary',
    label: 'Mercenário',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 11, intelligence: 7, strength: 11 },
    resources: { life: 50, energyShield: 0, mana: 48, spirit: 0, manaRegenPerSecond: 1.9 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 25 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
  shadow: {
    id: 'shadow',
    label: 'Sombra',
    level: 1,
    sourceVerified: true,
    attributes: { dexterity: 11, intelligence: 11, strength: 7 },
    resources: { life: 42, energyShield: 0, mana: 56, spirit: 0, manaRegenPerSecond: 2.2 },
    defenses: { ...BASE_DEFENSES, ailmentThreshold: 21 },
    rage: BASE_RAGE,
    charges: BASE_CHARGES,
  },
};

export const CLASS_PRESET_LIST = Object.values(CLASS_PRESETS);