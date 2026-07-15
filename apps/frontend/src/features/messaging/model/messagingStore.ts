import { create } from 'zustand';
import { Message, Conversation, Appointment, SupportTicket } from '@shared/types';
import { firestoreService, scopedPath } from '../../../shared/api/firestoreService';

const INITIAL_CONVERSATIONS: Conversation[] = [
  { id: '1', name: 'Maria Oliveira (Cliente)', participants: [], project: 'Sistema ERP', avatarUrl: 'https://i.pravatar.cc/150?u=user-3', lastMessage: 'Claro, vou verificar e te retorno.', unreadCount: 2, lastMessageTimestamp: '10:42' },
  { id: '2', name: '#projeto-erp', participants: [], project: 'Sistema ERP', lastMessage: 'Carlos: O deploy foi concluído.', unreadCount: 0, lastMessageTimestamp: '09:15' },
  { id: '3', name: 'Carlos Silva (Dev)', participants: [], project: 'E-commerce', avatarUrl: 'https://i.pravatar.cc/150?u=user-4', lastMessage: 'Obrigado pelo feedback!', unreadCount: 0, lastMessageTimestamp: 'Ontem' },
];

const INITIAL_MESSAGES: Record<string, Message[]> = {
  '1': [
    { id: 'm1-1', senderId: 'user-3', text: 'Olá João, tudo bem? Recebi sua dúvida sobre o relatório financeiro.', timestamp: '10:30' },
    { id: 'm1-2', senderId: 'me', text: 'Oi Maria, tudo ótimo! Sim, estou com uma questão na exportação para PDF.', timestamp: '10:35' },
    { id: 'm1-3', senderId: 'user-3', text: 'Claro, vou verificar e te retorno.', timestamp: '10:42' },
  ],
};

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: 'apt-1', title: 'Reunião de Acompanhamento - ERP', type: 'Acompanhamento', date: '2024-07-25', time: '14:00', with: ['Maria Oliveira'], notes: '' },
  { id: 'apt-2', title: 'Demonstração do Módulo de Vendas', type: 'Demonstração', date: '2024-08-01', time: '10:00', with: ['Carlos Silva'], notes: '' },
];

const INITIAL_TICKETS: SupportTicket[] = [
  { id: 'TKT-003', subject: 'Exportação de relatório não funciona', priority: 'Alta', description: '', status: 'Aberto', lastUpdate: '2h atrás', createdAt: '' },
  { id: 'TKT-002', subject: 'Dúvida sobre fatura FAT-003', priority: 'Média', description: '', status: 'Em Andamento', lastUpdate: '1 dia atrás', createdAt: '' },
  { id: 'TKT-001', subject: 'Erro ao fazer login', priority: 'Alta', description: '', status: 'Resolvido', lastUpdate: '3 dias atrás', createdAt: '' },
];

interface MessagingStore {
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  appointments: Appointment[];
  tickets: SupportTicket[];
  synced: boolean;

  loadFromFirebase: (userId: string) => Promise<void>;
  sendMessage: (conversationId: string, text: string, userId: string | null) => void;
  addAppointment: (data: Omit<Appointment, 'id'>, userId: string | null) => void;
  addTicket: (data: Omit<SupportTicket, 'id' | 'status' | 'lastUpdate' | 'createdAt'>, userId: string | null) => void;
  reset: () => void;
}

export const useMessagingStore = create<MessagingStore>((set, get) => ({
  conversations: INITIAL_CONVERSATIONS,
  messages: INITIAL_MESSAGES,
  appointments: INITIAL_APPOINTMENTS,
  tickets: INITIAL_TICKETS,
  synced: false,

  loadFromFirebase: async (userId) => {
    const convPath = scopedPath(userId, 'conversations');
    const convData = await firestoreService.getList<Conversation>(convPath);
    if (convData.length > 0) set({ conversations: convData });

    const ticketPath = scopedPath(userId, 'tickets');
    const ticketData = await firestoreService.getList<SupportTicket>(ticketPath);
    if (ticketData.length > 0) set({ tickets: ticketData });

    const aptPath = scopedPath(userId, 'appointments');
    const aptData = await firestoreService.getList<Appointment>(aptPath);
    if (aptData.length > 0) set({ appointments: aptData });

    set({ synced: true });
  },

  sendMessage: (conversationId, text, userId) => {
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    set((s) => ({
      messages: {
        ...s.messages,
        [conversationId]: [...(s.messages[conversationId] || []), newMsg],
      },
    }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'messages'), newMsg.id, { ...newMsg, conversationId });
    }
  },

  addAppointment: (data, userId) => {
    const item: Appointment = { ...data, id: `apt-${Date.now()}` };
    set((s) => ({ appointments: [...s.appointments, item] }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'appointments'), item.id, item);
    }
  },

  addTicket: (data, userId) => {
    const item: SupportTicket = {
      ...data,
      id: `TKT-${Date.now()}`,
      status: 'Aberto',
      lastUpdate: 'agora',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ tickets: [item, ...s.tickets] }));
    if (userId && get().synced) {
      firestoreService.saveItem(scopedPath(userId, 'tickets'), item.id, item);
    }
  },

  reset: () => set({
    conversations: INITIAL_CONVERSATIONS,
    messages: INITIAL_MESSAGES,
    appointments: INITIAL_APPOINTMENTS,
    tickets: INITIAL_TICKETS,
    synced: false,
  }),
}));
