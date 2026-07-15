// solicitacoes.store.ts
import { create } from 'zustand';
import { firestoreService, scopedPath } from '../../shared/api/firestoreService';
import type { QuoteRequest } from './solicitacoes.types';

const INICIAL: QuoteRequest[] = [
  { id: 'QR-001', clientName: 'Empresa Y', projectName: 'Novo App de Logística', projectDescription: 'App para otimizar entregas.', status: 'pending', createdAt: new Date().toISOString() },
  { id: 'QR-002', clientName: 'Startup Z', projectName: 'Plataforma de Cursos', projectDescription: 'Marketplace de cursos online.', status: 'converted', createdAt: new Date().toISOString() },
];

interface SolicitacoesStore {
  items: QuoteRequest[]; synced: boolean;
  load:   (uid: string) => Promise<void>;
  add:    (data: Omit<QuoteRequest, 'id' | 'status' | 'createdAt'>, uid: string | null) => QuoteRequest;
  update: (item: QuoteRequest, uid: string | null) => void;
  reset:  () => void;
}

const PATH = 'solicitacoes';

export const useSolicitacoesStore = create<SolicitacoesStore>((set, get) => ({
  items: INICIAL, synced: false,
  load: async (uid) => {
    const data = await firestoreService.getList<QuoteRequest>(scopedPath(uid, PATH));
    set({ items: data.length ? data : [], synced: true });
  },
  add: (data, uid) => {
    const item: QuoteRequest = { ...data, id: `QR-${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() };
    set((s) => ({ items: [item, ...s.items] }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, PATH), item.id, item);
    return item;
  },
  update: (item, uid) => {
    set((s) => ({ items: s.items.map((i) => i.id === item.id ? item : i) }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, PATH), item.id, item);
  },
  reset: () => set({ items: INICIAL, synced: false }),
}));
