import { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut, Plus, Trash2, Check, AlertCircle, Loader2 } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { CreateCharacterModal } from './components/CreateCharacterModal';
import { CharacterHeader } from './components/CharacterHeader';
import { DefensePanel } from './components/DefensePanel';
import { GearChecklist } from './components/GearChecklist';
import { SkillGemPlanner } from './components/SkillGemPlanner';
import { ProgressionTab } from './components/ProgressionTab';
import { DEFAULT_CHARACTER } from './data/defaults';
import { httpAuthService, type AuthUser } from './services/httpAuthService';
import { applyLevelScaling, resetCharacterToLevel1 } from './state/levelScaling';
import {
  characterApi,
  type CharacterSummary,
} from './services/characterApi';
import {
  exportCharacterJson,
  importCharacterJson,
  loadCharacterState,
  saveCharacterState,
} from './state/storage';
import type { CharacterState } from './types/character';

type ActiveTab = 'overview' | 'gear' | 'skills' | 'progression';
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [characters, setCharacters] = useState<CharacterSummary[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null);
  const [character, setCharacter] = useState<CharacterState>(() => loadCharacterState());
  const [loadingCharacters, setLoadingCharacters] = useState(false);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  const skipNextSaveRef = useRef(true);
  const saveTimerRef = useRef<number | null>(null);

  

  const loadCharacterById = useCallback(async (id: string) => {
    skipNextSaveRef.current = true;
    const record = await characterApi.getById(id);
    setActiveCharacterId(record.id);
    setCharacter(record.payload);
    saveCharacterState(record.payload);
    setSaveStatus('saved');
  }, []);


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

    let cancelled = false;

    const loadInitialCharacters = async () => {
      setLoadingCharacters(true);
      try {
        const list = await characterApi.list();
        if (cancelled) return;

        setCharacters(list);

        if (list.length === 0) {
          setActiveCharacterId(null);
          setCreateModalOpen(true);
          return;
        }

        const targetId =
          activeCharacterId && list.some((c) => c.id === activeCharacterId)
            ? activeCharacterId
            : list[0].id;

        const record = await characterApi.getById(targetId);
        if (cancelled) return;

        skipNextSaveRef.current = true;
        setActiveCharacterId(record.id);
        setCharacter(record.payload);
        saveCharacterState(record.payload);
        setSaveStatus('saved');
      } finally {
        if (!cancelled) {
          setLoadingCharacters(false);
        }
      }
    };

    void loadInitialCharacters();

    return () => {
      cancelled = true;
    };
  }, [user, activeCharacterId]);
  // Cache local + auto-save com debounce no backend
  useEffect(() => {
    if (!user || !activeCharacterId) return;

    saveCharacterState(character);

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    setSaveStatus('saving');
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const updated = await characterApi.update(activeCharacterId, character);
        setCharacters((prev) =>
          prev.map((item) =>
            item.id === updated.id
              ? {
                  id: updated.id,
                  name: updated.name,
                  classId: updated.classId,
                  className: updated.className,
                  ascendancy: updated.ascendancy,
                  level: updated.level,
                  schemaVersion: updated.schemaVersion,
                  updatedAt: updated.updatedAt,
                }
              : item
          )
        );
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    }, 700);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [character, user, activeCharacterId]);

  const handleCreateCharacter = async (payload: CharacterState) => {
    const created = await characterApi.create(payload);
    skipNextSaveRef.current = true;
    setCharacters((prev) => [
      {
        id: created.id,
        name: created.name,
        classId: created.classId,
        className: created.className,
        ascendancy: created.ascendancy,
        level: created.level,
        schemaVersion: created.schemaVersion,
        updatedAt: created.updatedAt,
      },
      ...prev,
    ]);
    setActiveCharacterId(created.id);
    setCharacter(created.payload);
    saveCharacterState(created.payload);
    setSaveStatus('saved');
  };

  const handleDeleteActiveCharacter = async () => {
    if (!activeCharacterId) return;
    await characterApi.remove(activeCharacterId);
    const remaining = characters.filter((c) => c.id !== activeCharacterId);
    setCharacters(remaining);

    if (remaining.length === 0) {
      setActiveCharacterId(null);
      setCharacter(DEFAULT_CHARACTER);
      setCreateModalOpen(true);
      return;
    }

    await loadCharacterById(remaining[0].id);
  };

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
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
          <span>
            Logado como <strong className="text-amber-300">{user.username}</strong>
          </span>

          {characters.length > 0 && (
            <select
              value={activeCharacterId ?? ''}
              disabled={loadingCharacters}
              onChange={(e) => void loadCharacterById(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-[#0b0d10] px-2.5 py-1.5 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
            >
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.className} (Lv.{c.level})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo
          </button>

          {activeCharacterId && (
            <button
              type="button"
              onClick={() => void handleDeleteActiveCharacter()}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#0b0d10] px-2.5 py-1.5 text-zinc-400 hover:border-red-500/50 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Excluir
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {activeCharacterId && (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              {saveStatus === 'saving' && (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                  Salvando...
                </>
              )}
              {saveStatus === 'saved' && (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Salvo
                </>
              )}
              {saveStatus === 'error' && (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-red-400" />
                  Erro ao salvar
                </>
              )}
            </span>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#0b0d10] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-red-500/50 hover:text-red-300 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? 'Saindo...' : 'Sair'}
          </button>
        </div>
      </header>

<CharacterHeader
        meta={character.meta}
        onChangeMeta={(patch) =>
          setCharacter((prev) => {
            if (typeof patch.level === 'number' && patch.level !== prev.meta.level) {
              const scaled = applyLevelScaling(prev, patch.level);
              return {
                ...scaled,
                meta: { ...scaled.meta, ...patch, level: scaled.meta.level },
              };
            }

            return {
              ...prev,
              updatedAt: new Date().toISOString(),
              meta: { ...prev.meta, ...patch },
            };
          })
        }
        onExport={handleExport}
        onImport={handleImport}
        onReset={() => setCharacter((prev) => resetCharacterToLevel1(prev))}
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

      <CreateCharacterModal
        open={createModalOpen}
        canClose={characters.length > 0}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateCharacter}
      />
    </main>
  );
}