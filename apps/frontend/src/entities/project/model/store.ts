import { create } from 'zustand';
import { apiClient } from '@shared/api/apiClient';
import type { Project, ProjectAsset, ProjectArtifacts } from './types';

const INITIAL_ASSETS: ProjectAsset[] = [
  { id: 'asset-logo',    label: 'Logo da Empresa (SVG, PNG)',        type: 'file',        status: 'pending' },
  { id: 'asset-content', label: 'Conteúdo da Página "Sobre Nós"',    type: 'text',        status: 'pending' },
  { id: 'asset-api',     label: 'Credenciais da API de Pagamento',   type: 'credentials', status: 'pending' },
];

const INICIAL: Project[] = [
  {
    id: 'PROJ-001', name: 'Manutenção de E-commerce',
    description: 'Projeto de manutenção contínua', client: 'Digital Innovations',
    projectScope: 'client', type: 'maintenance', priority: 'high',
    startDate: '2024-07-01', endDate: '2024-12-31', budget: '30000',
    milestones: [], teamMembers: [], technologies: ['React', 'Node.js'],
    features: [], status: 'in_progress',
    validations: [{ id: 'VAL-001-1', type: 'phase_validation', targetId: 'fase-1', targetName: 'Fase 1: Blueprint', status: 'approved', requestedAt: '2024-06-25T10:00:00Z', respondedAt: '2024-06-28T14:00:00Z', data: { summary: 'Blueprint inicial aprovado.' } }],
    assets: [{ id: 'asset-logo-1', label: 'Logo', type: 'file', status: 'submitted', fileName: 'logo.svg', sender: 'client', submittedBy: 'João Silva', size: 153600, submittedAt: new Date(Date.now() - 3 * 86400000).toISOString() }],
  },
  {
    id: 'PROJ-002', name: 'Plataforma de Cursos Online',
    description: 'Marketplace para cursos online', client: 'Startup Z',
    projectScope: 'client', type: 'webapp', priority: 'high',
    startDate: '2024-07-15', endDate: '2024-12-15', budget: '75000',
    milestones: [], teamMembers: [], technologies: ['Next.js', 'PostgreSQL'],
    features: [], status: 'awaiting_validation',
    validations: [{ id: 'VAL-002-2', type: 'phase_validation', targetId: 'fase-2', targetName: 'Fase 2: Fundação', status: 'pending', requestedAt: new Date().toISOString(), data: { summary: 'Ambiente configurado.' } }],
    assets: INITIAL_ASSETS,
  },
];

interface ProjectStore {
  items: Project[];
  artifacts: Record<string, ProjectArtifacts>;
  synced: boolean;
  load:   (userId: string) => Promise<void>;
  add:    (item: Project,  userId: string | null) => void;
  update: (item: Project,  userId: string | null) => void;
  updateArtifacts: (projectId: string, updates: Partial<ProjectArtifacts>, userId: string | null) => void;
  reset:  () => void;
  seedGuest: () => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  items: [],
  artifacts: {},
  synced: false,

  load: async (userId) => {
    try {
      const [data, artifactsData] = await Promise.all([
        apiClient.get<Project>('/projects'),
        apiClient.get<any>('/projects/artifacts'),
      ]);
      
      const mappedArtifacts: Record<string, ProjectArtifacts> = {};
      if (artifactsData && artifactsData.length) {
        artifactsData.forEach((item: any) => {
          mappedArtifacts[item.id] = {
            commitHistory: item.commitHistory || [],
            developmentPlan: item.developmentPlan,
          };
        });
      }

      set({ 
        items: data, 
        artifacts: mappedArtifacts,
        synced: true 
      });
    } catch (e) {
      console.error('Error loading projects from backend API:', e);
      set({ items: [], synced: true });
    }
  },

  add: (item, userId) => {
    set((s) => ({ items: [...s.items, item] }));
    if (userId && get().synced) apiClient.post('/projects', item);
  },

  update: (item, userId) => {
    set((s) => ({ items: s.items.map((i) => i.id === item.id ? item : i) }));
    if (userId && get().synced) apiClient.put(`/projects/${item.id}`, item);
  },

  updateArtifacts: (projectId, updates, userId) => {
    set((s) => {
      const existing = s.artifacts[projectId] || { commitHistory: [] };
      const updated = { ...existing, ...updates };
      const newArtifacts = { ...s.artifacts, [projectId]: updated };
      
      if (userId && s.synced) {
        apiClient.put(`/projects/artifacts/${projectId}`, updated);
      }
      return { artifacts: newArtifacts };
    });
  },

  reset: () => set({ 
    items: [], 
    artifacts: {},
    synced: false 
  }),

  seedGuest: () => set({
    items: INICIAL,
    artifacts: {
      'PROJ-001': { commitHistory: [] },
      'PROJ-002': { commitHistory: [] },
    },
    synced: false
  }),
}));

export const useProjetosStore = useProjectStore;
