# Documento de Especificação Técnica e de Negócio: Nexus Platform

Este documento serve como a **Bússola de Engenharia** para desmontar a aplicação atual e remontá-la do zero. Ele descreve a arquitetura de negócios, requisitos de produto, diagramas de arquitetura, fluxogramas de dados, mapeamento de arquivos e a modelagem do banco de dados de maneira minuciosa.

---

## 1. BRD (Business Requirements Document)

### 1.1 Visão Geral e Proposta de Valor
A **Fábrica de Software Nexus** é uma plataforma SaaS (Software as a Service) projetada para otimizar e automatizar o relacionamento comercial e operacional entre uma agência de tecnologia e seus clientes. A plataforma centraliza a jornada do cliente, desde a captura do lead comercial até o acompanhamento diário das sprints e entrega do software.

### 1.2 Objetivos de Negócio
- **Reduzir o Overhead Comercial:** Automatizar a transição entre orçamento aprovado, contrato assinado e faturamento.
- **Transparência Operacional:** Permitir que o cliente acompanhe em tempo real o andamento de suas tarefas técnico-operacionais (Kanban, Sprints) sem necessidade de reuniões diárias.
- **Centralização de Ativos (Assets):** Evitar dispersão de credenciais de produção e chaves de APIs em canais de chat inseguros (WhatsApp/Slack).

### 1.3 Perfis de Usuário (Atores)

```mermaid
graph TD
    Client[Cliente] -->|Pede Orçamento / Assina Contrato / Envia Assets| Platform((Plataforma Nexus))
    Operator[Operador Comercial] -->|Gera Proposta e Contrato / Valida Assets| Platform
    Team[Desenvolvedor / PM] -->|Gerencia Sprints / Atualiza Kanban| Platform
    Admin[Administrador] -->|Aprova Finanças / Gerencia Contas| Platform
```

---

## 2. PRD (Product Requirements Document)

### 2.1 Requisitos Funcionais por Módulo

#### Módulo 1: Autenticação & Perfis (Auth)
- **RF1.1:** O usuário deve poder se autenticar via E-mail/Senha ou Google OAuth.
- **RF1.2:** Controle de Acesso Baseado em Papel (RBAC): O sistema deve redirecionar o usuário para o dashboard apropriado baseado na sua claim de `role` (`client`, `operator`, `team`, `admin`).
- **RF1.3:** Criação automática de perfil no banco de dados no primeiro login (Sync/Verify).

#### Módulo 2: Comercial & Contratos (CRM)
- **RF2.1:** Captação de solicitações de orçamento (`Quote Requests`) com escopo inicial, orçamento estimado e tecnologias desejadas.
- **RF2.2:** Conversão de orçamento em proposta comercial (`Proposals`) com detalhamento de sprints, prazos, valor final e cronograma de desembolso.
- **RF2.3:** Assinatura eletrônica de contratos (`Contracts`) com registro de data/hora (Timestamp) do aceite.

#### Módulo 3: Operação & Entrega (Project Management)
- **RF3.1:** Geração automática do espaço do projeto (`Project`) assim que o contrato associado for marcado como `signed`.
- **RF3.2:** Criação de `Development Plans` que detalham a arquitetura do sistema, casos de uso mapeados e modelo de dados.
- **RF3.3:** Gestão de Sprints e Quadro Kanban interativo com tarefas (`DevTasks`) de arrastar e soltar.

#### Módulo 4: Financeiro (Invoices)
- **RF4.1:** Geração de faturas (`Invoices`) automáticas com status `pending`, `paid` e `overdue`.

#### Módulo 5: Comunicação & Atendimento
- **RF5.1:** Chat em tempo real entre o cliente e a equipe do projeto.
- **RF5.2:** Central de Notificações com redirecionamento de ação (`CTA`) baseado no tipo do evento (Ex: clicar na notificação de contrato leva diretamente à tela de assinatura).

---

## 3. Arquitetura do Sistema

### 3.1 Diagrama de Arquitetura de Componentes

```mermaid
graph LR
    subgraph Frontend [Aplicativo React]
        UI[Páginas e Componentes] --> Zustand[Zustand Stores]
        Zustand --> Auth[Firebase Auth]
        Zustand --> API[Serviço de API Local]
    end

    subgraph Backend [Servidor Express]
        API --> Routes[Rotas Express]
        Routes --> MW[Middleware Firebase Admin]
        MW --> Controllers[Controllers de Módulo]
    end

    subgraph BancoDeDados [Firebase / Firestore]
        Controllers --> DB[Firestore NoSQL]
        Auth --> AuthDB[Firebase Auth Users]
    end
```

