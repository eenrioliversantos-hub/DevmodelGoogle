
import { SystemTemplate, UserProfile } from '../types';

export const blogTemplate: SystemTemplate = {
  id: "simple-blog",
  name: "📝 Blog Pessoal Simples",
  description: "Uma estrutura clássica de blog com posts, categorias e comentários. Ideal para portfólios e publicações.",
  icon: "📝",
  category: "publishing",
  complexity: "low",
  estimatedDuration: "2-4 semanas",
  tags: ["Blog", "Conteúdo", "CMS", "Next.js", "Markdown"],
  systemOverview: {
    objective: "Criar um blog rápido e otimizado para SEO para publicar artigos e tutoriais.",
    targetUsers: "Escritores, Desenvolvedores, Criadores de Conteúdo",
    systemType: "web",
    mainFeatures: ["Publicação de posts com Markdown", "Sistema de categorias e tags", "Comentários em posts", "Busca de conteúdo", "Design responsivo"],
    nonFunctionalRequirements: ["Carregamento rápido (Lighthouse > 95)", "SEO otimizado", "Fácil de publicar"],
    projectScope: "small",
    name: "Blog Pessoal Simples",
    teamSize: 1,
  },
  storytelling: { context: "", problem: "", solution: "", benefits: "" },
  userProfiles: [
    { id: 'template-blog-admin', name: "Administrador do Blog", description: "Gerencia todo o ciclo de vida dos posts, gerencia categorias, modera comentários e audita tráfego.", permissions: ["posts.all", "categories.all", "comments.moderate", "settings.write"], features: ["Editor Rich Text (Markdown)", "Moderação em Lote de Comentários", "Painel SEO e Analytics Integrado"], priority: 'high' },
    { id: 'template-blog-visitor', name: "Leitor / Visitante", description: "Navega e lê artigos publicados, filtra conteúdo por tags e interage deixando comentários.", permissions: ["posts.read", "comments.write"], features: ["Filtro de busca e categorias", "Sistema de Comentários Dinâmicos", "Feed RSS e Newsletters"], priority: 'medium' },
  ],
  entities: [
    {
      id: "post",
      name: "Artigo (Post)",
      description: "Representa uma publicação de conteúdo textual, imagens e metadados no blog.",
      fields: [
        { id: "post-title", name: "title", type: "string", required: true, description: "Título amigável e atraente do artigo." },
        { id: "post-slug", name: "slug", type: "string", required: true, description: "Identificador amigável para URL (Ex: meu-artigo-tecnico)." },
        { id: "post-content", name: "content", type: "text", required: true, description: "Corpo do texto principal no formato Markdown." },
        { id: "post-publishedAt", name: "publishedAt", type: "date", required: false, description: "Data e hora em que o post foi publicado." },
        { id: "post-authorId", name: "authorId", type: "foreign_key", required: true, description: "ID único do usuário autor do post." },
      ],
      relationships: [
        { type: "N:1", targetEntity: "Usuario", description: "O artigo foi escrito por um autor específico." },
        { type: "N:N", targetEntity: "Category", description: "Um artigo pode ser classificado sob uma ou mais categorias." },
      ],
    },
    {
      id: "category",
      name: "Categoria",
      description: "Agrupamento temático de posts de blog para facilitar a navegação do usuário.",
      fields: [
        { id: "cat-name", name: "name", type: "string", required: true, description: "Nome visível da categoria (Ex: Programação, Design)." },
        { id: "cat-slug", name: "slug", type: "string", required: true, description: "URL simplificada da categoria." },
      ],
      relationships: [
        { type: "N:N", targetEntity: "Artigo (Post)", description: "Uma categoria contém múltiplos artigos associados." }
      ],
    },
     {
      id: "comment",
      name: "Comentário",
      description: "Opiniões e interações deixadas pelos leitores ao final de cada artigo publicado.",
      fields: [
        { id: "comm-content", name: "content", type: "text", required: true, description: "Texto do comentário submetido." },
        { id: "comm-authorName", name: "authorName", type: "string", required: true, description: "Nome informado pelo leitor." },
        { id: "comm-postId", name: "postId", type: "foreign_key", required: true, description: "Referência do post onde o comentário foi inserido." },
      ],
      relationships: [
        { type: "N:1", targetEntity: "Artigo (Post)", description: "O comentário pertence a uma publicação específica." }
      ],
    },
  ],
  useCases: [],
  technologyStack: {
    frontend: ["Next.js", "Tailwind CSS", "React Markdown"],
    backend: ["Next.js App Router (API Routes)"],
    database: ["PostgreSQL (Supabase)"],
    devops: ["Vercel Deployment"],
  },
};

