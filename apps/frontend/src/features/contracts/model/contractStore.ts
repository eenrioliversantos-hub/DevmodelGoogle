import { create } from 'zustand';
import { Contract } from '@shared/types';
import { firestoreService, scopedPath } from '../../../shared/api/firestoreService';

const INITIAL: Contract[] = [
  { id: 'CONTR-001', proposalId: 'PROP-002', projectId: 'PROJ-001', clientId: '2', clientName: 'Digital Innovations', amount: 30000, title: 'Contrato para Manutenção de E-commerce', terms: 'Termos padrão de serviço...', status: 'signed', signedAt: new Date().toISOString(), projectName: 'Manutenção de E-commerce' },
  { id: 'CONTR-002', proposalId: 'PROP-001', projectId: 'PROJ-002', clientId: '1', clientName: 'Startup Z', amount: 35000, title: 'Contrato de Desenvolvimento de Software', terms: 'Termos padrão de desenvolvimento...', status: 'signed', signedAt: new Date().toISOString(), projectName: 'Plataforma de Cursos Online' },
];

interface ContractStore {
  items: Contract[];
  synced: boolean;

  loadFromFirebase: (userId: string) => Promise<void>;
  add: (item: Contract, userId: string | null) => void;
  update: (item: Contract, userId: string | null) => void;
  setItems: (items: Contract[]) => void;
  reset: () => void;
}

export const useContractStore = create<ContractStore>((set, get) => ({
  items: INITIAL,
  synced: false,

  loadFromFirebase: async (userId) => {
    const path = scopedPath(userId, 'contracts');
    const data = await firestoreService.getList<Contract>(path);
    set({ items: data.length > 0 ? data : [], synced: true });
  },

  add: (item, userId) => {
    set((s) => ({ items: [...s.items, item] }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'contracts'), item.id, item);
    }
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'contracts'), item.id, item);
    }
  },

  setItems: (items) => set({ items }),
  reset: () => set({ items: INITIAL, synced: false }),
}));
