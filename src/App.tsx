import { useEffect, useState } from 'react';
import { CharacterHeader } from './components/CharacterHeader';
import { DefensePanel } from './components/DefensePanel';
import { DEFAULT_CHARACTER } from './data/defaults';
import {
  exportCharacterJson,
  importCharacterJson,
  loadCharacterState,
  saveCharacterState,
} from './state/storage';
import type { CharacterState } from './types/character';

export default function App() {
  const [character, setCharacter] = useState<CharacterState>(() => loadCharacterState());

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
    </main>
  );
}