### 3.2 O "Caos" do Código Atual (Débito Técnico Identificado)
Ao analisar os arquivos, identificamos uma **migração de arquitetura inacabada**:
1. **Pastas Duplicadas:** O sistema possui recursos em português e inglês misturados (Ex: `features/contracts` vazia contra `features/contratos` com código ativo; `features/projects` vazia contra `features/projetos` ativa).
2. **FSD Quebrado:** O FSD (Feature-Sliced Design) na pasta `src` está vazio de componentes visuais reais porque a maioria das telas e componentes estão na pasta legada `apps/frontend/components` (fora de `src`).

> [!WARNING]
> **Para remontar do zero:** Toda essa estrutura híbrida deve ser descartada e unificada em uma nomenclatura 100% em inglês e estruturada de maneira limpa.

---

## 4. Mapa das Pastas (Estrutura Atual vs. Proposta Clean)

### 4.1 Estrutura Recomendada para a Remontagem (100% Clean)
Abaixo está a árvore exata de arquivos que você deve criar para reconstruir o sistema sem débitos técnicos:

```
nexus-monorepo/
├── package.json                         ← Gerenciador de workspaces (yarn/npm workspaces)
├── firestore.rules                      ← Regras de segurança de dados do Firebase
├── apps/
│   ├── backend/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── app.ts                   ← Inicializador principal e middlewares
│   │       ├── shared/
│   │       │   ├── database/db.ts       ← Adaptador do Firestore / Memória
│   │       │   └── api/firebase-admin.ts← Inicializador do Firebase Admin SDK
│   │       └── modules/                 ← APIs divididas por contexto
│   │           ├── auth/                ← Rota unificada /verify e perfis
│   │           ├── projects/            ← CRUD de projetos e artefatos
│   │           └── proposals/           ← CRM e propostas comerciais
│   │
│   └── frontend/
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── index.html
│       └── src/
│           ├── app/
│           │   ├── App.tsx              ← Ponto de entrada, roteamento global e guards
│           │   └── main.tsx             ← Renderização React 19
│           ├── pages/                   ← Apenas montam blocos (Páginas Vazias)
│           │   ├── login/
│           │   ├── dashboard/admin/
│           │   ├── dashboard/client/
│           │   ├── dashboard/operator/
│           │   └── dashboard/team/
│           ├── widgets/                 ← Blocos maiores reutilizáveis
│           │   ├── sidebar/             ← Menu lateral dinâmico por perfil
│           │   ├── header/              ← Header de notificações e perfil
│           │   └── chat/                ← Caixa de mensagens do projeto
│           ├── features/                ← Ações e formulários
│           │   ├── auth/                ← Forms de login, registro, Google Auth
│           │   ├── project-management/  ← Criação e edição de tarefas (Kanban)
│           │   ├── crm/                 ← Geração de propostas e aprovações
│           │   └── billing/             ← Emissão e liquidação de faturas
│           ├── entities/                ← Gerenciadores de estado (Zustand Stores)
│           │   ├── user/model/store.ts
│           │   ├── project/model/store.ts
│           │   ├── proposal/model/store.ts
│           │   ├── contract/model/store.ts
│           │   ├── invoice/model/store.ts
│           │   └── message/model/store.ts
│           └── shared/                  ← Utilitários sem regra de negócio (puros)
│               ├── ui/                  ← Componentes atômicos (Button, Input, Card)
│               ├── api/firebase.ts      ← Inicialização do Firebase Client
│               └── types/index.ts       ← Tipagens compartilhadas e interfaces globais
```

---

## 5. Estrutura de Dados (Database Schema)

Os dados estão estruturados de forma documental no Firestore. Para isolamento de clientes em desenvolvimento local, a aplicação cria subcoleções ou sufixos utilizando o `userId` do usuário autenticado.

### 5.1 Coleção: `users`
Salva informações do perfil de acesso de cada usuário.
```json
{
  "uid": "USER-ID-STRING",
  "email": "user@example.com",
  "displayName": "João Silva",
  "role": "operator", // 'client' | 'operator' | 'team' | 'admin'
  "createdAt": "2026-07-15T02:44:12Z"
}
```

