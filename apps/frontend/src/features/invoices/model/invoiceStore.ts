import { create } from 'zustand';
import { Invoice } from '@shared/types';
import { firestoreService, scopedPath } from '../../../shared/api/firestoreService';

const INITIAL: Invoice[] = [
  { id: 'FAT-001', clientId: '2', clientName: 'Digital Innovations', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce', amount: 2500, issueDate: '2024-07-01', dueDate: '2024-07-15', status: 'paid' },
  { id: 'FAT-002', clientId: '2', clientName: 'Digital Innovations', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce', amount: 2500, issueDate: '2024-08-01', dueDate: '2024-08-15', status: 'pending' },
  { id: 'FAT-003', clientId: '1', clientName: 'Startup Z', projectId: 'PROJ-002', projectName: 'Plataforma de Cursos Online', amount: 10500, issueDate: '2024-07-16', dueDate: '2024-07-30', status: 'paid' },
  { id: 'FAT-004', clientId: '1', clientName: 'Startup Z', projectId: 'PROJ-002', projectName: 'Plataforma de Cursos Online', amount: 12250, issueDate: '2024-08-16', dueDate: '2024-08-30', status: 'pending' },
];

interface InvoiceStore {
  items: Invoice[];
  synced: boolean;

  loadFromFirebase: (userId: string) => Promise<void>;
  add: (item: Invoice, userId: string | null) => void;
  update: (item: Invoice, userId: string | null) => void;
  setItems: (items: Invoice[]) => void;
  reset: () => void;
}

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  items: INITIAL,
  synced: false,

  loadFromFirebase: async (userId) => {
    const path = scopedPath(userId, 'invoices');
    const data = await firestoreService.getList<Invoice>(path);
    set({ items: data.length > 0 ? data : [], synced: true });
  },

  add: (item, userId) => {
    set((s) => ({ items: [...s.items, item] }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'invoices'), item.id, item);
    }
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'invoices'), item.id, item);
    }
  },

  setItems: (items) => set({ items }),
  reset: () => set({ items: INITIAL, synced: false }),
}));
