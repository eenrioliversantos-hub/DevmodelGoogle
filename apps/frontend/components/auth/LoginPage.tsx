import React, { useState } from 'react';
import Icon from '../shared/Icon';
import { UserProfile } from '../../App';
import { auth, db } from '../../services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface LoginPageProps {
  onLogin: (profile: UserProfile, email?: string) => void;
}

const ProfileCard: React.FC<{ icon: string; title: string; description: string; onClick: () => void; }> = ({ icon, title, description, onClick }) => (
  <div
    onClick={onClick}
    className="bg-sidebar border border-card-border rounded-lg p-6 text-center cursor-pointer hover:bg-slate-700 hover:border-accent transition-all duration-300 transform hover:-translate-y-1 group"
  >
    <div className="bg-background inline-block p-4 rounded-full border-2 border-card-border group-hover:border-accent transition-colors">
      <Icon name={icon} className="h-8 w-8 text-accent" />
    </div>
    <h3 className="text-xl font-semibold mt-4 text-text-primary">{title}</h3>
    <p className="text-sm text-text-secondary mt-2">{description}</p>
  </div>
);

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'guest' | 'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserProfile>('operator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFirebaseAuthLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user role from Firestore
      let role: UserProfile = 'operator';
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          role = userDoc.data().profile as UserProfile;
        } else {
          // Fallback or create if not exists
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || email.split('@')[0],
            profile: 'operator',
            createdAt: new Date().toISOString()
          });
        }
      } catch (firestoreErr) {
        console.warn("Firestore offline durante o login. Usando fallback offline:", firestoreErr);
        const savedProfile = localStorage.getItem('nexus_loggedInProfile');
        if (savedProfile) {
          try {
            const parsed = JSON.parse(savedProfile);
            if (parsed === 'operator' || parsed === 'client' || parsed === 'team' || parsed === 'admin') {
              role = parsed;
            }
          } catch (e) {
            console.error("Erro ao parsear perfil salvo:", e);
          }
        }
      }

      setSuccess('Conectado com sucesso!');
      setTimeout(() => {
        onLogin(role, user.email || undefined);
      }, 800);
    } catch (err: any) {
      console.warn("Erro de autenticação no Firebase:", err);
      const errMsg = err.message || '';
      if (
        err.code === 'auth/user-not-found' || 
        err.code === 'auth/wrong-password' || 
        err.code === 'auth/invalid-credential' || 
        errMsg.includes('user-not-found') || 
        errMsg.includes('wrong-password') || 
        errMsg.includes('invalid-credential')
      ) {
        setError('E-mail ou senha inválidos.');
      } else if (err.code === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed')) {
        setError('O método de login por E-mail e Senha não está ativado no seu Firebase Console. Por favor, acesse o Console do Firebase > Authentication > Sign-in method e ative o provedor "E-mail/Senha".');
      } else if (err.code === 'auth/too-many-requests' || errMsg.includes('too-many-requests')) {
        setError('Muitas tentativas malsucedidas de login. Por favor, tente novamente mais tarde.');
      } else {
        setError(err.message || 'Erro ao realizar login.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFirebaseAuthRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !displayName) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update Firebase auth display name
      await updateProfile(user, { displayName });

      // Save user profile & role in Firestore
      try {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email,
          displayName,
          profile: selectedRole,
          createdAt: new Date().toISOString()
        });
      } catch (firestoreErr) {
        console.warn("Firestore offline durante o registro de conta. Perfil salvo apenas localmente:", firestoreErr);
      }

      setSuccess('Cadastro realizado com sucesso! Conectando...');
      setTimeout(() => {
        onLogin(selectedRole, email);
      }, 1000);
    } catch (err: any) {
      console.warn("Erro ao registrar usuário no Firebase:", err);
      const errMsg = err.message || '';
      if (
        err.code === 'auth/email-already-in-use' || 
        errMsg.includes('auth/email-already-in-use') || 
        errMsg.includes('email-already-in-use')
      ) {
        setError('Este e-mail já está em uso. Se você já possui uma conta, utilize a aba "Login Real".');
      } else if (err.code === 'auth/operation-not-allowed' || errMsg.includes('operation-not-allowed')) {
        setError('O método de login por E-mail e Senha não está ativado no seu Firebase Console. Por favor, acesse o Console do Firebase > Authentication > Sign-in method e ative o provedor "E-mail/Senha".');
      } else if (err.code === 'auth/weak-password' || errMsg.includes('weak-password')) {
        setError('A senha informada é muito fraca. Ela deve conter pelo menos 6 caracteres.');
      } else if (err.code === 'auth/invalid-email' || errMsg.includes('invalid-email')) {
        setError('O e-mail informado não é válido.');
      } else {
        setError(err.message || 'Erro ao cadastrar usuário.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;

      // Check if user already exists in Firestore
      let role: UserProfile = 'operator';
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          role = userDoc.data().profile as UserProfile;
        } else {
          // Create user document in Firestore with default 'operator' role
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || 'Usuário Google',
            profile: 'operator',
            createdAt: new Date().toISOString()
          });
        }
      } catch (firestoreErr) {
        console.warn("Firestore offline durante o login com Google. Usando fallback offline:", firestoreErr);
        const savedProfile = localStorage.getItem('nexus_loggedInProfile');
        if (savedProfile) {
          try {
            const parsed = JSON.parse(savedProfile);
            if (parsed === 'operator' || parsed === 'client' || parsed === 'team' || parsed === 'admin') {
              role = parsed;
            }
          } catch (e) {
            console.error("Erro ao parsear perfil salvo:", e);
          }
        }
      }

      setSuccess('Conectado via Google com sucesso!');
      setTimeout(() => {
        onLogin(role, user.email || undefined);
      }, 800);
    } catch (err: any) {
      console.error("Google sign in error: ", err);
      if (err.code === 'auth/popup-blocked') {
        setError('O popup de login foi bloqueado pelo seu navegador. Ative os popups ou use e-mail/senha.');
      } else if (err.code === 'auth/unauthorized-domain' || (err.message && err.message.includes('auth/unauthorized-domain'))) {
        setError(
          'Este domínio não está autorizado para login com Google no seu Firebase. Para corrigir isso:\n' +
          '1. Acesse o Console do Firebase > Authentication > Configurações > Domínios Autorizados.\n' +
          '2. Adicione este domínio: copy-of-atualmente-1-2.ai.studio (ou o domínio do seu deploy na barra de endereços).\n' +
          'Se preferir, use E-mail e Senha na aba "Criar Conta" / "Login Real" ou acesse através do "Acesso Demo (Sem Senha)".'
        );
      } else {
        setError(err.message || 'Erro ao entrar com Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = (profile: UserProfile) => {
    onLogin(profile, `guest_${profile}@nexus.internal`);
  };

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
          onClick={() => { setActiveTab('login'); setError(null); setSuccess(null); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'login'
              ? 'bg-accent text-white shadow-lg'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Login Real
        </button>
        <button
          onClick={() => { setActiveTab('register'); setError(null); setSuccess(null); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'register'
              ? 'bg-accent text-white shadow-lg'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Criar Conta
        </button>
        <button
          onClick={() => { setActiveTab('guest'); setError(null); setSuccess(null); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'guest'
              ? 'bg-accent text-white shadow-lg'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Acesso Demo (Sem Senha)
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-6 w-full max-w-md text-sm text-center flex items-center justify-center gap-2">
          <Icon name="alert-triangle" className="h-4 w-4" />
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-lg mb-6 w-full max-w-md text-sm text-center flex items-center justify-center gap-2 animate-bounce">
          <Icon name="check" className="h-4 w-4" />
          {success}
        </div>
      )}

      {activeTab === 'guest' ? (
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ProfileCard
            icon="settings"
            title="Operator"
            description="Acesse o workspace de modelagem e o cockpit de gerenciamento."
            onClick={() => handleGuestLogin('operator')}
          />
          <ProfileCard
            icon="users"
            title="Client"
            description="Acompanhe o progresso de seus projetos e comunique-se com a equipe."
            onClick={() => handleGuestLogin('client')}
          />
          <ProfileCard
            icon="code"
            title="Team Member"
            description="Visualize suas tarefas, registre horas e colabore nos projetos."
            onClick={() => handleGuestLogin('team')}
          />
          <ProfileCard
            icon="shield"
            title="Admin"
            description="Gerencie usuários, permissões e configurações da plataforma."
            onClick={() => handleGuestLogin('admin')}
          />
        </div>
      ) : activeTab === 'login' ? (
        <form onSubmit={handleFirebaseAuthLogin} className="bg-sidebar border border-card-border rounded-lg p-8 w-full max-w-md space-y-5 shadow-2xl">
          <h2 className="text-2xl font-bold text-center text-text-primary">Acessar Conta</h2>
          <p className="text-xs text-text-secondary text-center -mt-2">Seus dados persistirão na nuvem real do Firestore</p>
          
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accent/90 disabled:bg-accent/50 text-white font-medium py-2.5 rounded-md text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
            ) : (
              <>
                <Icon name="key" className="h-4 w-4" />
                Entrar com Firebase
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
                Entrar com Google
              </>
            )}
          </button>

          <p className="text-center text-xs text-text-secondary mt-4">
            Não tem uma conta?{' '}
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setError(null); setSuccess(null); }}
              className="text-accent hover:underline font-semibold cursor-pointer"
            >
              Crie uma conta aqui
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={handleFirebaseAuthRegister} className="bg-sidebar border border-card-border rounded-lg p-8 w-full max-w-md space-y-5 shadow-2xl">
          <h2 className="text-2xl font-bold text-center text-text-primary">Registrar no Firebase</h2>
          <p className="text-xs text-text-secondary text-center -mt-2">Crie um usuário real na nuvem do Google</p>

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
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as UserProfile)}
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
              onClick={() => { setActiveTab('login'); setError(null); setSuccess(null); }}
              className="text-accent hover:underline font-semibold cursor-pointer"
            >
              Faça login aqui
            </button>
          </p>
        </form>
      )}

      <footer className="mt-12 text-sm text-text-secondary">
        &copy; {new Date().getFullYear()} Nexus Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default LoginPage;
