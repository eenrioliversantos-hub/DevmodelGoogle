
import React, { useState, useCallback, useEffect } from 'react';
import LoginPage from './components/auth/LoginPage';
import OperatorDashboard from './components/dashboards/OperatorDashboard';
import ClientDashboard from './components/dashboards/ClientDashboard';
import TeamDashboard from './components/dashboards/TeamDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import { DPOProvider } from './contexts/DPOContext';
import { 
    Proposal, Project, QuoteRequest, Contract, Invoice, ProjectAsset, ProjectValidation, 
    DevelopmentPlan, ProjectArtifacts, Message, Conversation, Appointment, SupportTicket, 
    KnowledgeBaseArticle, Client, User, DevTask 
} from './types';
// FIX: Removed unused and non-exported type `OperatorTeamPageProps` from import statement.
import { TeamMember } from './components/team/OperatorTeamPage';
import { notificationService } from './services/notificationService';
import { NotificationType } from './types';
import { firestoreService } from './services/firestoreService';
import Icon from './components/shared/Icon';
import { auth, db } from './services/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export type UserProfile = 'operator' | 'client' | 'team' | 'admin';

const initialQuoteRequests: QuoteRequest[] = [
    { id: 'QR-001', clientName: 'Empresa Y', projectName: 'Novo App de Logística', projectDescription: 'Preciso de um app para otimizar minhas entregas.', status: 'pending', createdAt: new Date().toISOString() },
    { id: 'QR-002', clientName: 'Startup Z', projectName: 'Plataforma de Cursos', projectDescription: 'Marketplace de cursos online.', status: 'converted', createdAt: new Date().toISOString() }
];

