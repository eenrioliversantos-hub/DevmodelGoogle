<div align="center">
<img width="1200" height="475" alt="Nexus Banner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Nexus Platform — Feature-Sliced Design (FSD)

Esta plataforma de modelagem, diagramação de sistemas e cockpit de desenvolvimento foi refatorada e organizada utilizando a metodologia **Feature-Sliced Design (FSD)** para escalabilidade e robustez.

---

## 🏛️ Estrutura FSD do Projeto

O código-fonte da aplicação está estruturado sob a pasta `src/` em 6 camadas ordenadas:

- **`src/app/`**: Inicialização global, provedores (como `DPOProvider`) e roteamento principal em `App.tsx`.
- **`src/pages/`**: Composições de tela (LoginPage, OperatorDashboard, ClientDashboard, TeamDashboard, AdminDashboard).
- **`src/widgets/`**: Grandes blocos compostos reutilizáveis (e.g. `Sidebar` e `Header`).
- **`src/features/`**: Funcionalidades interativas com valor de negócio (e.g. `auth` contendo LoginForm/RegisterForm).
- **`src/entities/`**: Dados de negócio e gerenciamento de estado Zustand (user, project, proposal, contract, invoice, quote-request, message).
- **`src/shared/`**: Recursos utilitários reutilizáveis sem regras de negócio (Firebase client, generic Firestore Service, primitives, Icon e Avatar).

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org) ou [Bun](https://bun.sh) (Recomendado)

### 1. Instalar dependências
```bash
bun install
# ou
npm install
```

### 2. Configurar variáveis de ambiente
Crie um arquivo `.env` ou `.env.local` na raiz com suas credenciais do Firebase:
```env
VITE_FIREBASE_API_KEY=sua-api-key
VITE_FIREBASE_AUTH_DOMAIN=seu-auth-domain
VITE_FIREBASE_PROJECT_ID=seu-project-id
VITE_FIREBASE_STORAGE_BUCKET=seu-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=seu-sender-id
VITE_FIREBASE_APP_ID=seu-app-id
VITE_FIREBASE_DATABASE_ID=seu-custom-database-id-se-houver
```

### 3. Rodar o servidor de desenvolvimento
```bash
bun run dev
# ou
npm run dev
```
O projeto estará disponível em `http://localhost:3000`.

### 4. Build de produção
```bash
bun run build
# ou
npm run build
```
