import { useEffect, useState } from 'react';
import { CharacterHeader } from './components/CharacterHeader';
import { DefensePanel } from './components/DefensePanel';
import { GearChecklist } from './components/GearChecklist';
import { SkillGemPlanner } from './components/SkillGemPlanner';
import { ProgressionTab } from './components/ProgressionTab';
import { DEFAULT_CHARACTER } from './data/defaults';
import {
  exportCharacterJson,
  importCharacterJson,
  loadCharacterState,
  saveCharacterState,
} from './state/storage';
import type { CharacterState } from './types/character';

type ActiveTab = 'overview' | 'gear' | 'skills' | 'progression';

export default function App() {
  const [character, setCharacter] = useState<CharacterState>(() => loadCharacterState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  useEffect(() => {
    saveCharacterState(character);
  }, [character]);

  const handleExport = () => {
    const blob = new Blob([exportCharacterJson(character)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${character.meta.name.toLowerCase().replace(/\s+/g, '-')}-poe2.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      setCharacter(importCharacterJson(text));
    } catch {
      alert('Não foi possível importar o JSON. Verifique o formato do arquivo.');
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 p-4 sm:p-6">
      <CharacterHeader
        meta={character.meta}
        onChangeMeta={(patch) =>
          setCharacter((prev) => ({ ...prev, meta: { ...prev.meta, ...patch } }))
        }
        onExport={handleExport}
        onImport={handleImport}
        onReset={() => setCharacter(DEFAULT_CHARACTER)}
      />

      <nav className="flex flex-wrap gap-2 rounded-xl border border-zinc-800 bg-[#12151b] p-2">
        {(
          [
            ['overview', 'Defesas & Atributos'],
            ['gear', 'Equipamentos'],
            ['skills', 'Gemas & Skills'],
            ['progression', 'Progressão & Notas'],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === tab
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/50'
                : 'text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-200'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <DefensePanel
          attributes={character.attributes}
          defenses={character.defenses}
          onChangeAttributes={(patch) =>
            setCharacter((prev) => ({ ...prev, attributes: { ...prev.attributes, ...patch } }))
          }
          onChangeDefenses={(patch) =>
            setCharacter((prev) => ({ ...prev, defenses: { ...prev.defenses, ...patch } }))
          }
        />
      )}

      {activeTab === 'gear' && (
        <GearChecklist
          gear={character.gear}
          onChangeGear={(gear) => setCharacter((prev) => ({ ...prev, gear }))}
        />
      )}

      {activeTab === 'skills' && (
        <SkillGemPlanner
          skills={character.skills}
          onChangeSkills={(skills) => setCharacter((prev) => ({ ...prev, skills }))}
        />
      )}

      {activeTab === 'progression' && (
        <ProgressionTab
          progression={character.progression}
          notes={character.notes}
          onChangeProgression={(progression) =>
            setCharacter((prev) => ({ ...prev, progression }))
          }
          onChangeNotes={(notes) => setCharacter((prev) => ({ ...prev, notes }))}
        />
      )}
    </main>
  );
}