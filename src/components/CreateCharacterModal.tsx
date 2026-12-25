import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { CLASS_PRESET_LIST, type ClassPreset } from '../data/classPresets';
import { createCharacterFromPreset } from '../state/createCharacterFromPreset';
import type { CharacterState } from '../types/character';

interface CreateCharacterModalProps {
  open: boolean;
  canClose?: boolean;
  onClose: () => void;
  onCreate: (payload: CharacterState) => Promise<void>;
}

export const CreateCharacterModal: React.FC<CreateCharacterModalProps> = ({
  open,
  canClose = true,
  onClose,
  onCreate,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<ClassPreset>(CLASS_PRESET_LIST[0]);
  const [name, setName] = useState('');
  const [ascendancy, setAscendancy] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);
  setSubmitting(true);

  try {
    const payload = createCharacterFromPreset(selectedPreset.id, name, ascendancy);
    await onCreate(payload);
    setName('');
    setAscendancy('');
    onClose();
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Falha ao criar personagem.');
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-xl border border-amber-500/35 bg-[#12151b] p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              Novo Personagem — Nível 1 Base
            </p>
            <h2 className="mt-1 text-lg font-bold text-zinc-100">
              Escolher classe inicial
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Status iniciais sem equipamento, gemas ou pontos aplicados.
            </p>
          </div>

          {canClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Fechar modal"
              className="rounded-lg border border-zinc-800 bg-[#0b0d10] p-2 text-zinc-400 transition hover:text-zinc-100 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Nome do personagem
              <input
                type="text"
                required
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`Ex: ${selectedPreset.label}Base`}
                className="rounded-lg border border-zinc-800 bg-[#0b0d10] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Ascendência (opcional)
              <input
                type="text"
                maxLength={40}
                value={ascendancy}
                onChange={(e) => setAscendancy(e.target.value)}
                placeholder="Ex: Deadeye / Pathfinder"
                className="rounded-lg border border-zinc-800 bg-[#0b0d10] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-5">
            {CLASS_PRESET_LIST.map((preset) => {
              const active = preset.id === selectedPreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPreset(preset)}
                  className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition ${
                    active
                      ? 'border-amber-500/70 bg-amber-500/15 text-amber-100'
                      : 'border-zinc-800 bg-[#0b0d10] text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <span className="text-xs font-bold">{preset.label}</span>
                  <span className="mt-1 text-[11px] text-zinc-400">
                    {preset.attributes.strength} FOR · {preset.attributes.dexterity} DES ·{' '}
                    {preset.attributes.intelligence} INT
                  </span>
                  <span className="mt-0.5 text-[11px] text-zinc-500">
                    Vida {preset.resources.life} · Mana {preset.resources.mana}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#0b0d10] px-3.5 py-2.5 text-xs text-zinc-300">
            <span>
              Preset: <strong className="text-amber-300">{selectedPreset.label}</strong> (Lv. 1)
            </span>
            <span className="text-zinc-400">
              Evasão {selectedPreset.defenses.evasion} ({selectedPreset.defenses.evasionChancePct}%) ·
              Afecções {selectedPreset.defenses.ailmentThreshold} · Espírito{' '}
              {selectedPreset.resources.spirit}
            </span>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            {canClose && (
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-zinc-700 bg-[#0b0d10] px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-zinc-100 disabled:opacity-50"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg border border-amber-500/50 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30 disabled:opacity-50"
            >
              {submitting ? 'Criando...' : 'Criar personagem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};