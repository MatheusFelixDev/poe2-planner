import React, { useState } from 'react';
import { Flag, Plus, Trash2, CheckCircle2, Circle, StickyNote } from 'lucide-react';
import type { ProgressionMilestone } from '../types/character';

interface ProgressionTabProps {
  progression: ProgressionMilestone[];
  notes: string;
  onChangeProgression: (next: ProgressionMilestone[]) => void;
  onChangeNotes: (nextNotes: string) => void;
}

export const ProgressionTab: React.FC<ProgressionTabProps> = ({
  progression,
  notes,
  onChangeProgression,
  onChangeNotes,
}) => {
  const [stage, setStage] = useState('Campaign');
  const [label, setLabel] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');

  const stages = Array.from(new Set(progression.map((m) => m.stage)));
  const doneCount = progression.filter((m) => m.done).length;
  const pct =
    progression.length > 0 ? Math.round((doneCount / progression.length) * 100) : 0;

  const visibleItems =
    stageFilter === 'all'
      ? progression
      : progression.filter((m) => m.stage === stageFilter);

  const toggleDone = (id: string) => {
    onChangeProgression(
      progression.map((m) => (m.id === id ? { ...m, done: !m.done } : m))
    );
  };

  const addMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) return;

    const created: ProgressionMilestone = {
      id: `prog-${crypto.randomUUID().slice(0, 8)}`,
      stage: stage.trim() || 'General',
      label: trimmed,
      done: false,
    };
    onChangeProgression([...progression, created]);
    setLabel('');
  };

  const removeMilestone = (id: string) => {
    onChangeProgression(progression.filter((m) => m.id !== id));
  };

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Marcos e Checklist */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-[#12151b] p-4 lg:col-span-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
              <Flag className="h-4 w-4 text-amber-400" />
              Progressão, Trials e Atlas
            </h2>
            <p className="text-xs text-zinc-400">
              {doneCount} de {progression.length} marcos concluídos ({pct}%)
            </p>
          </div>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            aria-label="Filtrar etapa"
            className="rounded-md border border-zinc-700 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
          >
            <option value="all">Todas as etapas</option>
            {stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full bg-amber-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <form onSubmit={addMilestone} className="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr_auto]">
          <input
            type="text"
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            placeholder="Etapa (ex: Act 3)"
            className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500 focus:outline-none"
          />
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Novo marco, bônus ou boss..."
            className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </button>
        </form>

        <ul className="flex flex-col gap-2">
          {visibleItems.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/80 bg-[#0b0d10] px-3 py-2"
            >
              <button
                type="button"
                onClick={() => toggleDone(item.id)}
                className="flex flex-1 items-center gap-2.5 text-left text-xs"
              >
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-zinc-500" />
                )}
                <span className="rounded border border-zinc-700 bg-zinc-800/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-200">
                  {item.stage}
                </span>
                <span
                  className={
                    item.done ? 'text-zinc-500 line-through' : 'text-zinc-100'
                  }
                >
                  {item.label}
                </span>
              </button>

              <button
                type="button"
                onClick={() => removeMilestone(item.id)}
                title="Remover marco"
                className="text-zinc-500 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Notas Gerais */}
      <div className="flex flex-col gap-2 rounded-xl border border-zinc-800 bg-[#12151b] p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
          <StickyNote className="h-4 w-4 text-amber-400" />
          Notas de Crafting e Build
        </h2>
        <p className="text-xs text-zinc-400">
          Salvo automaticamente no `localStorage` junto com o JSON do personagem.
        </p>
        <textarea
          rows={12}
          value={notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder="Anotações de filtros de trade, prioridades de upgrade ou dicas de bosses..."
          className="mt-1 flex-1 rounded-lg border border-zinc-800 bg-[#0b0d10] p-3 text-xs leading-relaxed text-zinc-200 focus:border-amber-500 focus:outline-none"
        />
      </div>
    </section>
  );
};