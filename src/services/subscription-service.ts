import { supabase } from '../lib/supabase';
import type {
    Brief as SubscriptionBriefData,
    WithCategoryName as SubscriptionData,
    Create as SubscriptionCreateData,
    Update as SubscriptionUpdateData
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
        .abortSignal(abortController.signal)
        .single();
    
    if (!response.success) {
        throw response.error;
    }

    return response.data ?? null;
}

async function getTotalCount (
    abortController: AbortController
): Promise<number> {
    const response = await supabase
        .from('subscriptions')
        .select('count()')
        .abortSignal(abortController.signal)
        .single();

    if (!response.success) {
        throw response.error;
    }

    return response.data.count;
}

async function getTotalPrice (
    abortController: AbortController
): Promise<number> {
    const response = await supabase
        .from('subscriptions')
        .select('price.sum()')
        .abortSignal(abortController.signal)
        .single();
    
    if (!response.success) {
        throw response.error;
    }

    return response.data.sum ?? 0;
}

async function create (
    data: SubscriptionCreateData
): Promise<SubscriptionData['id']> {
    const response = await supabase
        .from('subscriptions')
        .insert(data)
        .select('id')
        .single();
    
    if (!response.success) {
        throw response.error;
    }

    return response.data.id;
}

async function update (
    { id, ...data }: SubscriptionUpdateData & { id: string; }
): Promise<SubscriptionData['id']> {
    const response = await supabase
        .from('subscriptions')
        .update(data)
        .eq('id', id)
        .select('id')
        .single();
    
    if (!response.success) {
        throw response.error;
    }

    return response.data.id;
}

async function remove (
    id: SubscriptionData['id']
): Promise<SubscriptionData['id']> {
    const response = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id)
        .select('id')
        .single();

    if (!response.success) {
        throw response.error;
    }

    return response.data.id;
}

const subscriptionService = {
    getAll,
    getById,
    getTotalCount,
    getTotalPrice,
    create,
    update,
    remove
};

export default subscriptionService;