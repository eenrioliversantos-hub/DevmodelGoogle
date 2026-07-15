import { create } from 'zustand';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, GoogleAuthProvider, signInWithPopup, updateProfile, 
  onAuthStateChanged, User as FirebaseUser
} from 'firebase/auth';
import { auth } from '@shared/api/firebase';
import type { AuthUser, UserRole } from './types';

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  init: () => () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string, role: UserRole) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const ERROR_MAP: Record<string, string> = {
  'auth/user-not-found':       'E-mail não encontrado.',
  'auth/wrong-password':       'Senha incorreta.',
  'auth/invalid-credential':   'E-mail ou senha inválidos.',
  'auth/email-already-in-use': 'Este e-mail já está em uso.',
  'auth/weak-password':        'Senha muito fraca.',
  'auth/too-many-requests':    'Muitas tentativas. Tente mais tarde.',
  'auth/popup-closed-by-user': 'Login com Google cancelado.',
};
const err = (code: string) => ERROR_MAP[code] ?? 'Erro de autenticação.';

// Helper para sincronizar com o backend e obter o papel correto (role)
async function verifyProfile(fbUser: FirebaseUser, displayName?: string, role?: UserRole): Promise<UserRole> {
  try {
    const token = await fbUser.getIdToken(true);
    const body = displayName ? JSON.stringify({ displayName, role }) : undefined;
    
    const res = await fetch('http://localhost:3001/api/auth/verify', {
      method: body ? 'POST' : 'GET',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body
    });
    
    if (res.ok) {
      const profile = await res.json();
      return profile.role || 'operator';
    }
    return role || 'operator';
  } catch (e) {
    console.error('Falha ao verificar perfil no backend:', e);
    return role || 'operator'; // fallback resiliente
  }
}

export const useAuthStore = create<AuthStore>()((set) => ({
  user: null, 
  loading: true, 
  error: null,

  init: () => onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) { 
      set({ user: null, loading: false }); 
      return; 
    }
    
    try {
      const role = await verifyProfile(fbUser);
      set({
        user: {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          role
        },
        loading: false
      });
    } catch (e) {
      set({ user: null, loading: false });
    }
  }),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { user: fbUser } = await signInWithEmailAndPassword(auth, email, password);
      const role = await verifyProfile(fbUser);
      set({ user: { uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName, role } });
    } catch (e: any) { 
      set({ error: err(e.code) }); 
      throw e; 
    } finally { 
      set({ loading: false }); 
    }
  },

  register: async (email, password, displayName, role) => {
    set({ loading: true, error: null });
    try {
      const { user: fbUser } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(fbUser, { displayName });
      const finalRole = await verifyProfile(fbUser, displayName, role);
      set({ user: { uid: fbUser.uid, email: fbUser.email, displayName, role: finalRole } });
    } catch (e: any) { 
      set({ error: err(e.code) }); 
      throw e; 
    } finally { 
      set({ loading: false }); 
    }
  },

  loginWithGoogle: async () => {
    set({ loading: true, error: null });
    try {
      const { user: fbUser } = await signInWithPopup(auth, new GoogleAuthProvider());
      const role = await verifyProfile(fbUser);
      set({ user: { uid: fbUser.uid, email: fbUser.email, displayName: fbUser.displayName, role } });
    } catch (e: any) {
      if (e.code !== 'auth/popup-closed-by-user') {
        set({ error: err(e.code) });
      }
      // Não propagar o erro de popup cancelado para evitar crashes na UI
      console.warn('Google Login aborted or failed:', e.message);
    } finally { 
      set({ loading: false }); 
    }
  },

  logout: async () => {
    set({ loading: true });
    try { await signOut(auth); } catch {}
    set({ user: null, loading: false, error: null });
  },

  clearError: () => set({ error: null }),
}));
