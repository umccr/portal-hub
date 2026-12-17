import { createContext, useContext } from 'react';
import type { FetchUserAttributesOutput } from 'aws-amplify/auth';

export interface AuthContextValue {
  isAuthenticated: boolean;
  user: FetchUserAttributesOutput;
  groups: string[];
  isLoading: boolean;
  /**
   * Start the hosted-UI sign-in. With a provider name (e.g. `AAFTest`), go straight to that
   * provider; without one, show Cognito's own chooser.
   */
  signIn: (provider?: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within an <AuthProvider>');
  }
  return ctx;
}
