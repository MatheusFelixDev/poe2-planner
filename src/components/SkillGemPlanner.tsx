import React, { useState } from 'react';
import { Gem, Plus, Trash2, Check } from 'lucide-react';
import type { SkillGemSetup, SupportPriority } from '../types/character';

interface SkillGemPlannerProps {
  skills: SkillGemSetup[];
  onChangeSkills: (nextSkills: SkillGemSetup[]) => void;
}

const PRIORITY_BADGE: Record<SupportPriority, string> = {
  high: 'border-amber-500/50 bg-amber-500/15 text-amber-200',
  medium: 'border-sky-500/40 bg-sky-500/10 text-sky-200',
  low: 'border-zinc-700 bg-zinc-800/70 text-zinc-300',
};

export const SkillGemPlanner: React.FC<SkillGemPlannerProps> = ({
  skills,
  onChangeSkills,
}) => {
  const [newSkillName, setNewSkillName] = useState('');
  const [supportDrafts, setSupportDrafts] = useState<Record<string, string>>({});

  const totalSpiritCost = skills.reduce(
    (sum, s) => sum + (Number.isFinite(s.spiritCost) ? s.spiritCost : 0),
    0
  );

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;

    const created: SkillGemSetup = {
      id: `skill-${crypto.randomUUID().slice(0, 8)}`,
      name: trimmed,
      level: 1,
      quality: 0,
      spiritCost: 0,
      supports: [],
      notes: '',
    };
    onChangeSkills([...skills, created]);
    setNewSkillName('');
  };

  const updateSkill = (id: string, patch: Partial<SkillGemSetup>) => {
    onChangeSkills(skills.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeSkill = (id: string) => {
    onChangeSkills(skills.filter((s) => s.id !== id));
  };

  const addSupport = (skillId: string) => {
    const name = (supportDrafts[skillId] ?? '').trim();
    if (!name) return;

    const target = skills.find((s) => s.id === skillId);
    if (!target) return;

    updateSkill(skillId, {
      supports: [...target.supports, { name, priority: 'medium', equipped: false }],
    });
    setSupportDrafts((prev) => ({ ...prev, [skillId]: '' }));
  };

  const toggleSupportEquipped = (skillId: string, idx: number) => {
    const target = skills.find((s) => s.id === skillId);
    if (!target) return;

    const nextSupports = target.supports.map((sup, i) =>
      i === idx ? { ...sup, equipped: !sup.equipped } : sup
    );
    updateSkill(skillId, { supports: nextSupports });
  };

  const cycleSupportPriority = (skillId: string, idx: number) => {
    const order: SupportPriority[] = ['high', 'medium', 'low'];
    const target = skills.find((s) => s.id === skillId);
    if (!target) return;

    const nextSupports = target.supports.map((sup, i) => {
      if (i !== idx) return sup;
      const nextIdx = (order.indexOf(sup.priority) + 1) % order.length;
      return { ...sup, priority: order[nextIdx] };
    });
    updateSkill(skillId, { supports: nextSupports });
  };

  const removeSupport = (skillId: string, idx: number) => {
    const target = skills.find((s) => s.id === skillId);
    if (!target) return;

    updateSkill(skillId, {
      supports: target.supports.filter((_, i) => i !== idx),
    });
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-[#12151b] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
            <Gem className="h-4 w-4 text-amber-400" />
            Planejador de Habilidades e Gemas
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Spirit total listado nas skills: <span className="font-semibold text-amber-200">{totalSpiritCost}</span>
          </p>
        </div>

        <form onSubmit={addSkill} className="flex items-center gap-2">
          <input
            type="text"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            placeholder="Nova skill ativa..."
            className="rounded-md border border-zinc-700 bg-[#0b0d10] px-3 py-1.5 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {skills.map((skill) => (
          <article
            key={skill.id}
            className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-[#12151b] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={skill.name}
                onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                className="flex-1 rounded-md border border-zinc-800 bg-[#0b0d10] px-3 py-1.5 text-sm font-bold text-amber-200 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeSkill(skill.id)}
                title="Remover skill"
                className="rounded-md border border-zinc-800 bg-[#0b0d10] p-1.5 text-zinc-400 transition hover:border-red-500/40 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                Nível
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={skill.level}
                  onChange={(e) =>
                    updateSkill(skill.id, { level: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2 py-1 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                Qualidade (%)
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={skill.quality}
                  onChange={(e) =>
                    updateSkill(skill.id, { quality: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2 py-1 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
                Spirit
                <input
                  type="number"
                  min={0}
                  value={skill.spiritCost}
                  onChange={(e) =>
                    updateSkill(skill.id, {
                      spiritCost: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2 py-1 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
            </div>

            {/* Gemas de suporte */}
            <div className="rounded-lg border border-zinc-800/80 bg-[#0b0d10] p-3">
              <div className="mb-2 flex items-center gap-2">
                <input
                  type="text"
                  value={supportDrafts[skill.id] ?? ''}
                  onChange={(e) =>
                    setSupportDrafts((prev) => ({ ...prev, [skill.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSupport(skill.id);
                    }
                  }}
                  placeholder="Adicionar support gem..."
                  className="flex-1 rounded border border-zinc-800 bg-[#12151b] px-2.5 py-1 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addSupport(skill.id)}
                  className="rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  + Gema
                </button>
              </div>

              <ul className="flex flex-col gap-1.5">
                {skill.supports.map((sup, idx) => (
                  <li
                    key={`${sup.name}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded border border-zinc-800/70 bg-[#12151b] px-2.5 py-1.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSupportEquipped(skill.id, idx)}
                      className="flex items-center gap-2 text-left"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          sup.equipped
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                            : 'border-zinc-600 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span
                        className={
                          sup.equipped ? 'font-medium text-zinc-100' : 'text-zinc-400'
                        }
                      >
                        {sup.name}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => cycleSupportPriority(skill.id, idx)}
                        title="Alternar prioridade"
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${PRIORITY_BADGE[sup.priority]}`}
                      >
                        {sup.priority}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSupport(skill.id, idx)}
                        title="Remover suporte"
                        className="text-zinc-500 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <input
              type="text"
              value={skill.notes}
              onChange={(e) => updateSkill(skill.id, { notes: e.target.value })}
              placeholder="Rotação, interação ou observação..."
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-300 focus:border-amber-500/70 focus:outline-none"
            />
          </article>
        ))}
      </div>
    </section>
  );
};