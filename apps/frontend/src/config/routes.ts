/**
 * src/config/routes.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Mapa centralizado de todas as rotas da aplicação.
 * As páginas em src/pages/ e a navegação interna usam essas constantes.
 */

export const ROUTES = {
  LOGIN:     '/login',
  OPERATOR: {
    ROOT:       '/operator',
    DASHBOARD:  '/operator/dashboard',
    PROJECTS:   '/operator/projetos',
    PROPOSALS:  '/operator/propostas',
    CONTRACTS:  '/operator/contratos',
    INVOICES:   '/operator/faturas',
    REQUESTS:   '/operator/solicitacoes',
    MODELING:   '/operator/modelagem',
    DEVELOPMENT:'/operator/desenvolvimento',
    TEAM:       '/operator/equipe',
    COMMS:      '/operator/comunicacao',
    SETTINGS:   '/operator/configuracoes',
  },
  CLIENT: {
    ROOT:       '/client',
    DASHBOARD:  '/client/dashboard',
    PROJECTS:   '/client/projetos',
    PROPOSALS:  '/client/propostas',
    CONTRACTS:  '/client/contratos',
    INVOICES:   '/client/faturas',
    COMMS:      '/client/comunicacao',
    SETTINGS:   '/client/configuracoes',
  },
  ADMIN: {
    ROOT:      '/admin',
    DASHBOARD: '/admin/dashboard',
  },
  TEAM: {
    ROOT:      '/team',
    DASHBOARD: '/team/dashboard',
  },
} as const;
