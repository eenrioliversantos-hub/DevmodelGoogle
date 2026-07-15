// auth.view.tsx — Interface visual da feature de autenticação
// Esta tela reusa o LoginPage existente e conecta ao auth.store
import React from 'react';
import LoginPage from '../../../components/auth/LoginPage';
import { useAuthStore } from './model/authStore';
import type { UserRole } from './model/types';

/**
 * AuthView — tela de autenticação.
 * É importada em src/pages/ para ser montada como rota /login.
 */
const AuthView: React.FC = () => {
  const { login, loading, error } = useAuthStore();

  const handleLogin = async (profile: UserRole, email?: string) => {
    // Login real é tratado diretamente no LoginPage via auth.store
  };

  return <LoginPage onLogin={handleLogin} />;
};

export default AuthView;
