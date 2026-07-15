/// <reference types="vite/client" />
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';

// Suporte a variáveis VITE_ (produção/Docker) com fallback para AI Studio (dev)
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY            || 'AIzaSyBshgFRzqIiJ9RsOP3PLxjvXJPZVYX9lu4',
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN        || 'gen-lang-client-0134508390.firebaseapp.com',
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID         || 'gen-lang-client-0134508390',
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET     || 'gen-lang-client-0134508390.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '616019660107',
  appId:             import.meta.env.VITE_FIREBASE_APP_ID             || '1:616019660107:web:36b1f4c93a6ad9efdaacce',
};

const firestoreDatabaseId =
  import.meta.env.VITE_FIREBASE_DATABASE_ID ||
  'ai-studio-copyofatualmente-ad4fae80-4ea5-4f9b-abeb-45ec9bacd966';

// Evita re-inicialização durante hot-reload do Vite
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = firestoreDatabaseId
  ? initializeFirestore(app, {}, firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);
export default app;
