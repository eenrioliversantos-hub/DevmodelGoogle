import { create } from 'zustand';
import { Project, ProjectAsset } from '@shared/types';
import { firestoreService, scopedPath } from '../../../shared/api/firestoreService';

const INITIAL_ASSETS: ProjectAsset[] = [
  { id: 'asset-logo', label: 'Logo da Empresa (SVG, PNG)', type: 'file', status: 'pending' },
  { id: 'asset-content', label: 'Conteúdo da Página "Sobre Nós"', type: 'text', status: 'pending' },
  { id: 'asset-api', label: 'Credenciais da API de Pagamento', type: 'credentials', status: 'pending' },
];

const INITIAL: Project[] = [
  {
    id: 'PROJ-001', name: 'Manutenção de E-commerce', description: 'Projeto de manutenção contínua',
    client: 'Digital Innovations', projectScope: 'client', type: 'maintenance', priority: 'high',
    startDate: '2024-07-01', endDate: '2024-12-31', budget: '30000', milestones: [], teamMembers: [],
    technologies: ['React', 'Node.js'], features: [], status: 'in_progress',
    validations: [
      { id: 'VAL-001-1', type: 'phase_validation', targetId: 'fase-1', targetName: 'Fase 1: Blueprint', status: 'approved', requestedAt: '2024-06-25T10:00:00Z', respondedAt: '2024-06-28T14:00:00Z', data: { summary: 'Blueprint inicial aprovado.' } },
    ],
    assets: [
      { id: 'asset-logo-1', label: 'Logo da Empresa (SVG, PNG)', type: 'file', status: 'submitted', fileName: 'logo_digital_innovations.svg', sender: 'client', submittedBy: 'João Silva', size: 153600, submittedAt: new Date(Date.now() - 3 * 86400000).toISOString() },
    ],
  },
  {
    id: 'PROJ-002', name: 'Plataforma de Cursos Online', description: 'Desenvolvimento de um marketplace para cursos online',
    client: 'Startup Z', projectScope: 'client', type: 'webapp', priority: 'high',
    startDate: '2024-07-15', endDate: '2024-12-15', budget: '75000', milestones: [], teamMembers: [],
    technologies: ['Next.js', 'PostgreSQL', 'TailwindCSS'], features: [], status: 'awaiting_validation',
    validations: [
      { id: 'VAL-002-2', type: 'phase_validation', targetId: 'fase-2', targetName: 'Fase 2: Fundação (Setup)', status: 'pending', requestedAt: new Date().toISOString(), data: { summary: 'Ambiente de desenvolvimento configurado.' } },
    ],
    assets: INITIAL_ASSETS,
  },
];

interface ProjectStore {
  items: Project[];
  synced: boolean;

  loadFromFirebase: (userId: string) => Promise<void>;
  add: (item: Project, userId: string | null) => void;
  update: (item: Project, userId: string | null) => void;
  setItems: (items: Project[]) => void;
  reset: () => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  items: INITIAL,
  synced: false,

  loadFromFirebase: async (userId) => {
    const path = scopedPath(userId, 'projects');
    const data = await firestoreService.getList<Project>(path);
    set({ items: data.length > 0 ? data : [], synced: true });
  },

  add: (item, userId) => {
    set((s) => ({ items: [...s.items, item] }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'projects'), item.id, item);
    }
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => (i.id === item.id ? item : i)) }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'projects'), item.id, item);
    }
  },

  setItems: (items) => set({ items }),
  reset: () => set({ items: INITIAL, synced: false }),
}));
