import { create } from 'zustand';
import { Proposal } from '@shared/types';
import { firestoreService, scopedPath } from '../../../config/firestoreService';

const INITIAL: Proposal[] = [
  { id: 'PROP-001', quoteId: 'QR-002', clientId: '1', clientName: 'Startup Z', title: 'Plataforma de Cursos', status: 'sent', description: 'Desenvolvimento da plataforma de cursos online com área de membros.', scopeDetails: { complexity: 'Médio', estimatedHours: 250, timeline: '8-10 semanas', valueProposition: 'Plataforma completa com painel de instrutor e aluno.', team: '1 Sênior, 2 Plenos' }, budget: 35000, deadline: '2024-10-30', projectName: 'Plataforma de Cursos' },
  { id: 'PROP-002', clientId: '2', clientName: 'Digital Innovations', title: 'Manutenção de E-commerce', status: 'approved', description: 'Manutenção e melhorias contínuas para a plataforma de e-commerce.', scopeDetails: { complexity: 'Contínuo', estimatedHours: 40, timeline: 'Mensal', valueProposition: 'Suporte técnico e desenvolvimento de pequenas features.', team: '1 Pleno (part-time)' }, budget: 5000, deadline: '2024-08-15', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce' },
  { id: 'PROP-003', clientId: '3', clientName: 'Marketing Pro', title: 'Criação de Landing Page', status: 'draft', description: '', scopeDetails: {}, budget: 8000, deadline: '2024-09-01', projectName: 'Criação de Landing Page' },
];

interface PropostasState {
  items: Proposal[];
  synced: boolean;
  loadFromFirebase: (userId: string) => Promise<void>;
  add: (item: Proposal, userId: string | null) => void;
  update: (item: Proposal, userId: string | null) => void;
  reset: () => void;
}

export const usePropostasStore = create<PropostasState>((set, get) => ({
  items: INITIAL,
  synced: false,

  loadFromFirebase: async (userId) => {
    const data = await firestoreService.getList<Proposal>(scopedPath(userId, 'propostas'));
    set({ items: data.length > 0 ? data : [], synced: true });
  },

  add: (item, userId) => {
    set((s) => ({ items: [...s.items, item] }));
    if (userId && get().synced) firestoreService.saveItem(scopedPath(userId, 'propostas'), item.id, item);
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) }));
    if (userId && get().synced) firestoreService.saveItem(scopedPath(userId, 'propostas'), item.id, item);
  },

  reset: () => set({ items: INITIAL, synced: false }),
}));
