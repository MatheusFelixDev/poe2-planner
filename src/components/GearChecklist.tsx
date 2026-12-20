import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, Plus, Trash2, Sparkles } from 'lucide-react';
import type {
  GearEntry,
  GearSlot,
  GearStatus,
  ItemRarity,
} from '../types/character';

interface GearChecklistProps {
  gear: GearEntry[];
  onChangeGear: (nextGear: GearEntry[]) => void;
}

const SLOT_LABELS: Record<GearSlot, string> = {
  weapon_main: 'Arma Principal',
  weapon_off: 'Mão Secundária / Escudo',
  helmet: 'Elmo',
  body_armour: 'Armadura Corporal',
  gloves: 'Luvas',
  boots: 'Botas',
  belt: 'Cinto',
  ring_left: 'Anel (Esquerdo)',
  ring_right: 'Anel (Direito)',
  amulet: 'Amuleto',
};

const ALL_SLOTS: GearSlot[] = Object.keys(SLOT_LABELS) as GearSlot[];

const RARITY_STYLES: Record<ItemRarity, string> = {
  normal: 'border-zinc-600 text-zinc-300',
  magic: 'border-sky-500/50 text-sky-300',
  rare: 'border-yellow-500/60 text-yellow-300',
  unique: 'border-amber-500/80 text-amber-400',
};

const STATUS_BADGE: Record<GearStatus, { label: string; className: string }> = {
  equipped: {
    label: 'Equipado',
    className: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  upgrade_needed: {
    label: 'Precisa Upgrade',
    className: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  missing: {
    label: 'Pendente',
    className: 'border-red-500/40 bg-red-500/10 text-red-300',
  },
};

function parseModLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export const GearChecklist: React.FC<GearChecklistProps> = ({ gear, onChangeGear }) => {
  const [filterStatus, setFilterStatus] = useState<'all' | GearStatus>('all');
  const [newSlot, setNewSlot] = useState<GearSlot>('helmet');

  const usedSlots = new Set(gear.map((item) => item.slot));
  const availableSlots = ALL_SLOTS.filter((s) => !usedSlots.has(s));

  const filteredGear =
    filterStatus === 'all' ? gear : gear.filter((item) => item.status === filterStatus);

  const equippedCount = gear.filter((item) => item.status === 'equipped').length;

  const updateEntry = (slot: GearSlot, patch: Partial<GearEntry>) => {
    onChangeGear(
      gear.map((entry) => (entry.slot === slot ? { ...entry, ...patch } : entry))
    );
  };

  const addSlot = () => {
    const targetSlot = usedSlots.has(newSlot) ? availableSlots[0] : newSlot;
    if (!targetSlot) return;

    const created: GearEntry = {
      slot: targetSlot,
      itemName: '',
      rarity: 'rare',
      status: 'missing',
      currentMods: [],
      wishlistMods: [],
      notes: '',
    };
    onChangeGear([...gear, created]);
  };

  const removeSlot = (slot: GearSlot) => {
    onChangeGear(gear.filter((entry) => entry.slot !== slot));
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-[#12151b] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-4 w-4 text-amber-400" />
            Checklist de Equipamentos
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            {equippedCount} de {ALL_SLOTS.length} slots marcados como equipados
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | GearStatus)}
            aria-label="Filtrar por status"
            className="rounded-md border border-zinc-700 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
          >
            <option value="all">Todos os slots ({gear.length})</option>
            <option value="equipped">Equipados</option>
            <option value="upgrade_needed">Precisa Upgrade</option>
            <option value="missing">Pendentes</option>
          </select>

          {availableSlots.length > 0 && (
            <div className="flex items-center gap-1.5">
              <select
                value={usedSlots.has(newSlot) ? availableSlots[0] : newSlot}
                onChange={(e) => setNewSlot(e.target.value as GearSlot)}
                aria-label="Selecionar slot para adicionar"
                className="rounded-md border border-zinc-700 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
              >
                {availableSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {SLOT_LABELS[slot]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addSlot}
                className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar Slot
              </button>
            </div>
          )}
        </div>
      </div>

      {filteredGear.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-[#12151b]/60 p-8 text-center text-sm text-zinc-400">
          Nenhum slot corresponde ao filtro atual.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredGear.map((entry) => {
            const statusCfg = STATUS_BADGE[entry.status];

            return (
              <article
                key={entry.slot}
                className={`flex flex-col gap-3 rounded-xl border bg-[#12151b] p-4 ${RARITY_STYLES[entry.rarity]}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {SLOT_LABELS[entry.slot]}
                    </span>
                    <input
                      type="text"
                      value={entry.itemName}
                      onChange={(e) => updateEntry(entry.slot, { itemName: e.target.value })}
                      placeholder="Nome ou base do item..."
                      className="mt-1 w-full rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-sm font-semibold text-zinc-100 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeSlot(entry.slot)}
                    title="Remover slot"
                    className="rounded-md border border-zinc-800 bg-[#0b0d10] p-1.5 text-zinc-400 transition hover:border-red-500/40 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={entry.rarity}
                    onChange={(e) =>
                      updateEntry(entry.slot, { rarity: e.target.value as ItemRarity })
                    }
                    aria-label={`Raridade de ${SLOT_LABELS[entry.slot]}`}
                    className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="normal">Normal</option>
                    <option value="magic">Magic</option>
                    <option value="rare">Rare</option>
                    <option value="unique">Unique</option>
                  </select>

                  <select
                    value={entry.status}
                    onChange={(e) =>
                      updateEntry(entry.slot, { status: e.target.value as GearStatus })
                    }
                    aria-label={`Status de ${SLOT_LABELS[entry.slot]}`}
                    className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="equipped">Equipado</option>
                    <option value="upgrade_needed">Precisa Upgrade</option>
                    <option value="missing">Pendente</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusCfg.className}`}
                  >
                    {entry.status === 'equipped' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <ShieldAlert className="h-3 w-3" />
                    )}
                    {statusCfg.label}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                    Mods atuais (1 por linha)
                    <textarea
                      rows={3}
                      value={entry.currentMods.join('\n')}
                      onChange={(e) =>
                        updateEntry(entry.slot, {
                          currentMods: parseModLines(e.target.value),
                        })
                      }
                      className="rounded-md border border-zinc-800 bg-[#0b0d10] p-2 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                    Wishlist / alvos (1 por linha)
                    <textarea
                      rows={3}
                      value={entry.wishlistMods.join('\n')}
                      onChange={(e) =>
                        updateEntry(entry.slot, {
                          wishlistMods: parseModLines(e.target.value),
                        })
                      }
                      className="rounded-md border border-zinc-800 bg-[#0b0d10] p-2 text-xs text-amber-200/90 focus:border-amber-500/70 focus:outline-none"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={entry.notes}
                  onChange={(e) => updateEntry(entry.slot, { notes: e.target.value })}
                  placeholder="Notas de crafting, trade ou troca..."
                  className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-300 focus:border-amber-500/70 focus:outline-none"
                />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};