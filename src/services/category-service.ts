import { supabase } from '../lib/supabase';
import type { Data as CategoryData, CategorySpendings } from '../types/categories';

async function getAll (
    abortController: AbortController
): Promise<CategoryData[]> {
    const response = await supabase
        .from('categories')
        .select()
        .order('name')
        .abortSignal(abortController.signal);
    
    if (!response.success) {
        throw response.error;
    }

    return response.data;
}

async function getSpendings (
    abortController: AbortController
): Promise<CategorySpendings[]> {
    const response = await supabase
        .from('subscriptions')
        .select(`
            spendings: price.sum(),
            ...categories(categoryName:name)
        `)
        .abortSignal(abortController.signal);

    if (!response.success) {
        throw response.error;
    }

    return response.data.map(dataItem => ({
        ...dataItem,
        categoryName: dataItem.categoryName ?? 'Other'
    }));
}

const categoryService = {
    getAll,
    getSpendings
};

export default categoryService;