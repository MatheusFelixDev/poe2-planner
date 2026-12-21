export interface AuthUser {
  id: string;
  username: string;
  email: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

async function parseError(res: Response, fallback: string): Promise<never> {
  try {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error || fallback);
  } catch (err) {
    if (err instanceof Error && err.message !== fallback) {
      throw err;
    }
    throw new Error(fallback, { cause: err });
  }
}

export const httpAuthService = {
  async getCurrentUser(): Promise<AuthUser | null> {
    const res = await fetch(`${API_URL}/auth/me`, {
      credentials: 'include',
    });
    if (res.status === 401 || !res.ok) return null;
    const data = (await res.json()) as { user: AuthUser };
    return data.user;
  },

  async register(input: RegisterInput): Promise<AuthUser> {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    if (!res.ok) await parseError(res, 'Falha ao cadastrar.');
    const data = (await res.json()) as { user: AuthUser };
    return data.user;
  },

  async login(input: LoginInput): Promise<AuthUser> {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    if (!res.ok) await parseError(res, 'Falha ao entrar.');
    const data = (await res.json()) as { user: AuthUser };
    return data.user;
  },

  async logout(): Promise<void> {
    await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  },
};

export type AuthServiceClient = typeof httpAuthService;