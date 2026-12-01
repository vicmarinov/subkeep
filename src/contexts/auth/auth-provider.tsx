import { useState, useEffect, type ReactNode } from 'react';
import { Alert } from 'react-native';
import AuthContext from './auth-context';
import { AuthSessionMissingError } from '@supabase/supabase-js';
import authService from '../../services/auth-service';
import type { User } from '../../types/auth';

export default function AuthContextProvider (
    { children }: { children: ReactNode; }
) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        refreshUser();
    }, []);

    const refreshUser = async () => {
        try {
            const user = await authService.getUser();
            setUser(user);
        } catch (error) {
            if (error instanceof AuthSessionMissingError) return;
            
            Alert.alert(
                'Authentication Error',
                'Failed to refresh user. Please log in again.'
            );

            console.error('Failed to refresh user:', error);
            setUser(null);
        }
    }

    const clearContext = () => setUser(null);

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            refreshUser,
            clearContext
        }}>
            {children}
        </AuthContext.Provider>
    );
}