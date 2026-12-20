import React, { useRef } from 'react';
import { Download, Upload, RotateCcw, Shield, Target } from 'lucide-react';
import type { CharacterMeta, CharacterGoal, GameMode } from '../types/character';

interface CharacterHeaderProps {
  meta: CharacterMeta;
  onChangeMeta: (patch: Partial<CharacterMeta>) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
}

const MODES: GameMode[] = ['Trade', 'SSF', 'Hardcore'];
const GOALS: CharacterGoal[] = ['Campaign', 'Early Maps', 'Endgame', 'Bossing'];

export const CharacterHeader: React.FC<CharacterHeaderProps> = ({
  meta,
  onChangeMeta,
  onExport,
  onImport,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImport(file);
      event.target.value = '';
    }
  };

  return (
    <header className="rounded-xl border border-amber-500/25 bg-[#12151b] p-4 shadow-lg">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Identidade do personagem */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={meta.name}
              onChange={(e) => onChangeMeta({ name: e.target.value })}
              aria-label="Nome do personagem"
              className="w-52 rounded-md border border-zinc-700/80 bg-[#0b0d10] px-3 py-1.5 text-lg font-bold tracking-wide text-amber-300 focus:border-amber-500 focus:outline-none"
            />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-200">
              <Shield className="h-3.5 w-3.5" />
              Lv. {meta.level}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/70 px-2.5 py-1 text-xs font-medium text-zinc-300">
              <Target className="h-3.5 w-3.5 text-amber-400" />
              {meta.mode}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap">
            <input
              type="text"
              value={meta.class}
              onChange={(e) => onChangeMeta({ class: e.target.value })}
              placeholder="Classe"
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
            />
            <input
              type="text"
              value={meta.ascendancy}
              onChange={(e) => onChangeMeta({ ascendancy: e.target.value })}
              placeholder="Ascendência"
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
            />
            <input
              type="number"
              min={1}
              max={100}
              value={meta.level}
              onChange={(e) =>
                onChangeMeta({
                  level: Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                })
              }
              aria-label="Nível"
              className="w-20 rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
            />
            <input
              type="text"
              value={meta.league}
              onChange={(e) => onChangeMeta({ league: e.target.value })}
              placeholder="Liga"
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
            />
            <select
              value={meta.mode}
              onChange={(e) => onChangeMeta({ mode: e.target.value as GameMode })}
              aria-label="Modo de jogo"
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={meta.goal}
              onChange={(e) =>
                onChangeMeta({ goal: e.target.value as CharacterGoal })
              }
              aria-label="Objetivo atual"
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1 text-xs text-zinc-200 focus:border-amber-500/70 focus:outline-none"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ações de persistência */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-700/80"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onReset}
            title="Restaurar personagem padrão"
            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </header>
  );
};