import { create } from 'zustand';
import { firestoreService, scopedPath } from '@shared/api/firestoreService';
import type { Message, Conversation, Appointment, SupportTicket } from './types';

const CONV_INIT: Conversation[] = [
  { id: '1', name: 'Maria Oliveira (Cliente)', participants: [], project: 'Sistema ERP', avatarUrl: 'https://i.pravatar.cc/150?u=user-3', lastMessage: 'Claro, vou verificar e te retorno.', unreadCount: 2, lastMessageTimestamp: '10:42' },
  { id: '2', name: '#projeto-erp', participants: [], project: 'Sistema ERP', lastMessage: 'Carlos: O deploy foi concluído.', unreadCount: 0, lastMessageTimestamp: '09:15' },
  { id: '3', name: 'Carlos Silva (Dev)', participants: [], project: 'E-commerce', avatarUrl: 'https://i.pravatar.cc/150?u=user-4', lastMessage: 'Obrigado pelo feedback!', unreadCount: 0, lastMessageTimestamp: 'Ontem' },
];
const MSG_INIT: Record<string, Message[]> = {
  '1': [
    { id: 'm1-1', senderId: 'user-3', text: 'Olá João, tudo bem? Recebi sua dúvida sobre o relatório.', timestamp: '10:30' },
    { id: 'm1-2', senderId: 'me',     text: 'Oi Maria, tudo ótimo! Questão na exportação para PDF.', timestamp: '10:35' },
    { id: 'm1-3', senderId: 'user-3', text: 'Claro, vou verificar e te retorno.', timestamp: '10:42' },
  ],
};
const APT_INIT: Appointment[] = [
  { id: 'apt-1', title: 'Reunião de Acompanhamento - ERP', type: 'Acompanhamento', date: '2024-07-25', time: '14:00', with: ['Maria Oliveira'], notes: '' },
  { id: 'apt-2', title: 'Demonstração do Módulo de Vendas', type: 'Demonstração', date: '2024-08-01', time: '10:00', with: ['Carlos Silva'], notes: '' },
];
const TKT_INIT: SupportTicket[] = [
  { id: 'TKT-003', subject: 'Exportação de relatório não funciona', priority: 'Alta', description: '', status: 'Aberto', lastUpdate: '2h atrás', createdAt: '' },
  { id: 'TKT-002', subject: 'Dúvida sobre fatura FAT-003', priority: 'Média', description: '', status: 'Em Andamento', lastUpdate: '1 dia atrás', createdAt: '' },
  { id: 'TKT-001', subject: 'Erro ao fazer login', priority: 'Alta', description: '', status: 'Resolvido', lastUpdate: '3 dias atrás', createdAt: '' },
];

interface MessageStore {
  conversations: Conversation[];
  messages:      Record<string, Message[]>;
  appointments:  Appointment[];
  tickets:       SupportTicket[];
  synced: boolean;
  load:            (uid: string) => Promise<void>;
  sendMessage:     (convId: string, text: string, uid: string | null) => void;
  addAppointment:  (data: Omit<Appointment, 'id'>, uid: string | null) => void;
  addTicket:       (data: Omit<SupportTicket, 'id' | 'status' | 'lastUpdate' | 'createdAt'>, uid: string | null) => void;
  reset:           () => void;
  seedGuest:       () => void;
}

export const useMessageStore = create<MessageStore>((set, get) => ({
  conversations: [], messages: {}, appointments: [], tickets: [], synced: false,

  load: async (uid) => {
    const [convs, tkts, apts] = await Promise.all([
      firestoreService.getList<Conversation>(scopedPath(uid, 'conversas')),
      firestoreService.getList<SupportTicket>(scopedPath(uid, 'tickets')),
      firestoreService.getList<Appointment>(scopedPath(uid, 'agendamentos')),
    ]);
    set({ conversations: convs, tickets: tkts, appointments: apts, synced: true });
  },

  sendMessage: (convId, text, uid) => {
    const msg: Message = { id: `msg-${Date.now()}`, senderId: 'me', text, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    set((s) => ({ messages: { ...s.messages, [convId]: [...(s.messages[convId] ?? []), msg] } }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, 'mensagens'), msg.id, { ...msg, convId });
  },

  addAppointment: (data, uid) => {
    const item: Appointment = { ...data, id: `apt-${Date.now()}` };
    set((s) => ({ appointments: [...s.appointments, item] }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, 'agendamentos'), item.id, item);
  },

  addTicket: (data, uid) => {
    const item: SupportTicket = { ...data, id: `TKT-${Date.now()}`, status: 'Aberto', lastUpdate: 'agora', createdAt: new Date().toISOString() };
    set((s) => ({ tickets: [item, ...s.tickets] }));
    if (uid && get().synced) firestoreService.save(scopedPath(uid, 'tickets'), item.id, item);
  },

  reset: () => set({ conversations: [], messages: {}, appointments: [], tickets: [], synced: false }),
  seedGuest: () => set({ conversations: CONV_INIT, messages: MSG_INIT, appointments: APT_INIT, tickets: TKT_INIT, synced: false }),
}));

// Compatibility exports
export const useComunicacaoStore = useMessageStore;
export const useMessageStoreAlias = useMessageStore;
