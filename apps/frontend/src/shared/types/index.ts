/**
 * src/shared/types/index.ts
 * Tipos e interfaces GLOBAIS — usados por múltiplas features.
 * Tipos exclusivos de uma feature ficam no [feature].types.ts da própria feature.
 */

// Re-exporta todos os tipos do types.ts raiz para centralizar os imports
export * from '../../../types';

// Tipo de role do usuário — usado por auth e por toda a navegação
export type UserRole = 'operator' | 'client' | 'team' | 'admin';

// Usuário autenticado — combina Firebase UID com role da aplicação
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
}
