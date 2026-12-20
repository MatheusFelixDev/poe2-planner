import React from 'react';
import { Flame, Snowflake, Zap, Skull, Heart, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Attributes, Defenses, ResistanceStat } from '../types/character';

interface DefensePanelProps {
  attributes: Attributes;
  defenses: Defenses;
  onChangeAttributes: (patch: Partial<Attributes>) => void;
  onChangeDefenses: (patch: Partial<Defenses>) => void;
}

type ResKey = keyof Defenses['resistances'];

const RES_CONFIG: Record<
  ResKey,
  { label: string; icon: React.ReactNode; barClass: string; textClass: string }
> = {
  fire: {
    label: 'Fogo',
    icon: <Flame className="h-4 w-4 text-orange-400" />,
    barClass: 'bg-orange-500',
    textClass: 'text-orange-300',
  },
  cold: {
    label: 'Gelo',
    icon: <Snowflake className="h-4 w-4 text-sky-400" />,
    barClass: 'bg-sky-500',
    textClass: 'text-sky-300',
  },
  lightning: {
    label: 'Raio',
    icon: <Zap className="h-4 w-4 text-yellow-400" />,
    barClass: 'bg-yellow-400',
    textClass: 'text-yellow-300',
  },
  chaos: {
    label: 'Caos',
    icon: <Skull className="h-4 w-4 text-purple-400" />,
    barClass: 'bg-purple-500',
    textClass: 'text-purple-300',
  },
};

export const DefensePanel: React.FC<DefensePanelProps> = ({
  attributes,
  defenses,
  onChangeAttributes,
  onChangeDefenses,
}) => {
  const spiritFree = defenses.spirit.total - defenses.spirit.reserved;
  const spiritPct =
    defenses.spirit.total > 0
      ? Math.min(100, Math.max(0, (defenses.spirit.reserved / defenses.spirit.total) * 100))
      : 0;

  const updateRes = (key: ResKey, patch: Partial<ResistanceStat>) => {
    onChangeDefenses({
      resistances: {
        ...defenses.resistances,
        [key]: {
          ...defenses.resistances[key],
          ...patch,
        },
      },
    });
  };

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Recursos Vitais e Spirit */}
      <div className="rounded-xl border border-zinc-800 bg-[#12151b] p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
          <Heart className="h-4 w-4 text-red-400" />
          Recursos Vitais
        </h2>

        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            Vida
            <input
              type="number"
              value={defenses.life}
              onChange={(e) => onChangeDefenses({ life: Number(e.target.value) || 0 })}
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-sm font-semibold text-red-300 focus:border-red-500/60 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            ES
            <input
              type="number"
              value={defenses.energyShield}
              onChange={(e) => onChangeDefenses({ energyShield: Number(e.target.value) || 0 })}
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-sm font-semibold text-sky-200 focus:border-sky-400/60 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            Mana
            <input
              type="number"
              value={defenses.mana}
              onChange={(e) => onChangeDefenses({ mana: Number(e.target.value) || 0 })}
              className="rounded-md border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-sm font-semibold text-blue-300 focus:border-blue-400/60 focus:outline-none"
            />
          </label>
        </div>

        {/* Spirit */}
        <div className="mt-4 rounded-lg border border-zinc-800/80 bg-[#0b0d10] p-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Spirit
            </span>
            <span className={spiritFree < 0 ? 'font-bold text-red-400' : 'text-zinc-300'}>
              Livre: {spiritFree}
            </span>
          </div>
          <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full transition-all ${spiritFree < 0 ? 'bg-red-500' : 'bg-amber-400'}`}
              style={{ width: `${spiritPct}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
              Reservado
              <input
                type="number"
                value={defenses.spirit.reserved}
                onChange={(e) =>
                  onChangeDefenses({
                    spirit: { ...defenses.spirit, reserved: Number(e.target.value) || 0 },
                  })
                }
                className="rounded border border-zinc-800 bg-[#12151b] px-2 py-1 text-xs text-zinc-100 focus:border-amber-500/60 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
              Total
              <input
                type="number"
                value={defenses.spirit.total}
                onChange={(e) =>
                  onChangeDefenses({
                    spirit: { ...defenses.spirit, total: Number(e.target.value) || 0 },
                  })
                }
                className="rounded border border-zinc-800 bg-[#12151b] px-2 py-1 text-xs text-zinc-100 focus:border-amber-500/60 focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Atributos */}
      <div className="rounded-xl border border-zinc-800 bg-[#12151b] p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-300">
          Atributos
        </h2>
        <div className="flex flex-col gap-3">
          <label className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-[#0b0d10] px-3 py-2">
            <span className="text-xs font-semibold text-red-400">Força (STR)</span>
            <input
              type="number"
              value={attributes.strength}
              onChange={(e) => onChangeAttributes({ strength: Number(e.target.value) || 0 })}
              className="w-20 rounded border border-zinc-800 bg-[#12151b] px-2 py-1 text-right text-sm font-bold text-zinc-100 focus:border-red-500/60 focus:outline-none"
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-[#0b0d10] px-3 py-2">
            <span className="text-xs font-semibold text-emerald-400">Destreza (DEX)</span>
            <input
              type="number"
              value={attributes.dexterity}
              onChange={(e) => onChangeAttributes({ dexterity: Number(e.target.value) || 0 })}
              className="w-20 rounded border border-zinc-800 bg-[#12151b] px-2 py-1 text-right text-sm font-bold text-zinc-100 focus:border-emerald-500/60 focus:outline-none"
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-[#0b0d10] px-3 py-2">
            <span className="text-xs font-semibold text-sky-400">Inteligência (INT)</span>
            <input
              type="number"
              value={attributes.intelligence}
              onChange={(e) => onChangeAttributes({ intelligence: Number(e.target.value) || 0 })}
              className="w-20 rounded border border-zinc-800 bg-[#12151b] px-2 py-1 text-right text-sm font-bold text-zinc-100 focus:border-sky-500/60 focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Resistências */}
      <div className="rounded-xl border border-zinc-800 bg-[#12151b] p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-300">
          Resistências
        </h2>
        <div className="flex flex-col gap-3">
          {(Object.keys(RES_CONFIG) as ResKey[]).map((key) => {
            const cfg = RES_CONFIG[key];
            const stat = defenses.resistances[key];
            const missing = stat.cap - stat.current;
            const capped = missing <= 0;
            const pct = stat.cap > 0 ? Math.min(100, Math.max(0, (stat.current / stat.cap) * 100)) : 0;

            return (
              <div key={key} className="rounded-lg border border-zinc-800/80 bg-[#0b0d10] p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                    {cfg.icon}
                    {cfg.label}
                  </span>

                  <div className="flex items-center gap-2">
                    {capped ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Cap
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Falta {missing}%
                      </span>
                    )}
                    <input
                      type="number"
                      value={stat.current}
                      onChange={(e) => updateRes(key, { current: Number(e.target.value) || 0 })}
                      aria-label={`Resistência a ${cfg.label}`}
                      className={`w-14 rounded border border-zinc-800 bg-[#12151b] px-1.5 py-0.5 text-right text-xs font-bold focus:border-amber-500/60 focus:outline-none ${cfg.textClass}`}
                    />
                    <span className="text-[11px] text-zinc-500">/ {stat.cap}%</span>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full transition-all ${cfg.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};