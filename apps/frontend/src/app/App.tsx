import React, { useEffect, useState } from 'react';
import { LoginPage } from '@pages/LoginPage';
import { OperatorDashboard } from '@pages/OperatorDashboard';
import { ClientDashboard } from '@pages/ClientDashboard';
import { TeamDashboard } from '@pages/TeamDashboard';
import { AdminDashboard } from '@pages/AdminDashboard';
import { DPOProvider } from '@app/providers/DPOProvider';
import { 
    Proposal, Project, QuoteRequest, Contract, Invoice, ProjectArtifacts,
    Message, Conversation, Appointment, SupportTicket, DevTask, DevelopmentPlan
} from '@shared/types';
import { TeamMember } from '@/components/team/OperatorTeamPage';
import { useAuthStore } from '@features/auth';
import { useProjectStore } from '@entities/project';
import { useProposalStore } from '@entities/proposal';
import { useContractStore } from '@entities/contract';
import { useInvoiceStore } from '@entities/invoice';
import { useQuoteRequestStore } from '@entities/quote-request';
import { useMessageStore } from '@entities/message';
import { notificationService } from '@shared/lib/notificationService';
import { NotificationType } from '@shared/types';
import { Icon } from '@shared/ui';

// Removidos mock data estáticos

const App: React.FC = () => {
  const { user, init, logout, loading: authLoading } = useAuthStore();
  const [loadingFirebase, setLoadingFirebase] = useState(false);

  // Bind Zustand Entity Stores
  const projects = useProjectStore(s => s.items);
  const projectArtifacts = useProjectStore(s => s.artifacts);
  const updateArtifacts = useProjectStore(s => s.updateArtifacts);
  const addProject = useProjectStore(s => s.add);
  const updateProject = useProjectStore(s => s.update);

  const proposals = useProposalStore(s => s.items);
  const addProposal = useProposalStore(s => s.add);
  const updateProposal = useProposalStore(s => s.update);

  const contracts = useContractStore(s => s.items);
  const addContract = useContractStore(s => s.add);
  const updateContract = useContractStore(s => s.update);

  const invoices = useInvoiceStore(s => s.items);
  const addInvoice = useInvoiceStore(s => s.add);
  const updateInvoice = useInvoiceStore(s => s.update);

  const quoteRequests = useQuoteRequestStore(s => s.items);
  const addQuoteRequest = useQuoteRequestStore(s => s.add);
  const updateQuoteRequest = useQuoteRequestStore(s => s.update);

  const conversations = useMessageStore(s => s.conversations);
  const messages = useMessageStore(s => s.messages);
  const appointments = useMessageStore(s => s.appointments);
  const tickets = useMessageStore(s => s.tickets);
  const sendMessage = useMessageStore(s => s.sendMessage);
  const addAppointment = useMessageStore(s => s.addAppointment);
  const addTicket = useMessageStore(s => s.addTicket);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = init();
    return () => unsubscribe();
  }, [init]);

  // Load and sync database when user details change
  useEffect(() => {
    if (!user) {
      setLoadingFirebase(false);
      return;
    }

    const loadAll = async () => {
      setLoadingFirebase(true);
      try {
        await Promise.all([
          useProjectStore.getState().load(user.uid),
          useProposalStore.getState().load(user.uid),
          useContractStore.getState().load(user.uid),
          useInvoiceStore.getState().load(user.uid),
          useQuoteRequestStore.getState().load(user.uid),
          useMessageStore.getState().load(user.uid),
        ]);
      } catch (err) {
        console.error("Erro ao carregar dados do Firebase:", err);
      } finally {
        setLoadingFirebase(false);
      }
    };
    loadAll();
  }, [user]);

  // Handler adapters
  const handleLogout = async () => {
    await logout();
    useProjectStore.getState().reset();
    useProposalStore.getState().reset();
    useContractStore.getState().reset();
    useInvoiceStore.getState().reset();
    useQuoteRequestStore.getState().reset();
    useMessageStore.getState().reset();
  };

  const handleQuoteRequest = (requestData: Omit<QuoteRequest, 'id' | 'status' | 'createdAt'>) => {
    const newReq = addQuoteRequest(requestData, user?.uid ?? null);
    notificationService.create(NotificationType.ASSET_REQUESTED, {
        clientName: newReq.clientName,
        projectName: newReq.projectName,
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
    
    addProposal(newProposal, user?.uid ?? null);
    const updatedQuote = { ...quote, status: 'converted' as const };
    updateQuoteRequest(updatedQuote, user?.uid ?? null);
    
    alert(`Proposta "${newProposal.title}" criada em rascunho. Envie ao cliente pela página de Propostas.`);
  };

  const handleSendProposal = (proposalId: string) => {
    const p = proposals.find(pr => pr.id === proposalId);
    if (p) {
      const updated = { ...p, status: 'sent' as const };
      updateProposal(updated, user?.uid ?? null);
      notificationService.create(NotificationType.PROPOSAL_SENT, {
          proposalId: p.id,
          proposalTitle: p.title,
      });
      alert('Proposta enviada ao cliente!');
    }
  };

  const handleApproveProposal = (proposal: Proposal) => {
    const updatedProposal = { ...proposal, status: 'approved' as const };
    updateProposal(updatedProposal, user?.uid ?? null);
    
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
      status: 'planning', validations: [], assets: [],
    };
    addProject(newProject, user?.uid ?? null);
    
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
    addContract(newContract, user?.uid ?? null);
    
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
    addInvoice(newInvoice, user?.uid ?? null);
    
    notificationService.create(NotificationType.INVOICE_GENERATED, {
        invoiceId: newInvoice.id,
        projectName: newProject.name,
    });
    alert(`Proposta aprovada! Projeto "${newProject.name}" foi criado. Contrato e fatura inicial gerados.`);
  };

  const handleRequestValidation = (projectId: string, targetId: string, targetName: string, data: any) => {
    const p = projects.find(proj => proj.id === projectId);
    if (p) {
      const newValidation = {
          id: `VAL-${Date.now()}`,
          type: 'phase_validation' as const,
          targetId, targetName, status: 'pending' as const,
          requestedAt: new Date().toISOString(),
          data: data,
      };
      const otherValidations = p.validations.filter(v => v.targetId !== targetId);
      const updatedProject = { 
        ...p, 
        status: 'awaiting_validation' as const, 
        validations: [...otherValidations, newValidation] 
      };
      updateProject(updatedProject, user?.uid ?? null);
      notificationService.create(NotificationType.VALIDATION_REQUESTED, {
          projectName: p.name,
          phaseName: targetName,
          projectId: p.id,
          validationId: newValidation.id,
      });
      alert(`Fase "${targetName}" enviada para validação do cliente.`);
    }
  };

  const handleApproveValidation = (projectId: string, validationId: string) => {
    const p = projects.find(proj => proj.id === projectId);
    if (p) {
      const validation = p.validations.find(v => v.id === validationId);
      if (validation) {
        notificationService.create(NotificationType.VALIDATION_APPROVED, {
            projectName: p.name,
            phaseName: validation.targetName,
        });
      }
      const updatedProject = { 
        ...p, 
        status: 'in_progress' as const, 
        validations: p.validations.map(v => v.id === validationId ? { ...v, status: 'approved' as const, respondedAt: new Date().toISOString() } : v) 
      };
      updateProject(updatedProject, user?.uid ?? null);
      alert('Validação aprovada! O projeto pode prosseguir.');
    }
  };

  const handleRequestChanges = (projectId: string, validationId: string, feedback: string) => {
    const p = projects.find(proj => proj.id === projectId);
    if (p) {
      const updatedProject = { 
        ...p, 
        status: 'changes_requested' as const, 
        validations: p.validations.map(v => v.id === validationId ? {...v, status: 'changes_requested' as const, feedback, respondedAt: new Date().toISOString() } : v) 
      };
      updateProject(updatedProject, user?.uid ?? null);
      alert('Solicitação de alterações enviada.');
    }
  };

  const handleAssetSubmit = (projectId: string, assetId: string, value: string) => {
    const p = projects.find(proj => proj.id === projectId);
    if (p) {
      const asset = p.assets.find(a => a.id === assetId);
      if (asset) {
          notificationService.create(NotificationType.ASSET_SUBMITTED, {
              assetLabel: asset.label,
              projectName: p.name,
          });
      }
      const updatedProject = { 
        ...p, 
        assets: p.assets.map(a => a.id === assetId ? { ...a, status: 'submitted' as const, value: value, submittedAt: new Date().toISOString() } : a) 
      };
      updateProject(updatedProject, user?.uid ?? null);
      alert('Ativo enviado com sucesso!');
    }
  };

  const handleFileUpload = (projectId: string, file: File, description: string) => {
    const p = projects.find(proj => proj.id === projectId);
    if (p) {
      const newAsset = {
          id: `asset-${Date.now()}`,
          label: description || file.name,
          type: 'file' as const,
          status: 'submitted' as const,
          fileName: file.name,
          submittedAt: new Date().toISOString(),
          sender: user?.role === 'client' ? 'client' as const : 'operator' as const,
          submittedBy: user?.role === 'client' ? 'João Silva (Cliente)' : 'Carlos Silva (Operador)',
          size: file.size,
      };
      const updatedProject = { ...p, assets: [...p.assets, newAsset] };
      updateProject(updatedProject, user?.uid ?? null);
      alert(`Arquivo "${file.name}" enviado com sucesso!`);
    }
  };

  const handleSendFinalProduct = (projectId: string, message: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const updatedProject = { ...project, status: 'awaiting_delivery_approval' as const };
    updateProject(updatedProject, user?.uid ?? null);
    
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
    updateProject(updatedProject, user?.uid ?? null);
    alert('Entrega aprovada! O projeto foi concluído.');
  };

  const handleRequestDeliveryChanges = (projectId: string, feedback: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    const updatedProject = { ...project, status: 'changes_requested' as const };
    updateProject(updatedProject, user?.uid ?? null);

    notificationService.create(NotificationType.DELIVERY_CHANGES_REQUESTED, {
        projectName: project.name,
        projectId: projectId,
        feedback: feedback,
    });
    alert('Solicitação de alterações enviada.');
  };

  const handleSignContract = (contractId: string) => {
    const c = contracts.find(con => con.id === contractId);
    if (c) {
      const updated = { ...c, status: 'signed' as const, signedAt: new Date().toISOString() };
      updateContract(updated, user?.uid ?? null);
      notificationService.create(NotificationType.CONTRACT_SIGNED, {
          contractTitle: c.title,
          clientName: c.clientName,
      });
      alert('Contrato assinado!');
    }
  };

  const handlePayInvoice = (invoiceId: string) => {
    const i = invoices.find(inv => inv.id === invoiceId);
    if (i) {
      const updated = { ...i, status: 'paid' as const };
      updateInvoice(updated, user?.uid ?? null);
      alert('Pagamento realizado!');
    }
  };

  const handleMarkInvoiceAsPaid = (invoiceId: string) => {
    const i = invoices.find(inv => inv.id === invoiceId);
    if (i) {
      const updated = { ...i, status: 'paid' as const };
      updateInvoice(updated, user?.uid ?? null);
      alert('Fatura marcada como paga.');
    }
  };

  const handleStartConstruction = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    const updatedProject = { ...project, status: 'in_progress' as const };
    updateProject(updatedProject, user?.uid ?? null);
  };

  const handleCommitChanges = (projectId: string, taskId: string, message: string) => {
    const existing = projectArtifacts[projectId]?.commitHistory || [];
    updateArtifacts(projectId, {
        commitHistory: [
            ...existing,
            { hash: (Math.random() + 1).toString(36).substring(7), message, author: 'Operador', date: new Date().toISOString() }
        ]
    }, user?.uid ?? null);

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
      updateArtifacts(projectId, { developmentPlan: newPlan }, user?.uid ?? null);
    }
  };

  const commsProps = {
      conversations,
      messages,
      appointments,
      tickets,
      knowledgeBase: [],
      teamMembers: [],
      clients: [],
      onSendMessage: (cId: string, text: string) => sendMessage(cId, text, user?.uid ?? null),
      onScheduleAppointment: (data: Omit<Appointment, 'id'>) => addAppointment(data, user?.uid ?? null),
      onCreateTicket: (data: any) => addTicket(data, user?.uid ?? null),
  };

  const renderDashboard = () => {
    if (!user) return <LoginPage />;

    switch (user.role) {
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
                    onArtifactsUpdate={(pid, updates) => updateArtifacts(pid, updates, user.uid)}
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
        return <LoginPage />;
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Icon name="loader" className="h-10 w-10 text-accent animate-spin mb-3" />
        <p className="text-sm text-text-secondary">Carregando Nexus Platform...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <DPOProvider projectArtifacts={projectArtifacts} handleArtifactsUpdate={(pid, updates) => updateArtifacts(pid, updates, user.uid)}>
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
              {user.email || 'Convidado'}
            </span>
            <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">
              {user.role}
            </span>
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          {renderDashboard()}
        </div>
      </div>
    </DPOProvider>
  );
};

export default App;
