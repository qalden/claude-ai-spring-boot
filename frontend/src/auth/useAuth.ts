import { useContext } from 'react';
import { AuthContext, type DecodedToken } from './AuthContext';

export type { DecodedToken };

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
