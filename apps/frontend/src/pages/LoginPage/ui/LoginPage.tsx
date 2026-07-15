import React, { useState } from 'react';
import { useAuthStore, LoginForm, RegisterForm, GuestAccessCard } from '@features/auth';
import { Icon } from '@shared/ui';

interface LoginPageProps {
  onLogin?: () => void; // Handled automatically by authStore, but keep for compatibility
}

export const LoginPage: React.FC<LoginPageProps> = () => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const { error, clearError } = useAuthStore();

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Icon name="logo" className="h-12 w-12 text-accent animate-pulse" />
          <h1 className="text-5xl font-bold tracking-tight">Nexus Platform</h1>
        </div>
        <p className="text-lg text-text-secondary">
          Infraestrutura Real conectada ao <span className="text-accent font-semibold">Firebase Firestore & Auth</span>
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-sidebar border border-card-border p-1 rounded-lg flex mb-8 w-full max-w-md">
        <button
          onClick={() => { setActiveTab('login'); clearError(); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'login'
              ? 'bg-accent text-white shadow-lg'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Login Real
        </button>
        <button
          onClick={() => { setActiveTab('register'); clearError(); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'register'
              ? 'bg-accent text-white shadow-lg'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Criar Conta
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-6 w-full max-w-md text-sm text-center flex items-center justify-center gap-2">
          <Icon name="alert-triangle" className="h-4 w-4" />
          {error}
        </div>
      )}

      {activeTab === 'login' ? (
        <LoginForm onRegisterClick={() => setActiveTab('register')} />
      ) : (
        <RegisterForm onLoginClick={() => setActiveTab('login')} />
      )}

      <footer className="mt-12 text-sm text-text-secondary">
        &copy; {new Date().getFullYear()} Nexus Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default LoginPage;
