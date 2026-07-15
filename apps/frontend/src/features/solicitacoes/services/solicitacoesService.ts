import { create } from 'zustand';
import { QuoteRequest } from '@shared/types';
import { firestoreService, scopedPath } from '../../../config/firestoreService';

const INITIAL: QuoteRequest[] = [
  { id: 'QR-001', clientName: 'Empresa Y', projectName: 'Novo App de Logística', projectDescription: 'Preciso de um app para otimizar minhas entregas.', status: 'pending', createdAt: new Date().toISOString() },
  { id: 'QR-002', clientName: 'Startup Z', projectName: 'Plataforma de Cursos', projectDescription: 'Marketplace de cursos online.', status: 'converted', createdAt: new Date().toISOString() },
];

interface SolicitacoesState {
  items: QuoteRequest[];
  synced: boolean;
  loadFromFirebase: (userId: string) => Promise<void>;
  add: (data: Omit<QuoteRequest, 'id' | 'status' | 'createdAt'>, userId: string | null) => QuoteRequest;
  update: (item: QuoteRequest, userId: string | null) => void;
  reset: () => void;
}

export const useSolicitacoesStore = create<SolicitacoesState>((set, get) => ({
  items: INITIAL,
  synced: false,

  loadFromFirebase: async (userId) => {
    const data = await firestoreService.getList<QuoteRequest>(scopedPath(userId, 'solicitacoes'));
    set({ items: data.length > 0 ? data : [], synced: true });
  },

  add: (data, userId) => {
    const item: QuoteRequest = { ...data, id: `QR-${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() };
    set((s) => ({ items: [item, ...s.items] }));
    if (userId && get().synced) firestoreService.saveItem(scopedPath(userId, 'solicitacoes'), item.id, item);
    return item;
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) }));
    if (userId && get().synced) firestoreService.saveItem(scopedPath(userId, 'solicitacoes'), item.id, item);
  },

  reset: () => set({ items: INITIAL, synced: false }),
}));
