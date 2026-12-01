import { createContext } from 'react';
import type { User } from '../../types/auth';

export interface AuthContextValue {
    user: User | null;
    setUser: (user: User) => void;
    refreshUser: () => void;
    clearContext: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export default AuthContext;