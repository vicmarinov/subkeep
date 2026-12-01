import { useContext } from 'react';
import AuthContext from './auth-context';

export default function useAuth () {
    const contextValue = useContext(AuthContext);

    if (!contextValue) {
        throw new Error('`useAuth` must be used within a `AuthContextProvider`');
    }

    return contextValue;
}