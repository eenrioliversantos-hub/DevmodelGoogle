import { create } from 'zustand';
import { firestoreService, scopedPath } from '@shared/api/firestoreService';
import type { Contract } from './types';

const INICIAL: Contract[] = [
  { id: 'CONTR-001', proposalId: 'PROP-002', projectId: 'PROJ-001', clientId: '2', clientName: 'Digital Innovations', amount: 30000, title: 'Contrato para Manutenção de E-commerce', terms: 'Termos padrão de serviço...', status: 'signed', signedAt: new Date().toISOString(), projectName: 'Manutenção de E-commerce' },
  { id: 'CONTR-002', proposalId: 'PROP-001', projectId: 'PROJ-002', clientId: '1', clientName: 'Startup Z', amount: 35000, title: 'Contrato de Desenvolvimento de Software', terms: 'Termos padrão...', status: 'signed', signedAt: new Date().toISOString(), projectName: 'Plataforma de Cursos Online' },
];

interface ContractStore {
  items: Contract[]; synced: boolean;
  load:   (uid: string) => Promise<void>;
  add:    (item: Contract, uid: string | null) => void;
  update: (item: Contract, uid: string | null) => void;
  reset:  () => void;
  seedGuest: () => void;
}

const PATH = 'contratos';

export const useContractStore = create<ContractStore>((set, get) => ({
  items: [], synced: false,
  load: async (uid) => {
    const data = await firestoreService.getList<Contract>(scopedPath(uid, PATH));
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
export const useContratosStore = useContractStore;