export const projectManagementTemplate: SystemTemplate = {
  id: "project-management-tool",
  name: "🔨 Ferramenta de Gestão de Projetos",
  description: "Um sistema estilo Trello/Jira para gerenciar projetos, quadros, colunas e tarefas.",
  icon: "🔨",
  category: "productivity",
  complexity: "medium",
  estimatedDuration: "6-10 semanas",
  tags: ["Kanban", "Produtividade", "Gestão", "React", "Real-time"],
  systemOverview: {
    objective: "Organizar o fluxo de trabalho de equipes ágeis através de quadros Kanban interativos.",
    targetUsers: "Gerentes de Projeto, Desenvolvedores, Designers",
    systemType: "web",
    mainFeatures: ["Criação de múltiplos projetos e quadros", "Colunas customizáveis", "Tarefas com drag-and-drop", "Atribuição de responsáveis", "Prazos e etiquetas"],
    nonFunctionalRequirements: ["Atualizações em tempo real", "Interface intuitiva", "Histórico de atividades"],
    projectScope: "medium",
    name: "Ferramenta de Gestão de Projetos",
    teamSize: 3,
  },
  storytelling: { context: "", problem: "", solution: "", benefits: "" },
  userProfiles: [
    { id: 'template-pm-admin', name: "Gerente de Projetos (Admin)", description: "Cria projetos, gerencia orçamentos de horas, convida e distribui membros e define fluxos Kanban customizados.", permissions: ["project.all", "member.invite", "workflow.configure", "reports.read"], features: ["Dashboard Executivo de Produtividade", "Configuração de Quadros de Times", "Visualizador de Gantt Integrado"], priority: 'high' },
    { id: 'template-pm-member', name: "Membro de Equipe", description: "Colabora na execução das tarefas cotidianas, realiza movimentações Kanban via drag-and-drop, anexa links e posta comentários.", permissions: ["task.create", "task.move", "comment.create"], features: ["Quadro Kanban Interativo", "Notificações em Tempo Real", "Histórico de Atividades Recentes"], priority: 'medium' },
  ],
  entities: [
    {
      id: "pm-project",
      name: "Projeto (Project)",
      description: "Representa um projeto organizacional de alto nível contendo escopo, prazos e equipe.",
      fields: [
        { id: "proj-id", name: "id", type: "UUID", required: true, description: "ID único universal do projeto." },
        { id: "proj-name", name: "name", type: "string", required: true, description: "Nome visível do projeto." },
        { id: "proj-desc", name: "description", type: "text", required: false, description: "Breve descrição do escopo ou objetivos do projeto." }
      ],
      relationships: [
        { type: "1:N", targetEntity: "Quadro (Board)", description: "Um projeto organizacional pode abrigar diversos quadros de trabalho." }
      ]
    },
    {
      id: "pm-board",
      name: "Quadro (Board)",
      description: "Um quadro Kanban ou Scrum específico para gestão visual das tarefas de um projeto.",
      fields: [
        { id: "board-id", name: "id", type: "UUID", required: true, description: "ID identificador único." },
        { id: "board-name", name: "name", type: "string", required: true, description: "Nome do quadro Kanban (Ex: Desenvolvimento Sprint 1)." },
        { id: "board-projectId", name: "projectId", type: "foreign_key", required: true, description: "Vínculo de chave estrangeira com o projeto pai." }
      ],
      relationships: [
        { type: "N:1", targetEntity: "Projeto (Project)", description: "O quadro Kanban pertence obrigatoriamente a um projeto." },
        { type: "1:N", targetEntity: "Coluna (Column)", description: "O quadro é estruturado por diversas colunas de status ordenadas." }
      ]
    },
    {
      id: "pm-column",
      name: "Coluna (Column)",
      description: "Uma raia ou estágio de status dentro de um quadro Kanban (Ex: A Fazer, Em Progresso, Homologação).",
      fields: [
        { id: "col-id", name: "id", type: "UUID", required: true, description: "ID único da coluna." },
        { id: "col-title", name: "title", type: "string", required: true, description: "Título de status visível no topo da coluna." },
        { id: "col-boardId", name: "boardId", type: "foreign_key", required: true, description: "Id de relacionamento com o quadro visual." },
        { id: "col-order", name: "order", type: "number", required: true, description: "Posição numérica de ordenação horizontal da coluna." }
      ],
      relationships: [
        { type: "N:1", targetEntity: "Quadro (Board)", description: "A coluna de progresso está associada a um quadro de atividades." },
        { type: "1:N", targetEntity: "Tarefa (Task)", description: "A coluna agrupa as tarefas que compartilham o mesmo estágio de entrega." }
      ]
    },
    {
      id: "pm-task",
      name: "Tarefa (Task)",
      description: "Um cartão de atividade específico a ser executado, contendo responsáveis, descrição e status.",
      fields: [
        { id: "task-id", name: "id", type: "UUID", required: true, description: "ID do cartão de tarefa." },
        { id: "task-title", name: "title", type: "string", required: true, description: "Título breve da ação requerida." },
        { id: "task-desc", name: "description", type: "text", required: false, description: "Instruções completas e critérios de aceitação." },
        { id: "task-columnId", name: "columnId", type: "foreign_key", required: true, description: "Id de alocação de status da tarefa." }
      ],
      relationships: [
        { type: "N:1", targetEntity: "Coluna (Column)", description: "A tarefa reside em uma única coluna por vez correspondente ao seu progresso." }
      ]
    },
  ],
  useCases: [],
  technologyStack: {
    frontend: ["React (Vite)", "Tailwind CSS"],
    backend: ["Node.js (Express)"],
    database: ["PostgreSQL"],
    devops: ["Docker", "Vercel"],
  },
};

