import { supabase } from '../lib/supabase';
import type { User, Credentials } from '../types/auth';

async function signUp (
    { email, password }: Credentials
): Promise<User> {
    const response = await supabase.auth
        .signUp({ email, password });
    
    if (response.error) {
        throw response.error;
    }

    if (!response.data.user) {
        throw new Error('User not found after successful signup');
    }

    return response.data.user;
}

async function logIn (
    { email, password }: Credentials
): Promise<User> {
    const response = await supabase.auth
        .signInWithPassword({ email, password });

    if (response.error) {
        throw response.error;
    }

    return response.data.user;
}

async function logOut (): Promise<void> {
    const response = await supabase.auth
        .signOut();
    
    if (response.error) {
        throw response.error;
    }
}

async function getUser (): Promise<User> {
    const response = await supabase.auth.getUser();

    if (response.error) {
        throw response.error;
    }

    return response.data.user;
}

const authService = {
    signUp,
    logIn,
    logOut,
    getUser
};

export default authService;