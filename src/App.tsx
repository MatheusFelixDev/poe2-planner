import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CharacterHeader } from './components/CharacterHeader';
import { DefensePanel } from './components/DefensePanel';
import { GearChecklist } from './components/GearChecklist';
import { SkillGemPlanner } from './components/SkillGemPlanner';
import { ProgressionTab } from './components/ProgressionTab';
import { DEFAULT_CHARACTER } from './data/defaults';
import { httpAuthService, type AuthUser } from './services/httpAuthService';
import {
  exportCharacterJson,
  importCharacterJson,
  loadCharacterState,
  saveCharacterState,
} from './state/storage';
import type { CharacterState } from './types/character';

type ActiveTab = 'overview' | 'gear' | 'skills' | 'progression';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [character, setCharacter] = useState<CharacterState>(() => loadCharacterState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  useEffect(() => {
    let active = true;

    httpAuthService
      .getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    saveCharacterState(character);
  }, [character, user]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await httpAuthService.logout();
    } finally {
      setUser(null);
      setLoggingOut(false);
    }
  };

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

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d10] text-sm text-zinc-400">
        Verificando sessão...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={setUser} />;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-[#12151b] px-4 py-3">
        <div className="text-xs text-zinc-400">
          Logado como{' '}
          <span className="font-semibold text-amber-300">{user.username}</span>{' '}
          <span className="text-zinc-500">({user.email})</span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#0b0d10] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-red-500/50 hover:text-red-300 disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? 'Saindo...' : 'Sair'}
        </button>
      </header>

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