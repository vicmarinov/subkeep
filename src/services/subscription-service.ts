import { supabase } from '../lib/supabase';
import type {
    Brief as SubscriptionBriefData,
    WithCategoryName as SubscriptionData
} from '../types/subscriptions';

async function getAll (
    abortController: AbortController,
    filter?: { categoryName?: string | null; searchValue?: string }
): Promise<SubscriptionBriefData[]> {
    const joinType = filter?.categoryName ? '!inner' : '';
    
    let query = supabase
        .from('subscriptions')
        .select(`
            id,
            name,
            price,
            ...categories${joinType} (
                categoryName:name
            )
        `)
    
    if (filter?.categoryName) {
        query = query.eq('categories.name', filter.categoryName);
    } else if (filter?.categoryName === null) {
        query = query.is('category_id', null);
    }

    if (filter?.searchValue) {
        query = query.ilike('name', `%${filter.searchValue}%`);
    }

    query = query.abortSignal(abortController.signal);
    const response = await query;

    if (!response.success) {
        throw response.error;
    }

    return response.data;
}

async function getById (
    id: string,
    abortController: AbortController
): Promise<SubscriptionData | null> {
    const response = await supabase
        .from('subscriptions')
        .select(`
            *,
            ...categories ( categoryName:name )
        `)
        .eq('id', id)
        .abortSignal(abortController.signal);
    
    if (!response.success) {
        throw response.error;
    }

    return response.data.at(0) ?? null;
}

const subscriptionService = {
    getAll,
    getById
};
export default subscriptionService;