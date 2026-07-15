export type UserRole = 'operator' | 'client' | 'team' | 'admin';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
}
