import type { CharacterState } from '../types/character';

export interface CharacterSummary {
  id: string;
  name: string;
  classId: string;
  className: string;
  ascendancy: string;
  level: number;
  schemaVersion: number;
  updatedAt: string;
}

export interface CharacterRecord extends CharacterSummary {
  payload: CharacterState;
}

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

async function parseError(res: Response, fallback: string): Promise<never> {
  try {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error || fallback);
  } catch (err) {
    if (err instanceof Error && err.message !== fallback) throw err;
    throw new Error(fallback, { cause: err });
  }
}

export const characterApi = {
  async list(): Promise<CharacterSummary[]> {
    const res = await fetch(`${API_URL}/characters`, { credentials: 'include' });
    if (!res.ok) await parseError(res, 'Falha ao listar personagens.');
    const data = (await res.json()) as { characters: CharacterSummary[] };
    return data.characters;
  },

  async getById(id: string): Promise<CharacterRecord> {
    const res = await fetch(`${API_URL}/characters/${id}`, { credentials: 'include' });
    if (!res.ok) await parseError(res, 'Falha ao carregar personagem.');
    const data = (await res.json()) as { character: CharacterRecord };
    return data.character;
  },

  async create(payload: CharacterState): Promise<CharacterRecord> {
    const res = await fetch(`${API_URL}/characters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ payload }),
    });
    if (!res.ok) await parseError(res, 'Falha ao criar personagem.');
    const data = (await res.json()) as { character: CharacterRecord };
    return data.character;
  },

  async update(id: string, payload: CharacterState): Promise<CharacterRecord> {
    const res = await fetch(`${API_URL}/characters/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ payload }),
    });
    if (!res.ok) await parseError(res, 'Falha ao salvar personagem.');
    const data = (await res.json()) as { character: CharacterRecord };
    return data.character;
  },

  async remove(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/characters/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!res.ok) await parseError(res, 'Falha ao excluir personagem.');
  },
};
