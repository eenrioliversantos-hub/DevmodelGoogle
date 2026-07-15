import React, { useState } from 'react';
import { useAuthStore } from '../model/authStore';
import { Icon } from '@shared/ui';
import type { UserRole } from '../model/types';

interface RegisterFormProps {
  onLoginClick: () => void;
  onSuccess?: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onLoginClick, onSuccess }) => {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('operator');
  const { register, loginWithGoogle, loading, error, clearError } = useAuthStore();
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName || !email || !password) return;
    clearError();
    try {
      await register(email, password, displayName, role);
      setSuccess(true);
      if (onSuccess) {
        setTimeout(onSuccess, 1000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGoogleLogin = async () => {
    clearError();
    try {
      await loginWithGoogle();
      setSuccess(true);
      if (onSuccess) {
        setTimeout(onSuccess, 800);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-sidebar border border-card-border rounded-lg p-8 w-full max-w-md space-y-5 shadow-2xl">
      <h2 className="text-2xl font-bold text-center text-text-primary">Registrar no Firebase</h2>
      <p className="text-xs text-text-secondary text-center -mt-2">Crie um usuário real na nuvem do Google</p>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-sm text-center flex items-center justify-center gap-2">
          <Icon name="alert-triangle" className="h-4 w-4" />
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-lg text-sm text-center flex items-center justify-center gap-2 animate-bounce">
          <Icon name="check" className="h-4 w-4" />
          Cadastro realizado com sucesso! Conectando...
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Nome Completo</label>
        <div className="relative">
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Ex: João da Silva"
            className="w-full bg-background border border-card-border focus:border-accent rounded-md py-2 px-3 text-sm text-text-primary outline-none transition-all pl-10"
          />
          <Icon name="user" className="h-4 w-4 text-text-secondary absolute left-3 top-3" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">E-mail</label>
        <div className="relative">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ex: seuemail@exemplo.com"
            className="w-full bg-background border border-card-border focus:border-accent rounded-md py-2 px-3 text-sm text-text-primary outline-none transition-all pl-10"
          />
          <Icon name="mail" className="h-4 w-4 text-text-secondary absolute left-3 top-3" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Senha</label>
        <div className="relative">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="w-full bg-background border border-card-border focus:border-accent rounded-md py-2 px-3 text-sm text-text-primary outline-none transition-all pl-10"
          />
          <Icon name="lock" className="h-4 w-4 text-text-secondary absolute left-3 top-3" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Perfil de Acesso (Cargo)</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="w-full bg-background border border-card-border focus:border-accent rounded-md py-2 px-3 text-sm text-text-primary outline-none transition-all"
        >
          <option value="operator">Operator (Gerente / Arquiteto)</option>
          <option value="client">Client (Cliente Final)</option>
          <option value="team">Team Member (Programador / Designer)</option>
          <option value="admin">Admin (Administrador do Sistema)</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-accent hover:bg-accent/90 disabled:bg-accent/50 text-white font-medium py-2.5 rounded-md text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
      >
        {loading ? (
          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
        ) : (
          <>
            <Icon name="user-plus" className="h-4 w-4" />
            Registrar e Conectar
          </>
        )}
      </button>

      <div className="flex items-center my-4">
        <div className="flex-grow border-t border-card-border"></div>
        <span className="mx-3 text-[10px] text-text-secondary uppercase tracking-wider font-bold">Ou</span>
        <div className="flex-grow border-t border-card-border"></div>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-800 font-medium py-2.5 rounded-md text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer border border-slate-300"
      >
        {loading ? (
          <span className="animate-spin h-4 w-4 border-2 border-slate-500 border-t-transparent rounded-full"></span>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Registrar com Google
          </>
        )}
      </button>

      <p className="text-center text-xs text-text-secondary mt-4">
        Já possui uma conta?{' '}
        <button
          type="button"
          onClick={onLoginClick}
          className="text-accent hover:underline font-semibold cursor-pointer"
        >
          Faça login aqui
        </button>
      </p>
    </form>
  );
};
