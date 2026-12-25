export type GameMode = 'Trade' | 'SSF' | 'Hardcore';
export type CharacterGoal = 'Campaign' | 'Early Maps' | 'Endgame' | 'Bossing';
export type ItemRarity = 'normal' | 'magic' | 'rare' | 'unique';
export type GearStatus = 'equipped' | 'upgrade_needed' | 'missing';
export type SupportPriority = 'high' | 'medium' | 'low';

export type GearSlot =
  | 'weapon_main'
  | 'weapon_off'
  | 'helmet'
  | 'body_armour'
  | 'gloves'
  | 'boots'
  | 'belt'
  | 'ring_left'
  | 'ring_right'
  | 'amulet';

export interface ResistanceStat {
  current: number;
  cap: number;
}

export interface CharacterMeta {
  id: string;
  name: string;
  class: string;
  classId?: string;
  ascendancy: string;
  level: number;
  league: string;
  mode: GameMode;
  goal: CharacterGoal;
}

export interface Attributes {
  strength: number;
  dexterity: number;
  intelligence: number;
}

export interface Defenses {
  life: number;
  energyShield: number;
  mana: number;
  spirit: {
    total: number;
    reserved: number;
  };
  resistances: {
    fire: ResistanceStat;
    cold: ResistanceStat;
    lightning: ResistanceStat;
    chaos: ResistanceStat;
  };
}

export interface GearEntry {
  slot: GearSlot;
  itemName: string;
  rarity: ItemRarity;
  status: GearStatus;
  currentMods: string[];
  wishlistMods: string[];
  notes: string;
}

export interface SupportGemEntry {
  name: string;
  priority: SupportPriority;
  equipped: boolean;
}

export interface SkillGemSetup {
  id: string;
  name: string;
  level: number;
  quality: number;
  spiritCost: number;
  supports: SupportGemEntry[];
  notes: string;
}

export interface ProgressionMilestone {
  id: string;
  stage: string;
  label: string;
  done: boolean;
}

export interface CharacterState {
  schemaVersion: 1;
  updatedAt: string;
  meta: CharacterMeta;
  attributes: Attributes;
  defenses: Defenses;
  gear: GearEntry[];
  skills: SkillGemSetup[];
  progression: ProgressionMilestone[];
  notes: string;
}