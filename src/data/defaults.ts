import type { CharacterState } from '../types/character';

export const DEFAULT_CHARACTER: CharacterState = {
  schemaVersion: 1,
  updatedAt: new Date().toISOString(),
  meta: {
    id: 'char-001',
    name: 'Exilado01',
    class: 'Witch',
    ascendancy: 'Infernalist',
    level: 45,
    league: 'Standard',
    mode: 'SSF',
    goal: 'Campaign',
  },
  attributes: {
    strength: 60,
    dexterity: 48,
    intelligence: 132,
  },
  defenses: {
    life: 1150,
    energyShield: 420,
    mana: 510,
    spirit: { total: 100, reserved: 60 },
    resistances: {
      fire: { current: 62, cap: 75 },
      cold: { current: 75, cap: 75 },
      lightning: { current: 48, cap: 75 },
      chaos: { current: 12, cap: 75 },
    },
  },
  gear: [
    {
      slot: 'weapon_main',
      itemName: 'Sceptre Raro',
      rarity: 'rare',
      status: 'equipped',
      currentMods: ['+1 to Level of all Minion Skills', '+35% Spirit'],
      wishlistMods: ['+2 to Level of all Minion Skills', 'Increased Spirit'],
      notes: 'Trocar quando achar base melhor no Ato 3',
    },
    {
      slot: 'boots',
      itemName: 'Botas de Velocidade',
      rarity: 'magic',
      status: 'upgrade_needed',
      currentMods: ['+15% Movement Speed', '+18% Lightning Resistance'],
      wishlistMods: ['+25% Movement Speed', '+30% Fire/Lightning Res', 'Life'],
      notes: 'Prioridade barata para fechar resistência de Raio',
    },
  ],
  skills: [
    {
      id: 'skill-01',
      name: 'Flame Wall',
      level: 11,
      quality: 0,
      spiritCost: 0,
      supports: [
        { name: 'Fortress', priority: 'high', equipped: true },
        { name: 'Arcane Tempo', priority: 'medium', equipped: false },
      ],
      notes: 'Usar para amplificar projéteis e limpar packs',
    },
  ],
  progression: [
    { id: 'act1-boss', stage: 'Act 1', label: 'Derrotar boss final do Ato 1', done: true },
    { id: 'trial-1', stage: 'Ascendancy', label: 'Primeira Prova (Ascendancy 1)', done: true },
    { id: 'res-cap', stage: 'Endgame Prep', label: 'Fechar 75% nas 3 resistências elementais', done: false },
  ],
  notes: 'Focar em anel com resistência a Raio e Vida antes do próximo boss.',
};