import { create } from 'zustand';
import { firestoreService, scopedPath } from '@shared/api/firestoreService';
import type { Invoice } from './types';

const INICIAL: Invoice[] = [
  { id: 'FAT-001', clientId: '2', clientName: 'Digital Innovations', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce', amount: 2500,  issueDate: '2024-07-01', dueDate: '2024-07-15', status: 'paid' },
  { id: 'FAT-002', clientId: '2', clientName: 'Digital Innovations', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce', amount: 2500,  issueDate: '2024-08-01', dueDate: '2024-08-15', status: 'pending' },
  { id: 'FAT-003', clientId: '1', clientName: 'Startup Z',           projectId: 'PROJ-002', projectName: 'Plataforma de Cursos Online', amount: 10500, issueDate: '2024-07-16', dueDate: '2024-07-30', status: 'paid' },
  { id: 'FAT-004', clientId: '1', clientName: 'Startup Z',           projectId: 'PROJ-002', projectName: 'Plataforma de Cursos Online', amount: 12250, issueDate: '2024-08-16', dueDate: '2024-08-30', status: 'pending' },
];

interface InvoiceStore {
  items: Invoice[]; synced: boolean;
  load:   (uid: string) => Promise<void>;
  add:    (item: Invoice, uid: string | null) => void;
  update: (item: Invoice, uid: string | null) => void;
  reset:  () => void;
  seedGuest: () => void;
}

const PATH = 'faturas';

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  items: [], synced: false,
  load: async (uid) => {
    const data = await firestoreService.getList<Invoice>(scopedPath(uid, PATH));
    set({ items: data, synced: true });
  },
  add: (item, uid) => {
    set((s) => ({ items: [...s.items, item] }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, PATH), item.id, item);
  },
  update: (item, uid) => {
    set((s) => ({ items: s.items.map((i) => i.id === item.id ? item : i) }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, PATH), item.id, item);
  },
  reset: () => set({ items: [], synced: false }),
  seedGuest: () => set({ items: INICIAL, synced: false }),
}));

// Compatibility export
export const useFaturasStore = useInvoiceStore;
