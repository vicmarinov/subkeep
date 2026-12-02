import type { User as SupabaseUserData } from '@supabase/supabase-js';

export type SignupData = LoginCredentials & {
    fullName: string;
    repeatPassword: string;
};

export type LoginCredentials = {
    email: string;
    password: string;
};

export type User = SupabaseUserData;