export const ecommerceMultivendorTemplate: SystemTemplate = {
  id: "ecommerce-multivendor-advanced",
  name: "🏪 Marketplace Multvendedor Avançado",
  description:
    "Plataforma completa de e-commerce multvendedor com IA, microserviços, sistema financeiro avançado e logística inteligente.",
  icon: "🏪",
  category: "ecommerce",
  complexity: "high",
  estimatedDuration: "16-24 semanas",
  tags: ["E-commerce", "Marketplace", "IA", "Microserviços", "Fintech"],
  systemOverview: {
    objective:
      "Criar uma plataforma de marketplace multvendedor de alta complexidade que integre inteligência artificial, sistema financeiro avançado, logística inteligente e experiência omnichannel.",
    targetUsers:
      "Vendedores (PMEs e grandes empresas), Compradores (B2B e B2C), Administradores da plataforma, Operadores logísticos",
    systemType: "web",
    mainFeatures: [
      "🤖 IA para recomendações e detecção de fraudes",
      "💳 Gateway de pagamentos com split automático",
      "📦 Sistema logístico inteligente",
      "💬 Chat em tempo real",
      "📊 Analytics avançados com BI integrado",
    ],
    nonFunctionalRequirements: [
      "Suporte a 100.000+ usuários simultâneos",
      "Tempo de resposta < 200ms",
      "Disponibilidade 99.9%",
    ],
    projectScope: "large",
    name: "Marketplace Multvendedor Avançado",
    teamSize: 15,
  },
  storytelling: {
    context:
      "Uma empresa de tecnologia quer criar o próximo grande marketplace do Brasil, competindo com grandes players.",
    problem:
      "Os marketplaces atuais têm limitações em personalização, taxas altas para vendedores e experiência fragmentada.",
    solution:
      "Marketplace de nova geração com IA, sistema financeiro próprio e logística inteligente.",
    benefits:
      "Taxas competitivas, IA para aumentar vendas, logística otimizada e experiência unificada.",
  },
  userProfiles: [
    { id: 'template-ecom-superadmin', name: "Super Administrador", description: "Acesso administrativo irrestrito à plataforma global, comissionamento, controle de taxas, moderação de novos lojistas e auditoria de logs.", permissions: ["all", "moderation.write", "rates.adjust", "logs.read"], features: ["Painel de Gestão Consolidada", "Moderação de Lojistas", "Auditoria Geral de Logs de Segurança"], priority: 'high' },
    { id: 'template-ecom-enterprise', name: "Vendedor Enterprise", description: "Grandes lojistas e marcas com faturamento massivo. Acesso a relatórios de BI, faturamento em lote, permissões multiusuário e integração de APIs.", permissions: ["catalog.write", "orders.all", "api.integrate", "payout.request"], features: ["Integração de APIs / ERPs Externos", "BI de Vendas Avançado", "Gerenciamento Multiusuário de Atendimento"], priority: 'high' },
    { id: 'template-ecom-sme', name: "Vendedor PME", description: "Pequenos e médios negócios cadastrados no marketplace. Interface simplificada para gestão manual de estoque, precificação básica e extrato de repasses.", permissions: ["catalog.write", "orders.all", "payout.request"], features: ["Gestão Simplificada de Produtos", "Controle Manual de Estoque", "Extrato Financeiro de Repasses"], priority: 'medium' },
    { id: 'template-ecom-b2c', name: "Comprador B2C", description: "Consumidor final. Experiência altamente otimizada com busca inteligente por IA, recomendações personalizadas, carteira integrada e rastreio de pacotes.", permissions: ["catalog.view", "order.create", "review.write"], features: ["Motor de Busca Inteligente (IA)", "Rastreamento Integrado de Encomendas", "Carteira e Cupons Recomendados"], priority: 'medium' },
    { id: 'template-ecom-b2b', name: "Comprador B2B (Corporativo)", description: "Compradores com CNPJ. Faturamento faturado direto, negociação em lote, descontos volumétricos automáticos e múltiplos subperfis de compras corporativas.", permissions: ["catalog.view", "order.create", "quote.request", "tax.invoice"], features: ["Portal de Cotações em Lote", "Faturamento Direto por Boleto", "Gestão de Centro de Custo da Empresa"], priority: 'medium' },
  ],
  entities: [
    {
      id: "ecom-user",
      name: "Usuário (User)",
      description: "Representa a conta principal de autenticação e acesso de qualquer ator da plataforma.",
      fields: [
        { id: "user-id", name: "id", type: "UUID", required: true, description: "ID único identificador do usuário." },
        { id: "user-email", name: "email", type: "string", required: true, description: "E-mail de acesso e recebimento de notas." },
        { id: "user-password", name: "senha", type: "string", required: true, description: "Hash da senha criptografada de acesso." },
        { id: "user-name", name: "nome", type: "string", required: true, description: "Nome completo do consumidor ou Razão Social." },
        { id: "user-type", name: "tipo", type: "enum", required: true, description: "Função organizacional (ADMIN, VENDEDOR, COMPRADOR)." },
      ],
      relationships: [
        { type: "1:1", targetEntity: "Vendedor", description: "Se a conta for de lojista, possui um perfil de vendedor associado." },
        { type: "1:N", targetEntity: "Pedido", description: "O usuário comprador pode emitir múltiplos pedidos de compra." }
      ],
    },
    {
      id: "ecom-vendor",
      name: "Vendedor (Vendor)",
      description: "Representa o estabelecimento comercial, loja ou lojista cadastrado no marketplace.",
      fields: [
        { id: "vendor-id", name: "id", type: "UUID", required: true, description: "ID único do lojista." },
        { id: "vendor-userId", name: "usuarioId", type: "foreign_key", required: true, description: "Chave estrangeira apontando para o usuário proprietário." },
        { id: "vendor-tradeName", name: "nomeFantasia", type: "string", required: true, description: "Nome visível da loja no marketplace." },
        { id: "vendor-taxId", name: "cnpj", type: "string", required: false, description: "Registro tributário CNPJ nacional para faturamento." },
        { id: "vendor-rating", name: "avaliacaoMedia", type: "number", required: true, description: "Média aritmética das notas dadas por clientes." },
      ],
      relationships: [
        { type: "N:1", targetEntity: "Usuário (User)", description: "O perfil de vendedor depende de uma credencial de usuário para logar." },
        { type: "1:N", targetEntity: "Produto", description: "O lojista expõe diversos produtos sob o seu catálogo no marketplace." }
      ],
    },
    {
      id: "ecom-product",
      name: "Produto (Product)",
      description: "Representa as especificações, preço e estoque de um item do catálogo à venda no marketplace.",
      fields: [
        { id: "prod-id", name: "id", type: "UUID", required: true, description: "ID identificador único do produto." },
        { id: "prod-vendorId", name: "vendedorId", type: "foreign_key", required: true, description: "Dono do produto responsável pela entrega e estoque." },
        { id: "prod-name", name: "nome", type: "string", required: true, description: "Nome descritivo amigável do produto." },
        { id: "prod-price", name: "preco", type: "number", required: true, description: "Preço de venda atual em Reais." },
        { id: "prod-stock", name: "estoque", type: "number", required: true, description: "Unidades físicas disponíveis em estoque na loja." },
      ],
      relationships: [
        { type: "N:1", targetEntity: "Vendedor (Vendor)", description: "O produto pertence ao catálogo e estoque de um lojista específico." }
      ],
    },
    {
      id: "ecom-order",
      name: "Pedido (Order)",
      description: "Representa a transação comercial de compra consolidando os itens, comprador e valor final.",
      fields: [
        { id: "order-id", name: "id", type: "UUID", required: true, description: "ID identificador único da transação." },
        { id: "order-buyerId", name: "compradorId", type: "foreign_key", required: true, description: "ID do usuário comprador que realizou o checkout." },
        { id: "order-total", name: "valorTotal", type: "number", required: true, description: "Valor financeiro consolidado do pedido." },
        { id: "order-status", name: "status", type: "enum", required: true, description: "Estado do ciclo do pedido (PAGO, SEPARACAO, ENVIADO, CONCLUIDO)." },
      ],
      relationships: [
        { type: "N:1", targetEntity: "Usuário (User)", description: "O pedido está vinculado à conta de login do comprador." },
        { type: "1:1", targetEntity: "Pagamento", description: "O faturamento do pedido gera exatamente uma fatura de pagamento." }
      ],
    },
    {
      id: "ecom-payment",
      name: "Pagamento (Payment)",
      description: "Representa os dados do faturamento financeiro e status da transação junto ao gateway com split.",
      fields: [
        { id: "pay-id", name: "id", type: "UUID", required: true, description: "ID identificador do faturamento de gateway." },
        { id: "pay-orderId", name: "pedidoId", type: "foreign_key", required: true, description: "Chave estrangeira apontando para o pedido faturado." },
        { id: "pay-amount", name: "valor", type: "number", required: true, description: "Valor monetário líquido cobrado." },
        { id: "pay-status", name: "status", type: "enum", required: true, description: "Estado retornado pelo gateway (PROCESSANDO, APROVADO, ESTORNADO)." },
      ],
      relationships: [
        { type: "1:1", targetEntity: "Pedido (Order)", description: "A transação de pagamento está ligada diretamente à quitação de um pedido." }
      ],
    },
  ],
  useCases: [],
  technologyStack: {
    frontend: ["Next.js", "React Native", "TypeScript"],
    backend: ["Node.js", "Java Spring Boot", "Python FastAPI", "Go"],
    database: ["PostgreSQL", "MongoDB", "Redis", "Elasticsearch"],
    devops: ["Docker", "Kubernetes", "AWS EKS", "Terraform"],
  },
};


export const ALL_TEMPLATES: SystemTemplate[] = [
    ecommerceMultivendorTemplate,
    projectManagementTemplate,
    blogTemplate,
];