const initialProposals: Proposal[] = [
    { id: 'PROP-001', quoteId: 'QR-002', clientId: '1', clientName: 'Startup Z', title: 'Plataforma de Cursos', status: 'sent', description: 'Desenvolvimento da plataforma de cursos online com área de membros.', scopeDetails: { complexity: "Médio", estimatedHours: 250, timeline: "8-10 semanas", valueProposition: "Plataforma completa com painel de instrutor e aluno.", team: "1 Sênior, 2 Plenos"}, budget: 35000, deadline: '2024-10-30', projectName: 'Plataforma de Cursos' },
    { id: 'PROP-002', clientId: '2', clientName: 'Digital Innovations', title: 'Manutenção de E-commerce', status: 'approved', description: 'Manutenção e melhorias contínuas para a plataforma de e-commerce.', scopeDetails: { complexity: "Contínuo", estimatedHours: 40, timeline: "Mensal", valueProposition: "Suporte técnico e desenvolvimento de pequenas features.", team: "1 Pleno (part-time)"}, budget: 5000, deadline: '2024-08-15', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce' },
    { id: 'PROP-003', clientId: '3', clientName: 'Marketing Pro', title: 'Criação de Landing Page', status: 'draft', description: '', scopeDetails: {}, budget: 8000, deadline: '2024-09-01', projectName: 'Criação de Landing Page' },
];

const initialAssets: ProjectAsset[] = [
    { id: 'asset-logo', label: 'Logo da Empresa (SVG, PNG)', type: 'file', status: 'pending' },
    { id: 'asset-content', label: 'Conteúdo da Página "Sobre Nós"', type: 'text', status: 'pending' },
    { id: 'asset-api', label: 'Credenciais da API de Pagamento', type: 'credentials', status: 'pending' },
];

const initialContracts: Contract[] = [
    { id: 'CONTR-001', proposalId: 'PROP-002', projectId: 'PROJ-001', clientId: '2', clientName: 'Digital Innovations', amount: 30000, title: 'Contrato para Manutenção de E-commerce', terms: 'Termos padrão de serviço...', status: 'signed', signedAt: new Date().toISOString(), projectName: 'Manutenção de E-commerce' },
    { id: 'CONTR-002', proposalId: 'PROP-001', projectId: 'PROJ-002', clientId: '1', clientName: 'Startup Z', amount: 35000, title: 'Contrato de Desenvolvimento de Software', terms: 'Termos padrão de desenvolvimento para a Plataforma de Cursos...', status: 'signed', signedAt: new Date().toISOString(), projectName: 'Plataforma de Cursos Online' }
];

const initialInvoices: Invoice[] = [
    { id: 'FAT-001', clientId: '2', clientName: 'Digital Innovations', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce', amount: 2500, issueDate: '2024-07-01', dueDate: '2024-07-15', status: 'paid' },
    { id: 'FAT-002', clientId: '2', clientName: 'Digital Innovations', projectId: 'PROJ-001', projectName: 'Manutenção de E-commerce', amount: 2500, issueDate: '2024-08-01', dueDate: '2024-08-15', status: 'pending' },
    { id: 'FAT-003', clientId: '1', clientName: 'Startup Z', projectId: 'PROJ-002', projectName: 'Plataforma de Cursos Online', amount: 10500, issueDate: '2024-07-16', dueDate: '2024-07-30', status: 'paid' },
    { id: 'FAT-004', clientId: '1', clientName: 'Startup Z', projectId: 'PROJ-002', projectName: 'Plataforma de Cursos Online', amount: 12250, issueDate: '2024-08-16', dueDate: '2024-08-30', status: 'pending' }
];

const initialProjects: Project[] = [
    { 
        id: 'PROJ-001', 
        name: 'Manutenção de E-commerce', 
        description: 'Projeto de manutenção contínua', 
        client: 'Digital Innovations', 
        projectScope: 'client', 
        type: 'maintenance', 
        priority: 'high', 
        startDate: '2024-07-01', 
        endDate: '2024-12-31', 
        budget: '30000', 
        milestones: [], 
        teamMembers: [], 
        technologies: ['React', 'Node.js'], 
        features: [],
        status: 'in_progress',
        validations: [
            { id: 'VAL-001-1', type: 'phase_validation', targetId: 'fase-1', targetName: 'Fase 1: Blueprint', status: 'approved', requestedAt: '2024-06-25T10:00:00Z', respondedAt: '2024-06-28T14:00:00Z', data: { summary: 'Blueprint inicial aprovado.' } },
            { id: 'VAL-001-2', type: 'phase_validation', targetId: 'fase-2', targetName: 'Fase 2: Fundação (Setup)', status: 'approved', requestedAt: '2024-07-05T10:00:00Z', respondedAt: '2024-07-08T14:00:00Z', data: { summary: 'Setup do ambiente concluído.' } }
        ],
        assets: [
            { id: 'asset-logo-1', label: 'Logo da Empresa (SVG, PNG)', type: 'file', status: 'submitted', fileName: 'logo_digital_innovations.svg', sender: 'client', submittedBy: 'João Silva', size: 153600, submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
            { id: 'asset-content-1', label: 'Conteúdo da Página "Sobre Nós"', type: 'text', status: 'submitted', value: 'Somos uma empresa de inovação digital focada em...', sender: 'client', submittedBy: 'João Silva', submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
            { id: 'asset-api-1', label: 'Credenciais da API de Pagamento', type: 'credentials', status: 'submitted', value: 'sk_test_xxxxxxxxxx', sender: 'client', submittedBy: 'João Silva', submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
            { id: 'asset-wireframe-1', label: 'Wireframe Inicial', type: 'file', status: 'submitted', fileName: 'wireframe_v1.pdf', sender: 'operator', submittedBy: 'Carlos Silva', size: 819200, submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
        ]
    },
    { 
        id: 'PROJ-002', 
        name: 'Plataforma de Cursos Online', 
        description: 'Desenvolvimento de um marketplace para cursos online', 
        client: 'Startup Z', 
        projectScope: 'client', 
        type: 'webapp', 
        priority: 'high', 
        startDate: '2024-07-15', 
        endDate: '2024-12-15', 
        budget: '75000', 
        milestones: [], 
        teamMembers: [], 
        technologies: ['Next.js', 'PostgreSQL', 'TailwindCSS'], 
        features: [],
        status: 'awaiting_validation',
        validations: [
             { id: 'VAL-002-1', type: 'phase_validation', targetId: 'fase-1', targetName: 'Fase 1: Blueprint', status: 'approved', requestedAt: '2024-07-16T10:00:00Z', respondedAt: '2024-07-18T11:00:00Z', data: { summary: 'Requisitos e arquitetura definidos.' } },
             { id: 'VAL-002-2', type: 'phase_validation', targetId: 'fase-2', targetName: 'Fase 2: Fundação (Setup)', status: 'pending', requestedAt: new Date().toISOString(), data: { summary: 'Ambiente de desenvolvimento, estrutura de pastas e CI/CD inicial configurados.' } }
        ],
        assets: initialAssets
    }
];

// --- MOCK DATA FOR COMMUNICATION HUB ---
const teamMembers: TeamMember[] = [
    { id: "op-1", name: "Carlos Silva (Operador)", role: "Tech Lead", email: "carlos@nexus.com", status: "active", projectsAssigned: 3, hourlyRate: 120, avatar: "", skills: ["React", "Node.js", "PostgreSQL", "AWS"] },
    { id: "dev-1", name: "Ana Santos (Dev)", role: "Frontend", email: "ana@nexus.com", status: "active", projectsAssigned: 2, hourlyRate: 80, avatar: "https://i.pravatar.cc/150?u=user-1", skills: ["React", "Vue.js", "Tailwind CSS"] },
];

const clients: Client[] = [
    { id: "client-1", name: "João Silva (Cliente)", company: "TechCorp Solutions", email: "joao@techcorp.com", phone: "(11) 99999-9999", status: "active", projects: 3, totalValue: "R$ 85.000", satisfaction: 4.9, lastContact: "2024-01-20", avatar: "https://i.pravatar.cc/150?u=user-client", tags: ["Premium", "Recorrente"] }
];

const initialConversations: Conversation[] = [
    { id: '1', name: 'Maria Oliveira (Cliente)', participants: [], project: 'Sistema ERP', avatarUrl: 'https://i.pravatar.cc/150?u=user-3', lastMessage: 'Claro, vou verificar e te retorno.', unreadCount: 2, lastMessageTimestamp: '10:42' },
    { id: '2', name: '#projeto-erp', participants: [], project: 'Sistema ERP', lastMessage: 'Carlos: O deploy foi concluído.', unreadCount: 0, lastMessageTimestamp: '09:15' },
    { id: '3', name: 'Carlos Silva (Dev)', participants: [], project: 'E-commerce', avatarUrl: 'https://i.pravatar.cc/150?u=user-4', lastMessage: 'Obrigado pelo feedback!', unreadCount: 0, lastMessageTimestamp: 'Ontem' },
];

const initialMessages: Record<string, Message[]> = {
    '1': [
        { id: 'm1-1', senderId: 'user-3', text: 'Olá João, tudo bem? Recebi sua dúvida sobre o relatório financeiro.', timestamp: '10:30' },
        { id: 'm1-2', senderId: 'me', text: 'Oi Maria, tudo ótimo! Sim, estou com uma questão na exportação para PDF.', timestamp: '10:35' },
        { id: 'm1-3', senderId: 'user-3', text: 'Claro, vou verificar e te retorno.', timestamp: '10:42' },
    ],
    '2': [{ id: 'm2-1', senderId: 'user-4', text: 'Carlos: O deploy foi concluído.', timestamp: '09:15' }],
    '3': [{ id: 'm3-1', senderId: 'user-4', text: 'Obrigado pelo feedback!', timestamp: 'Ontem' }],
};

const initialAppointments: Appointment[] = [
    { id: 'apt-1', title: 'Reunião de Acompanhamento - ERP', type: 'Acompanhamento', date: '2024-07-25', time: '14:00', with: ['Maria Oliveira'], notes: '' },
    { id: 'apt-2', title: 'Demonstração do Módulo de Vendas', type: 'Demonstração', date: '2024-08-01', time: '10:00', with: ['Carlos Silva'], notes: '' },
];

const initialTickets: SupportTicket[] = [
    { id: 'TKT-003', subject: 'Exportação de relatório não funciona', priority: 'Alta', description: '', status: 'Aberto', lastUpdate: '2h atrás', createdAt: '' },
    { id: 'TKT-002', subject: 'Dúvida sobre fatura FAT-003', priority: 'Média', description: '', status: 'Em Andamento', lastUpdate: '1 dia atrás', createdAt: '' },
    { id: 'TKT-001', subject: 'Erro ao fazer login', priority: 'Alta', description: '', status: 'Resolvido', lastUpdate: '3 dias atrás', createdAt: '' },
];

const initialKnowledgeBase: KnowledgeBaseArticle[] = [
    { id: 'kb-1', title: 'Como resetar sua senha', category: 'Conta', content: 'Você pode resetar sua senha na página de login clicando em "Esqueci minha senha". Um link de recuperação será enviado para o seu email.', tags: ['senha', 'conta'] },
    { id: 'kb-2', title: 'Acompanhando o progresso de um projeto', category: 'Projetos', content: 'Você pode ver o progresso detalhado na seção "Projetos". Lá você encontrará um dashboard com o status atual, marcos e tarefas concluídas.', tags: ['projeto', 'progresso'] },
    { id: 'kb-3', title: 'Como solicitar uma alteração', category: 'Projetos', content: 'A melhor forma é abrir um ticket de suporte nesta página ou enviar uma mensagem direta para o gerente do seu projeto na seção "Mensagens".', tags: ['alteração', 'suporte'] },
];

const App: React.FC = () => {
  const [loggedInProfile, setLoggedInProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('nexus_loggedInProfile');
    return saved ? JSON.parse(saved) as UserProfile : null;
  });
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('nexus_currentUserEmail');
  });
  const [userId, setUserId] = useState<string | null>(() => {
    return localStorage.getItem('nexus_userId');
  });
  const isGuestInit = () => {
    const email = localStorage.getItem('nexus_currentUserEmail');
    const uid = localStorage.getItem('nexus_userId');
    return !email || email.startsWith('guest_') || !uid;
  };

  const [quoteRequests, setQuoteRequests] = useState<QuoteRequest[]>(() => {
    const saved = localStorage.getItem('nexus_quoteRequests');
    if (saved) return JSON.parse(saved) as QuoteRequest[];
    return isGuestInit() ? initialQuoteRequests : [];
  });
  const [proposals, setProposals] = useState<Proposal[]>(() => {
    const saved = localStorage.getItem('nexus_proposals');
    if (saved) return JSON.parse(saved) as Proposal[];
    return isGuestInit() ? initialProposals : [];
  });
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('nexus_projects');
    if (saved) return JSON.parse(saved) as Project[];
    return isGuestInit() ? initialProjects : [];
  });
  const [contracts, setContracts] = useState<Contract[]>(() => {
    const saved = localStorage.getItem('nexus_contracts');
    if (saved) {
      const parsed = JSON.parse(saved) as Contract[];
      if (parsed.length > 0 && !parsed.some(c => c.id === 'CONTR-002') && isGuestInit()) {
        return [...parsed, ...initialContracts.filter(ic => ic.id === 'CONTR-002')];
      }
      return parsed;
    }
    return isGuestInit() ? initialContracts : [];
  });
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('nexus_invoices');
    if (saved) {
      const parsed = JSON.parse(saved) as Invoice[];
      if (parsed.length > 0 && !parsed.some(i => i.id === 'FAT-003') && isGuestInit()) {
        return [...parsed, ...initialInvoices.filter(ii => ii.id === 'FAT-003' || ii.id === 'FAT-004')];
      }
      return parsed;
    }
    return isGuestInit() ? initialInvoices : [];
  });
  const [projectArtifacts, setProjectArtifacts] = useState<Record<string, ProjectArtifacts>>(() => {
    const saved = localStorage.getItem('nexus_projectArtifacts');
    if (saved) return JSON.parse(saved) as Record<string, ProjectArtifacts>;
    return isGuestInit() ? {
      'PROJ-001': { commitHistory: [] },
      'PROJ-002': { commitHistory: [] },
    } : {};
  });
  
  // Communication Hub State
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('nexus_conversations');
    if (saved) return JSON.parse(saved) as Conversation[];
    return isGuestInit() ? initialConversations : [];
  });
  const [messages, setMessages] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem('nexus_messages');
    if (saved) return JSON.parse(saved) as Record<string, Message[]>;
    return isGuestInit() ? initialMessages : {};
  });
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('nexus_appointments');
    if (saved) return JSON.parse(saved) as Appointment[];
    return isGuestInit() ? initialAppointments : [];
  });
  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('nexus_tickets');
    if (saved) return JSON.parse(saved) as SupportTicket[];
    return isGuestInit() ? initialTickets : [];
  });
  const knowledgeBase = initialKnowledgeBase; // Static for now

  // Firebase integration loading control states
  const [hasLoadedFromFirebase, setHasLoadedFromFirebase] = useState(false);
  const [loadingFirebase, setLoadingFirebase] = useState(false);

  // Keep references to prevent stale closures and avoid recreating the listener on every state change
  const loggedInProfileRef = React.useRef(loggedInProfile);
  const currentUserEmailRef = React.useRef(currentUserEmail);

  React.useEffect(() => {
    loggedInProfileRef.current = loggedInProfile;
    currentUserEmailRef.current = currentUserEmail;
  }, [loggedInProfile, currentUserEmail]);

  // Listen for real Firebase auth state changes to auto-restore the session
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        localStorage.setItem('nexus_userId', user.uid);
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            const profile = data.profile as UserProfile;
            setLoggedInProfile(profile);
            setCurrentUserEmail(user.email || '');
          } else {
            setLoggedInProfile('operator');
            setCurrentUserEmail(user.email || '');
          }
        } catch (err) {
          console.warn("Erro ao recuperar perfil do Firestore no onAuthStateChanged. Utilizando fallback offline:", err);
          // Fallback when client is offline or document fetch fails
          const savedProfile = localStorage.getItem('nexus_loggedInProfile');
          let profile: UserProfile = 'operator';
          try {
            if (savedProfile) {
              const parsed = JSON.parse(savedProfile);
              if (parsed === 'operator' || parsed === 'client' || parsed === 'team' || parsed === 'admin') {
                profile = parsed;
              }
            }
          } catch (e) {
            console.error("Erro ao parsear perfil salvo:", e);
          }
          setLoggedInProfile(profile);
          setCurrentUserEmail(user.email || '');
        }
      } else {
        const isGuest = currentUserEmailRef.current?.startsWith('guest_');
        if (!isGuest && loggedInProfileRef.current) {
          setLoggedInProfile(null);
          setCurrentUserEmail(null);
          setUserId(null);
          localStorage.removeItem('nexus_userId');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync state to localStorage & Firebase
  React.useEffect(() => {
    localStorage.setItem('nexus_loggedInProfile', JSON.stringify(loggedInProfile));
    if (loggedInProfile) {
      localStorage.setItem('nexus_currentUserEmail', currentUserEmail || '');
      if (userId) {
        localStorage.setItem('nexus_userId', userId);
      }
    } else {
      localStorage.removeItem('nexus_currentUserEmail');
      localStorage.removeItem('nexus_userId');
    }
  }, [loggedInProfile, currentUserEmail, userId]);

  // Load complete state from real Firebase Firestore upon user login
  React.useEffect(() => {
    if (!loggedInProfile) {
      setHasLoadedFromFirebase(false);
      return;
    }

    const loadFirebaseData = async () => {
      const isGuest = currentUserEmail?.startsWith('guest_') || !userId;
      if (isGuest) {
        setHasLoadedFromFirebase(false);
        return;
      }

      setLoadingFirebase(true);
      try {
        const prefix = `users/${userId}/`;

        // 1. Quote Requests
        const quotesPath = `${prefix}quoteRequests`;
        const dbQuotes = await firestoreService.getList<QuoteRequest>(quotesPath);
        if (dbQuotes.length > 0) {
          setQuoteRequests(dbQuotes);
        } else {
          setQuoteRequests([]);
        }

        // 2. Proposals
        const proposalsPath = `${prefix}proposals`;
        const dbProposals = await firestoreService.getList<Proposal>(proposalsPath);
        if (dbProposals.length > 0) {
          setProposals(dbProposals);
        } else {
          setProposals([]);
        }

        // 3. Projects
        const projectsPath = `${prefix}projects`;
        const dbProjects = await firestoreService.getList<Project>(projectsPath);
        if (dbProjects.length > 0) {
          setProjects(dbProjects);
        } else {
          setProjects([]);
        }

        // 4. Contracts
        const contractsPath = `${prefix}contracts`;
        const dbContracts = await firestoreService.getList<Contract>(contractsPath);
        if (dbContracts.length > 0) {
          setContracts(dbContracts);
        } else {
          setContracts([]);
        }

        // 5. Invoices
        const invoicesPath = `${prefix}invoices`;
        const dbInvoices = await firestoreService.getList<Invoice>(invoicesPath);
        if (dbInvoices.length > 0) {
          setInvoices(dbInvoices);
        } else {
          setInvoices([]);
        }

        // 6. Project Artifacts
        const artifactsPath = `${prefix}projectArtifacts`;
        const dbArtifactsList = await firestoreService.getList<any>(artifactsPath);
        if (dbArtifactsList.length > 0) {
          const mapped: Record<string, ProjectArtifacts> = {};
          dbArtifactsList.forEach((item: any) => {
            mapped[item.id] = { 
              commitHistory: item.commitHistory || [],
              developmentPlan: item.developmentPlan
            };
          });
          setProjectArtifacts(mapped);
        } else {
          setProjectArtifacts({});
        }

        // 7. Conversations
        const conversationsPath = `${prefix}conversations`;
        const dbConversations = await firestoreService.getList<Conversation>(conversationsPath);
        if (dbConversations.length > 0) {
          setConversations(dbConversations);
        } else {
          setConversations([]);
        }

        // 8. Messages
        const messagesPath = `${prefix}messages`;
        const dbMessages = await firestoreService.getList<any>(messagesPath);
        if (dbMessages.length > 0) {
          const grouped: Record<string, Message[]> = {};
          dbMessages.forEach(msg => {
            const convId = msg.conversationId || '1';
            if (!grouped[convId]) grouped[convId] = [];
            grouped[convId].push({
              id: msg.id,
              senderId: msg.senderId,
              text: msg.text,
              timestamp: msg.timestamp
            });
          });
          setMessages(grouped);
        } else {
          setMessages({});
        }

        // 9. Appointments
        const appointmentsPath = `${prefix}appointments`;
        const dbAppointments = await firestoreService.getList<Appointment>(appointmentsPath);
        if (dbAppointments.length > 0) {
          setAppointments(dbAppointments);
        } else {
          setAppointments([]);
        }

        // 10. Tickets
        const ticketsPath = `${prefix}tickets`;
        const dbTickets = await firestoreService.getList<SupportTicket>(ticketsPath);
        if (dbTickets.length > 0) {
          setTickets(dbTickets);
        } else {
          setTickets([]);
        }

        setHasLoadedFromFirebase(true);
      } catch (err) {
        console.error("Falha ao sincronizar dados com o Firebase Firestore:", err);
      } finally {
        setLoadingFirebase(false);
      }
    };

    loadFirebaseData();
  }, [loggedInProfile, userId, currentUserEmail]);

  React.useEffect(() => {
    localStorage.setItem('nexus_quoteRequests', JSON.stringify(quoteRequests));
  }, [quoteRequests]);

  React.useEffect(() => {
    localStorage.setItem('nexus_proposals', JSON.stringify(proposals));
  }, [proposals]);

  React.useEffect(() => {
    localStorage.setItem('nexus_projects', JSON.stringify(projects));
  }, [projects]);

  React.useEffect(() => {
    localStorage.setItem('nexus_contracts', JSON.stringify(contracts));
  }, [contracts]);

  React.useEffect(() => {
    localStorage.setItem('nexus_invoices', JSON.stringify(invoices));
  }, [invoices]);

  React.useEffect(() => {
    localStorage.setItem('nexus_projectArtifacts', JSON.stringify(projectArtifacts));
  }, [projectArtifacts]);

  React.useEffect(() => {
    localStorage.setItem('nexus_conversations', JSON.stringify(conversations));
  }, [conversations]);

  React.useEffect(() => {
    localStorage.setItem('nexus_messages', JSON.stringify(messages));
  }, [messages]);

  React.useEffect(() => {
    localStorage.setItem('nexus_appointments', JSON.stringify(appointments));
  }, [appointments]);

  React.useEffect(() => {
    localStorage.setItem('nexus_tickets', JSON.stringify(tickets));
  }, [tickets]);

  const handleLogin = (profile: UserProfile, email?: string) => {
    if (email) {
      setCurrentUserEmail(email);
    } else {
      setCurrentUserEmail(`guest_${profile}@nexus.internal`);
      setUserId(null);
      localStorage.removeItem('nexus_userId');
    }
    setLoggedInProfile(profile);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Erro ao deslogar do Firebase:", err);
    }
    setLoggedInProfile(null);
    setCurrentUserEmail(null);
    setUserId(null);
    setHasLoadedFromFirebase(false);
    localStorage.removeItem('nexus_loggedInProfile');
    localStorage.removeItem('nexus_currentUserEmail');
    localStorage.removeItem('nexus_userId');
    
    // Reset to mock datasets so that Acesso Demo (Guest Mode) has data pre-loaded
    setQuoteRequests(initialQuoteRequests);
    setProposals(initialProposals);
    setProjects(initialProjects);
    setContracts(initialContracts);
    setInvoices(initialInvoices);
    setProjectArtifacts({
      'PROJ-001': { commitHistory: [] },
      'PROJ-002': { commitHistory: [] },
    });
    setConversations(initialConversations);
    setMessages(initialMessages);
    setAppointments(initialAppointments);
    setTickets(initialTickets);
  };

  const getScopedPath = (collectionName: string): string => {
    if (userId && currentUserEmail && !currentUserEmail.startsWith('guest_')) {
      return `users/${userId}/${collectionName}`;
    }
    return collectionName;
  };

  const syncQuoteRequest = (req: QuoteRequest) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('quoteRequests'), req.id, req);
  };
  const syncProposal = (prop: Proposal) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('proposals'), prop.id, prop);
  };
  const syncProject = (proj: Project) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('projects'), proj.id, proj);
  };
  const syncContract = (contr: Contract) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('contracts'), contr.id, contr);
  };
  const syncInvoice = (inv: Invoice) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('invoices'), inv.id, inv);
  };
  const syncArtifacts = (pid: string, art: ProjectArtifacts) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('projectArtifacts'), pid, art);
  };
  const syncAppointment = (apt: Appointment) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('appointments'), apt.id, apt);
  };
  const syncTicket = (tkt: SupportTicket) => {
    if (hasLoadedFromFirebase) firestoreService.saveItem(getScopedPath('tickets'), tkt.id, tkt);
  };

  const handleQuoteRequest = (requestData: Omit<QuoteRequest, 'id' | 'status' | 'createdAt'>) => {
      const newRequest: QuoteRequest = {
        ...requestData,
        id: `QR-${Date.now()}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setQuoteRequests(prev => [newRequest, ...prev]);
      syncQuoteRequest(newRequest);
      notificationService.create(NotificationType.ASSET_REQUESTED, {
          clientName: newRequest.clientName,
          projectName: newRequest.projectName,
      });
      alert('Solicitação de orçamento enviada com sucesso!');
  };

  const handleCreateProposalFromEstimator = (quote: QuoteRequest, estimatorData: any) => {
    const newProposal: Proposal = {
        id: `PROP-${Date.now()}`,
        quoteId: quote.id,
        clientId: 'mock-client-id',
        clientName: quote.clientName,
        title: quote.projectName,
        projectName: quote.projectName,
        description: quote.projectDescription,
        scopeDetails: {
          complexity: estimatorData.complexity,
          estimatedHours: estimatorData.estimatedHours,
          timeline: estimatorData.timeline,
          valueProposition: estimatorData.valueProposition,
          team: estimatorData.team,
        },
        budget: estimatorData.finalPrice, 
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'draft',
    };
    
    setProposals(prev => [...prev, newProposal]);
    const updatedQuote = { ...quote, status: 'converted' as const };
    setQuoteRequests(prev => prev.map(q => q.id === quote.id ? updatedQuote : q));
    
    syncProposal(newProposal);
    syncQuoteRequest(updatedQuote);
    
    alert(`Proposta "${newProposal.title}" criada em rascunho. Envie ao cliente pela página de Propostas.`);
  };

  const handleSendProposal = (proposalId: string) => {
    setProposals(prev => prev.map(p => {
        if (p.id === proposalId) {
             notificationService.create(NotificationType.PROPOSAL_SENT, {
                proposalId: p.id,
                proposalTitle: p.title,
            });
            const updated = { ...p, status: 'sent' as const };
            syncProposal(updated);
            return updated;
        }
        return p;
    }));
    alert('Proposta enviada ao cliente!');
  };

  const handleApproveProposal = (proposal: Proposal) => {
    const updatedProposal = { ...proposal, status: 'approved' as const };
    setProposals(prev => prev.map(p => p.id === proposal.id ? updatedProposal : p));
    syncProposal(updatedProposal);
    
    notificationService.create(NotificationType.PROPOSAL_APPROVED, {
        proposalTitle: proposal.title,
        clientName: proposal.clientName,
    });
    const newProject: Project = {
      id: `PROJ-${Date.now()}`,
      name: proposal.title,
      description: proposal.description || `Projeto gerado a partir da proposta ${proposal.id}`,
      client: proposal.clientName,
      projectScope: 'client', type: 'webapp', priority: 'medium',
      startDate: new Date().toISOString().split('T')[0],
      endDate: proposal.deadline,
      budget: String(proposal.budget),
      estimatedHours: String(proposal.scopeDetails?.estimatedHours || 0),
      milestones: [], teamMembers: [], technologies: [], features: [],
      status: 'planning', validations: [], assets: initialAssets,
    };
    setProjects(prev => [...prev, newProject]);
    syncProject(newProject);
    
    const newContract: Contract = {
        id: `CONTR-${Date.now()}`,
        proposalId: proposal.id,
        projectId: newProject.id,
        projectName: newProject.name,
        clientId: proposal.clientId,
        clientName: proposal.clientName,
        amount: proposal.budget,
        title: `Contrato para ${newProject.name}`,
        terms: "Termos padrão de serviço...",
        status: 'pending',
    };
    setContracts(prev => [...prev, newContract]);
    syncContract(newContract);
    
    const newInvoice: Invoice = {
        id: `FAT-${Date.now()}`,
        clientId: proposal.clientId,
        clientName: proposal.clientName,
        projectId: newProject.id,
        projectName: newProject.name,
        amount: proposal.budget * 0.30,
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'pending',
    };
    setInvoices(prev => [...prev, newInvoice]);
    syncInvoice(newInvoice);
    
    notificationService.create(NotificationType.INVOICE_GENERATED, {
        invoiceId: newInvoice.id,
        projectName: newProject.name,
    });
    alert(`Proposta aprovada! Projeto "${newProject.name}" foi criado. Contrato e fatura inicial gerados.`);
  };

  const handleRequestValidation = (projectId: string, targetId: string, targetName: string, data: any) => {
      setProjects(prev => prev.map(p => {
          if (p.id === projectId) {
              const newValidation: ProjectValidation = {
                  id: `VAL-${Date.now()}`,
                  type: 'phase_validation',
                  targetId, targetName, status: 'pending',
                  requestedAt: new Date().toISOString(),
                  data: data,
              };
              const otherValidations = p.validations.filter(v => v.targetId !== targetId);
              notificationService.create(NotificationType.VALIDATION_REQUESTED, {
                  projectName: p.name,
                  phaseName: targetName,
                  projectId: p.id,
                  validationId: newValidation.id,
              });
              const updatedProject = { ...p, status: 'awaiting_validation' as const, validations: [...otherValidations, newValidation] };
              syncProject(updatedProject);
              return updatedProject;
          }
          return p;
      }));
      alert(`Fase "${targetName}" enviada para validação do cliente.`);
  };

  const handleApproveValidation = (projectId: string, validationId: string) => {
      setProjects(prev => prev.map(p => {
          if (p.id === projectId) {
              const validation = p.validations.find(v => v.id === validationId);
              if (validation) {
                notificationService.create(NotificationType.VALIDATION_APPROVED, {
                    projectName: p.name,
                    phaseName: validation.targetName,
                });
              }
              const updatedProject = { ...p, status: 'in_progress' as const, validations: p.validations.map(v => v.id === validationId ? { ...v, status: 'approved' as const, respondedAt: new Date().toISOString() } : v) };
              syncProject(updatedProject);
              return updatedProject;
          }
          return p;
      }));
      alert('Validação aprovada! O projeto pode prosseguir.');
  };
  
  const handleAssetSubmit = (projectId: string, assetId: string, value: string) => {
     setProjects(prev => prev.map(p => {
          if (p.id === projectId) {
              const asset = p.assets.find(a => a.id === assetId);
              if (asset) {
                  notificationService.create(NotificationType.ASSET_SUBMITTED, {
                      assetLabel: asset.label,
                      projectName: p.name,
                  });
              }
              const updatedProject = { ...p, assets: p.assets.map(a => a.id === assetId ? { ...a, status: 'submitted' as const, value: value, submittedAt: new Date().toISOString() } : a) };
              syncProject(updatedProject);
              return updatedProject;
          }
          return p;
      }));
      alert('Ativo enviado com sucesso!');
  };

  const handleFileUpload = (projectId: string, file: File, description: string) => {
    setProjects(prev => prev.map(p => {
        if (p.id === projectId) {
            const newAsset: ProjectAsset = {
                id: `asset-${Date.now()}`,
                label: description || file.name,
                type: 'file',
                status: 'submitted',
                fileName: file.name,
                submittedAt: new Date().toISOString(),
                sender: loggedInProfile === 'client' ? 'client' : 'operator',
                submittedBy: loggedInProfile === 'client' ? 'João Silva (Cliente)' : 'Carlos Silva (Operador)',
                size: file.size,
            };
            const updatedProject = { ...p, assets: [...p.assets, newAsset] };
            syncProject(updatedProject);
            return updatedProject;
        }
        return p;
    }));
    alert(`Arquivo "${file.name}" enviado com sucesso!`);
  };
  
  const handleArtifactsUpdate = useCallback((projectId: string, updates: Partial<ProjectArtifacts>) => {
     setProjectArtifacts(prev => {
         const existingArtifacts = prev[projectId] || {};
         const updated = { ...existingArtifacts, ...updates };
         if (hasLoadedFromFirebase) {
           firestoreService.saveItem(getScopedPath('projectArtifacts'), projectId, updated);
         }
         return { ...prev, [projectId]: updated };
     });
  }, [hasLoadedFromFirebase]);


// FIX: Update function signature to accept `message` to align with downstream component types.
  const handleSendFinalProduct = (projectId: string, message: string) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;

      const updatedProject = { ...project, status: 'awaiting_delivery_approval' as const };
      setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
      syncProject(updatedProject);
      
      notificationService.create(NotificationType.DELIVERY_READY_FOR_APPROVAL, {
          projectName: project.name,
          projectId: project.id,
      });
      
      alert('Produto final enviado para aprovação do cliente!');
  };

  const handleApproveDelivery = (projectId: string) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      const updatedProject = { ...project, status: 'completed' as const };
      setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
      syncProject(updatedProject);
      alert('Entrega aprovada! O projeto foi concluído.');
  };
  
  const handleRequestDeliveryChanges = (projectId: string, feedback: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    const updatedProject = { ...project, status: 'changes_requested' as const };
    setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
    syncProject(updatedProject);

    notificationService.create(NotificationType.DELIVERY_CHANGES_REQUESTED, {
        projectName: project.name,
        projectId: projectId,
        feedback: feedback,
    });
    alert('Solicitação de alterações enviada.');
  };

  const handleRequestChanges = (projectId: string, validationId: string, feedback: string) => {
    setProjects(prev => prev.map(p => {
        if (p.id === projectId) {
            const updatedProject = { ...p, status: 'changes_requested' as const, validations: p.validations.map(v => v.id === validationId ? {...v, status: 'changes_requested' as const, feedback, respondedAt: new Date().toISOString() } : v) };
            syncProject(updatedProject);
            return updatedProject;
        }
        return p;
    }));
    alert('Solicitação de alterações enviada.');
  };
  
  const handleSignContract = (contractId: string) => {
    setContracts(prev => prev.map(c => {
        if (c.id === contractId) {
            notificationService.create(NotificationType.CONTRACT_SIGNED, {
                contractTitle: c.title,
                clientName: c.clientName,
            });
            const updatedContract = { ...c, status: 'signed' as const, signedAt: new Date().toISOString() };
            syncContract(updatedContract);
            return updatedContract;
        }
        return c;
    }));
    alert('Contrato assinado!');
  };

  const handlePayInvoice = (invoiceId: string) => {
    setInvoices(prev => prev.map(i => {
        if (i.id === invoiceId) {
            const updatedInvoice = { ...i, status: 'paid' as const };
            syncInvoice(updatedInvoice);
            return updatedInvoice;
        }
        return i;
    }));
    alert('Pagamento realizado!');
  };

  const handleMarkInvoiceAsPaid = (invoiceId: string) => {
    setInvoices(prev => prev.map(i => {
        if (i.id === invoiceId) {
            const updatedInvoice = { ...i, status: 'paid' as const };
            syncInvoice(updatedInvoice);
            return updatedInvoice;
        }
        return i;
    }));
    alert('Fatura marcada como paga.');
  };

  const handleStartConstruction = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    const updatedProject = { ...project, status: 'in_progress' as const };
    setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
    syncProject(updatedProject);
  };

  const handleCommitChanges = (projectId: string, taskId: string, message: string) => {
    handleArtifactsUpdate(projectId, {
        commitHistory: [
            ...(projectArtifacts[projectId]?.commitHistory || []),
            { hash: (Math.random() + 1).toString(36).substring(7), message, author: 'Operador', date: new Date().toISOString() }
        ]
    });

    const plan = projectArtifacts[projectId]?.developmentPlan;
    if (!plan) return;

    const newPlan = JSON.parse(JSON.stringify(plan)) as DevelopmentPlan;
    let taskFound = false;

    const findAndUpdate = (tasks: DevTask[]) => {
      const targetTask = tasks.find(t => t.id === taskId);
      if (targetTask) {
        targetTask.status = 'done';
        targetTask.subTasks.forEach(st => st.status = 'done');
        taskFound = true;
      }
    };
    
    const allTaskLists = [
        newPlan.setupAndDevOps,
        ...newPlan.sprints.flatMap(s => [s.backendTasks, s.frontendTasks]),
        newPlan.postDeploy,
        newPlan.checklist
    ];
    
    for (const taskList of allTaskLists) {
        findAndUpdate(taskList);
        if (taskFound) break;
    }

    if (taskFound) {
      handleArtifactsUpdate(projectId, { developmentPlan: newPlan });
    }
  };

  // --- COMMUNICATION HUB HANDLERS ---
  const handleSendMessage = (conversationId: string, text: string) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] || []), newMessage]
    }));
    if (hasLoadedFromFirebase) {
      firestoreService.saveItem(getScopedPath('messages'), newMessage.id, { ...newMessage, conversationId });
    }
  };

  const handleScheduleAppointment = (appointmentData: Omit<Appointment, 'id'>) => {
    const newAppointment: Appointment = {
        ...appointmentData,
        id: `apt-${Date.now()}`
    };
    setAppointments(prev => [...prev, newAppointment]);
    syncAppointment(newAppointment);
  };

  const handleCreateTicket = (ticketData: Omit<SupportTicket, 'id' | 'status' | 'lastUpdate' | 'createdAt'>) => {
    const newTicket: SupportTicket = {
        ...ticketData,
        id: `TKT-${Date.now()}`,
        status: 'Aberto',
        lastUpdate: 'agora',
        createdAt: new Date().toISOString(),
    };
    setTickets(prev => [newTicket, ...prev]);
    syncTicket(newTicket);
  };


  const renderDashboard = () => {
    const commsProps = {
        conversations, messages, appointments, tickets, knowledgeBase, teamMembers, clients,
        onSendMessage: handleSendMessage,
        onScheduleAppointment: handleScheduleAppointment,
        onCreateTicket: handleCreateTicket
    };

    switch (loggedInProfile) {
      case 'operator':
        return <OperatorDashboard 
                    onLogout={handleLogout} 
                    quoteRequests={quoteRequests}
                    proposals={proposals} 
                    projects={projects} 
                    contracts={contracts}
                    invoices={invoices}
                    artifacts={projectArtifacts}
                    onCreateProposalFromEstimator={handleCreateProposalFromEstimator}
                    onSendProposal={handleSendProposal} 
                    onRequestValidation={handleRequestValidation}
                    onArtifactsUpdate={handleArtifactsUpdate}
                    onSendFinalProduct={handleSendFinalProduct}
                    onMarkInvoiceAsPaid={handleMarkInvoiceAsPaid}
                    onFileUpload={handleFileUpload}
                    onStartConstruction={handleStartConstruction}
                    onCommitChanges={handleCommitChanges}
                    {...commsProps}
                />;
      case 'client':
        return <ClientDashboard 
                    onLogout={handleLogout} 
                    quoteRequests={quoteRequests}
                    proposals={proposals} 
                    projects={projects} 
                    contracts={contracts}
                    invoices={invoices}
                    projectArtifacts={projectArtifacts}
                    onApproveProposal={handleApproveProposal} 
                    onQuoteRequest={handleQuoteRequest} 
                    onApproveValidation={handleApproveValidation}
                    onAssetSubmit={handleAssetSubmit}
                    onApproveDelivery={handleApproveDelivery}
                    onRequestChanges={handleRequestChanges}
                    onRequestDeliveryChanges={handleRequestDeliveryChanges}
                    projectsForDelivery={(projects || []).filter(p => p.status === 'awaiting_delivery_approval')}
                    onSignContract={handleSignContract}
                    onPayInvoice={handlePayInvoice}
                    onFileUpload={handleFileUpload}
                    {...commsProps}
                />;
      case 'team':
        return <TeamDashboard onLogout={handleLogout} {...commsProps} />;
      case 'admin':
        return <AdminDashboard onLogout={handleLogout} {...commsProps} />;
      default:
        return <LoginPage onLogin={handleLogin} />;
    }
  }

  const renderContent = () => {
    if (!loggedInProfile) {
      return <LoginPage onLogin={handleLogin} />;
    }
    return (
      <div className="min-h-screen bg-background text-text-primary flex flex-col">
        {/* Real-time Firebase Sync Status Bar */}
        <div className="bg-sidebar/80 backdrop-blur-md border-b border-card-border px-4 py-2 flex items-center justify-between text-xs text-text-secondary z-50">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-text-primary">Firebase Ativo</span>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider font-bold">Produção</span>
          </div>
          <div className="flex items-center gap-4">
            {loadingFirebase ? (
              <span className="flex items-center gap-1.5 animate-pulse text-accent">
                <Icon name="loader" className="h-3 w-3 animate-spin" />
                Sincronizando...
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Icon name="check" className="h-3 w-3" />
                Sincronizado
              </span>
            )}
            <div className="h-3 w-[1px] bg-card-border"></div>
            <span className="font-mono text-text-primary/80 bg-background px-2 py-0.5 rounded border border-card-border">
              {currentUserEmail}
            </span>
            <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">
              {loggedInProfile}
            </span>
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          {renderDashboard()}
        </div>
      </div>
    );
  }

  return (
    <DPOProvider projectArtifacts={projectArtifacts} handleArtifactsUpdate={handleArtifactsUpdate}>
      {renderContent()}
    </DPOProvider>
  );
};

export default App;
