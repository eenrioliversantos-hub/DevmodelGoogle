// propostas.store.ts — Estado e lógica da feature de propostas
import { create } from 'zustand';
import { firestoreService, scopedPath } from '../../shared/api/firestoreService';
import type { Proposal } from './propostas.types';

const INICIAL: Proposal[] = [
  { id: 'PROP-001', quoteId: 'QR-002', clientId: '1', clientName: 'Startup Z', title: 'Plataforma de Cursos', status: 'sent', description: 'Desenvolvimento da plataforma de cursos online.', scopeDetails: { complexity: 'Médio', estimatedHours: 250, timeline: '8-10 semanas', valueProposition: 'Plataforma com painel de instrutor e aluno.', team: '1 Sênior, 2 Plenos' }, budget: 35000, deadline: '2024-10-30', projectName: 'Plataforma de Cursos' },
  { id: 'PROP-002', clientId: '2', clientName: 'Digital Innovations', title: 'Manutenção de E-commerce', status: 'approved', description: 'Manutenção e melhorias contínuas.', scopeDetails: { complexity: 'Contínuo', estimatedHours: 40, timeline: 'Mensal', valueProposition: 'Suporte técnico.', team: '1 Pleno' }, budget: 5000, deadline: '2024-08-15', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce' },
  { id: 'PROP-003', clientId: '3', clientName: 'Marketing Pro', title: 'Criação de Landing Page', status: 'draft', description: '', scopeDetails: {}, budget: 8000, deadline: '2024-09-01', projectName: 'Criação de Landing Page' },
];

interface PropostasStore {
  items: Proposal[]; synced: boolean;
  load:   (uid: string) => Promise<void>;
  add:    (item: Proposal, uid: string | null) => void;
  update: (item: Proposal, uid: string | null) => void;
  reset:  () => void;
}

const PATH = 'propostas';

export const usePropostasStore = create<PropostasStore>((set, get) => ({
  items: INICIAL, synced: false,

  load: async (uid) => {
    const data = await firestoreService.getList<Proposal>(scopedPath(uid, PATH));
    set({ items: data.length ? data : [], synced: true });
  },

  add: (item, uid) => {
    set((s) => ({ items: [...s.items, item] }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, PATH), item.id, item);
  },

  update: (item, uid) => {
    set((s) => ({ items: s.items.map((i) => i.id === item.id ? item : i) }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, PATH), item.id, item);
  },

  reset: () => set({ items: INICIAL, synced: false }),
}));
