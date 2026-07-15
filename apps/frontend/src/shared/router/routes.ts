/**
 * src/shared/router/routes.ts
 * Mapa centralizado de todas as rotas da aplicação.
 * Importado pelas páginas e pela navegação interna.
 */
export const ROUTES = {
  LOGIN: '/login',

  OPERATOR: {
    DASHBOARD:   '/operator/dashboard',
    PROJETOS:    '/operator/projetos',
    PROPOSTAS:   '/operator/propostas',
    CONTRATOS:   '/operator/contratos',
    FATURAS:     '/operator/faturas',
    SOLICITACOES:'/operator/solicitacoes',
    MODELADOR:   '/operator/modelador',
    DESENVOLVIMENTO: '/operator/desenvolvimento',
    EQUIPE:      '/operator/equipe',
    COMUNICACAO: '/operator/comunicacao',
    CONFIGURACOES:'/operator/configuracoes',
  },

  CLIENT: {
    DASHBOARD:   '/client/dashboard',
    PROJETOS:    '/client/projetos',
    PROPOSTAS:   '/client/propostas',
    CONTRATOS:   '/client/contratos',
    FATURAS:     '/client/faturas',
    COMUNICACAO: '/client/comunicacao',
    CONFIGURACOES:'/client/configuracoes',
  },

  ADMIN:  { DASHBOARD: '/admin/dashboard' },
  TEAM:   { DASHBOARD: '/team/dashboard' },
} as const;
