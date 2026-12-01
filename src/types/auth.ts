import type { User as SupabaseUserData } from '@supabase/supabase-js';

export type Credentials = {
    email: string;
    password: string;
};

export type User = SupabaseUserData;