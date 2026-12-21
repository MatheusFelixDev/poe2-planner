import React, { useState } from 'react';
import { Lock, Mail, User, LogIn, UserPlus } from 'lucide-react';
import {
  httpAuthService,
  type AuthServiceClient,
  type AuthUser,
} from '../services/httpAuthService';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
  authService?: AuthServiceClient;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthenticated,
  authService = httpAuthService,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user =
        mode === 'login'
          ? await authService.login({ email, password })
          : await authService.register({ username, email, password });

      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0d10] p-4">
      <div className="w-full max-w-md rounded-xl border border-amber-500/30 bg-[#12151b] p-6 shadow-2xl">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Path of Exile 2 Planner
          </p>
          <h1 className="mt-1 text-xl font-bold text-zinc-100">
            {mode === 'login' ? 'Entrar na conta' : 'Criar conta'}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Sessão via cookie HttpOnly conectada à API de usuários.
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-lg border border-zinc-800 bg-[#0b0d10] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
              mode === 'login'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
              mode === 'register'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Cadastro
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {mode === 'register' && (
            <label className="flex flex-col gap-1 text-xs text-zinc-300">
              Nome de usuário
              <div className="relative">
                <User className="absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ex: Exilado"
                  className="w-full rounded-md border border-zinc-800 bg-[#0b0d10] py-2 pr-3 pl-9 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </label>
          )}

          <label className="flex flex-col gap-1 text-xs text-zinc-300">
            E-mail
            <div className="relative">
              <Mail className="absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full rounded-md border border-zinc-800 bg-[#0b0d10] py-2 pr-3 pl-9 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1 text-xs text-zinc-300">
            Senha
            <div className="relative">
              <Lock className="absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="w-full rounded-md border border-zinc-800 bg-[#0b0d10] py-2 pr-3 pl-9 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </label>

          {error && (
            <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 rounded-md border border-amber-500/50 bg-amber-500/20 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/30 disabled:opacity-50"
          >
            {loading
              ? 'Processando...'
              : mode === 'login'
                ? 'Entrar'
                : 'Cadastrar e entrar'}
          </button>
        </form>
      </div>
    </div>
  );
};