### 5.2 Coleção: `projects_{userId}`
Lista de projetos gerenciados por aquele escopo de usuário.
```json
{
  "id": "PROJ-1720000000",
  "name": "E-Commerce Nexus",
  "description": "Desenvolvimento de plataforma de vendas de alta performance.",
  "projectScope": "client",
  "priority": "high",
  "startDate": "2026-07-20",
  "endDate": "2026-10-20",
  "budget": "50000.00",
  "status": "in_progress", // 'draft' | 'in_progress' | 'completed'
  "teamMembers": ["TEAM-UID-1", "TEAM-UID-2"],
  "technologies": ["React", "NodeJS", "TailwindCSS"],
  "assets": [
    {
      "id": "ASSET-1",
      "label": "Servidor AWS",
      "type": "credentials",
      "status": "submitted",
      "value": "host: test.com, user: admin...",
      "submittedBy": "CLIENT-UID",
      "submittedAt": "2026-07-15T02:50:00Z"
    }
  ]
}
```

### 5.3 Coleção: `proposals_{userId}`
```json
{
  "id": "PROP-1720000000",
  "clientId": "CLIENT-UID",
  "clientName": "Empresa X",
  "title": "Desenvolvimento do App Mobile",
  "description": "Construção de App Android/iOS usando React Native",
  "status": "sent", // 'draft' | 'sent' | 'approved' | 'rejected'
  "budget": 35000,
  "deadline": "2026-11-15",
  "scopeDetails": {
    "complexity": "Medium",
    "estimatedHours": 180,
    "timeline": "3 meses",
    "valueProposition": "Aplicativo nativo fluido com push notifications."
  }
}
```

---

## 6. Fluxos de Dados (User Flows & Dataflows)

### 6.1 Do Lead Comercial à Engenharia de Software
Este diagrama descreve como uma entidade de dados se transforma ao longo do fluxo de negócios:

```mermaid
sequenceDiagram
    autonumber
    actor Cliente
    actor Operador
    actor Desenvolvedor

    Cliente->>Backend: Envia Solicitação de Orçamento (QuoteRequest)
    Operador->>Backend: Analisa orçamento e cria Proposta Comercial (Proposal)
    Cliente->>Backend: Avalia e clica em Aprovar Proposta
    Operador->>Backend: Emite Contrato (Contract) baseado na Proposta
    Cliente->>Backend: Assina Contrato Digitalmente
    Note over Backend: Trigger: Gera Projeto & Primeira Fatura (Invoice)
    Desenvolvedor->>Backend: Cria Plano de Desenvolvimento (DevelopmentPlan) e inicia Sprints
```

---

## 7. Use Cases Detalhados

### Caso de Uso 1: Fluxo de Assinatura de Contrato
- **Atores:** Cliente (Ator Principal) e Operador (Ator Secundário).
- **Pré-condições:** O Contrato deve estar com status `pending`.
- **Fluxo Principal:**
  1. O Cliente acessa o `ClientDashboard`.
  2. Clica na aba "Contratos".
  3. Visualiza os termos jurídicos e o valor associado ao projeto.
  4. Clica em "Assinar Contrato".
  5. O Frontend dispara uma requisição `PUT /api/contracts/:id` enviando o payload `{ status: 'signed', signedAt: ISODate }`.
  6. O Backend atualiza o banco de dados e gera o objeto `Project` contendo o ID do contrato assinado.
  7. Uma notificação do sistema é gerada alertando o Operador e a Equipe sobre a assinatura.

---

## 8. Guia Passo-a-Passo de Reconstrução do Zero

Siga esta sequência estrita para reconstruir a plataforma eliminando o código duplicado:

1. **Setup Inicial da Workspace:**
   - Crie o repositório base com `npm init` e configure o `package.json` para workspaces do frontend e backend.
2. **Configuração de Banco e Credenciais (Firebase):**
   - Inicialize o Firebase no console do Google.
   - Configure o `.env` do backend com as variáveis `FIREBASE_SERVICE_ACCOUNT` (para uso com `firebase-admin`).
3. **Reconstrução das Zustand Stores (Frontend/src/entities):**
   - Escreva as Stores primeiro, definindo o gerenciamento de estado isolado por domínio (`user`, `project`, `proposal`, `invoice`).
4. **Implementação do Backend unificado:**
   - Crie os controladores com lógica robusta que utilizam a chave `verify` unificada para logins.
5. **Desenvolvimento da Interface (Frontend/src/features & widgets):**
   - Transfira as lógicas que estão dentro de `apps/frontend/components` diretamente para `src/features/` e `src/widgets/` mantendo nomes puramente em inglês.
6. **Polimento e Testes:**
   - Faça testes E2E básicos de fluxo comercial (do Orçamento ao Projeto).
