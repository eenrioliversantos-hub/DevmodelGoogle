import React from 'react';

import { DPOProvider } from './DPOProvider';

interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Composição de todos os providers da aplicação.
 * A ordem importa:
 *   AuthProvider (Firebase Auth)
 *   └── DPOProvider (depende de projectArtifacts vindos das features)
 *       └── children (árvore de componentes)
 */
export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return (
    <>
      {children}
    </>
  );
};
