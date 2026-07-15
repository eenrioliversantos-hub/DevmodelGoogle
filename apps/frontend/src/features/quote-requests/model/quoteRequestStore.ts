import { create } from 'zustand';
import { QuoteRequest } from '@shared/types';
import { firestoreService, scopedPath } from '../../../shared/api/firestoreService';

const INITIAL: QuoteRequest[] = [
  { id: 'QR-001', clientName: 'Empresa Y', projectName: 'Novo App de Logística', projectDescription: 'Preciso de um app para otimizar minhas entregas.', status: 'pending', createdAt: new Date().toISOString() },
  { id: 'QR-002', clientName: 'Startup Z', projectName: 'Plataforma de Cursos', projectDescription: 'Marketplace de cursos online.', status: 'converted', createdAt: new Date().toISOString() },
];

interface QuoteRequestStore {
  items: QuoteRequest[];
  synced: boolean;

  loadFromFirebase: (userId: string) => Promise<void>;
  add: (data: Omit<QuoteRequest, 'id' | 'status' | 'createdAt'>, userId: string | null) => QuoteRequest;
  update: (item: QuoteRequest, userId: string | null) => void;
  setItems: (items: QuoteRequest[]) => void;
  reset: () => void;
}

export const useQuoteRequestStore = create<QuoteRequestStore>((set, get) => ({
  items: INITIAL,
  synced: false,

  loadFromFirebase: async (userId) => {
    const path = scopedPath(userId, 'quoteRequests');
    const data = await firestoreService.getList<QuoteRequest>(path);
    set({ items: data.length > 0 ? data : [], synced: true });
  },

  add: (data, userId) => {
    const newItem: QuoteRequest = {
      ...data,
      id: `QR-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ items: [newItem, ...s.items] }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'quoteRequests'), newItem.id, newItem);
    }
    return newItem;
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'quoteRequests'), item.id, item);
    }
  },

  setItems: (items) => set({ items }),
  reset: () => set({ items: INITIAL, synced: false }),
}));
